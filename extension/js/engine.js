// Search engine orchestration: dual baseline, scored 3X queue, pause/resume,
// strike replication, anti-mixed-cabin validation and route-stat learning.

import { getEnabledProviders, getProviderById } from './providers.js';
import { CARRIER_ALLIANCES, CARRIER_NAMES } from './seeds.js';
import { computeRouteScore } from './scoring.js';

const DB_KEY = 'routeDb';
const SETTINGS_KEY = 'settings';
const STATE_KEY = 'searchState';
const WORKER_TAB_KEY = 'workerTabId';

const MIN_DROP = { USD: 150, GBP: 120 };
const REPLICATION_TRIGGER_PCT = 12;

export const DEFAULT_SETTINGS = {
  currency: 'USD',
  cabin: 'business',
  strategy: 'hybrid' // 'hybrid' (pinned background tab) | 'visible' (debug tab in focus)
};

function todayPlus(days) {
  const d = new Date(Date.now() + days * 86400000);
  return d.toISOString().slice(0, 10);
}

function addDays(dateStr, days) {
  const d = new Date(dateStr + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function fingerprintOf(s) {
  return `${s.origin}_${s.dest}_${s.departDate}_${s.returnDate}_${s.cabin}_${s.currency}`;
}

function emptyState() {
  return {
    status: 'idle', // idle | baseline | strikes | paused | captcha | done | stopped
    fingerprint: '',
    origin: '', dest: '', departDate: '', returnDate: '',
    cabin: 'business', currency: 'USD',
    queue: [], queueIndex: 0,
    baseline: { global: null, perCarrier: {}, perProvider: {}, alliances: [] },
    deals: [],
    testedStrikes: {}, // "route|providerId" -> true
    log: []
  };
}

let state = emptyState();
let running = false; // guards the async loop against re-entry

async function loadPersistedState() {
  if (state.fingerprint) return;
  try {
    const stored = await chrome.storage.session.get(STATE_KEY);
    if (stored[STATE_KEY] && stored[STATE_KEY].fingerprint) state = stored[STATE_KEY];
  } catch (err) { /* fresh start */ }
}

async function persistState() {
  try { await chrome.storage.session.set({ [STATE_KEY]: state }); } catch (err) { /* quota */ }
}

function logEvent(text) {
  state.log.unshift({ at: new Date().toISOString(), text });
  if (state.log.length > 200) state.log.length = 200;
}

function broadcast() {
  chrome.runtime.sendMessage({ type: 'ENGINE_EVENT', state: publicState() }).catch(() => {});
}

function publicState() {
  return { ...state, running };
}

export async function getSettings() {
  const stored = await chrome.storage.local.get(SETTINGS_KEY);
  return { ...DEFAULT_SETTINGS, ...(stored[SETTINGS_KEY] || {}) };
}

export async function saveSettings(patch) {
  const next = { ...(await getSettings()), ...patch };
  await chrome.storage.local.set({ [SETTINGS_KEY]: next });
  return next;
}

export async function getRouteDb() {
  const stored = await chrome.storage.local.get(DB_KEY);
  return stored[DB_KEY] || [];
}

export async function saveRouteDb(routes) {
  await chrome.storage.local.set({ [DB_KEY]: routes });
}

// ---------- Worker tab management ----------

async function ensureWorkerTab() {
  const stored = await chrome.storage.session.get(WORKER_TAB_KEY);
  const id = stored[WORKER_TAB_KEY];
  if (id != null) {
    try {
      const tab = await chrome.tabs.get(id);
      if (tab) return tab.id;
    } catch (err) { /* tab gone */ }
  }
  const settings = await getSettings();
  const visible = settings.strategy === 'visible';
  const tab = await chrome.tabs.create({
    url: 'about:blank',
    active: visible,
    pinned: !visible
  });
  if (!visible) {
    try { await chrome.tabs.update(tab.id, { muted: true }); } catch (err) { /* optional */ }
  }
  await chrome.storage.session.set({ [WORKER_TAB_KEY]: tab.id });
  return tab.id;
}

function waitForTabComplete(tabId, timeoutMs = 45000) {
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      chrome.tabs.onUpdated.removeListener(listener);
      resolve(false);
    }, timeoutMs);
    function listener(updatedId, info) {
      if (updatedId === tabId && info.status === 'complete') {
        clearTimeout(timer);
        chrome.tabs.onUpdated.removeListener(listener);
        resolve(true);
      }
    }
    chrome.tabs.onUpdated.addListener(listener);
  });
}

