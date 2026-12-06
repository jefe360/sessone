/**
 * hud/counter · the height counter (Task 9). HUD contract v1.0 (bible 4.5).
 * Honest by construction: the pill shows formatLength(scrollY / 96) (96 CSS px = 1 in), and
 * counter.text always holds that honest string, whatever the pill is saying.
 * modes:
 *   hidden  nothing
 *   pill    honest value; in Act 1 it stays hidden until 1,440 px, then fades in with C01-01
 *   shiver  pill with a tremble (3 px or less, about 8 Hz) while Act 4 pleads
 *   float   the pill comes loose and drifts (Act 7); "I’d rather not say." and the light readout
 *   debris  this module hides its element; Act 8 draws the stand-in from counter.text / counter.in.
 *           Handover: the pill stays (honest) while Act 8's p is 0, since the stand-in lives in Act 8's
 *           sticky stage and is clipped until that stage pins; it goes, instantly, the frame p leaves 0.
 *   absurd  dream values held for each Act 9 beat (C09 table, read at mid-screen like Act 9’s scenes)
 *   honest  "Recalibrating...", turns back the right way up, then the "honest" tag (Act 10)
 *   final   honest until Act 11’s facts card, then "Nothing left to measure." and a fade, for good
 * Captions (captions.js; copy: docs/copy/counter-captions.md). Producer note 1 (2026-12-05):
 *   - Threshold captions are owned by their stretch of scroll. A part appears at its window’s start
 *     and fades once both its window (900 px) and 4 s on screen have passed, whichever is later.
 *     Time is counted only while the part is actually visible.
 *   - Parts play in order. When the next caption’s threshold arrives, the queue rule takes over
 *     (1.8 s minimum each, the rest of a caption compressed to 1.8 s a part), so nothing lags far.
 *   - A hold never crosses into another act or another counter mode; a jump clears everything.
 *   - Scrubbing back into a window restores that part; scrolling back above a caption drops it.
 *   - A "so far" line (none left since 2026-12-06; the mechanism stays) shows only while the pill agrees, is never
 *     held, and is skipped when the visitor is moving too fast to read it before it stops being true.
 *   - Act-driven lines (counter:say {text, ms, id?}) and the reverse set sit on top, timed.
 *   - Held lines (the Act 7 refusal, the Act 9 beats) sit underneath everything.
 * Layout: the pill and its caption stay inside the top 84 px band (plus the safe-area inset), with
 *   the motion toggle at the left. A long caption steps down a type size, then drops the pill’s tape
 *   icon to gain width; it never moves below the band. The How I measure panel (a tap) may.
 * The pill becomes a button (the How I measure panel) once Act 2’s footnote has been on screen.
 * Geometry: an act's top and height are solved from the runtime's own progress (p = (y - top) / (H - vh)
 *   at two positions inside the act), with the shells' built values as the fallback, so act-local
 *   beats (Acts 7, 9, 10) survive retuned heights. No layout reads, no document queries.
 * reads: counter.in, runtime.docPx, act11-personal-page.goodbyeP, act11-personal-page.quietP
 * writes: counter.text · listens: counter:say {text, ms <= 4000, id?}, counter:glitch {ms <= 600}
 * tiers: A, B, C identical (one small fixed element) · reduced: tremble, float, wobble and the
 *   turn become still states; captions fade without sliding; every string still appears
 */
import { THRESHOLDS, SPAN, HOLD_MS, EVENTS, NOMINAL, SHELLS, ACT7, ACT8, ACT9, ABSURD, ACT10, FINAL, REVERSE, PANEL, FOOTNOTE_Y, REVEAL_Y } from './captions.js';
import { IN_PER_NS, IN_PER_MILE, MOON_MILES } from './objects.js';

export const meta = { id: 'counter', css: true };

