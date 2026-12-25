(function () {
  const DEFAULT_GAS_URL = "https://script.google.com/macros/s/AKfycbyrjEBrOIS8ml2EBxdCfTMoqONT696GZaxFs6HPv8MR-5hFx_qr9uAxWozcQS-r7J8/exec";
  const CACHE_PREFIX = "radar_fund_v77_";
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
    const symbol = String(rawSymbol || "").trim().toUpperCase().replace(/\.(NS|BO)$/, "");
    const endpoint = gasUrl || window.GAS_WEB_APP_URL || DEFAULT_GAS_URL;
    const cached = readLocalCache(symbol);
    if (cached) return { ...cached, fromCache: true };

    try {
      const sep = endpoint.includes("?") ? "&" : "?";
      const res = await fetch(`${endpoint}${sep}action=fundamentals&symbol=${encodeURIComponent(symbol)}`, {
        cache: "no-store"
      });
      if (res.ok) {
        const json = await res.json();
        if (json && json.ok && json.metrics && Object.keys(json.metrics).length > 0) {
          const out = { symbol, source: json.source || "apps-script", metrics: json.metrics };
          writeLocalCache(symbol, out);
          return out;
        }
      }
    } catch (_) {}

    return {
      symbol,
      source: "fallback-empty",
      metrics: {},
      warning: "Live fundamentals unavailable right now. Use Ask Gemini AI or Screener.in."
    };
  };
})();
