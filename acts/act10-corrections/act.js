/**
 * act10-corrections · key S8 · decay 6-1 · 7,000px (the corrections box is pinned for about 5,800 px)
 * Morning. The background rises from #9A968F to #F4F7FB through the luminance governor; the dream's debris settles
 * into two piles (rest positions precomputed with physics.js, read-only) and fades with opacity only; the Act 1
 * palette and fonts come back one element at a time, staggered by p; the corrections advance through a ruled
 * newspaper box (each primary correction holds still for a share of the scroll weighted by its words); live values:
 * the Moon factor and the feet scrolled (units.js, scroll position), the exact factor tooltip, the local weekday.
 * Seams: p=0 is #9A968F with fantasy type on a plate and debris floating, slowing; p=1 is #F4F7FB, T0, nothing moving.
 * reads: none · writes: none · emits: egg:cue {id: 'thumb-correction'} (E23) once the wedge correction is in the box
 * tiers: A and B identical (16 debris pieces); C the same with 10 pieces
 * reduced: piles already swept and still, no drift, no settling; the restore log is static (every line); the box is
 *          pinned as in full motion and its column moves only with the visitor's own scrolling, never faster than it,
 *          holding still on each correction; colors still go through the governor
 */
import { createWorld } from '../../js/lib/physics.js';

export const meta = { id: 'act10-corrections', prefix: 'a10', ambient: true };

const WIDTH = { bubbles: 72, pop: 26, notes: 40, faq: 64, crumbs: 40, giraffe: 56, container: 124, trex: 124, moon: 50, sale: 54, bug: 34 };
const ROUND = { pop: 1, moon: 1, crumbs: 1, sale: 1 };
const LOG_AT = [140, 420, 1400, 2300, 3200, 4100, 5000];

let root, X, E, pieces, tags, logs, rets, words, map, live, cued, at, lastBg, lastPile, lastO, H, vh, vw, wedgeO;

export async function init(r, ctx) {
  root = r; X = ctx; pieces = []; map = []; live = { mf: '', ft: '', ex: '' }; cued = false; at = 0;
  lastBg = ''; lastPile = -1; lastO = ''; H = 7000; vh = 844; vw = 390; wedgeO = Infinity;
  const $ = (s) => root.querySelector(s), $$ = (s) => [...root.querySelectorAll(s)];
  E = {
    st: $('.a10-st'), db: $('.a10-db'), tg: $('.a10-tg'), log: $('.a10-log'), s2: $('.a10-s2'), box: $('.a10-box'),
    win: $('.a10-win'), col: $('.a10-col'), mf: $('.a10-mf'), ft: $('.a10-ft'), mi: $('.a10-mi'), wake: $('.a10-wake'),
    awake: $('.a10-awake'), rb: $('.a10-rb'), rr: $('.a10-rr'), wedge: $('.a10-wedge'),
  };
  try {
    const res = await fetch(ctx.url('debris.svg'));
    if (res.ok) root.insertAdjacentHTML('afterbegin', await res.text());
  } catch (e) { /* the debris is decoration */ }

  /* debris pieces */
  const rng = ctx.util.rng;
  $$('.a10-db > i').forEach((el, k) => {
    const u = el.dataset.u;
    if (u) {
      const sym = root.querySelector('#a10-' + u);
      el.insertAdjacentHTML('afterbegin', `<svg viewBox="${sym ? sym.getAttribute('viewBox') : '0 0 10 10'}"><use href="#a10-${u}"/></svg>`);
      el.style.width = (WIDTH[u] || 40) + 'px';
    }
    pieces.push({ el, k, pile: +el.dataset.p, round: !!ROUND[u], sx: rng(), sy: rng(), sa: (rng() - 0.5) * 1.6, ph: rng() * 6.283, rx: 0, ry: 0, ra: 0, w: 40, h: 40, last: '' });
  });
  tags = $$('.a10-tg p');
  logs = $$('.a10-log li');
  rets = $$('[data-r]').map((el) => ({ el, th: +el.dataset.r, on: null }));

  /* "Okay. I'm awake." arrives in fantasy and settles into T0 one word at a time */
  const ws = $('.a10-ws'), text = ws.textContent, sr = document.createElement('span');
  sr.className = 'u-sr';
  sr.textContent = text;
  ws.textContent = '';
  ws.append(sr);
  words = text.split(' ').map((w, i) => {
    const s = document.createElement('span');
    s.className = 'a10-w';
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = '<span class="a10-wf"></span><span class="a10-wr"></span>';
    s.firstChild.textContent = w;
    s.lastChild.textContent = w;
    if (i) ws.append(' ');
    ws.append(s);
    return { el: s, k: -1 };
  });

  /* live: the visitor's weekday, from the local clock only */
  const now = new Date();
  if (now.getDay() === 2) { $('.a10-day').hidden = true; $('.a10-tue').hidden = false; }
  else $('.a10-wd').textContent = now.toLocaleDateString('en-US', { weekday: 'long' });

  /* footnote marks outline their footnote for 1.2 s; the double dagger outlines the corrections to the corrections */
  for (const m of $$('.a10-m')) {
    let off = null;
    ctx.listen(m, 'click', () => {
      const t = root.querySelector('#' + m.dataset.f);
      if (!t) return;
      t.classList.add('is-hl');
      if (off) off();
      off = ctx.timers.after(1200, () => t.classList.remove('is-hl'));
    });
  }
  /* [Report an error]: four responses, then the cycle again. Nothing is collected or sent. */
  const L = E.rb.dataset.l.split('|');
  let n = 0;
  ctx.listen(E.rb, 'click', () => { E.rr.textContent = L[n++ % L.length]; });
  onResize(ctx);
}

