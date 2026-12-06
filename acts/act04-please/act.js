/**
 * act04-please · key S3 · decay 3-4 · 10,000px (held, by sticky only: serif and cursive outfits together about 1,480 px;
 * "I have others." and the rack about 1,700 px; the thumb scene box about 5,900 px, in which the rack, the leaning J
 * and the Stop button take turns above the thumb lines. Beats are staggered so one is always mid-screen and no
 * screen is more than about a third empty, producer density rule)
 * Copy: docs/copy/act04-please.md (Writer B, final). Every string lives in act.html; 15 [data-please] markers
 * per the ledger in docs/copy/thumb-and-please.md (the whisper egg is deliberately unmarked).
 * A rapid flurry, each line in a new outfit: rounded, serif, real CSS cursive (trembling), caps, then mono.
 * Wobble grows from 1 to 4 degrees but settles to 2 degrees or less while a line sits in the reading band
 * (hold rule). The background blushes through the luminance governor. Copy stays out of the HUD band: a
 * sticky shelf of act paper covers the top 84 px plus the safe area and runs deep enough to carry the
 * fitting-room door sign, so passing lines slide under the door instead of colliding with it.
 * Thumb scene (one sticky 100svh box): the thumb lines sit low; above them the rack (its own held wrapper),
 * then the J leaning in (counter caption 04-08 lands here), then the Stop button slides in and the J
 * steps back. The thumb lines go quiet once the button has been pressed, so its replies have room.
 * reads: runtime.act, act04-please.stops · writes: act04-please.stops
 * emits: egg:cue {id: 'thumb'} while the thumb lines are held on screen
 * tiers: A and B identical; C drops the rack and button slide-ins (they fade instead) and the sparkle
 * reduced: no wobble, tremble or slip (lines keep a frozen tilt); rack, J and button fade in place instead of
 * sliding, rotating or scaling; tally strokes appear as states tied to p; the whisper, the reveal and the tap egg
 * still work
 */
export const meta = { id: 'act04-please', prefix: 'a04', ambient: false };

const ID = 'act04-please';
// Thumb scene, in px of scroll after the rack parks (P): the thumb lines, the J leaning in, the button sliding in.
const TH = [0, 230, 520], J_IN = 1850, S_IN = 4150; // J_IN was 2250: the rack hold is 400 px shorter (Task 15)
const AV = (id) => '<svg viewBox="0 0 72 72" width="100%" height="100%" aria-hidden="true"><defs><radialGradient id="' + id + '" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#8EC5FF"/><stop offset="1" style="stop-color:var(--a04-g2,#2F5BD3)"/></radialGradient></defs><circle cx="36" cy="36" r="36" fill="url(#' + id + ')"/><g fill="#23449E" style="opacity:var(--a04-bl,.3)"><ellipse cx="17" cy="46" rx="8" ry="5"/><ellipse cx="55" cy="46" rx="8" ry="5"/></g><text x="36" y="49" text-anchor="middle" font-size="34" fill="#FFF" font-family="ui-rounded,-apple-system,Segoe UI,Roboto,Arial,sans-serif" font-weight="700">J</text></svg>';
const HANGER = '<svg viewBox="0 0 42 26" aria-hidden="true"><path d="M17 5.5C17 3 18.8 1.5 21 1.5S25 3 25 5S23 8 21 9.5V12M21 12L3 23.5H39Z"/></svg>';
const ARROW = {
  up: '<svg viewBox="0 0 32 24" aria-hidden="true"><path d="M3 21C12 19 21 13 25 4M25 4l-6 2.5M25 4l1.5 6.5"/></svg>',
  upr: '<svg viewBox="0 0 32 24" aria-hidden="true"><path d="M3 21C14 21 22 16 26 5M26 5l-5.5 3M26 5l2 6"/></svg>',
  down: '<svg viewBox="0 0 32 24" aria-hidden="true"><path d="M4 3C14 4 22 9 25 20M25 20l-5.5-3M25 20l1.5-6.5"/></svg>',
};
const SPARK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5l2.4 7.6 7.6 2.9-7.6 2.6L12 22.5l-2.6-7.9L1.5 12l7.9-2.9z"/></svg>';

