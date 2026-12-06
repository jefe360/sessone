/**
 * act06-please-hold · key H · decay 2 · 14,000px (one stage, pinned for the whole act)
 * Copy: docs/copy/act06-please-hold.md (Writer B, final). Every visible string lives in act.html;
 * JS writes only the queue number, which is a pure function of p.
 * The waiting room: one message at a time in a fixed slot, fades of 450 ms (time-smoothed, so a fast
 * flick still fades slowly), a ticket box counting down, silent drifting music notes (no audio, ever).
 * Act 5's stickers peel off and fall during the first 800 px; the SALE sticker stays, faded, "(ended)".
 * The palette moves from Act 5's cream to the hold beige through the luminance governor (0 to 1,200 px).
 * reads: none (listens to egg:hold {key} from the eggs module: 1 and 2 act like the on-screen buttons)
 * writes: act06-please-hold.notes, act06-please-hold.tint (visitor choices, memory only)
 * emits: none
 * tiers: A and B identical (10 notes, up to 30, every third titled); C: 5 notes, up to 15, titles on 3 only
 * reduced: notes drawn in place (no drift), Press 1 adds static notes, Press 2 recolors as a 450 ms fade,
 *   stickers fade out instead of falling, the dots of the ellipsis stay lit, and the first four track
 *   titles rest in the clear strip between the plant and the sticker (other titles stay hidden)
 * Track titles never sit on the room's text: they step aside from 8% to 74% of the screen and below 90%.
 */
export const meta = { id: 'act06-please-hold', prefix: 'a06', ambient: true };

const STK = [
  ['a', 0, 56, 8, 'r'], ['l', 15, 94, -6, 'y'], ['r', 14, 72, 7, 'g'], ['l', 35, 80, 5, 'r'], ['r', 32, 90, -5, 'y'],
  ['l', 55, 80, -7, 'y'], ['r', 50, 74, 6, 'r'], ['l', 74, 86, 4, 'g'], ['c', 87, 86, -3, 'y'], ['r', 65, 92, -7, 'r'],
];
const COL = { y: '#FFD400', r: '#E0115F', g: '#00875A' };
const QT = [[1500, '12'], [2000, '11'], [2700, '10'], [3300, '9'], [4300, '8'], [5300, '7'], [6300, '6'], [6900, '5'], [7300, '4'], [8500, '3'], [9500, '2'], [10500, '1'], [11200, 'conn'], [12200, 'you']];
const WAIT = [2600, 7300, 10500];
const LAD = [[0, 1700], [1700, 3400], [3400, 5100], [5100, 6800], [6800, 8500], [8500, 11200], [12200, 1e9]];
// message windows: [line starts..., end]
const MSG = [[500, 1000, 1560], [1560, 2560], [2600, 3260], [3300, 3500, 4050], [5800, 6000, 6200, 6600, 7150], [7300, 7550, 7800, 8550], [9600, 10450], [10500, 11150], [11200, 12150], [12200, 12450, 12700, 12950, 1e9]];
const REP = 12200;
const TINTS = ['#6E685E', '#7F8C7A', '#7D8796'];
const GLYPH = [
  '<ellipse cx="6" cy="18" rx="4.4" ry="3.1" transform="rotate(-22 6 18)"/><path d="M10 17.5V2" stroke="currentColor" stroke-width="1.4"/>',
  '<ellipse cx="6" cy="18" rx="4.4" ry="3.1" transform="rotate(-22 6 18)"/><path d="M10 17.5V2c0 4 6 5 5 10" fill="none" stroke="currentColor" stroke-width="1.4"/>',
  '<ellipse cx="4.5" cy="18" rx="4" ry="2.8" transform="rotate(-22 4.5 18)"/><ellipse cx="17" cy="16" rx="4" ry="2.8" transform="rotate(-22 17 16)"/><path d="M8.3 17.5V4M20.8 15.5V2M8.3 4l12.5-2.2v3L8.3 7z" stroke="currentColor" stroke-width="1.3"/>',
];

let root, ctx0, H, lastQ, F, els, notes, nclock, nAdded, tint, presses, titles, titleI, stk, govA, tips;

const $ = (s, r = root) => r.querySelector(s);
const $$ = (s, r = root) => [...r.querySelectorAll(s)];
const sty = (el, s) => { el.style.cssText += ';' + s; return el; };