/* ---------- geometry (layout reads live here and in init only) ---------- */
export function onResize(ctx) {
  X = ctx;
  H = root.offsetHeight || 7000;
  vh = ctx.viewport.h || 844;
  vw = ctx.viewport.w || 390;
  for (const p of pieces) { p.w = p.el.offsetWidth || 40; p.h = p.el.offsetHeight || 40; }
  restPiles();
  const wide = vw >= 900;
  tags.forEach((t) => { t.style.bottom = ''; });
  if (wide) {
    const c = [0, 0];
    for (const t of tags) { const pl = +t.dataset.p; t.style.bottom = 120 + c[pl] * 26 + 'px'; c[pl]++; }
  }
  E.wide = wide;
  buildMap();
}

function restPiles() {
  const wide = vw >= 900, pw = wide ? 220 : Math.max(120, Math.min(160, vw * 0.4)), lite = X.tier === 'C';
  for (const pile of [0, 1]) {
    const world = createWorld({ gravity: { x: 0, y: 2400 }, bounds: { w: pw, h: vh - (wide ? 0 : 30) }, seed: 11 + pile });
    const pairs = [];
    pieces.filter((p) => p.pile === pile).forEach((p, i) => {
      p.off = lite && i % 3 === 2;
      if (p.off) return;
      const x = Math.min(pw - p.w / 2, Math.max(p.w / 2, pw / 2 + (i % 2 ? -1 : 1) * ((i * 23) % 40)));
      const y = vh - 160 - i * 70;
      const o = { x, y, restitution: 0.05, friction: 0.9, angle: p.round ? 0 : ((i % 3) - 1) * 0.12 };
      const b = p.round ? world.addCircle({ ...o, r: Math.min(p.w, p.h) / 2 }) : world.addBox({ ...o, w: p.w, h: p.h });
      pairs.push([p, b]);
    });
    for (let s = 0; s < 700; s++) world.step(16.67);
    const x0 = pile ? (wide ? vw - pw - 40 : vw - pw) : wide ? 40 : 0;
    for (const [p, b] of pairs) { p.rx = x0 + b.x - p.w / 2; p.ry = b.y - p.h / 2; p.ra = b.angle; }
    if (world.destroy) world.destroy();
  }
  for (const p of pieces) { p.el.style.display = p.off ? 'none' : ''; p.last = ''; }
}

