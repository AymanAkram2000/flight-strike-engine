// Background service worker (module). Launches/focuses the persistent
// dashboard tab, seeds the golden route database on install, and routes
// messages between the dashboard, the engine and the content scripts.

import {
  getState, startSearch, pauseSearch, resumeSearch, stopSearch,
  onCaptchaCleared, getSettings, saveSettings, getRouteDb, saveRouteDb
} from './js/engine.js';
import { DEFAULT_SEED_ROUTES } from './js/seeds.js';
import { smartMergeDatabases } from './js/scoring.js';

// ---------- Dashboard launcher (no default_popup: popups lose state) ----------

chrome.action.onClicked.addListener(async () => {
  const url = chrome.runtime.getURL('dashboard.html');
  const existingTabs = await chrome.tabs.query({ url });
  if (existingTabs.length > 0) {
    await chrome.tabs.update(existingTabs[0].id, { active: true });
    await chrome.windows.update(existingTabs[0].windowId, { focused: true });
  } else {
    await chrome.tabs.create({ url });
  }
});

// ---------- Cold-start seed ----------

chrome.runtime.onInstalled.addListener(async (details) => {
  const stored = await chrome.storage.local.get('routeDb');
  if (!stored.routeDb || details.reason === 'install') {
    if (!stored.routeDb) {
      await chrome.storage.local.set({ routeDb: DEFAULT_SEED_ROUTES });
    }
  }
});

// ---------- Message router ----------

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg || !msg.type) return false;

  // Content-script captcha signals
  if (msg.type === 'CAPTCHA_STATUS') {
    if (msg.blocked) {
      // The engine notices captcha on its own extract response; this covers
      // walls that appear mid-settle. Nothing to force here.
    } else {
      onCaptchaCleared().then(() => {});
    }
    return false;
  }

  const handlers = {
    GET_STATE: () => getState(),
    START_SEARCH: () => startSearch(msg.params),
    PAUSE_SEARCH: () => pauseSearch(),
    RESUME_SEARCH: () => resumeSearch(),
    STOP_SEARCH: () => stopSearch(),
    GET_SETTINGS: () => getSettings(),
    SAVE_SETTINGS: () => saveSettings(msg.settings || {}),
    GET_DB: () => getRouteDb(),
    SAVE_DB: async () => { await saveRouteDb(msg.routes || []); return getRouteDb(); },
    MERGE_DB: async () => {
      const local = await getRouteDb();
      const merged = smartMergeDatabases(local, msg.routes || []);
      await saveRouteDb(merged);
      return merged;
    },
    RESET_DB: async () => {
      await saveRouteDb(DEFAULT_SEED_ROUTES.map(r => ({ ...r })));
      return getRouteDb();
    }
  };

  const handler = handlers[msg.type];
  if (!handler) return false;
  (async () => {
    try {
      sendResponse({ ok: true, data: await handler() });
    } catch (err) {
      sendResponse({ ok: false, error: String(err && err.message || err) });
    }
  })();
  return true; // async response
});