const MIN_SHOW = 1800, MAX_WAIT = 1500, MAX_PART = 4000, REV_GAP = 10000, JUMP = 4000, PANEL_MS = 10000;
const BAND = 72;          // 84 px band minus the mount's 12 px inset
const READ_CAP = 15000;   // a part read for 15 s while the visitor sits still is done until its window is left
const SOFAR_MIN = 0.6;    // seconds: a "so far" line the visitor would pass sooner than this is skipped
const SHOWN = new Set(['pill', 'shiver', 'float', 'absurd', 'honest', 'final']);
const TAPPABLE = new Set(['pill', 'shiver', 'float', 'absurd', 'honest']);
const TAPE = '<svg class="hc-tape" viewBox="0 0 24 14" width="24" height="14" aria-hidden="true" focusable="false">'
  + '<defs><clipPath id="hc-tape-clip"><rect x="11" y="7" width="13" height="5.5"/></clipPath></defs>'
  + '<rect class="hc-tape-band" x="10" y="7" width="13.5" height="5.5" rx="1"/>'
  + '<g clip-path="url(#hc-tape-clip)"><path class="hc-ticks" d="M12 7v3M14 7v1.6M16 7v3M18 7v1.6M20 7v3M22 7v1.6M24 7v3M26 7v1.6M28 7v3"/></g>'
  + '<rect class="hc-tape-case" x="1" y="1.5" width="11.5" height="11" rx="3.6"/>'
  + '<circle class="hc-tape-hub" cx="6.7" cy="7" r="2.1"/></svg>';
const RULER = (() => {
  let d = '';
  for (let i = 0; i <= 16; i++) {
    const x = 0.5 + i * 6;
    d += `M${x} 1v${i % 16 === 0 ? 9 : i % 8 === 0 ? 7 : i % 4 === 0 ? 5 : i % 2 === 0 ? 3.5 : 2.5}`;
  }
  return '<svg class="hc-ruler" viewBox="0 0 108 16" width="108" height="16" aria-hidden="true" focusable="false">'
    + `<path d="${d}"/><text x="0" y="15.5">0</text><text x="97" y="15.5" text-anchor="end">1 in</text></svg>`;
})();

let S = null;

const APOS = String.fromCharCode(39);
const norm = (s) => String(s || '').replace(/[‘’]/g, APOS).replace(/\s+/g, ' ').trim().toLowerCase();
const actNo = (id) => parseInt(String(id || '').slice(3, 5), 10) || 0;
const clamp01 = (v) => Math.min(1, Math.max(0, v));

function h(tag, cls, attrs) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]);
  return e;
}

/** Caption text into a node; every occurrence of the counted word gets its own marker span (ledger rule 1). */
function paint(node, text) {
  if (node.__t === text) return;
  node.__t = text;
  node.textContent = '';
  const bits = text.split(/\b(please)\b/i);
  for (let i = 0; i < bits.length; i++) {
    if (i % 2) {
      const s = document.createElement('span');
      s.dataset.please = '';
      s.textContent = bits[i];
      node.appendChild(s);
    } else if (bits[i]) node.appendChild(document.createTextNode(bits[i]));
  }
}
function setText(node, text) { if (node.__t !== text) { node.__t = text; node.textContent = text; } }
function setCls(node, cls, on) { if (node.classList.contains(cls) !== !!on) node.classList.toggle(cls, !!on); }
function setAttr(node, k, v) { if (node.getAttribute(k) !== v) node.setAttribute(k, v); }

