/**
 * math.js : small numeric helpers shared by the runtime, acts and HUD.
 * Exposed to modules as ctx.util. Frozen v1.0; additive changes only.
 */
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const invLerp = (a, b, v) => (b === a ? 0 : (v - a) / (b - a));
/** map(v, a0, a1, b0, b1, clamped = true) */
export const map = (v, a0, a1, b0, b1, c = true) => {
  const t = invLerp(a0, a1, v);
  return lerp(b0, b1, c ? clamp(t) : t);
};
/** sub(p, a, b): the 0..1 progress of p through the window [a, b]. */
export const sub = (p, a, b) => clamp(invLerp(a, b, p));

/** cubic-bezier(x1, y1, x2, y2) easing, Newton plus bisection. */
export function bezier(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (t) => ((ax * t + bx) * t + cx) * t;
  const sy = (t) => ((ay * t + by) * t + cy) * t;
  const dx = (t) => (3 * ax * t + 2 * bx) * t + cx;
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i++) {
      const e = sx(t) - x, d = dx(t);
      if (Math.abs(e) < 1e-5) return sy(t);
      if (Math.abs(d) < 1e-6) break;
      t -= e / d;
    }
    let lo = 0, hi = 1;
    t = x;
    for (let i = 0; i < 20; i++) {
      const v = sx(t);
      if (Math.abs(v - x) < 1e-5) break;
      if (v < x) lo = t; else hi = t;
      t = (lo + hi) / 2;
    }
    return sy(t);
  };
}

/** Easing functions. out / io match the CSS tokens --ease-out / --ease-io. */
export const ease = {
  linear: (t) => t,
  inQuad: (t) => t * t,
  outQuad: (t) => t * (2 - t),
  inOutQuad: (t) => (t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t),
  outCubic: (t) => 1 - (1 - t) ** 3,
  inOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
  outBack: (t) => 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2,
  out: bezier(0.2, 0.7, 0.2, 1),
  io: bezier(0.6, 0, 0.4, 1),
};

/** Frame-rate independent exponential smoothing. lambda ~ 1/s. */
export const damp = (a, b, lambda, dtMs) => lerp(a, b, 1 - Math.exp(-lambda * dtMs / 1000));

/** Spring presets from the bible (stiffness k, damping c, unit mass). */
export const SPRINGS = {
  polite: { k: 170, c: 26 },
  bouncy: { k: 300, c: 12 },
  heavy: { k: 90, c: 20 },
};

/**
 * spring(s, target, dtMs, opts): advances s = {x, v} toward target in place
 * (semi-implicit Euler, substepped at 8 ms). Returns s.x.
 */
export function spring(s, target, dtMs, o = SPRINGS.polite) {
  const k = o.k ?? 170, c = o.c ?? 26, m = o.m ?? 1;
  let left = Math.min(dtMs, 50) / 1000;
  while (left > 0) {
    const h = Math.min(left, 0.008);
    s.v += ((-k * (s.x - target) - c * s.v) / m) * h;
    s.x += s.v * h;
    left -= h;
  }
  return s.x;
}

/** String hash (FNV-1a, 32-bit). */
export function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Seeded PRNG (mulberry32). Returns () => [0, 1). */
export function makeRng(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function lattice(i, j, seed) {
  let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(seed, 2246822519);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const fade = (t) => t * t * (3 - 2 * t);

/** Smooth value noise in [-1, 1]. noise(x) or noise(x, y). */
export function noise(x, y = 0, seed = 0) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = fade(x - xi), yf = fade(y - yi);
  const a = lattice(xi, yi, seed), b = lattice(xi + 1, yi, seed);
  const c = lattice(xi, yi + 1, seed), d = lattice(xi + 1, yi + 1, seed);
  return lerp(lerp(a, b, xf), lerp(c, d, xf), yf) * 2 - 1;
}