function burst(color, seed, stroke = '#111') {
  const rng = ctx0.util.makeRng(seed);
  const n = 14 + Math.floor(rng() * 5);
  let pts = '';
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2 + rng() * 0.08;
    const r = i % 2 ? 40 + rng() * 3 : 50 + rng() * 3;
    pts += (Math.cos(a) * r).toFixed(1) + ',' + (Math.sin(a) * r).toFixed(1) + ' ';
  }
  return `<svg viewBox="-56 -56 112 112" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;z-index:-1;overflow:visible"><polygon points="${pts}" fill="${stroke}" transform="translate(4 5)"/><polygon points="${pts}" fill="${color}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/></svg>`;
}
function fitFs(s, txt, small) {
  const words = txt.split(' '), W = s * 0.66, Hh = s * (small ? 0.38 : 0.56);
  for (let fs = s * 0.22; fs > 6; fs -= 0.5) {
    const cw = fs * 0.7;
    let lines = 1, cur = 0, ok = true;
    for (const w of words) {
      const l = w.length * cw;
      if (l > W) { ok = false; break; }
      if (cur && cur + cw + l > W) { lines++; cur = l; } else cur += (cur ? cw : 0) + l;
    }
    if (ok && lines * fs <= Hh) return fs;
  }
  return 6;
}
/** Governed palette move: the luminance itself changes by at most 0.5 per second (bible 6.1 rule 3). */
function govMix(key, a, b, t, dt) {
  const P = ctx0.palette;
  const tab = govA[key] || (govA[key] = Array.from({ length: 33 }, (_, i) => P.lum(P.mix(a, b, i / 32))));
  const at = (x) => { const f = Math.min(31.999, Math.max(0, x * 32)), i = f | 0; return tab[i] + (tab[i + 1] - tab[i]) * (f - i); };
  const Y = ctx0.safe.lum(key, at(t), dt, 1);
  let lo = 0, hi = 1;
  const up = tab[32] > tab[0];
  for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if ((at(m) < Y) === up) lo = m; else hi = m; }
  return P.mix(a, b, (lo + hi) / 2);
}