export async function init(root, ctx) {
  S = {
    root, mode: 'hidden', prevMode: 'hidden', entered: false, prevY: null, modeAt: 0,
    D: null, done: '', cur: null, pend: null, revAt: -1e9, revActs: new Set(),
    tapOK: false, open: false, openAt: 0, openY: 0, panelMode: '',
    refuseL: Infinity, lightL: Infinity, lightSaid: false, slotSeen: 0, rewardsUntil: -1, glitchUntil: -1,
    bye: null, honest: '', tf: '', ticks: '', say_: 'b', lastSay: '', fitKey: '',
    geo: {}, geoV: 0, seen: new Set(), learn: { id: '', y: 0, p: 0, vh: 0 }, items: null, itemsKey: '',
    tuesday: new Date().getDay() === 2,
  };
  const wrap = h('div', 'hc', { 'aria-live': 'off', role: 'group', 'aria-label': 'Height counter' });
  const move = h('div', 'hc-move');
  const tag = h('span', 'hc-tag');
  tag.textContent = ACT10.tag;
  tag.hidden = true;
  const pill = h('button', 'hc-pill', { type: 'button', 'aria-expanded': 'false', 'aria-controls': 'hc-panel', 'aria-disabled': 'true', tabindex: '-1' });
  pill.innerHTML = TAPE + '<span class="u-sr">Distance scrolled: </span><span class="hc-col"><span class="hc-v"></span><span class="hc-ns" hidden></span></span>';
  move.append(tag, pill);
  const say = h('p', 'hc-say');
  say.hidden = true;
  const panel = h('div', 'hc-panel', { id: 'hc-panel', role: 'note', 'aria-label': 'How I measure' });
  panel.hidden = true;
  panel.innerHTML = RULER + '<div class="hc-panel-text"></div>';
  wrap.append(say, move, panel);
  root.appendChild(wrap);
  Object.assign(S, {
    wrap, move, tag, pill, say, panel, v: pill.querySelector('.hc-v'), ns: pill.querySelector('.hc-ns'),
    ticksEl: pill.querySelector('.hc-ticks'), panelText: panel.querySelector('.hc-panel-text'),
  });
  ctx.listen(pill, 'click', () => {
    if (!wrap.classList.contains('is-tap')) return;
    if (S.open) closePanel(); else openPanel(ctx);
  });
  ctx.listen(document, 'pointerdown', (e) => { if (S.open && !wrap.contains(e.target)) closePanel(); }, { capture: true, passive: true });
  ctx.listen(document, 'keydown', (e) => { if (S.open && e.key === 'Escape') closePanel(); });
  ctx.bus.on('counter:say', (d) => onSay(d, ctx));
  ctx.bus.on('counter:glitch', (d) => { S.glitchUntil = ctx.frame.time + Math.min(600, Math.max(0, +(d && d.ms) || 300)); });
}

export function setMode(m) {
  if (!S || m === S.mode) return;
  S.prevMode = S.mode;
  S.mode = m;
  S.entered = true;
}

/* ---------- geometry, solved from the runtime's progress (no layout reads) ---------- */
function geoOf(id) {
  return S.geo[id] || (SHELLS[id] ? { top: SHELLS[id][0], h: SHELLS[id][1] } : null);
}
function setGeo(id, top, h) {
  const g = S.geo[id];
  if (g && Math.abs(g.top - top) < 1 && Math.abs(g.h - h) < 1) return;
  S.geo[id] = { top, h };
  S.geoV++;
}
/** p = (y - top) / (H - vh) for the current act; two samples inside it give top and H exactly. */
function learn(f, vh) {
  const L = S.learn, id = f.act;
  if (id && L.id === id && L.vh === vh && f.p > 0 && f.p < 1 && L.p > 0 && L.p < 1 && Math.abs(f.p - L.p) > 1e-5) {
    const span = (f.y - L.y) / (f.p - L.p);
    if (span > 0) setGeo(id, f.y - f.p * span, span + vh);
  }
  L.id = id; L.y = f.y; L.p = f.p; L.vh = vh;
}
/** Document y of an act-local position given in the copy's nominal px for that act. */
function at(id, local) {
  const g = geoOf(id);
  if (!g) return null;
  return g.top + local * (NOMINAL[id] ? g.h / NOMINAL[id] : 1);
}
/** The copy's nominal act-local px for a document y. */
function localOf(id, y) {
  const g = geoOf(id);
  if (!g) return null;
  return (y - g.top) * (NOMINAL[id] ? NOMINAL[id] / g.h : 1);
}

