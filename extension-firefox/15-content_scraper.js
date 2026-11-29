// Runs in the ISOLATED world at document_idle on provider pages.
// Bridges MAIN-world network hook payloads to the background service worker,
// performs semantic DOM scraping with a streaming-completion settle loop, and
// detects CAPTCHA / rate-limit walls.

(function () {
  const HOOK_SOURCE = 'FLIGHT_ENGINE_NET_HOOK';
  const netPayloads = []; // newest first, capped
  const MAX_PAYLOADS = 12;

  window.addEventListener('message', (event) => {
    if (event.source !== window) return;
    const data = event.data;
    if (!data || data.source !== HOOK_SOURCE) return;
    netPayloads.unshift({ url: data.url, payload: data.payload, at: Date.now() });
    if (netPayloads.length > MAX_PAYLOADS) netPayloads.length = MAX_PAYLOADS;
  });

  const CARRIER_HINTS = [
    'British Airways', 'Iberia', 'American Airlines', 'Qatar Airways', 'Malaysia Airlines',
    'Japan Airlines', 'LATAM', 'Finnair', 'Lufthansa', 'SWISS', 'Austrian', 'United',
    'Air Canada', 'ANA', 'Singapore Airlines', 'Thai Airways', 'Turkish Airlines',
    'TAP Portugal', 'Brussels Airlines', 'LOT', 'Air France', 'KLM', 'Delta',
    'Korean Air', 'Air Europa', 'Virgin Atlantic', 'Aer Lingus', 'ITA Airways'
  ];

  function extractCarrierName(text) {
    for (const name of CARRIER_HINTS) {
      if (text.toLowerCase().includes(name.toLowerCase())) return name;
    }
    const operated = text.match(/operated by ([A-Za-z ]{3,30})/i);
    if (operated) return operated[1].trim();
    return '';
  }

  function parseDurationMinutes(text) {
    // Matches patterns like "14h 30m" or "7 hr 05 min"
    const m = text.match(/(\d{1,2})\s*h(?:r|ours?)?\s*(\d{1,2})\s*m/i);
    if (m) return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
    const h = text.match(/(\d{1,2})\s*h(?:r|ours?)\b/i);
    if (h) return parseInt(h[1], 10) * 60;
    return null;
  }

  function extractSemanticFlightCards() {
    const results = [];
    const seen = new Set();
    const elements = document.querySelectorAll(
      '[aria-label*="dollar" i], [aria-label*="pound" i], [aria-label*="$"], [aria-label*="£"], [data-resultid], [role="listitem"]'
    );
    for (const el of elements) {
      const text = ((el.getAttribute('aria-label') || '') + ' ' + (el.innerText || ''))
        .replace(/\s+/g, ' ').trim();
      if (!text) continue;
      const priceMatch = text.match(/(?:\$|USD\s*|£|GBP\s*)([1-9]\d{2,4}(?:,\d{3})*)/);
      if (!priceMatch) continue;

      const price = parseInt(priceMatch[1].replace(/,/g, ''), 10);
      // Guard against Mixed Cabin downgrade on long-haul legs
      const hasMixedCabinDowngrade = /mixed cabin|economy on/i.test(text) && !/3rd segment economy/i.test(text);
      const stopsMatch = text.match(/(\d+)\s*(?:stop|layover)/i);
      const stops = stopsMatch ? parseInt(stopsMatch[1], 10) : (/nonstop|direct/i.test(text) ? 0 : null);
      const durationMin = parseDurationMinutes(text);
      const dedupeKey = price + '|' + text.slice(0, 80);
      if (seen.has(dedupeKey)) continue;
      seen.add(dedupeKey);

      if (price > 300 && !hasMixedCabinDowngrade) {
        results.push({
          price,
          carrier: extractCarrierName(text),
          stops,
          durationMin,
          rawSummary: text.slice(0, 240)
        });
      }
    }
    return results.sort((a, b) => a.price - b.price);
  }

  function fallbackPricesFromNetPayloads() {
    // Layer-1 fallback: mine hooked JSON responses for price-like fields when the
    // DOM exposes nothing readable.
    const prices = [];
    const PRICE_RE = /"(?:price|total|totalPrice|amount|fare|displayPrice)"\s*:\s*"?([1-9]\d{2,5})(?:\.\d{1,2})?"?/g;
    for (const entry of netPayloads) {
      let m;
      while ((m = PRICE_RE.exec(entry.payload)) !== null) {
        const p = parseInt(m[1], 10);
        if (p > 300 && p < 60000) prices.push(p);
      }
    }
    prices.sort((a, b) => a - b);
    if (!prices.length) return [];
    // Keep the cheapest few distinct values as anonymous cards.
    const distinct = [...new Set(prices)].slice(0, 5);
    return distinct.map(price => ({
      price,
      carrier: '',
      stops: null,
      durationMin: null,
      rawSummary: '(network payload fallback - no DOM card parsed)',
      fromNetHook: true
    }));
  }

  function detectCaptcha() {
    const title = (document.title || '').toLowerCase();
    const bodySample = (document.body ? document.body.innerText || '' : '').slice(0, 4000).toLowerCase();
    return /captcha|unusual traffic|security check|are you a robot|verify you are human|access denied|error 429/.test(title) ||
      /captcha|unusual traffic|security check|are you a robot|verify you are human/.test(bodySample);
  }

  function isLoading() {
    return !!document.querySelector('[role="progressbar"], .results-loading, [aria-busy="true"]');
  }

  async function extractPricesWhenSettled(timeoutMs = 12000) {
    const start = Date.now();
    let lastLowestPrice = null;
    let stableTicks = 0;
    let captchaReported = false;

    while (Date.now() - start < timeoutMs) {
      if (detectCaptcha()) {
        if (!captchaReported) {
          captchaReported = true;
          chrome.runtime.sendMessage({ type: 'CAPTCHA_STATUS', blocked: true, url: location.href }).catch(() => {});
        }
        await new Promise(r => setTimeout(r, 1000));
        continue; // keep waiting: the user may solve the challenge right now
      } else if (captchaReported) {
        chrome.runtime.sendMessage({ type: 'CAPTCHA_STATUS', blocked: false, url: location.href }).catch(() => {});
        captchaReported = false;
      }

      const loading = isLoading();
      const cards = extractSemanticFlightCards();

      if (cards.length > 0) {
        const currentMin = cards[0].price;
        if (!loading && currentMin === lastLowestPrice) {
          stableTicks++;
          if (stableTicks >= 3) return cards; // settled ~1.5s after loading finished
        } else {
          stableTicks = 0;
          lastLowestPrice = currentMin;
        }
      }
      await new Promise(r => setTimeout(r, 500));
    }

    const domCards = extractSemanticFlightCards();
    if (domCards.length) return domCards;
    return fallbackPricesFromNetPayloads();
  }

  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (!msg || msg.type !== 'EXTRACT_WHEN_SETTLED') return false;
    (async () => {
      try {
        const captcha = detectCaptcha();
        const cards = await extractPricesWhenSettled(msg.timeoutMs || 12000);
        sendResponse({
          ok: true,
          captcha,
          cards,
          url: location.href,
          netHookHits: netPayloads.length
        });
      } catch (err) {
        sendResponse({ ok: false, error: String(err && err.message || err), cards: [] });
      }
    })();
    return true; // async response
  });
})();
