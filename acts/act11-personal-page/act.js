/**
 * act11-personal-page · key S0 · decay 0-0 · 5,000px (not pinned; normal flow, the visitor controls dwell)
 * The finale (docs/copy/act11-personal-page.md, locked). A pixel copy of Act 1: the thanks, the
 * three true facts in Act 1's About card, two screens of whitespace, then the final line in the
 * exact hero type, size and position, and the "↑ Jeff’s page" link to #top. Only the HUD moves
 * here (the tiny self-accepting banner, the counter’s goodbye); this act draws nothing that animates.
 * Live values, computed, never stored:
 *   Fact 1  runtime.docPx / 96 in, rounded to the nearest inch with carry, spelled out; the whale
 *           clause follows the length (NOAA: up to about 90 ft North Atlantic and Pacific, 110 ft Antarctic).
 *   Fact 3  runtime.pleaseTotal (the shells’ declared counts plus the counter’s export).
 * For the HUD it publishes two progress marks from its own layout (init and onResize only):
 *   goodbyeP  the facts card’s end has been on screen for about 1.5 s (500 px at 333 px/s)
 *   quietP    half a screen into the whitespace: the counter is gone, the banner will not start
 * reads: runtime.docPx, runtime.pleaseTotal
 * writes: act11-personal-page.goodbyeP, act11-personal-page.quietP · emits: none
 * tiers: A, B, C identical (static text) · reduced: identical (nothing moves)
 */
export const meta = { id: 'act11-personal-page', prefix: 'a11', ambient: false };

const WHALE_PX = { short: 86400, about: 103680, over: 126720 }; // 75 ft, 90 ft, 110 ft at 96 px/in
const SEEN_PX = 500;

let root = null;
let els = null;
let last = '';

/** "86 feet 10 inches", "1 foot 1 inch", "87 feet" (whole feet drop the inches). */
function lengthWords(docPx, d) {
  const total = Math.round(docPx / 96);
  const ft = Math.floor(total / 12), inch = total % 12;
  const feet = `${ft.toLocaleString('en-US')} ${ft === 1 ? d.ft1 : d.ft}`;
  return inch ? `${feet} ${inch} ${inch === 1 ? d.in1 : d.in}` : feet;
}
function whale(docPx, d) {
  if (docPx < WHALE_PX.short) return d.under;
  if (docPx < WHALE_PX.about) return d.short;
  if (docPx < WHALE_PX.over) return d.about;
  return d.over;
}

function fill(ctx) {
  if (!els) return;
  const docPx = ctx.state.get('runtime.docPx') || 0;
  const n = ctx.state.get('runtime.pleaseTotal');
  const key = docPx + '|' + n;
  if (key === last) return;
  last = key;
  els.len.textContent = lengthWords(docPx, els.len.dataset);
  els.whale.textContent = whale(docPx, els.whale.dataset);
  els.n.textContent = n == null ? '' : String(n);
}

function measure(ctx) {
  if (!els) return;
  const r = root.getBoundingClientRect();
  const vh = ctx.viewport.h || 844;
  const span = Math.max(1, r.height - vh);
  const cardEnd = els.card.getBoundingClientRect().bottom - r.top;
  const white = els.white.getBoundingClientRect().top - r.top;
  const clamp = (v) => Math.min(1, Math.max(0, v));
  ctx.state.set('act11-personal-page.goodbyeP', clamp((cardEnd + SEEN_PX - vh) / span));
  ctx.state.set('act11-personal-page.quietP', clamp((white + vh / 2) / span));
}

export async function init(r, ctx) {
  root = r;
  last = '';
  els = {
    len: root.querySelector('.a11-len'),
    whale: root.querySelector('.a11-whale'),
    n: root.querySelector('.a11-n'),
    card: root.querySelector('.a11-about'),
    white: root.querySelector('.a11-white'),
  };
  fill(ctx);
  measure(ctx);
  ctx.state.on('runtime.docPx', () => fill(ctx));
  ctx.state.on('runtime.pleaseTotal', () => fill(ctx));
}

/** Nothing moves. The text is static; live values change only when the runtime re-measures. */
export function update() {}

export function onResize(ctx) {
  fill(ctx);
  measure(ctx);
}

export function destroy() {
  root = null;
  els = null;
}