/* ---------- threshold captions: windows ---------- */
function items(ctx) {
  const doc = ctx.frame.docPx || ctx.state.get('runtime.docPx') || 0, vh = ctx.viewport.h || 844;
  const key = doc + '|' + vh + '|' + S.geoV;
  if (S.items && S.itemsKey === key) return S.items;
  const list = [];
  for (const t of THRESHOLDS) {
    let px = t.px, lim = Infinity;
    if (t.live === 'half') px = Math.round(doc / 2);
    if (t.at) {
      const g = geoOf(t.at[0]);
      if (!g) continue;
      px = t.at[1] === 'enter' ? g.top - vh / 2 : at(t.at[0], t.at[1]);
      if (t.to != null) lim = at(t.at[0], t.to);
    }
    if (!(px >= 0)) continue;
    list.push({ t, px, lim });
  }
  list.sort((a, b) => a.px - b.px);
  list.forEach((e, i) => {
    e.next = i + 1 < list.length ? list[i + 1].px : Infinity;
    const stop = Math.min(e.next, e.lim);
    const fixed = e.t.parts.reduce((n, q) => n + (q.span || 0), 0);
    const free = e.t.parts.filter((q) => !q.span).length;
    const room = Math.max(0, stop - e.px - fixed);
    const each = free ? (e.lim < Infinity ? room / free : Math.min(SPAN, room / free)) : 0;
    let a = e.px;
    e.parts = e.t.parts.map((q, k) => {
      const from = a;
      a += q.span || each;
      return { key: e.t.id + ':' + k, text: q.text.replace('{length}', ctx.units.formatLength(e.px / 96)), from, to: a, sofar: !!q.sofar };
    });
    e.end = a;
  });
  S.itemsKey = key;
  return (S.items = list);
}
/** The caption that owns this position (the last threshold at or above it), and the part due: k = parts.length means past its end. */
const modeOK = (t) => t.mode === S.mode || !!(t.also && t.also.includes(S.mode));
function owner(y, list) {
  for (let i = list.length - 1; i >= 0; i--) {
    const e = list[i];
    if (e.px > y) continue;
    if (!modeOK(e.t)) return null;
    let k = 0;
    while (k < e.parts.length && y >= e.parts[k].to) k++;
    return { e, k };
  }
  return null;
}
/** One frame of the position-owned caption D (see header). Returns the part to show, or null. */
function stepWindow(y, prevY, covered, ctx) {
  const act = ctx.frame.actIndex, now = ctx.frame.time;
  const P = owner(y, items(ctx));
  const n = (e) => e.parts.length;
  let D = S.D;
  if (D && (y < D.e.px || !modeOK(D.e.t))) D = null;                   // scrolled back above it, or out of its mode
  if (D && covered && y >= D.e.parts[D.k].to) D.lapsed = true;                  // its window went by under a timed line
  if (D) {
    const q = D.e.parts[D.k], quick = q.sofar || D.lapsed;
    if (P && P.e === D.e) {
      D.dueAt = null;
      if (P.k < D.k) { D.k = P.k; D.shown = 0; D.lapsed = false; }             // scrubbed back into an earlier part
      else if (P.k > D.k && (quick || D.shown >= (act === D.act ? HOLD_MS : 0))) {
        D.k = quick ? P.k : D.k + 1;                                            // window passed and 4 s seen: next part
        D.shown = 0;
        D.lapsed = false;
        if (D.k >= n(D.e) || (!quick && y >= D.e.end + SPAN)) D = null;        // a window past the end: the rest is stale
      }
    } else if (P) {                                                             // the next caption is due: the queue rule
      if (D.dueAt == null) D.dueAt = now;
      const waited = now - D.dueAt >= MAX_WAIT;
      if (y - P.e.px > JUMP || y >= P.e.end + SPAN) D = null;                   // so far past it that it would be stale
      else if (P.k > 0 || quick || waited) D = { e: P.e, k: 0, shown: 0, act }; // a flick, or the newcomer waited 1.5 s
      else if (D.shown >= MIN_SHOW && D.k + 1 < n(D.e)) { D.k++; D.shown = 0; } // the rest of this one, compressed
      else if (D.shown >= MIN_SHOW) D = { e: P.e, k: 0, shown: 0, act };
    } else if (quick || D.shown >= HOLD_MS) D = null;
  }
  if (D && S.done === D.e.parts[D.k].key) D = null;
  if (!D && P && P.k < n(P.e)) {
    const down = prevY < P.e.px && y - prevY < JUMP, k = down ? 0 : P.k;        // crossed from above: from the top
    if (S.done !== P.e.parts[k].key && (down || !P.e.t.crossed || S.seen.has(P.e.t.id))) D = { e: P.e, k, shown: 0, act };
  }
  if (D && D.shown === 0 && D.e.parts[D.k].sofar) {                              // too fast to read while it is true
    const v = ctx.frame.velocity, left = D.e.parts[D.k].to - y;
    if (v > 0 && left / v < SOFAR_MIN) { D.k++; if (D.k >= n(D.e)) D = null; }
  }
  if (S.done && (!P || P.e.parts[Math.min(P.k, n(P.e) - 1)].key !== S.done)) S.done = '';
  if (D) S.seen.add(D.e.t.id);
  S.D = D;
  return D ? D.e.parts[D.k] : null;
}