function build(ctx) {
  // wall clock with no hands, the potted plant, the queue rope between two stanchions
  let ticks = '';
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); ticks += `M${(28 + c * 17).toFixed(1)} ${(28 + s * 17).toFixed(1)}L${(28 + c * (i % 3 ? 19 : 20.5)).toFixed(1)} ${(28 + s * (i % 3 ? 19 : 20.5)).toFixed(1)}`; }
  $('.a06-clock').innerHTML = `<svg viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="22" fill="#EDEAE4" stroke="currentColor" stroke-width="1.6"/><path d="${ticks}" stroke="currentColor" stroke-width="1.2"/><circle cx="28" cy="28" r="1.6" fill="currentColor"/></svg>`;
  $('.a06-plant').innerHTML = '<svg viewBox="0 0 64 80" aria-hidden="true"><g fill="#9AA191" stroke="#6E685E" stroke-width="1"><path d="M31 50C26 38 14 34 6 36c6 4 14 6 25 14z"/><path d="M33 50c3-14 14-22 24-21-5 5-13 9-24 21z"/><path d="M32 50c-6-14-5-30 2-42 4 12 3 28-2 42z"/><path d="M31 50c-9-8-22-6-27 0 9 1 18 0 27 0z" fill="#A9AF9F"/><path d="M33 50c8-7 20-8 27-3-9 2-18 3-27 3z" fill="#A9AF9F"/></g><path d="M14 50h36l-5 28H19z" fill="#D8D2C7" stroke="#6E685E" stroke-width="1.2"/><path d="M12 47h40v5H12z" fill="#CFC9BE" stroke="#6E685E" stroke-width="1.2"/></svg>';
  const post = (side) => `<svg viewBox="0 0 14 80" aria-hidden="true" style="position:absolute;top:0;${side}:0;width:14px;height:80px"><circle cx="7" cy="5" r="4.5" fill="#B8B1A5" stroke="#6E685E"/><path d="M5.5 9h3v62h-3z" fill="#CFC9BE" stroke="#6E685E" stroke-width=".8"/><ellipse cx="7" cy="74" rx="7" ry="3.4" fill="#B8B1A5" stroke="#6E685E" stroke-width=".8"/></svg>`;
  $('.a06-rope').insertAdjacentHTML('afterbegin', post('left') + post('right') + '<svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true" style="position:absolute;left:8px;right:8px;top:2px;width:auto;height:20px"><path d="M0 4Q50 14 100 4" fill="none" stroke="#CFC9BE" stroke-width="1" vector-effect="non-scaling-stroke"/></svg>');
  // Act 5's halftone dots and stickers, in the same places, ready to go
  els.half = document.createElement('div');
  sty(els.half, 'position:absolute;inset:0;background:radial-gradient(#1111111c 1px,transparent 1.4px) 0 0/13px 13px');
  $('.a06-st').prepend(els.half);
  const wall = $('.a06-wall');
  wall.insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 72 72" style="position:absolute;right:18px;top:78%;width:60px;height:60px" aria-hidden="true"><defs><radialGradient id="a06-g" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#8EC5FF"/><stop offset="1" stop-color="#2F5BD3"/></radialGradient></defs><g class="a06-av1"><circle cx="36" cy="36" r="36" fill="url(#a06-g)"/><text x="36" y="48" text-anchor="middle" font-size="34" fill="#fff" font-weight="700" font-family="ui-rounded,-apple-system,Segoe UI,Roboto,Arial,sans-serif">J</text></g><g class="a06-av2" opacity="0"><circle cx="36" cy="36" r="36" fill="#CFC9BE"/><text x="36" y="48" text-anchor="middle" font-size="34" fill="#6E685E" font-weight="700" font-family="ui-rounded,-apple-system,Segoe UI,Roboto,Arial,sans-serif">J</text></g></svg>');
  stk = $$('.a06-s', wall).map((el, k) => {
    const [side, top, s, rot, c] = STK[k];
    el.style.setProperty('--s', s + 'px');
    if (side === 'a') sty(el, 'right:2px;top:calc(78% - 24px)');
    else if (side === 'c') sty(el, `left:38%;top:${top}%`);
    else sty(el, `${side === 'l' ? 'left' : 'right'}:6px;top:${top}%`);
    const b = $('b', el);
    b.style.fontSize = fitFs(s, b.textContent, !!$('small', el)).toFixed(1) + 'px';
    if (c !== 'y') el.style.color = '#fff';
    el.insertAdjacentHTML('afterbegin', burst(COL[c], 40 + k));
    if (!k) {
      el.insertAdjacentHTML('afterbegin', burst('#DDD6CA', 41, '#8A8378'));
      const sm = $$('small', el);
      sty(sm[1], 'position:absolute;left:0;right:0;bottom:22%;opacity:0');
      els.sale = { el, faded: el.firstElementChild, bright: el.children[1], sm };
    }
    el.style.transform = `rotate(${rot}deg)`;
    return { el, k, rot };
  });
  els.av = [$('.a06-av1'), $('.a06-av2')];
  // the ladder line is aria-hidden until its final state, which is readable
  els.lad = $$('.a06-lad span');
  els.lad.forEach((s, i) => { if (i < els.lad.length - 1) s.setAttribute('aria-hidden', 'true'); });
  titles = $$('.a06-titles li').map((li) => li.textContent);
}

function addNote(i, ctx) {
  const rng = ctx.util.makeRng(500 + i);
  const w = ctx.viewport.w || 390;
  const side = rng() < 0.72;
  const x0 = side ? (rng() < 0.5 ? 8 + rng() * 70 : w - 96 + rng() * 60) : 40 + rng() * (w - 120);
  const n = { el: document.createElement('div'), x0, y0: rng() * 900, v: 8 + rng() * 10, amp: 6 + rng() * 8, per: 3000 + rng() * 3000, ph: rng() * 6.3, k: -1, t: null };
  n.el.className = 'a06-n';
  n.el.innerHTML = `<svg viewBox="0 0 22 22" aria-hidden="true"><g fill="currentColor">${GLYPH[i % 3]}</g></svg>`;
  const titled = i % 3 === 0 && (ctx.tier !== 'C' || i < 9);
  if (titled) { n.t = document.createElement('small'); n.el.append(n.t); n.slot = i / 3; }
  els.notes.append(n.el);
  notes.push(n);
}

function press(k, ctx) {
  const res = $$('.a06-res span');
  const show = (i) => res.forEach((s, j) => s.classList.toggle('on', i === j));
  const cap = ctx.tier === 'C' ? 15 : 30;
  if (k === '1') {
    presses.p1++;
    for (let j = 0; j < 4 && notes.length < cap; j++) { addNote(notes.length, ctx); nAdded++; }
    ctx.state.set('act06-please-hold.notes', nAdded);
    show(notes.length >= cap ? 3 : Math.min(presses.p1, 3) - 1);
  } else if (k === '2') {
    tint = (tint + 1) % 3;
    ctx.state.set('act06-please-hold.tint', tint);
    root.style.setProperty('--a06-note', TINTS[tint]);
    show(4 + ((tint + 2) % 3));
  } else if (k === '0') {
    presses.p0++;
    show(presses.p0 > 1 ? 8 : 7);
  }
}