function humanJitter() {
  const ms = 3200 + Math.random() * 2800;
  return new Promise(r => setTimeout(r, ms));
}

async function navigateAndExtract(url, timeoutMs = 15000) {
  const settings = await getSettings();
  const tabId = await ensureWorkerTab();
  await humanJitter();
  await chrome.tabs.update(tabId, settings.strategy === 'visible'
    ? { url, active: true }
    : { url });
  await waitForTabComplete(tabId);
  try {
    const resp = await chrome.tabs.sendMessage(tabId, { type: 'EXTRACT_WHEN_SETTLED', timeoutMs });
    return resp || { ok: false, cards: [] };
  } catch (err) {
    return { ok: false, error: String(err && err.message || err), cards: [] };
  }
}

// ---------- Validation gate ----------

function allianceOfCarrier(carrierName) {
  const upper = (carrierName || '').toUpperCase();
  for (const [code, alliance] of Object.entries(CARRIER_ALLIANCES)) {
    const full = (CARRIER_NAMES[code] || '').toUpperCase();
    if (full && upper.includes(full)) return { code, alliance };
  }
  return { code: '', alliance: '' };
}

function validateDealQuality({ card, baselinePrice, currency }) {
  const reasons = [];
  // 1. Long-haul cabin check (scraper already filtered mixed-cabin cards;
  //    re-check here for the network-hook fallback path).
  if (/mixed cabin|economy on/i.test(card.rawSummary) && !/3rd segment economy/i.test(card.rawSummary)) {
    reasons.push('mixed-cabin downgrade on long-haul legs');
  }
  // 2. Duration & layover sanity: reject >2 stops per direction when known.
  if (typeof card.stops === 'number' && card.stops > 2) {
    reasons.push(`too many stops (${card.stops})`);
  }
  // 3. Minimum verified drop threshold.
  const minDrop = MIN_DROP[currency] || MIN_DROP.USD;
  const drop = baselinePrice != null ? baselinePrice - card.price : 0;
  if (baselinePrice == null || drop < minDrop) {
    reasons.push(`drop ${drop} below ${minDrop} ${currency} threshold`);
  }
  return { ok: reasons.length === 0, reasons, drop };
}

// ---------- Queue building ----------

function buildBaselineTasks() {
  return getEnabledProviders().map(p => ({
    kind: 'baseline',
    providerId: p.id,
    legs: [
      { from: state.origin, to: state.dest, date: state.departDate },
      { from: state.dest, to: state.origin, date: state.returnDate }
    ]
  }));
}

function buildStrikeTasks(routes) {
  const tasks = [];
  for (const route of routes) {
    for (const p of getEnabledProviders()) {
      tasks.push({
        kind: 'strike',
        providerId: p.id,
        route: route.route,
        legs: [
          { from: state.origin, to: state.dest, date: state.departDate },
          { from: state.dest, to: state.origin, date: state.returnDate },
          { from: route.from, to: route.to, date: addDays(state.returnDate, 2) }
        ],
        retriedPlus3: false
      });
    }
  }
  return tasks;
}

// ---------- Task execution ----------

async function runBaselineTask(task) {
  const provider = getProviderById(task.providerId);
  const url = provider.buildMultiCityUrl(task.legs, state.cabin, state.currency);
  logEvent(`Baseline via ${provider.name}: ${state.origin}<->${state.dest}`);
  const resp = await navigateAndExtract(url);
  if (resp.captcha) return { captcha: true };
  const cards = resp.cards || [];
  if (cards.length) {
    const lowest = cards[0].price;
    state.baseline.perProvider[task.providerId] = lowest;
    if (state.baseline.global == null || lowest < state.baseline.global) {
      state.baseline.global = lowest;
    }
    for (const card of cards.slice(0, 8)) {
      const { code, alliance } = allianceOfCarrier(card.carrier);
      if (code) {
        if (state.baseline.perCarrier[code] == null || card.price < state.baseline.perCarrier[code]) {
          state.baseline.perCarrier[code] = card.price;
        }
        if (alliance && !state.baseline.alliances.includes(alliance)) {
          state.baseline.alliances.push(alliance);
        }
      }
    }
    logEvent(`${provider.name} baseline: ${state.currency} ${lowest}`);
  } else {
    logEvent(`${provider.name} baseline returned no readable prices`);
  }
  return { captcha: false };
}