/* ---------- timed captions: queue (display rules 2 to 4) ---------- */
function partMs(text, ms) {
  return Math.min(MAX_PART, ms || Math.max(2200, Math.min(MAX_PART, 1500 + text.length * 30)));
}
function queue(item, now) {
  item.at = now;
  item.i = 0;
  if (!S.cur && (item.id === 'reverse' || !windowFresh())) start(item, now); // a reverse line answers the crossing at once
  else S.pend = item; // a newer caption replaces any older one still waiting (rule 4: only the last)
}
/** A threshold caption on screen for under 1,800 ms holds off timed ones (rule 3), for 1,500 ms at most. */
function windowFresh() { return !!(S.D && S.D.shown > 0 && S.D.shown < MIN_SHOW); }
function start(item, now) {
  item.i = 0;
  item.start = now;
  item.anchor = undefined;
  S.cur = item;
}
function stepQueue(now) {
  const c = S.cur;
  if (!c) {
    if (S.pend && !(windowFresh() && now - S.pend.at < MAX_WAIT)) { start(S.pend, now); S.pend = null; }
    return;
  }
  const part = c.parts[c.i];
  const end = c.start + partMs(part.text, part.ms);
  const last = c.i === c.parts.length - 1;
  if (S.pend && last) {
    const p = S.pend;
    if (p.anchor === undefined) p.anchor = Math.max(p.at, c.start);
    if (now >= Math.min(c.start + MIN_SHOW, p.anchor + MAX_WAIT) || now >= end) { S.pend = null; start(p, now); }
    return;
  }
  if (now < end) return;
  if (!last) { c.i++; c.start = now; return; }
  S.cur = null;
}
function clearTimed() { S.cur = S.pend = null; }

/* ---------- events ---------- */
function onSay(d, ctx) {
  if (!d) return;
  const now = ctx.frame.time;
  const id = String(d.id || '');
  const t = norm(d.text);
  const y = ctx.frame.y;
  if (id === EVENTS.rewards.id || t.startsWith('scroll rewards')) {
    if (S.mode !== 'pill' && S.mode !== 'shiver') return;
    const ms = Math.min(MAX_PART, +d.ms || EVENTS.rewards.ms);
    S.rewardsUntil = now + ms;
    queue({ id: 'C05-01', parts: [{ text: EVENTS.rewards.say, ms }] }, now);
    return;
  }
  const l7 = localOf(ACT7.id, y);
  if (S.mode === 'float' && (id === EVENTS.refuse.id || /stop comparing|rather not say/.test(t))) { if (l7 != null) S.refuseL = Math.min(S.refuseL, l7); return; }
  if (S.mode === 'float' && (id === EVENTS.light.id || /light|nanosecond/.test(t))) { if (l7 != null) S.lightL = Math.min(S.lightL, l7); return; }
  const dream = EVENTS.dream.ids.includes(id) || /different dream/.test(t);
  if (!(d.text || dream) || !SHOWN.has(S.mode)) return;
  if (S.mode === 'final' && S.bye !== null) return;
  if (S.mode === 'pill' && y < REVEAL_Y) return; // Act 1 stays pristine above the first threshold
  const text = dream ? EVENTS.dream.say : String(d.text);
  const ms = Math.min(MAX_PART, Math.max(800, +d.ms || (dream ? EVENTS.dream.ms : 3000)));
  queue({ id: id || 'say', parts: [{ text, ms }] }, now);
}