let root = null, els = null, geo = null, st = null, ro = null, vh = 844;
const sub = (v, a, b) => (v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a));

/* Opacity of a large element, governed (bible 6.1 rule 3; independent QA S4): it follows its scroll-driven
   target exactly while the scroll keeps one direction, but for a second after the target reverses it moves at
   the governor's rate (0.5 luminance per second over its contrast span), so shaking the scroll cannot flash it. */
function steady(s, t, dt, now, span) {
  if (s.o == null) { s.o = s.pt = t; s.dir = 0; s.rev = -1e9; return t; }
  const d = t > s.pt + 1e-4 ? 1 : t < s.pt - 1e-4 ? -1 : 0;
  if (d) { if (s.dir && d !== s.dir) s.rev = now; s.dir = d; }
  s.pt = t;
  if (now - s.rev < 1000) s.gov = true;
  if (!s.gov) return (s.o = t);
  const m = ((0.5 / span) * dt) / 1000;
  s.o += Math.max(-m, Math.min(m, t - s.o));
  if (now - s.rev >= 1000 && Math.abs(t - s.o) < 0.002) s.gov = false;
  return s.o;
}

function tallySvg() {
  let d = '';
  for (let b = 0; b < 3; b++) {
    const y = b * 38;
    for (let j = 0; j < 4; j++) {
      const x = 2.5 + j * 4.2;
      d += `<path pathLength="1" d="M${x} ${y + 3}L${(x + 0.7).toFixed(1)} ${y + 29}"/>`;
    }
    d += `<path pathLength="1" d="M0.5 ${y + 23}L17.5 ${y + 8}"/>`;
  }
  return `<svg viewBox="0 0 18 112" aria-hidden="true">${d}</svg>`;
}

/** Screen top of a sticky block (top T) inside a wrapper at act-y w with height wh. */
const held = (c, L) => Math.min(Math.max(c.w - L, c.T), c.w + c.wh - c.h - L);
/** Screen y of a measured point: { y } scrolls with the page, { c, off } rides a held block. */
const sy = (m, L) => (m.c ? held(m.c, L) + m.off : m.y - L);

