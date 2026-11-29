// Injected into the MAIN world at document_start on provider pages.
// Hooks window.fetch and XMLHttpRequest so the portal's own frontend executes
// all cryptographic signing and cookie handling while the extension passively
// reads the JSON payloads via window.postMessage.

(function () {
  const HOOK_SOURCE = 'FLIGHT_ENGINE_NET_HOOK';
  const WATCH_RE = /poll|results|batchexecute|flight|search|graphql|api/i;

  function emit(url, bodyText) {
    try {
      window.postMessage({
        source: HOOK_SOURCE,
        url: String(url),
        payload: String(bodyText).slice(0, 500000)
      }, '*');
    } catch (err) { /* never break the page */ }
  }

  function shouldWatch(url) {
    return url && WATCH_RE.test(url);
  }

  // ---- fetch hook ----
  const origFetch = window.fetch;
  if (origFetch) {
    window.fetch = async function (...args) {
      const response = await origFetch.apply(this, args);
      try {
        const url = typeof args[0] === 'string' ? args[0] : (args[0] && args[0].url) || '';
        if (shouldWatch(url)) {
          const clone = response.clone();
          clone.text().then(bodyText => emit(url, bodyText)).catch(() => {});
        }
      } catch (err) { /* swallow */ }
      return response;
    };
  }

  // ---- XHR hook ----
  const OrigXHR = window.XMLHttpRequest;
  if (OrigXHR) {
    const origOpen = OrigXHR.prototype.open;
    const origSend = OrigXHR.prototype.send;
    origOpen.call && (OrigXHR.prototype.open = function (method, url, ...rest) {
      this.__fsHookUrl = url;
      return origOpen.call(this, method, url, ...rest);
    });
    OrigXHR.prototype.send = function (...args) {
      try {
        if (shouldWatch(this.__fsHookUrl)) {
          this.addEventListener('load', function () {
            try {
              if (typeof this.responseText === 'string') emit(this.__fsHookUrl, this.responseText);
            } catch (err) { /* swallow */ }
          });
        }
      } catch (err) { /* swallow */ }
      return origSend.apply(this, args);
    };
  }
})();