/** Column offset as a function of the pinned scroll: hold, move, hold, ... glide, end hold. */
function buildMap() {
  map = [];
  if (!E.col) return;
  const W = E.win.clientHeight, items = [...E.col.querySelectorAll('.a10-c')];
  const box = E.box.offsetHeight;
  E.pin0 = E.s2.offsetTop - (parseFloat(getComputedStyle(E.box).top) || 96);
  const S = Math.max(E.s2.offsetHeight - box, 800);
  const br = E.col.querySelector('.a10-bridge');
  const endO = Math.max(br.offsetTop + br.offsetHeight + 4 - W, 0);
  const O = items.map((el, i) => (i ? Math.max(0, el.offsetTop - W * 0.08) : 0));
  const wc = items.map((el) => el.firstElementChild.textContent.split(/\s+/).length);
  const m = 260, endHold = 460, glide = Math.max(endO - O[3], 0);
  let rate = 1, D = S - 3 * m - glide - endHold;
  if (D < 1400) { rate = Math.max(glide / Math.max(S - 3 * m - endHold - 1400, 300), 1); D = S - 3 * m - glide / rate - endHold; }
  const sumW = wc.reduce((a, b) => a + b, 0);
  let s = 0;
  const seg = (len, o0, o1, ease) => { map.push({ s0: s, s1: s + len, o0, o1, ease }); s += len; };
  for (let i = 0; i < 4; i++) {
    seg((D * wc[i]) / sumW, O[i], O[i], 0);
    if (i < 3) seg(m, O[i], O[i + 1], 1);
  }
  seg(glide / rate, O[3], endO, 0);
  seg(Math.max(S - s, 0), endO, endO, 0);
  wedgeO = E.wedge ? E.wedge.offsetTop - W * 0.6 : Infinity;
}

function colAt(s) {
  if (!map.length) return 0;
  if (s <= 0) return map[0].o0;
  for (const g of map) {
    if (s <= g.s1) {
      const t = g.s1 > g.s0 ? (s - g.s0) / (g.s1 - g.s0) : 1;
      return g.o0 + (g.o1 - g.o0) * (g.ease ? t * t * (3 - 2 * t) : t);
    }
  }
  return map[map.length - 1].o1;
}

function fmtFactor(f) {
  // whole millions round down ("roughly 16 million" stays put while the line is read; independent QA N5)
  if (f >= 1e7) return Math.floor(f / 1e6).toLocaleString('en-US') + ' million';
  if (f >= 1e6) return (f / 1e6).toFixed(1) + ' million';
  return (Math.round(f / 1000) * 1000).toLocaleString('en-US');
}

