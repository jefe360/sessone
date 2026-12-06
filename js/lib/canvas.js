/**
 * canvas.js : managed canvases (bible 5.1 caps, 5.2 rules).
 * Exposed to modules as ctx.canvas.create(opts). Frozen v1.0; additive only.
 *
 * create({ parent, dprCap, maxPixels, alpha, type, tier, onResize })
 *   -> { el, g, w, h, scale, destroy }
 * type: '2d' (default) or 'webgl' (one WebGL context, ever, site-wide).
 * scale = min(dpr, tierCap (A 2, B 1.5, C 1), dprCap, sqrt(maxPixels / (w*h))).
 * Resizes only from a ResizeObserver on parent. destroy() zeroes the backing store.
 */
const TIER_CAP = { A: 2, B: 1.5, C: 1 };
const TIER_PIXELS = { A: 2.5e6, B: 1.2e6, C: 1.2e6 };
const live = new Set();
let glOwner = null;

export function liveCount() {
  return live.size;
}

export function create(o = {}) {
  const parent = o.parent;
  const tier = o.tier || 'A';
  const type = o.type || '2d';
  if (live.size >= 3) console.warn('[canvas] more than 3 live canvases (bible 5.1 cap)');
  if (type === 'webgl' && glOwner) {
    console.warn('[canvas] a WebGL context already exists; returning null');
    return null;
  }
  const el = document.createElement('canvas');
  el.setAttribute('aria-hidden', 'true');
  el.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:block';
  parent.appendChild(el);
  const g = type === 'webgl'
    ? el.getContext('webgl', { alpha: o.alpha !== false, antialias: false, powerPreference: 'low-power' })
    : el.getContext('2d', { alpha: o.alpha !== false });
  const api = { el, g, w: 0, h: 0, scale: 1, destroy };
  if (type === 'webgl') glOwner = api;
  live.add(api);

  function fit(w, h) {
    const dpr = window.devicePixelRatio || 1;
    const maxPx = Math.min(o.maxPixels || Infinity, TIER_PIXELS[tier]);
    const scale = Math.max(0.1, Math.min(dpr, TIER_CAP[tier], o.dprCap || Infinity,
      Math.sqrt(maxPx / Math.max(1, w * h))));
    api.w = w; api.h = h; api.scale = scale;
    el.width = Math.max(1, Math.round(w * scale));
    el.height = Math.max(1, Math.round(h * scale));
    if (o.onResize) o.onResize(api);
  }
  const ro = new ResizeObserver((entries) => {
    const r = entries[entries.length - 1].contentRect;
    fit(r.width, r.height);
  });
  ro.observe(parent);

  function destroy() {
    if (!live.has(api)) return;
    live.delete(api);
    ro.disconnect();
    if (type === 'webgl') {
      g?.getExtension('WEBGL_lose_context')?.loseContext();
      if (glOwner === api) glOwner = null;
    }
    el.width = 0; el.height = 0;
    el.remove();
  }
  return api;
}
