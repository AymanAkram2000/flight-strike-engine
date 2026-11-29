// Dashboard controller: inputs, pipeline badge, deal cards, alliance filters,
// settings drawer, database export/import/reset and the route table editor.

import { AIRPORTS, resolveAirport } from './js/airports.js';
import { ALLIANCE_LABELS } from './js/seeds.js';
import { computeRouteScore } from './js/scoring.js';

const $ = (id) => document.getElementById(id);

let engineState = null;
let activeFilter = 'all';
let routeDraft = []; // working copy for the route table editor
let lastStatus = 'idle';

function send(type, extra = {}) {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage({ type, ...extra }, (resp) => {
      if (chrome.runtime.lastError) return resolve({ ok: false, error: chrome.runtime.lastError.message });
      resolve(resp || { ok: false, error: 'no response' });
    });
  });
}

function todayPlus(days) {
  const d = new Date(Date.now() + days * 86400000);
  return d.toISOString().slice(0, 10);
}

function addDays(dateStr, days) {
  const d = new Date(dateStr + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

// ---------- Inputs ----------

function initInputs() {
  const list = $('airport-list');
  for (const a of AIRPORTS) {
    const opt = document.createElement('option');
    opt.value = a.iata;
    opt.label = `${a.city} - ${a.name}`;
    list.appendChild(opt);
  }
  $('depart').value = todayPlus(14);
  $('return').value = todayPlus(21);
  $('depart').addEventListener('change', () => {
    if ($('depart').value) $('return').value = addDays($('depart').value, 7);
  });
  for (const id of ['origin', 'dest']) {
    $(id).addEventListener('change', () => {
      const resolved = resolveAirport($(id).value);
      if (resolved) $(id).value = resolved;
      else $(id).value = $(id).value.toUpperCase();
    });
  }
}

// ---------- Pipeline badge ----------

function pipelineText(s) {
  if (!s || !s.fingerprint) return ['Idle', 'idle'];
  switch (s.status) {
    case 'baseline': return ['1/3 Fetching Baseline', 'running'];
    case 'strikes': {
      const done = s.queueIndex;
      const total = s.queue.length;
      return [`2/3 Testing 3X Sectors (${done}/${total})`, 'running'];
    }
    case 'done': return [`3/3 Verified Deals Ready (${s.deals.length})`, 'done'];
    case 'paused': return ['Paused', 'paused'];
    case 'captcha': return ['CAPTCHA - solve in worker tab', 'captcha'];
    case 'stopped': return ['Stopped', 'idle'];
    default: return ['Idle', 'idle'];
  }
}

function playChime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.6);
  } catch (err) { /* audio blocked */ }
}

// ---------- Deal cards ----------

function currencySymbol(cur) { return cur === 'GBP' ? '£' : '$'; }

function fmt(n, cur) {
  return currencySymbol(cur) + Number(n).toLocaleString('en-US');
}

function passesFilter(deal) {
  if (activeFilter === 'all') return true;
  if (activeFilter === 'baseline-match') return !!deal.carrierMatched;
  return deal.alliance === activeFilter;
}