/* ---------- reverse captions (section 6): upward crossings only ---------- */
function cross(prev, y, ctx) {
  const now = ctx.frame.time;
  if (y >= prev || prev - y > JUMP || !TAPPABLE.has(S.mode) || S.mode === 'absurd') return;
  if (now - S.revAt < REV_GAP) return;
  let msg = null, keep = false, any = false, below = 0;
  for (const px of [REVEAL_Y, 20736, 46656]) if (px <= prev && px > y) { msg = REVERSE[px]; keep = px === REVEAL_Y; below = px; }
  if (!msg) for (const e of items(ctx)) if (e.px <= prev && e.px > y) { any = true; below = Math.max(below, e.px); }
  if (!msg && any) {
    const P = owner(y, items(ctx));
    if (P && P.k < P.e.parts.length) return; // scrubbing back into a caption's window restores that caption instead
    const a = actNo(ctx.frame.act);
    if (S.revActs.has(a)) return;
    S.revActs.add(a);
    msg = REVERSE.other;
  }
  if (!msg) return;
  S.revAt = now;
  queue({ id: 'reverse', keep, below, parts: [{ text: msg }] }, now); // true only while still above that line
}

/* ---------- the panel ---------- */
function panelLines() { return PANEL[S.mode] || PANEL.pill; }
function openPanel(ctx) {
  S.open = true;
  S.openAt = ctx.frame.time;
  S.openY = ctx.frame.y;
  S.panelText.textContent = '';
  for (const line of panelLines()) { const p = document.createElement('p'); p.textContent = line; S.panelText.appendChild(p); }
  S.panelMode = S.mode;
  S.panel.hidden = false;
  S.pill.setAttribute('aria-expanded', 'true');
}
function closePanel() {
  if (!S || !S.open) return;
  S.open = false;
  S.panel.hidden = true;
  S.pill.setAttribute('aria-expanded', 'false');
}

/** Keep the caption inside the band: a size down, then the tape icon goes (layout reads on change only). */
function fitSay(text) {
  const key = text + '|' + S.mode + '|' + S.wrap.getAttribute('data-act');
  if (key === S.fitKey) return;
  S.fitKey = key;
  const w = S.wrap;
  w.classList.remove('is-tight', 'is-slim');
  if (S.say.offsetHeight <= BAND) return;
  w.classList.add('is-tight');
  if (S.say.offsetHeight <= BAND) return;
  w.classList.add('is-slim');
}

