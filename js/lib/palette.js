/**
 * palette.js : the bible's palette ladder (section 2.1) plus OKLab mixing.
 * Exposed to modules as ctx.palette. Frozen v1.0; additive changes only.
 * Keep PALETTES in step with css/tokens.css (--c-{key}-{role}, key lowercased).
 */
export const PALETTES = {
  S0: { bg: '#F4F7FB', ink: '#1A1F27', muted: '#5E6673', rule: '#DCE3EC', accent: '#2F5BD3', surface: '#FFFFFF', hl: '#FFE9A8' },
  S1: { bg: '#EDF2F9', ink: '#1A1F27', muted: '#5E6673', rule: '#D3DCE8', accent: '#2F5BD3', hl: '#FFE9A8', consent: '#2B2B2B' },
  S2: { bg: '#E5EDF8', ink: '#1C2230', muted: '#5B6577', rule: '#C9D6E8', accent: '#2F5BD3', teal: '#1C736B', amber: '#E8B04A' },
  S3: { bg: '#D9E5F7', ink: '#1B2333', muted: '#4A5874', rule: '#B9CCE8', accent: '#2747A8', hl: '#FFE066' },
  S4: { bg: '#FFF8E1', ink: '#111111', muted: '#5C5340', rule: '#111111', accent: '#00875A', coupon: '#FFD400', price: '#E0115F' },
  H: { bg: '#E6E2DA', ink: '#3A3631', muted: '#625D55', rule: '#CFC9BE', accent: '#6E685E' },
  S5: { bg: '#0F1426', ink: '#E6E4F0', muted: '#9095AD', rule: '#262C45', accent: '#D0A42C', star: '#FBF8F3' },
  S6: { bg: '#161616', ink: '#E6E4F0', muted: '#8C8C8C', rule: '#333333', accent: '#00E5FF', splitR: '#FF2E2E', splitC: '#00E5FF' },
  S7: { bg: '#9A968F', ink: '#111111', plate: '#FBF8F3', a1: '#FF4FD8', a2: '#3DF5A6', a3: '#FFE14D', a4: '#5B5BFF', a5: '#FF7A1A' },
  S8: { bg: '#F4F7FB', from: '#9A968F', ink: '#1A1F27', paper: '#FFFFFF' },
};

/** Seam states (bible 2.5): index i is the seam between act i and act i+1. */
export const SEAMS = [
  { at: 'start of 1', bg: '#F4F7FB', ink: '#1A1F27' },
  { at: '1 to 2', bg: '#F4F7FB', ink: '#1A1F27' },
  { at: '2 to 3', bg: '#EDF2F9', ink: '#1A1F27' },
  { at: '3 to 4', bg: '#E5EDF8', ink: '#1C2230' },
  { at: '4 to 5', bg: '#D9E5F7', ink: '#1B2333' },
  { at: '5 to 6', bg: '#FFF8E1', ink: '#111111' },
  { at: '6 to 7', bg: '#E6E2DA', ink: '#3A3631' },
  { at: '7 to 8', bg: '#0F1426', ink: '#E6E4F0' },
  { at: '8 to 9', bg: '#161616', ink: '#E6E4F0' },
  { at: '9 to 10', bg: '#9A968F', ink: '#111111' },
  { at: '10 to 11', bg: '#F4F7FB', ink: '#1A1F27' },
  { at: 'end of 11', bg: '#F4F7FB', ink: '#1A1F27' },
];

export function get(key, role) {
  return PALETTES[key]?.[role];
}

/** '#rgb' | '#rrggbb' | 'rgb(r, g, b)' -> [r, g, b] in 0..255 */
export function parse(c) {
  if (Array.isArray(c)) return c;
  c = String(c).trim();
  if (c[0] === '#') {
    let h = c.slice(1);
    if (h.length === 3) h = h.replace(/./g, '$&$&');
    const n = parseInt(h.slice(0, 6), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const m = c.match(/[\d.]+/g);
  return m ? m.slice(0, 3).map(Number) : [0, 0, 0];
}

const hex2 = (v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0');
export const toHex = ([r, g, b]) => '#' + hex2(r) + hex2(g) + hex2(b);

const toLin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toSrgb = (v) => 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.max(v, 0) ** (1 / 2.4) - 0.055);

export function toOklab(c) {
  const [r, g, b] = parse(c).map(toLin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

export function fromOklab([L, A, B]) {
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  return [
    toSrgb(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    toSrgb(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    toSrgb(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ];
}

/** OKLab mix of two colors, t in 0..1. Returns '#rrggbb'. */
export function mix(a, b, t) {
  const x = toOklab(a), y = toOklab(b);
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  return toHex(fromOklab([x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t]));
}

/** WCAG relative luminance, 0..1. */
export function lum(c) {
  const [r, g, b] = parse(c).map(toLin);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a, b) {
  const x = lum(a), y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