/** Layout reads: only here (called from init, onResize and our own ResizeObserver). */
function measure() {
  const rr = root.getBoundingClientRect();
  if (!rr.height) return;
  const win = root.ownerDocument.defaultView;
  const holds = new Map();
  for (const w of root.querySelectorAll('.a04-hw, .a04-tw')) {
    const k = w.firstElementChild;
    holds.set(w, { w: w.offsetTop, wh: w.offsetHeight, h: k.offsetHeight, T: parseFloat(win.getComputedStyle(k).top) || 0, top: k.getBoundingClientRect().top });
  }
  // A point on an element: the held block it rides, or its act-y.
  const at = (el, frac = 0) => {
    const r = el.getBoundingClientRect(), w = el.closest('.a04-hw, .a04-tw'), y = r.top + r.height * frac;
    if (w) { const c = holds.get(w); return { c, off: y - c.top, h: r.height }; }
    return { y: y - rr.top, h: r.height };
  };
  const hv = vh, E = (root.offsetHeight || 10000) - hv;
  // When does a point cross the middle of the screen (screen y falls monotonically with L)?
  const cross = (m) => {
    let a = -hv, b = E + hv;
    for (let i = 0; i < 40; i++) { const c = (a + b) / 2; if (sy(m, c) > 0.5 * hv) a = c; else b = c; }
    return b;
  };
  const rack = holds.get(els.rk), box = holds.get(els.tw);
  geo = {
    H: root.offsetHeight || 10000, rack, box,
    P: rack.w - rack.T, // the rack parks
    lines: els.lines.map((el) => ({ el, ...at(el) })),
    marks: els.marks.map((el) => {
      const ri = els.rackMarks.indexOf(el);
      if (ri >= 0) return { ri, li: el.closest('li') };
      if (el.closest('.a04-tkb')) return { last: true };
      return { L: cross(at(el, 0.5)) };
    }),
    caps: at(els.caps).y,
    tr: els.tr.map((el) => at(el)),
    stop: { ...at(els.bw, 0.5) },
    thumb: at(els.thumb),
    // Each thumb line waits until the parked rack has cleared it (short screens), then fades in as staged.
    th: els.th.map((el, k) => {
      const top = at(el).off - 14, clear = rack.T + rack.h + 12 - top, rel = rack.w + rack.wh - rack.h - rack.T;
      return Math.max(rack.w - rack.T + TH[k] - 90, rack.w + rack.h + 12 - top, clear > 0 ? rel + clear : -1e9);
    }),
  };
  const b = els.btn.getBoundingClientRect(), bw = els.bw.getBoundingClientRect();
  geo.bx = bw.left - rr.left + bw.width / 2;
  geo.hw = b.width / 2;
  geo.hh = b.height / 2;
  // Hanger-tag threads: from the end of each line to the tag's punched hole.
  for (const beat of els.tagged) {
    const line = beat.querySelector('.a04-l'), tag = beat.querySelector('.a04-tag');
    const br = beat.getBoundingClientRect(), tr = tag.getBoundingClientRect();
    let x1, y1;
    if (line.tagName === 'P') {
      const rg = root.ownerDocument.createRange();
      rg.selectNodeContents(line);
      const rs = rg.getClientRects(), r = rs[rs.length - 1];
      x1 = r.right + 3 - br.left;
      y1 = r.top + r.height * 0.62 - br.top;
    } else {
      const r = line.getBoundingClientRect();
      x1 = r.right - 14 - br.left;
      y1 = r.bottom - 2 - br.top;
    }
    const x2 = tr.left + 11 - br.left, y2 = tr.top + 12 - br.top;
    let svg = beat.querySelector('.a04-thr');
    if (!svg) {
      beat.insertAdjacentHTML('afterbegin', '<svg class="a04-thr" aria-hidden="true"><path/></svg>');
      svg = beat.querySelector('.a04-thr');
    }
    const c1x = x1 + 14, c1y = y1 + 22, c2x = x2 + (x1 > x2 ? 26 : -26), c2y = y2 - 30;
    svg.firstChild.setAttribute('d', `M${x1.toFixed(1)} ${y1.toFixed(1)}C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`);
  }
}

/** The HUD shelf: a sticky band of act paper over the HUD zone (top 84 px plus the safe area), so copy slides under
 *  it. Act 4's band is deeper and carries the fitting-room door sign, so passing lines slide under the door too. */
function shelf(bgVar, px) {
  const d = root.ownerDocument, w = d.createElement('div'), sh = d.createElement('div');
  w.setAttribute('aria-hidden', 'true');
  w.dataset.shelf = '';
  w.style.cssText = 'position:absolute;inset:0;z-index:6;pointer-events:none';
  sh.style.cssText = `position:sticky;top:0;height:calc(${px}px + env(safe-area-inset-top));background:linear-gradient(var(${bgVar}) calc(100% - 22px),transparent)`;
  w.append(sh);
  root.append(w);
  return sh;
}

function setStops(ctx, n) {
  const labels = els.btn.dataset.l.split('|');
  els.btn.textContent = n === 0 ? els.label0 : n < 4 ? labels[0] : labels[1];
  els.resp.forEach((d, i) => { d.hidden = i !== Math.min(n, 4) - 1; });
}