function recordRouteResult(route, foundDeal, bestDrop) {
  route.test_count = (route.test_count || 0) + 1;
  if (foundDeal) {
    route.success_count = (route.success_count || 0) + 1;
    const n = route.success_count;
    route.avg_discount_usd = Math.round(
      ((route.avg_discount_usd || 0) * (n - 1) + bestDrop) / n
    );
  }
  route.last_tested = new Date().toISOString().slice(0, 10);
}

async function runStrikeTask(task) {
  const provider = getProviderById(task.providerId);
  const url = provider.buildMultiCityUrl(task.legs, state.cabin, state.currency);
  logEvent(`3X ${task.route} via ${provider.name} (leg3 ${task.legs[2].date})`);
  let resp = await navigateAndExtract(url);
  if (resp.captcha) return { captcha: true };

  // Non-daily route fallback: retry the strike leg at +3 days once.
  if ((!resp.cards || !resp.cards.length) && !task.retriedPlus3) {
    task.retriedPlus3 = true;
    task.legs[2].date = addDays(state.returnDate, 3);
    const retryUrl = provider.buildMultiCityUrl(task.legs, state.cabin, state.currency);
    logEvent(`No flights at +2d for ${task.route}; retrying at +3d`);
    resp = await navigateAndExtract(retryUrl);
    if (resp.captcha) return { captcha: true };
  }

  state.testedStrikes[`${task.route}|${task.providerId}`] = true;
  const cards = resp.cards || [];
  let foundDeal = false;
  let bestDrop = 0;

  for (const card of cards.slice(0, 6)) {
    const { code, alliance } = allianceOfCarrier(card.carrier);
    const carrierBaseline = code ? state.baseline.perCarrier[code] : null;
    const baselinePrice = carrierBaseline ?? state.baseline.global;
    const verdict = validateDealQuality({ card, baselinePrice, currency: state.currency });
    if (!verdict.ok) continue;

    const dropPct = baselinePrice ? Math.round((verdict.drop / baselinePrice) * 100) : 0;
    foundDeal = true;
    bestDrop = Math.max(bestDrop, verdict.drop);

    state.deals.push({
      providerId: provider.id,
      providerName: provider.name,
      route: task.route,
      legs: task.legs.map(l => ({ ...l })),
      dumpPrice: card.price,
      baselinePrice,
      carrier: card.carrier || (code ? CARRIER_NAMES[code] : ''),
      carrierCode: code,
      alliance,
      carrierMatched: carrierBaseline != null,
      dropAbs: verdict.drop,
      dropPct,
      currency: state.currency,
      url,
      rawSummary: card.rawSummary
    });
    state.deals.sort((a, b) => b.dropAbs - a.dropAbs);
    logEvent(`DEAL ${task.route} via ${provider.name}: -${verdict.drop} ${state.currency} (${dropPct}%)`);

    // Strike replication: >=12% drop -> test the same sector on other providers next.
    if (dropPct >= REPLICATION_TRIGGER_PCT) {
      const clones = [];
      for (const other of getEnabledProviders()) {
        if (other.id === provider.id) continue;
        if (state.testedStrikes[`${task.route}|${other.id}`]) continue;
        clones.push({
          kind: 'strike',
          providerId: other.id,
          route: task.route,
          legs: task.legs.map(l => ({ ...l })),
          retriedPlus3: task.retriedPlus3
        });
      }
      if (clones.length) {
        state.queue.splice(state.queueIndex + 1, 0, ...clones);
        logEvent(`Replicating ${task.route} on ${clones.map(c => c.providerId).join(', ')}`);
      }
    }
    break; // cheapest verified deal on this provider is enough
  }

  if (!foundDeal) logEvent(`No verified drop for ${task.route} via ${provider.name}`);
  return { captcha: false, route: task.route, foundDeal, bestDrop };
}

// ---------- Main loop ----------

