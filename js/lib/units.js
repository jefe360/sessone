/**
 * units.js : US customary length formatting.
 * Basis: the CSS spec fixes 96 CSS px = exactly 1 in.
 * Frozen interface (plan "Shared interfaces"); additive changes only.
 *
 *   below 11.95 in        "4.5 in", "11 in"           (one decimal, ".0" dropped)
 *   11.95 in to < 1 mile  "1 ft 0 in", "12 ft 3 in"   (nearest inch, with carry)
 *   1 mile and up         formatMiles(): "1 mile", "1.2 miles", "238,855 miles"
 */
export const PX_PER_IN = 96;
export const IN_PER_FT = 12;
export const IN_PER_MILE = 63360;

export function pxToIn(px) {
  return px / PX_PER_IN;
}

function commas(n) {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function fin(x) {
  return Number.isFinite(x) ? x : 0;
}

export function formatMiles(inches) {
  inches = fin(inches);
  if (inches < 0) return '-' + formatMiles(-inches);
  const miles = inches / IN_PER_MILE;
  let s;
  const r1 = Math.round(miles * 10) / 10;
  if (r1 < 100) {
    s = r1 % 1 === 0 ? String(r1) : r1.toFixed(1);
  } else {
    s = commas(Math.round(miles));
  }
  return s + (s === '1' ? ' mile' : ' miles');
}

export function formatLength(inches) {
  inches = fin(inches);
  if (inches < 0) return '-' + formatLength(-inches);
  if (inches >= IN_PER_MILE) return formatMiles(inches);
  if (inches < 11.95) {
    const r = Math.round(inches * 10) / 10;
    return (r % 1 === 0 ? String(r) : r.toFixed(1)) + ' in';
  }
  const total = Math.round(inches);
  return Math.floor(total / IN_PER_FT) + ' ft ' + (total % IN_PER_FT) + ' in';
}

/** Convenience (additive): CSS px straight to a display string. */
export function formatPx(px) {
  return formatLength(pxToIn(px));
}