function tip(btn, el, ctx) {
  ctx.listen(btn, 'click', () => {
    el.hidden = false;
    if (tips.get(el)) tips.get(el)();
    tips.set(el, ctx.timers.after(3000, () => { el.hidden = true; tips.delete(el); }));
  });
}

export async function init(r, ctx) {
  root = r; ctx0 = ctx;
  H = parseFloat(root.style.getPropertyValue('--h')) || 14000;
  lastQ = -1; nclock = 0; notes = []; govA = {}; titleI = 0; tips = new Map();
  presses = { p1: 0, p0: 0 };
  tint = ctx.state.get('act06-please-hold.tint') | 0;
  nAdded = ctx.state.get('act06-please-hold.notes') | 0;
  els = { notes: $('.a06-notes'), num: $('.a06-num'), yan: $$('.a06-yan span'), wait: $$('.a06-wait span'), dots: $$('.a06-dots i') };
  build(ctx);
  if (tint) root.style.setProperty('--a06-note', TINTS[tint]);
  const base = ctx.tier === 'C' ? 5 : 10, cap = ctx.tier === 'C' ? 15 : 30;
  for (let i = 0; i < Math.min(cap, base + nAdded); i++) addNote(i, ctx);
  // faders: [element, start, end, interactive]
  F = [];
  const fd = (el, a, b, inter, line) => F.push({ el, a, b, inter, line, o: -1 });
  fd($('.a06-status'), 200, 1e9); fd($('.a06-clock'), 380, 1e9); fd($('.a06-clockl'), 380, 1e9);
  fd($('.a06-rope'), 520, 1e9); fd($('.a06-rope p'), 520, 1e9); fd($('.a06-plant'), 680, 1e9); fd($('.a06-pot'), 680, 1e9);
  fd($('.a06-fact'), 2000, 6000); fd($('.a06-rec'), 6000, 10000); fd($('.a06-not'), 3900, 5000);
  fd($('.a06-tk'), 1500, 1e9); fd($('.a06-clockt'), 0, 1e9); fd($('.a06-plantt'), 0, 1e9);
  els.lad.forEach((s, i) => fd(s, Math.max(LAD[i][0], 300), LAD[i][1]));
  $$('.a06-m').forEach((m, i) => {
    const w = MSG[i], end = w[w.length - 1];
    fd(m, w[0], end, m.classList.contains('a06-wy'));
    const parts = [...m.children].filter((c) => !c.classList.contains('a06-res') && c.tagName !== 'BUTTON');
    if (w.length > 2) parts.forEach((p, j) => fd(p, w[p.tagName === 'DIV' ? 0 : Math.min(j, w.length - 2)], end, false, true));
  });
  for (const b of $$('.a06-b')) ctx.listen(b, 'click', () => press(b.dataset.k, ctx));
  ctx.bus.on('egg:hold', (d) => { if (d && (d.key === '1' || d.key === '2')) press(d.key, ctx); });
  tip($('.a06-clock'), $('.a06-clockt'), ctx);
  tip($('.a06-plant'), $('.a06-plantt'), ctx);
}