async function runLoop() {
  if (running) return;
  running = true;
  broadcast();
  try {
    const routes = await getRouteDb();
    while (state.status === 'baseline' || state.status === 'strikes') {
      if (state.queueIndex >= state.queue.length) {
        if (state.status === 'baseline') {
          // Re-rank strike queue now that baseline alliances are known.
          const active = routes.filter(r => r.status === 'active');
          const scored = active
            .map(r => ({ r, score: computeRouteScore(r, state.baseline.alliances) }))
            .sort((a, b) => b.score - a.score);
          state.queue = buildStrikeTasks(scored.map(s => s.r));
          state.queueIndex = 0;
          state.status = 'strikes';
          logEvent(`Baseline done. Floor ${state.baseline.global ?? 'n/a'} ${state.currency}. Testing ${state.queue.length} 3X sectors.`);
          await persistState();
          broadcast();
          continue;
        }
        state.status = 'done';
        logEvent(`Search complete. ${state.deals.length} verified deal(s).`);
        await persistState();
        broadcast();
        break;
      }

      const task = state.queue[state.queueIndex];
      const result = task.kind === 'baseline'
        ? await runBaselineTask(task)
        : await runStrikeTask(task);

      if (result.captcha) {
        state.status = 'captcha';
        logEvent('CAPTCHA / security check detected - queue paused. Solve it in the worker tab.');
        await persistState();
        broadcast();
        await focusWorkerTab();
        return; // resume happens via CAPTCHA_STATUS cleared -> RESUME
      }

      if (task.kind === 'strike') {
        const route = routes.find(r => r.route === task.route);
        if (route) recordRouteResult(route, !!result.foundDeal, result.bestDrop || 0);
        await saveRouteDb(routes);
      }

      state.queueIndex++;
      await persistState();
      broadcast();
    }
  } catch (err) {
    logEvent(`Engine error: ${String(err && err.message || err)}`);
    state.status = 'paused';
    await persistState();
    broadcast();
  } finally {
    running = false;
    broadcast();
  }
}

async function focusWorkerTab() {
  try {
    const stored = await chrome.storage.session.get(WORKER_TAB_KEY);
    const id = stored[WORKER_TAB_KEY];
    if (id != null) {
      await chrome.tabs.update(id, { active: true });
      const tab = await chrome.tabs.get(id);
      if (tab) await chrome.windows.update(tab.windowId, { focused: true });
    }
  } catch (err) { /* optional */ }
}

// ---------- Public control API (called by background message router) ----------

export async function getState() {
  await loadPersistedState();
  return publicState();
}

export async function startSearch({ origin, dest, departDate, returnDate }) {
  const settings = await getSettings();
  const next = emptyState();
  next.origin = origin.toUpperCase();
  next.dest = dest.toUpperCase();
  next.departDate = departDate;
  next.returnDate = returnDate;
  next.cabin = settings.cabin;
  next.currency = settings.currency;
  next.fingerprint = fingerprintOf(next);
  next.queue = buildBaselineTasks();
  next.queueIndex = 0;
  next.status = 'baseline';
  state = next;
  logEvent(`Search started: ${next.origin} -> ${next.dest}, ${departDate} to ${returnDate}, ${next.cabin}, ${next.currency}`);
  await persistState();
  runLoop();
  return publicState();
}

export async function pauseSearch() {
  await loadPersistedState();
  if (state.status === 'baseline' || state.status === 'strikes') {
    state.status = 'paused';
    logEvent('Paused by user.');
    await persistState();
    broadcast();
  }
  return publicState();
}

export async function resumeSearch() {
  await loadPersistedState();
  if (state.status === 'paused' || state.status === 'captcha') {
    const current = state.queue[state.queueIndex];
    state.status = current && current.kind === 'strike' ? 'strikes' : 'baseline';
    logEvent('Resumed.');
    await persistState();
    runLoop();
  }
  return publicState();
}

export async function stopSearch() {
  await loadPersistedState();
  state.status = 'stopped';
  logEvent('Stopped by user.');
  await persistState();
  broadcast();
  return publicState();
}

export async function onCaptchaCleared() {
  await loadPersistedState();
  if (state.status === 'captcha') {
    logEvent('CAPTCHA cleared - resuming queue.');
    await persistState();
    return resumeSearch();
  }
  return publicState();
}

export { todayPlus, addDays };