function renderDeals() {
  const grid = $('results');
  grid.innerHTML = '';
  const deals = (engineState && engineState.deals ? engineState.deals : []).filter(passesFilter);
  if (!deals.length) {
    grid.innerHTML = '<p style="color:var(--muted);padding:8px 4px;">No verified deals yet. Run a search to test the 3X strike database against the live baseline.</p>';
    return;
  }
  for (const d of deals) {
    const card = document.createElement('article');
    card.className = 'deal-card glass';

    const allianceLabel = ALLIANCE_LABELS[d.alliance] || '';
    const carrierLabel = d.carrier ? `${d.carrier}${allianceLabel ? ` (${allianceLabel})` : ''}` : 'Carrier unknown';
    const leg3 = d.legs[2];

    card.innerHTML = `
      <div class="deal-head">
        <span class="badge provider"></span>
        <span class="badge verified">✓ Long-Haul Business Confirmed</span>
        <span class="badge discount"></span>
      </div>
      <div class="deal-route"></div>
      <div class="deal-prices">
        <span class="baseline"></span>
        <span class="dump"></span>
      </div>
      <div class="deal-strike"></div>
      <a class="deal-book" target="_blank" rel="noopener">Open Booking in Provider ↗</a>
    `;
    card.querySelector('.badge.provider').textContent = d.providerName;
    card.querySelector('.badge.discount').textContent = `-${fmt(d.dropAbs, d.currency)} OFF / ${d.dropPct}% Drop`;
    card.querySelector('.deal-route').textContent =
      `${d.legs[0].from} ➔ ${d.legs[0].to} ➔ ${d.legs[1].to} (Business Class) · ${carrierLabel}`;
    card.querySelector('.baseline').textContent = `~${fmt(d.baselinePrice, d.currency)}~`;
    card.querySelector('.dump').textContent = fmt(d.dumpPrice, d.currency);
    card.querySelector('.deal-strike').textContent =
      `3X Sector: ${leg3.from} ➔ ${leg3.to} (+2 Days Post-Return, ${leg3.date})`;
    card.querySelector('.deal-book').href = d.url;
    grid.appendChild(card);
  }
}

// ---------- Engine state rendering ----------

function renderState(s) {
  engineState = s;
  const [text, cls] = pipelineText(s);
  const badge = $('pipeline-badge');
  badge.textContent = text;
  badge.className = `pipeline-badge ${cls}`;

  if (s.status === 'captcha' && lastStatus !== 'captcha') playChime();
  lastStatus = s.status;

  const running = s.status === 'baseline' || s.status === 'strikes';
  const btn = $('search-btn');
  const resumeBtn = $('resume-btn');
  if (running) {
    btn.textContent = 'STOP';
    btn.classList.add('stop');
    resumeBtn.classList.add('hidden');
  } else if (s.status === 'paused' || s.status === 'captcha') {
    btn.textContent = 'RESTART';
    btn.classList.remove('stop');
    resumeBtn.classList.remove('hidden');
  } else {
    btn.textContent = 'Search Deals';
    btn.classList.remove('stop');
    resumeBtn.classList.add('hidden');
  }

  const logUl = $('engine-log');
  logUl.innerHTML = '';
  for (const entry of (s.log || []).slice(0, 60)) {
    const li = document.createElement('li');
    li.textContent = `${entry.at.slice(11, 19)}  ${entry.text}`;
    logUl.appendChild(li);
  }

  renderDeals();
}

// ---------- Settings & database ----------

async function loadSettings() {
  const resp = await send('GET_SETTINGS');
  if (resp.ok) {
    $('currency').value = resp.data.currency;
    $('cabin').value = resp.data.cabin;
    $('strategy').value = resp.data.strategy;
  }
}

async function saveSettingsFromUi() {
  await send('SAVE_SETTINGS', {
    settings: {
      currency: $('currency').value,
      cabin: $('cabin').value,
      strategy: $('strategy').value
    }
  });
}

function renderRouteTable() {
  const tbody = $('route-table').querySelector('tbody');
  tbody.innerHTML = '';
  for (const r of routeDraft) {
    const tr = document.createElement('tr');
    const score = computeRouteScore(r, []);
    tr.innerHTML = `
      <td><input type="checkbox" ${r.status === 'active' ? 'checked' : ''}></td>
      <td>${r.route}</td>
      <td>${r.country || ''}</td>
      <td>${(r.supported_alliances || []).join(', ')}</td>
      <td>${(r.explicit_carriers || []).join(', ')}</td>
      <td>${r.priority ?? 5}</td>
      <td>${score}</td>
      <td><button class="icon-btn del" title="Delete">🗑</button></td>
    `;
    tr.querySelector('input[type=checkbox]').addEventListener('change', (e) => {
      r.status = e.target.checked ? 'active' : 'inactive';
    });
    tr.querySelector('.del').addEventListener('click', () => {
      routeDraft = routeDraft.filter(x => x !== r);
      renderRouteTable();
    });
    tbody.appendChild(tr);
  }
}

async function loadRouteTable() {
  const resp = await send('GET_DB');
  if (resp.ok) {
    routeDraft = resp.data;
    renderRouteTable();
  }
}