export function update(p, dt, ctx) {
  const h = ctx.viewport.h || 844, w = ctx.viewport.w || 390;
  const q = p * (H - h);
  const U = ctx.util, red = ctx.motion === 'reduced', jump = lastQ < 0 || Math.abs(q - lastQ) > 1500;
  // palette: the store's cream drains to the waiting room's beige (governed)
  const t = U.sub(q, 0, 1200);
  const bg = govMix('bg', '#FFF8E1', '#E6E2DA', t, dt);
  if (bg !== els.bg) { els.bg = bg; root.style.setProperty('--a06-bg', bg); root.style.setProperty('--a06-ink', ctx.palette.mix('#111111', '#3A3631', t)); }
  // faders: one message at a time, 450 ms fades even after a fast flick
  const step = dt / 450;
  for (const f of F) {
    const tgt = q >= f.a && q < f.b ? 1 : 0;
    const o = jump || f.o < 0 ? tgt : U.clamp(f.o + U.clamp(tgt - f.o, -step, step), 0, 1);
    if (o === f.o) continue;
    f.o = o;
    if (f.line) f.el.style.setProperty('--o', o.toFixed(3));
    else f.el.style.opacity = o.toFixed(3);
    if (f.inter) f.el.inert = o < 0.5;
  }
  if (q !== lastQ) {
    // ticket box: the queue counts down with p
    let num = '12';
    for (const [at, v] of QT) if (q >= at) num = els.num.dataset[v] || v;
    const serving = q >= REP;
    if (els.num.textContent !== num) els.num.textContent = num;
    if (els.yan[1].hidden === serving) { els.yan[0].hidden = serving; els.yan[1].hidden = !serving; }
    const wi = WAIT.filter((x) => q >= x).length;
    els.wait.forEach((s, i) => { s.hidden = i !== wi; });
    // Act 5's stickers peel and fall (fade in reduced motion); the SALE sticker stays and fades to beige
    for (const s of stk) {
      if (!s.k) continue;
      const a = 40 + s.k * 45, e = U.sub(q, a, a + 360);
      if (red) { s.el.style.opacity = (1 - e).toFixed(3); continue; }
      const lift = U.sub(e, 0, 0.3), fall = U.sub(e, 0.3, 1);
      const dir = s.rot >= 0 ? 1 : -1;
      const ry = ctx.tier === 'C' ? '' : ` perspective(500px) rotateY(${(dir * 55 * lift).toFixed(1)}deg)`;
      s.el.style.transform = `translate(${(dir * 30 * fall).toFixed(1)}px,${(fall * fall * (h + 260) - 10 * lift).toFixed(1)}px) rotate(${(s.rot + dir * (6 * lift + 70 * fall)).toFixed(1)}deg)${ry}`;
      s.el.style.visibility = e >= 1 ? 'hidden' : '';
    }
    els.half.style.opacity = (1 - U.sub(q, 0, 800)).toFixed(3);
    const f = U.sub(q, 100, 1100);
    els.sale.bright.style.opacity = (1 - f).toFixed(3);
    els.sale.el.style.color = f > 0.5 ? '#625D55' : '#fff';
    els.sale.sm[0].style.opacity = (1 - f).toFixed(3);
    els.sale.sm[1].style.opacity = f.toFixed(3);
    els.av[0].setAttribute('opacity', (1 - f).toFixed(3));
    els.av[1].setAttribute('opacity', f.toFixed(3));
  }
  // music notes: float upward at 8 to 18 px/s; they stop and fade where they are once the representative answers
  const stop = q >= REP;
  if (!red && !stop) nclock += dt;
  const room = U.sub(q, 300, 1200);
  const no = room * (stop ? 0.6 : 1);
  els.no = jump || els.no == null ? no : els.no + U.clamp(no - els.no, -step, step);
  els.notes.style.opacity = els.no.toFixed(3);
  const span = h + 60;
  for (const n of notes) {
    const d = (n.v * nclock) / 1000 + n.y0;
    const k = Math.floor(d / span);
    if (k !== n.k && n.t) { n.k = k; n.t.textContent = titles[titleI++ % titles.length]; }
    n.k = k;
    // reduced: the first four titled notes rest in the clear strip between the plant and the SALE sticker
    const strip = red && n.t && n.slot < 4;
    const y = strip ? h * (0.805 + 0.026 * n.slot) : red ? (n.y0 % (h - 120)) + 60 : h + 30 - (d - k * span);
    const x = strip ? 86 + 18 * (n.slot % 2) : Math.min(w - 24, n.x0 + (red ? 0 : n.amp * Math.sin((nclock / n.per) * 6.2832 + n.ph)));
    n.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
    // track titles step aside while their note crosses the room's text: status, ticket, messages, ladder,
    // rope (up to 74% of the screen) and the recording notice along the bottom edge (below 90%); the top
    // band is the HUD's (84 px), so titles show only in the clear strip between (Integrator, Task 15)
    if (n.t) {
      const l = !strip && n.x0 > w / 2;
      if (l !== n.l) { n.l = l; n.el.classList.toggle('is-l', l); }
      const mid = red ? !strip || q < 800 : y < h * 0.74 || y > h * 0.9;
      if (mid !== n.m) { n.m = mid; n.el.classList.toggle('is-m', mid); }
    }
  }
  // "Connecting you to a representative...": the dots arrive one per 600 ms, looping
  const nd = red ? 3 : Math.floor(ctx.frame.time / 600) % 4;
  if (nd !== els.nd) { els.nd = nd; els.dots.forEach((d, i) => d.style.setProperty('--o', i < nd ? 1 : 0)); }
  lastQ = q;
}

export function destroy() {
  root = ctx0 = els = notes = stk = F = null;
}

export function onConfig() { lastQ = -1; }
export function onResize() { lastQ = -1; }