/* ---------- frame ---------- */
export function update(p, dt, ctx) {
  X = ctx;
  const U = ctx.util, sub = U.sub, reduced = ctx.motion === 'reduced';
  const yl = p * Math.max(H - vh, 1);
  at += (dt / 1000) * (1 - sub(yl, 0, 700));
  const t = at;

  /* morning: #9A968F to #F4F7FB through the governor */
  const bg = ctx.safe.mix('bg', '#9A968F', '#F4F7FB', U.ease.inOutQuad(sub(yl, 0, (H - vh) * 0.94)), dt);
  if (bg !== lastBg) { lastBg = bg; root.style.setProperty('--a10-bg', bg); }

  /* debris: scattered and floating (slowing) at p=0, settled into piles by ~900 px, faded by ~5,000 px */
  for (const pc of pieces) {
    if (pc.off) continue;
    const u = reduced ? 1 : U.ease.outCubic(sub(yl, 40 + pc.k * 28, 560 + pc.k * 28));
    const sx = 12 + pc.sx * (vw - 24 - pc.w), sy = 110 + pc.sy * Math.max(vh * 0.55 - pc.h, 40);
    const drift = (1 - u) * (reduced ? 0 : 1);
    const x = sx + (pc.rx - sx) * u + drift * 9 * Math.sin(t * 0.5 + pc.ph);
    const y = sy + (pc.ry - sy) * u + drift * 7 * Math.cos(t * 0.4 + pc.ph);
    const a = pc.sa + (pc.ra - pc.sa) * u + drift * 0.12 * Math.sin(t * 0.3 + pc.ph);
    const s = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${a.toFixed(3)}rad)`;
    if (s !== pc.last) { pc.last = s; pc.el.style.transform = s; }
  }
  const pileO = ctx.safe.lum('piles', 1 - sub(yl, 3600, 5000), dt, 0.35);
  if (Math.abs(pileO - lastPile) > 0.003) { lastPile = pileO; E.db.style.opacity = E.tg.style.opacity = pileO.toFixed(3); }
  /* one tag per pile at a time on a phone (all of them on a wide screen) */
  const ti = yl < 620 ? -1 : Math.min(4, Math.floor(sub(yl, 620, 4300) * 5));
  tags.forEach((tg, i) => { const on = E.wide ? yl >= 620 : i % 5 === ti; if (on !== tg.on) { tg.on = on; tg.classList.toggle('is-on', on); } });

  /* the restore log, one line at a time; it fades with the morning */
  let lastOn = -1;
  logs.forEach((li, i) => {
    const on = reduced || yl >= LOG_AT[i];
    if (on) lastOn = i;
    if (on !== li.on) { li.on = on; li.classList.toggle('is-on', on); }
  });
  logs.forEach((li, i) => { const c = i === lastOn; if (c !== li.cur) { li.cur = c; li.style.fontWeight = c ? '700' : ''; } });
  const lo = (1 - sub(yl, 5500, 6000)).toFixed(2);
  if (lo !== E.lo) { E.lo = lo; E.log.style.opacity = lo; }

  /* the awake line settles word by word; the note leaves with the fantasy */
  words.forEach((w, i) => {
    const k = +sub(yl, 30 + i * 80, 150 + i * 80).toFixed(3);
    if (k !== w.k) { w.k = k; w.el.style.setProperty('--a10-k', k); }
  });
  const wk = (1 - words[words.length - 1].k).toFixed(3);
  if (wk !== E.wk) { E.wk = wk; E.wake.style.opacity = wk; }

  /* Act 1's palette and fonts return one element at a time */
  for (const r of rets) { const on = p >= r.th; if (on !== r.on) { r.on = on; r.el.classList.toggle('is-r', on); } }
  const ar = p >= 0.06;
  if (ar !== E.ar) { E.ar = ar; E.awake.classList.toggle('is-r', ar); }

  /* the column: a pure function of the scroll; it holds on each primary correction */
  const O = colAt(yl - E.pin0);
  const s = `translate3d(0,${(-O).toFixed(1)}px,0)`;
  if (s !== lastO) { lastO = s; E.col.style.transform = s; }
  if (!cued && O >= wedgeO && ctx.frame.direction > 0) { cued = true; ctx.bus.emit('egg:cue', { id: 'thumb-correction' }); }

  /* live: the Moon factor and the feet, from the scroll position at 96 px to the inch */
  const inches = ctx.units.pxToIn(Math.max(ctx.frame.y, 1));
  const f = ((+E.mi.dataset.mi) * ctx.units.IN_PER_MILE) / inches;
  const mf = fmtFactor(f);
  if (mf !== live.mf) { live.mf = mf; E.mf.textContent = mf; }
  const ft = String(Math.round(inches / ctx.units.IN_PER_FT));
  if (ft !== live.ft) { live.ft = ft; E.ft.textContent = ft; }
  const ex = Math.round(f / 1000);
  if (ex !== live.ex) { live.ex = ex; E.mf.title = E.mf.dataset.t.replace('{x}', Math.round(f).toLocaleString('en-US')); }
}

export function onConfig(ctx) {
  X = ctx;
  for (const p of pieces) p.last = '';
  lastO = '';
  onResize(ctx);
}

export function destroy() {
  root = E = X = null;
  pieces = tags = logs = rets = words = map = [];
}
