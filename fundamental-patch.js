// Drop-in client resilience helper for NSE/BSE Live Radar (v77)
// Wire window.fetchFundamentalsV77(symbol, appsScriptUrl) into your modal renderer.
(function () {
  const CACHE_PREFIX = 'radar_fund_v77_';
  const TTL_MS = 15 * 60 * 1000;

  function readLocalCache(symbol) {
    try {
      const raw = localStorage.getItem(CACHE_PREFIX + symbol);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (Date.now() - parsed.ts < TTL_MS) return parsed.data;
    } catch (_) {}
    return null;
  }

  function writeLocalCache(symbol, data) {
    try {
      localStorage.setItem(CACHE_PREFIX + symbol, JSON.stringify({ ts: Date.now(), data }));
    } catch (_) {}
  }

  window.fetchFundamentalsV77 = async function (rawSymbol, gasUrl) {
    const symbol = String(rawSymbol || '').trim().toUpperCase().replace(/\.(NS|BO)$/, '');
    const cached = readLocalCache(symbol);
    if (cached) return { ...cached, fromCache: true };

    if (gasUrl) {
      try {
        const sep = gasUrl.includes('?') ? '&' : '?';
        const res = await fetch(`${gasUrl}${sep}action=fundamentals&symbol=${encodeURIComponent(symbol)}`, {
          cache: 'no-store'
        });
        if (res.ok) {
          const json = await res.json();
          if (json && json.ok && json.metrics) {
            const out = { symbol, source: json.source || 'apps-script', metrics: json.metrics };
            writeLocalCache(symbol, out);
            return out;
          }
        }
      } catch (_) {}
    }

    return {
      symbol,
      source: 'fallback-empty',
      metrics: {},
      warning: 'Live fundamentals unavailable right now. Use Ask Gemini AI or Screener.in.'
    };
  };
})();