const set = (el, k, v, key = k) => { if (st.css.get(el)?.[key] !== v) { (st.css.get(el) || st.css.set(el, {}).get(el))[key] = v; el.style.setProperty(k, v); } };

export async function init(r, ctx) {
  root = r;
  vh = ctx.viewport.h || 844;
  const $ = (s) => root.querySelector(s), $$ = (s) => [...root.querySelectorAll(s)];
  els = {
    lines: $$('.a04-l'), marks: $$('[data-please]'), rackMarks: $$('.a04-rack [data-please]'), th: $$('.a04-th'), thx: $$('.a04-yt, .a04-desk'),
    tr: $$('.a04-tr'), rack: $('.a04-rack'), rk: $('.a04-rk'), tw: $('.a04-tw'), box: $('.a04-box'), thumb: $('.a04-thumb'), stop: $('.a04-stop'),
    hg: $('.a04-hg'), caps: $('.a04-caps'), sorry: $('.a04-sorry'),
    tagged: $$('.a04-b[data-tag]'), tags: $$('.a04-tag'), btn: $('.a04-btn'), bw: $('.a04-bw'), resp: $$('.a04-resp > div'),
    av: $('.a04-av'), upset: $('.a04-upset'),
  };
  els.label0 = els.btn.textContent;
  shelf('--a04-bg', 176).append($('.a04-door'));
  st = {
    bg: '', ink: '', w: new Map(), tally: [], tx: new Map(), cued: false, rx: 1e9, hs: { x: 0, v: 0 },
    b: { x: 0, v: 0 }, by: { x: 0, v: 0 }, bt: [0, 0], bl: -1, L: 0, calm: false, ki: new Map(), css: new Map(), quiet: false, sl: {},
  };

  // Decoration.
  els.av.innerHTML = AV('a04-g');
  els.box.insertAdjacentHTML('afterbegin', `<span class="a04-lean" aria-hidden="true">${AV('a04-g2')}</span>`);
  els.lean = $('.a04-lean');
  $('.a04-tally').insertAdjacentHTML('afterbegin', tallySvg());
  els.strokes = $$('.a04-tally path');
  $('.a04-spk').innerHTML = SPARK;
  $('.a04-pn1').insertAdjacentHTML('afterbegin', ARROW.up);
  $('.a04-pn2').insertAdjacentHTML('beforeend', ARROW.upr);
  $('.a04-yt').insertAdjacentHTML('beforeend', ARROW.down);
  for (const li of $$('.a04-hg li')) li.insertAdjacentHTML('afterbegin', HANGER);

  // [Stop scrolling]: taps count (in memory), the button slips from an approaching pointer but stays tappable.
  setStops(ctx, ctx.state.get(ID + '.stops') || 0);
  ctx.listen(els.btn, 'click', () => {
    const n = (ctx.state.get(ID + '.stops') || 0) + 1;
    ctx.state.set(ID + '.stops', n);
    setStops(ctx, n);
  });
  const flee = (e, hold) => {
    if (!geo || ctx.motion === 'reduced') return;
    const dx = e.clientX - geo.bx, dy = e.clientY - sy(geo.stop, st.L);
    const ex = Math.max(Math.abs(dx) - geo.hw, 0), ey = Math.max(Math.abs(dy) - geo.hh, 0), dr = Math.hypot(ex, ey);
    const m = 24 * Math.min(Math.max((84 - dr) / 44, 0), 1) * Math.min(dr / 12, 1);
    const d = Math.hypot(dx, dy) || 1;
    st.bt = [(-dx / d) * m, (-dy / d) * m * 0.6];
    if (hold && m > 0) ctx.timers.after(700, () => { st.bt = [0, 0]; });
  };
  ctx.listen(root, 'pointermove', (e) => { if (e.pointerType === 'mouse') flee(e, false); }, { passive: true });
  ctx.listen(root, 'pointerdown', (e) => { if (e.pointerType !== 'mouse') flee(e, true); }, { passive: true });
  ctx.listen(root, 'pointerleave', () => { st.bt = [0, 0]; }, { passive: true });

  // Egg: the trembling "I'm not upset." straightens up for three seconds.
  ctx.listen(els.upset, 'click', () => {
    if (st.calm) return;
    st.calm = true;
    const [a, b] = els.upset.children;
    els.upset.classList.add('is-calm');
    a.hidden = true; b.hidden = false;
    ctx.timers.after(3000, () => { st.calm = false; els.upset.classList.remove('is-calm'); a.hidden = false; b.hidden = true; });
  });

  measure();
  // Re-measure once real layout exists (content-visibility can defer it while the act is far away).
  ro = new ResizeObserver(() => { if (root) measure(); });
  ro.observe(els.rack);
  ro.observe(els.stop);
}