/* ---------- frame ---------- */
export function update(dt, ctx) {
  if (!S) return;
  const f = ctx.frame, now = f.time, y = f.y, p = f.p || 0, vh = ctx.viewport.h || 844;
  const reduced = ctx.motion === 'reduced';
  const inches = y / 96;
  const honest = ctx.units.formatLength(inches);
  if (honest !== S.honest) { S.honest = honest; ctx.state.set('counter.text', honest); }
  const a = actNo(f.act);
  learn(f, vh);

  if (S.entered) {
    S.entered = false;
    S.modeAt = now;
    const m = S.mode;
    // entering scrolling down: the act's top just crossed mid-screen, between last frame and this one.
    // The built value if it fits that bracket (exact), else the bracket's low end (a frame early, never late).
    const py = S.prevY;
    if (f.act && SHELLS[f.act] && !S.geo[f.act] && f.direction > 0 && p === 0 && py != null && y - py < JUMP) {
      const lo = py + vh / 2, hi = y + vh / 2, built = SHELLS[f.act][0];
      setGeo(f.act, built > lo && built <= hi ? built : lo + 0.5, geoOf(f.act).h);
    }
    if (m === 'hidden') { clearTimed(); closePanel(); }
    if (m === 'debris') closePanel();
    if (m === 'final') {
      clearTimed();
      closePanel();
      const gp = ctx.state.get('act11-personal-page.goodbyeP') ?? 0.4;
      S.bye = p >= gp ? -1e9 : null; // landing past the card: already gone, silently
    }
    if (m === 'absurd' && S.prevMode === 'honest' && f.direction < 0 && now - S.revAt >= REV_GAP) {
      S.revAt = now;
      queue({ id: 'reverse', parts: [{ text: REVERSE.dream }] }, now);
    }
    if (S.open && !TAPPABLE.has(m)) closePanel();
  }

  const prevY = S.prevY === null ? y : S.prevY; // the first frame lands silently (restored scroll, deep links)
  if (Math.abs(y - prevY) > JUMP) { clearTimed(); S.D = null; } // a jump: whatever was being said no longer fits
  if (y !== prevY) cross(prevY, y, ctx);
  if (!S.tapOK && (y + vh >= FOOTNOTE_Y || a >= 3)) S.tapOK = true;

  /* what the pill says, by mode */
  const m = S.mode;
  const handover = m === 'debris' && p <= 0 && y < (geoOf(ACT8)?.top ?? Infinity) - 0.5 && y >= REVEAL_Y; // Act 8's stage has not pinned yet
  let on = SHOWN.has(m) || handover, value = honest, slot = '', dim = false, ns = '', tag = false, look = '';
  let tx = 0, ty = 0, rot = 0, sc = 1, anim = false;
  const t = now / 1000;
  if (m === 'pill' || m === 'shiver') {
    on = y >= REVEAL_Y || !!(S.cur && S.cur.keep);
    if (ctx.frame.act !== 'act05-bargain') S.rewardsUntil = -1; // a jump out of Act 5 ends the rewards pill (Task 15)
    if (now < S.rewardsUntil) { value = EVENTS.rewards.pill.replace(': ', ':\n'); look = 'rewards'; } // two lines, same words
    if (m === 'shiver' && !reduced) {
      const k = Math.min(1, (now - S.modeAt) / 400);
      tx = 1.8 * k * ctx.util.noise(t * 8.5, 0.5);
      ty = 1.3 * k * ctx.util.noise(t * 8.5, 7.3);
      rot = 0.9 * k * ctx.util.noise(t * 6.2, 3.1);
      anim = true;
    }
  } else if (m === 'float') {
    const k = ctx.util.ease.out(Math.min(1, p / 0.12));
    if (reduced) { tx = -9 * k; ty = 7 * k; rot = -4 * k; } else {
      tx = k * (-10 + 12 * ctx.util.noise(t * 0.12, 1.7));
      ty = k * (8 + 9 * ctx.util.noise(t * 0.1, 4.2));
      rot = k * 6 * ctx.util.noise(t * 0.08, 9.9);
      anim = k > 0;
    }
    const l7 = localOf(ACT7.id, y) ?? 0;
    if (l7 >= Math.min(S.refuseL, ACT7.refuse + 200)) { slot = EVENTS.refuse.slot; dim = true; }
    if (l7 >= Math.min(S.lightL, ACT7.light + 200)) {
      ns = EVENTS.light.line.replace('{ns}', (inches / IN_PER_NS).toFixed(1));
      // C07-04's caption follows the refusal (copy order: 52 ft, "I'd rather not say", light): it waits
      // until the refusal has been the visible caption for MIN_SHOW (Integrator, Task 15)
      if (!S.lightSaid && (!slot || S.slotSeen >= MIN_SHOW)) { S.lightSaid = true; queue({ id: 'C07-04', parts: [{ text: EVENTS.light.say }] }, now); }
    }
  } else if (m === 'absurd') {
    const L = localOf(ACT9, y + vh / 2) ?? p * NOMINAL[ACT9];
    const beat = ABSURD.find((b) => L < b.to) || ABSURD[ABSURD.length - 1];
    value = beat.pill === '{moon}' ? ctx.units.formatMiles(MOON_MILES * IN_PER_MILE)
      : beat.pill === '{moon+1}' ? ctx.units.formatMiles((MOON_MILES + 1) * IN_PER_MILE) : beat.pill;
    slot = beat.tuesday && S.tuesday ? beat.tuesday : beat.say;
    look = 'absurd';
    rot = -3;
    if (!reduced) { rot += 2.5 * Math.sin(t * 1.14); ty = 2 * Math.sin(t * 1.57); anim = true; }
  } else if (m === 'honest') {
    const g = geoOf(ACT10.id), end = at(ACT10.id, ACT10.recal);
    if (g && y < end) {
      value = ACT10.pill;
      if (!reduced) {
        const k = ctx.util.ease.outBack(clamp01((y - (g.top - vh / 4)) / Math.max(1, end - (g.top - vh / 4))));
        rot = 180 * (1 - k);
        sc = 1 - 0.4 * Math.abs(Math.sin((rot * Math.PI) / 180)); // tucked in mid-turn, so the spin stays in the band
        ty = 6 * Math.sin(clamp01(1 - k) * Math.PI);
        anim = k < 1;
      }
    } else tag = true;
  } else if (m === 'final') {
    const gp = ctx.state.get('act11-personal-page.goodbyeP') ?? 0.4;
    const qp = ctx.state.get('act11-personal-page.quietP') ?? 0.62;
    if (S.bye === null && p >= gp) { S.bye = now; clearTimed(); }
    if (S.bye !== null) {
      if (now - S.bye < FINAL.holdMs && p < qp) { value = FINAL.say; look = 'bye'; } else on = false;
    }
  }
  if (now < S.glitchUntil) {
    look = look || 'glitch';
    if (!reduced) { tx += (ctx.util.rng() - 0.5) * 4; ty += (ctx.util.rng() - 0.5) * 2; anim = true; }
  }

  /* captions: timed on top, then the position-owned part, then the held slot */
  if (S.cur && S.cur.below && y >= S.cur.below) S.cur = null; // back down past it: no longer true
  if (S.pend && S.pend.below && y >= S.pend.below) S.pend = null;
  stepQueue(now);
  if (!on && S.cur && !S.cur.keep) clearTimed();
  const timed = S.cur ? S.cur.parts[S.cur.i].text : '';
  const part = on && SHOWN.has(m) && m !== 'final' ? stepWindow(y, prevY, !!timed, ctx) : (S.D = null);
  if (part && !timed && S.D) {
    S.D.shown += dt;
    if (S.D.shown > READ_CAP && !(f.velocity > 1 || f.velocity < -1)) { S.done = part.key; S.D = null; }
  }
  const held = part && S.D ? part.text : '';
  const caption = on ? timed || held || slot : '';
  if (caption && caption === slot && !timed && !held) S.slotSeen += dt;
  S.prevY = y;

  /* render (writes only on change) */
  const w = S.wrap;
  setCls(w, 'is-on', on);
  setCls(w, 'is-cut', (m === 'debris' && !handover) || m === 'hidden');
  setCls(w, 'is-bye', m === 'final' && S.bye !== null);
  setAttr(w, 'data-mode', m);
  setAttr(w, 'data-act', String(a));
  setAttr(w, 'data-look', look);
  setCls(w, 'is-glitch', now < S.glitchUntil);
  setCls(w, 'is-anim', anim);
  setCls(w, 'is-reduced', reduced);
  setText(S.v, value);
  setText(S.ns, ns);
  if (S.ns.hidden !== !ns) S.ns.hidden = !ns;
  if (S.tag.hidden !== !tag) S.tag.hidden = !tag;

  const tappable = on && S.tapOK && TAPPABLE.has(m) && look !== 'bye';
  setCls(w, 'is-tap', tappable);
  setAttr(S.pill, 'aria-disabled', tappable ? 'false' : 'true');
  setAttr(S.pill, 'tabindex', tappable ? '0' : '-1');
  if (S.open) {
    if (!tappable || now - S.openAt > PANEL_MS || Math.abs(y - S.openY) > vh) closePanel();
    else if (S.panelMode !== m) openPanel(ctx);
  }

  if (caption !== S.lastSay) {
    if (caption) {
      paint(S.say, caption);
      S.say.hidden = false;
      S.say.classList.remove('hc-say--' + S.say_);
      S.say_ = S.say_ === 'a' ? 'b' : 'a';
      S.say.classList.add('hc-say--' + S.say_);
      fitSay(caption);
    } else S.say.hidden = true;
    S.lastSay = caption;
  }
  setCls(S.say, 'is-slot', !!caption && !timed && !held && !!slot);
  setCls(S.say, 'is-dim', !!caption && !timed && !held && dim);

  const tf = tx || ty || rot || sc !== 1 ? `translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(3)})` : '';
  if (tf !== S.tf) { S.tf = tf; S.move.style.transform = tf; }
  if (on && S.ticksEl) {
    const shift = -((inches % 1) * 4);
    const ts = `translateX(${(Math.round(shift * 4) / 4).toFixed(2)}px)`;
    if (ts !== S.ticks) { S.ticks = ts; S.ticksEl.style.transform = ts; }
  }
}

export function onConfig() { if (S) S.tf = 'x'; }
export function onResize() { if (S) { closePanel(); S.geo = {}; S.geoV++; S.fitKey = ''; S.lastSay = null; } }

export function destroy() {
  if (!S) return;
  S.wrap.remove();
  S = null;
}