function exportDatabase() {
  const blob = new Blob([JSON.stringify(routeDraft, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'flight-strike-routes.json';
  a.click();
  URL.revokeObjectURL(url);
}

async function importDatabase(file) {
  const text = await file.text();
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch (err) {
    alert('Invalid JSON file.');
    return;
  }
  const routes = Array.isArray(parsed) ? parsed : (parsed.routes || []);
  const resp = await send('MERGE_DB', { routes });
  if (resp.ok) {
    routeDraft = resp.data;
    renderRouteTable();
    alert(`Imported. Database now has ${resp.data.length} routes (weighted-average merge applied).`);
  } else {
    alert('Import failed: ' + resp.error);
  }
}

// ---------- Wiring ----------

function wire() {
  $('search-btn').addEventListener('click', async () => {
    const s = engineState;
    const runningNow = s && (s.status === 'baseline' || s.status === 'strikes');
    if (runningNow) {
      await send('STOP_SEARCH');
      return;
    }
    const origin = resolveAirport($('origin').value);
    const dest = resolveAirport($('dest').value);
    if (!origin || !dest) {
      alert('Enter a valid origin and destination (IATA code or city name).');
      return;
    }
    if (!$('depart').value || !$('return').value) {
      alert('Pick departure and return dates.');
      return;
    }
    await send('START_SEARCH', {
      params: { origin, dest, departDate: $('depart').value, returnDate: $('return').value }
    });
  });

  $('resume-btn').addEventListener('click', () => send('RESUME_SEARCH'));

  document.querySelectorAll('.pill').forEach(pill => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      activeFilter = pill.dataset.filter;
      renderDeals();
    });
  });

  $('settings-btn').addEventListener('click', () => {
    $('settings-drawer').classList.remove('hidden');
    loadSettings();
    loadRouteTable();
  });
  $('settings-close').addEventListener('click', async () => {
    await saveSettingsFromUi();
    $('settings-drawer').classList.add('hidden');
  });

  $('export-btn').addEventListener('click', exportDatabase);
  $('import-btn').addEventListener('click', () => $('import-file').click());
  $('import-file').addEventListener('change', (e) => {
    if (e.target.files[0]) importDatabase(e.target.files[0]);
    e.target.value = '';
  });
  $('reset-btn').addEventListener('click', async () => {
    if (!confirm('Reset the database to the golden seed routes?')) return;
    const resp = await send('RESET_DB');
    if (resp.ok) { routeDraft = resp.data; renderRouteTable(); }
  });
  $('save-routes-btn').addEventListener('click', async () => {
    const resp = await send('SAVE_DB', { routes: routeDraft });
    if (resp.ok) alert('Route table saved.');
  });
  $('add-route-btn').addEventListener('click', () => {
    const from = $('add-from').value.trim().toUpperCase();
    const to = $('add-to').value.trim().toUpperCase();
    if (!/^[A-Z]{3}$/.test(from) || !/^[A-Z]{3}$/.test(to)) {
      alert('FROM and TO must be 3-letter IATA codes.');
      return;
    }
    routeDraft.push({
      route: `${from}-${to}`,
      from, to,
      country: $('add-country').value.trim(),
      supported_alliances: $('add-alliances').value.split(',').map(s => s.trim().toUpperCase()).filter(Boolean),
      explicit_carriers: $('add-carriers').value.split(',').map(s => s.trim().toUpperCase()).filter(Boolean),
      success_count: 0,
      test_count: 1,
      avg_discount_usd: 0,
      priority: Math.min(10, Math.max(1, parseInt($('add-priority').value, 10) || 5)),
      status: 'active',
      cabin_class: 'business',
      last_tested: ''
    });
    renderRouteTable();
    for (const id of ['add-from', 'add-to', 'add-country', 'add-alliances', 'add-carriers']) $(id).value = '';
  });

  chrome.runtime.onMessage.addListener((msg) => {
    if (msg && msg.type === 'ENGINE_EVENT') renderState(msg.state);
  });
}

async function init() {
  initInputs();
  wire();
  const resp = await send('GET_STATE');
  if (resp.ok) renderState(resp.data);
  else renderDeals();
}

init();