export function update(p, dt, ctx) {
  if (!geo) return;
  const h = ctx.viewport.h, vw = ctx.viewport.w, E = geo.H - h, L = p * Math.max(E, 1);
  const still = ctx.motion === 'reduced', slide = !still && ctx.tier !== 'C', t = ctx.frame.time / 1000;
  const { P } = geo;
  st.L = L;

  // The blush: S2 to S3 by the first line, deeper while the caps-lock line is up, back to S3 by the exit.
  const t1 = sub(L, 0, 320);
  const capsIn = geo.caps - h, t2 = sub(L, capsIn + 60, capsIn + 300) * (1 - sub(L, E - 260, E - 40));
  const c1 = ctx.safe.mix('b1', '#E5EDF8', '#D9E5F7', t1, dt);
  const bg = ctx.safe.mix('b2', c1, '#C3D5F2', t2, dt);
  if (bg !== st.bg) { st.bg = bg; root.style.setProperty('--a04-bg', bg); }
  const ink = ctx.palette.mix('#1C2230', '#1B2333', t1);
  if (ink !== st.ink) { st.ink = ink; root.style.setProperty('--a04-ink', ink); }
  const bl = Math.round((0.3 + 0.7 * sub(L, 0, E)) * 50) / 50;
  if (bl !== st.bl) {
    st.bl = bl;
    for (const el of [els.av, els.lean]) {
      el.style.setProperty('--a04-bl', bl);
      el.style.setProperty('--a04-g2', ctx.palette.mix('#2F5BD3', '#2747A8', (bl - 0.3) * 0.7));
    }
  }

  // Wobble (1 to 4 degrees, 2 or less in the reading band); the ticket keeps its 2 degree tilt.
  const amp = 1 + 3 * p;
  geo.lines.forEach((ln, i) => {
    const y = sy(ln, L);
    if (y > h + 120 || y + ln.h < -120) return;
    const base = ln.el.classList.contains('a04-ticket') ? 2 : 0;
    const c = (y + ln.h / 2) / h, band = sub(c, 0.08, 0.24) * (1 - sub(c, 0.72, 0.9));
    const a = amp - (amp - Math.min(amp, 2)) * band;
    const w = still ? base + (i % 2 ? 1 : -1) * Math.min(amp, 2) * 0.5 : base + a * Math.sin((t * 2 * Math.PI) / (2.6 + ((i * 0.7) % 1.8)) + i * 1.7);
    const v = w.toFixed(2);
    if (st.w.get(ln.el) !== v) { st.w.set(ln.el, v); ln.el.style.setProperty('--a04-w', v + 'deg'); }
  });

  // Tremble: cursive only, value noise at about 8 Hz, 3 px or less.
  els.tr.forEach((el, i) => {
    const y = sy(geo.tr[i], L), on = !still && !(st.calm && el.parentNode === els.upset) && y < h && y > -80;
    const x = on ? (2.4 * ctx.util.noise(t * 8, i * 13.1)).toFixed(1) : '0';
    const yy = on ? (2.4 * ctx.util.noise(t * 8 + 41.7, i * 7.3)).toFixed(1) : '0';
    const k = x + yy;
    if (st.tx.get(el) !== k) { st.tx.set(el, k); el.style.setProperty('--a04-tx', x + 'px'); el.style.setProperty('--a04-ty', yy + 'px'); }
  });

  // Hanger tags swing a little on their threads.
  const sw = still ? '0deg' : (1.6 * Math.sin(t * 1.3)).toFixed(1) + 'deg';
  for (const g of els.tags) set(g, '--a04-s', sw);

  // The pencil tally: one stroke per please. In-flow and held lines count as they cross mid-screen, the rack's
  // seven one by one while it hangs, the ticket's just before p = 1.
  let prev = -1e9;
  geo.marks.forEach((m, i) => {
    // (Task 15: the rack's seven are counted 230 px apart while it hangs, so each counted hanger turns as you scroll)
    const at = m.last ? E - 40 : Math.min(Math.max(m.ri != null ? P - 260 + m.ri * 230 : m.L, prev + 30), E - 20);
    prev = at;
    const k = still ? (L >= at ? 1 : 0) : sub(L, at - 80, at);
    const v = Math.round(k * 50) / 50;
    if (st.tally[i] !== v) { st.tally[i] = v; els.strokes[i].style.strokeDashoffset = String(1 - v); }
    if (m.li) {
      // The counted accessory does a little turn on its hanger.
      const d = L - at, ki = still || d < -80 || d > 220 ? 0 : Math.round(7 * Math.sin(Math.min(1, (d + 80) / 300) * Math.PI * 2) * (1 - (d + 80) / 300) * 10) / 10;
      if (st.ki.get(m.li) !== ki) { st.ki.set(m.li, ki); m.li.style.setProperty('--a04-ki', ki + 'deg'); }
    }
  });

  // The accessories rack slides in from the right as it rises and settles before it parks; the hangers swing.
  const e = slide ? ctx.util.ease.out(sub(L, P - h + 200, P - 260)) : 1;
  const rx = (1 - e) * (vw + 40);
  if (st.rx < 1e8 && dt > 0 && slide) {
    const vx = ((rx - st.rx) / dt) * 1000;
    ctx.util.spring(st.hs, Math.max(-14, Math.min(14, vx * 0.006)), dt, ctx.util.SPRINGS.bouncy);
  } else st.hs.x = st.hs.v = 0;
  st.rx = rx;
  set(els.rack, '--a04-rx', Math.round(rx) + 'px');
  set(els.rack, 'opacity', String(slide ? 1 : Math.round(sub(L, P - h + 200, P - 260) * 100) / 100));
  set(els.hg, '--a04-hs', st.hs.x.toFixed(1) + 'deg');

  // Thumb. Buddy. Three lines low in the box, staggered, no wobble; they leave with the box, fading before they
  // reach the fitting-room door (or go quiet once the button has replies to show).
  const out = sub(sy(geo.thumb, L), 40, 220);
  els.th.forEach((el, k) => set(el, '--a04-o', String(Math.round(sub(L, geo.th[k], geo.th[k] + 150) * out * 100) / 100)));
  const ox = Math.round(sub(L, geo.th[2] + 90, geo.th[2] + 250) * out * 100) / 100;
  for (const el of els.thx) set(el, '--a04-o', String(ox));
  const quiet = ((ctx.state.get(ID + '.stops') || 0) > 0 || h < 760) && L > P + S_IN;
  if (quiet !== st.quiet) { st.quiet = quiet; els.thumb.classList.toggle('is-quiet', quiet); }
  const shown = sub(L, geo.th[0], geo.th[0] + 150) * out > 0.5 && !quiet;
  if (shown && !st.cued) { st.cued = true; ctx.bus.emit('egg:cue', { id: 'thumb' }); }
  if (!shown) st.cued = false;

  // The J leans in as the rack leaves, then steps back (smaller, up in the corner) when the button arrives.
  const jin = sub(L, P + J_IN - 150, P + J_IN + 200), jk = sub(L, P + S_IN - 100, P + S_IN + 200);
  if (still) {
    // Fades only: out, then back in at the smaller size (swapped while invisible) together with the button.
    const fo = sub(L, P + S_IN - 140, P + S_IN - 20), fi = sub(L, P + S_IN - 20, P + S_IN + 120);
    set(els.lean, '--a04-bo', String(Math.round(steady(st.sl, jin * (fi > 0 ? fi : 1 - fo), dt, ctx.frame.time, 0.5) * 100) / 100));
    set(els.lean, '--a04-ls', fi > 0 ? '.55' : '1');
    set(els.lean, '--a04-lr', '-12deg');
    set(els.lean, '--a04-lx', fi > 0 ? '-34px' : '0px');
  } else {
    const ej = ctx.util.ease.out(jin), ek = ctx.util.ease.inOutCubic(jk);
    // Integrator (Task 15): during the hold it keeps leaning in, slowly, with the scroll (the page never looks stuck)
    const cr = ctx.util.ease.inOutCubic(sub(L, P + J_IN + 200, P + S_IN - 100)) * (1 - ek);
    set(els.lean, '--a04-bo', String(Math.round(steady(st.sl, Math.min(1, jin * 2), dt, ctx.frame.time, 0.5) * 100) / 100));
    set(els.lean, '--a04-lx', Math.round((1 - ej) * 160 - 16 * cr - 34 * ek) + 'px');
    set(els.lean, '--a04-lr', (-12 - (1 - ej) * 24 + 9 * cr + 4 * ek).toFixed(1) + 'deg');
    set(els.lean, '--a04-ls', (1 - 0.45 * ek).toFixed(3));
  }

  // "I made you a button." slides in from the right (fades in when reduced or tier C).
  // (reduced: the button fades in while the J fades out, so the screen is never empty in between; Task 15)
  const si = still ? sub(L, P + S_IN - 140, P + S_IN) : sub(L, P + S_IN, P + S_IN + 300);
  set(els.stop, '--a04-sx', slide ? Math.round((1 - ctx.util.ease.out(si)) * (vw + 40)) + 'px' : '0px');
  set(els.stop, '--a04-sv', slide ? '1' : String(Math.round(si * 100) / 100));
  set(els.stop, 'visibility', si > 0 ? 'visible' : 'hidden');

  // The Stop button slips (spring) toward its flee target, at most 24 px.
  const [tx, ty] = still ? [0, 0] : st.bt;
  const bx = ctx.util.spring(st.b, tx, dt, ctx.util.SPRINGS.polite), by = ctx.util.spring(st.by, ty, dt, ctx.util.SPRINGS.polite);
  // While the scene holds, the button edges side to side as the scroll goes on (the thumb is coming near; Task 15)
  const ed = still ? 0 : 18 * Math.sin(Math.PI * 3 * sub(L, P + S_IN + 300, P + S_IN + 1500));
  set(els.btn, '--a04-bx', (bx + ed).toFixed(1) + 'px');
  set(els.btn, '--a04-by', by.toFixed(1) + 'px');

  // "(sorry. caps lock.)" arrives about 300 px after the caps line.
  set(els.sorry, '--a04-so', String(Math.round(sub(L, capsIn + 380, capsIn + 480) * 100) / 100));
}

export function onResize(ctx) {
  vh = ctx.viewport.h || vh;
  if (root) measure();
}

export function onConfig() {
  if (!st) return;
  st.w.clear(); st.tx.clear(); st.ki.clear(); st.css.clear(); st.tally = []; st.bl = -1; st.quiet = !st.quiet;
}

export function destroy() {
  ro?.disconnect();
  root = els = geo = st = ro = null;
}
