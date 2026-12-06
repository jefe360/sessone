/**
 * act08-structural-failure · key S6 · decay 7-8 · 10,000px (pinned 10,000)
 * Gravity takes over: debris (js/lib/physics.js) piles on the floor. Beats use L = p * 10,000.
 * reads: counter.px, counter.in, counter.text, cookie.choice · writes: act08-structural-failure.bugs,
 *   act08-structural-failure.said · emits: none
 * tiers: A up to 80 debris, dust, melt (feDisplacementMap, seed swap 10/s) on the 404 line; B 40, dust 40%;
 *   C 20, no dust. Debris capped at 24% of the stage. Labels: C 1-8, B 1-12, A all.
 * reduced: static pre-arranged pile (precomputed rest layout), 400 ms fades, no drag/tilt/dust; counter
 *   upside down from 1,500; letters heaped 3,050-3,350; banner already broken; bugs at rest.
 */
import { createWorld } from '../../js/lib/physics.js';

export const meta = { id: 'act08-structural-failure', prefix: 'a08', ambient: true };

const K = 'act08-structural-failure.', G = 2400, JUMP = 900, NS = 'http://www.w3.org/2000/svg';
const TI = { C: 0, B: 1, A: 2 }, LAB = [8, 12, 99];
const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const $ = (s) => R.querySelector(s), $$ = (s) => [...R.querySelectorAll(s)];

let R, S, FL, cx, W, FY, VH, world, lw, P, BP, B, LT, CTR, SLOT, SAY, BUG, BT, ban, dust, parts, turb;
let RH, S0, SHK, L1, PXT, BG, ready, force, gen, red, tier, lastL, lastCT, lastPx, said, drag, org, entered, lt, rng, presses, sayOff, slotOff, meltT, ls;

const use = (id, vb) => {
  const s = document.createElementNS(NS, 'svg');
  if (vb) s.setAttribute('viewBox', vb);
  s.setAttribute('aria-hidden', 'true');
  s.innerHTML = vb ? id : `<use href="#${id}"/>`;
  return s;
};

export async function init(root, ctx) {
  R = root; cx = ctx; S = $('.a08-st'); FL = $('.a08-fl'); SLOT = $('.a08-slot'); SAY = $('.a08-say');
  rng = ctx.util.rng; gen = 0; world = lw = dust = drag = null; parts = []; lastL = -1; lastCT = ''; lastPx = undefined;
  said = (ctx.state.get(K + 'said') || []).slice(); BT = (ctx.state.get(K + 'bugs') || []).slice();
  presses = { top: 0, shk: 0 }; entered = false; meltT = 0; ls = -1;
  ban = { on: false, body: null, el: $('.a08-ban') };
  SHK = $('.a08-shk'); L1 = $('.a08-l1'); PXT = $('.a08-px'); BG = '';
  try { // sprites, injected so <use> and CSS reach them
    const d = document.createElement('div');
    d.innerHTML = await (await fetch(ctx.url('sprites.svg'))).text();
    const sv = d.querySelector('svg');
    sv.setAttribute('aria-hidden', 'true');
    sv.style.cssText = 'position:absolute;width:0;height:0';
    S.prepend(sv);
    turb = sv.querySelector('feTurbulence');
    const bug = sv.querySelector('#a08-bug');
    BUG = $$('.a08-bugs i');
    for (const b of BUG) b.append(use(bug.innerHTML, bug.getAttribute('viewBox')));
  } catch (e) { BUG = $$('.a08-bugs i'); }
  for (const [s, id] of [['.a08-bub', 'a08-bub'], ['.a08-j', 'a08-av'], ['.a08-crk', 'a08-crack'], ['.a08-pot', 'a08-pot'], ['.a08-crd', 'a08-crd']]) for (const el of $$(s)) el.prepend(use(id));
  for (const h of $$('.a08-al h3')) h.prepend(use('a08-warn'));
  const als = $('.a08-als'), btn = als.dataset.btns.split('|'), HZ = (t) => `max(${t}%,calc(92px + env(safe-area-inset-top)))`;
  als.style.top = HZ(13);
  $$('.a08-als .a08-al').forEach((a, i) => {
    a.style.cssText = `top:${i * 8}px;left:${i * 8}px;right:${-i * 8}px`;
    const r = document.createElement('span');
    r.className = 'a08-ab'; r.setAttribute('aria-hidden', 'true');
    for (const t of btn) { const x = document.createElement('i'); x.textContent = t; r.append(x); }
    a.append(r);
  });
  // beats: data-w="in out [top%]"
  B = $$('[data-w]').map((el) => {
    const [a, b, t] = el.dataset.w.split(' ').map(Number);
    if (t) el.style.top = HZ(t);
    return { el, a, b: b || 3000, v: -1, tr: el.parentNode.classList.contains('a08-tr'), btn: !!el.querySelector('button') };
  });
  // pieces: data-p="at side tier flags" (side: l/r lane, h home, b banner)
  P = $$('[data-p]').map((el, i) => {
    const [at, side, t, ...f] = el.dataset.p.split(' ');
    const m = f.find((x) => x[0] === 'm');
    const p = { el, i, at: +at, side, t: TI[t], c: f.includes('c'), u: f.includes('u'), r: f.includes('r'), f: f.includes('f'), m: m ? +m.slice(1) : 1, on: false, body: null };
    if (el.dataset.tap) p.tap = el.dataset.tap;
    if (el.dataset.g) p.g = el.dataset.g.split('|');
    if (p.r) { const w = document.createElement('div'); w.className = 'a08-in'; w.append(...el.childNodes); el.append(w); p.in = w; }
    el._p = p;
    return p;
  }).sort((a, b) => a.at - b.at || a.i - b.i);
  CTR = $('.a08-ctr')._p;
  CTR.tpl = CTR.el.dataset.tpl; CTR.aria = CTR.el.dataset.aria; CTR.sr = $('.a08-csr');
  const c2 = CTR.el.dataset.c2.split('|');
  CTR.caps = [];
  for (let i = 0; i < c2.length; i += 2) CTR.caps.push([+c2[i], c2[i + 1]]);
  CTR.def = SLOT.textContent; SAY.before(SLOT);
  BP = P.filter((p) => p.side === 'b');
  for (const p of P) if (p.el.dataset.choice) p.ch = p.el.dataset.choice.split('|');
  LT = splitChars($('.a08-cl')).map((el) => ({ el, s: [{ x: 0, v: 0 }, { x: 0, v: 0 }, { x: 0, v: 0 }] }));
  lt = { on: false, settle: false };
  // controls
  const out = (b) => b.nextElementSibling, resp = (b, i) => { const r = b.dataset.r.split('|'); out(b).textContent = r[Math.min(i, r.length - 1)]; };
  const [bb, tb] = $$('.a08-b .a08-btn'), sb = $('.a08-shk');
  ctx.listen(bb, 'click', () => {
    resp(bb, BT.length < 3 ? BT.length : 3);
    if (BT.length < 3) { BT.push(cx.frame.time); cx.state.set(K + 'bugs', BT.slice()); }
  });
  ctx.listen(tb, 'click', () => resp(tb, presses.top++)); // moving 0 px is the joke: no ctx.nudge here
  ctx.listen(sb, 'click', () => { resp(sb, presses.shk++); if (!red && world) world.shake(760); });
  ctx.listen(S, 'pointerdown', pdown);
  ctx.listen(S, 'pointermove', pmove);
  for (const t of ['pointerup', 'pointercancel']) ctx.listen(S, t, pup);
  if (document.fonts) ctx.listen(document.fonts, 'loadingdone', () => build());
  config();
}

/* Split that keeps the guest-font span; the line keeps the sentence as aria-label. */
function splitChars(el) {
  const t = el.textContent.replace(/\s+/g, ' ').trim(), out = [];
  const walk = (n) => {
    for (const c of [...n.childNodes]) {
      if (c.nodeType !== 3) { walk(c); continue; }
      const f = document.createDocumentFragment();
      for (const w of c.textContent.split(/(\s+)/)) {
        if (!w) continue;
        if (/^\s/.test(w)) { f.append(' '); continue; }
        const ws = document.createElement('span');
        ws.className = 'u-w'; ws.setAttribute('aria-hidden', 'true');
        for (const ch of w) { const s = document.createElement('span'); s.className = 'u-c'; s.textContent = ch; ws.append(s); out.push(s); }
        f.append(ws);
      }
      c.replaceWith(f);
    }
  };
  walk(el);
  el.append(Object.assign(document.createElement('span'), { className: 'u-sr', textContent: t }));
  return out;
}

function config() {
  tier = TI[cx.tier] ?? 2;
  red = cx.motion === 'reduced';
  for (const i of $$('.a08-pl i[data-n]')) i.hidden = +i.dataset.n > LAB[tier];
  build();
}

/* Geometry, worlds, rest layout. Layout reads only here (init, resize, config). */
function build() {
  if (!R) return;
  gen++; ready = false; force = true;
  for (const p of P) off(p);
  banReset();
  for (const b of B) { b.el.style.transform = ''; b.v = -1; }
  for (const q of LT) { q.el.style.transform = ''; q.b = null; }
  lt.on = lt.settle = false; lw = null;
  W = S.clientWidth; FY = FL.offsetTop; VH = cx.viewport.h; RH = R.offsetHeight; S0 = cl(W / 520, 0.7, 1);
  $('.a08-pl').style.setProperty('--a08-s', S0);
  const sr = S.getBoundingClientRect();
  for (const p of P) {
    p.el.style.transform = '';
    const r = p.el.getBoundingClientRect();
    p.w = r.width; p.h = r.height; p.hx = r.left - sr.left + p.w / 2; p.hy = r.top - sr.top + p.h / 2;
    p.sc = p.el.classList.contains('a08-al') ? 0.34 : p.r ? 1 : S0;
    if (!p.lab && p.el.querySelector('i[data-n]')) {
      const cs = getComputedStyle(p.el), lb = p.el.querySelector('i');
      if (!/rgba\(0, 0, 0, 0\)|transparent/.test(cs.backgroundColor)) { lb.style.background = cs.backgroundColor; lb.style.color = cs.color; }
      p.lab = 1;
    }
  }
  // area budget: drop the lowest-priority pieces first
  let area = 0;
  for (const p of P) { p.inc = p.t <= tier; if (p.inc) area += p.w * p.h * p.sc * p.sc; }
  for (const p of [...P].sort((a, b) => b.t - a.t || (b.side === 'b') - (a.side === 'b') || b.i - a.i)) {
    if (area < 0.22 * W * FY) break;
    if (p.inc && !p.r && !p.tap && !p.g && p.side !== 'h') { p.inc = false; area -= p.w * p.h * p.sc * p.sc; }
  }
  // counter: monospace, so width = f(text)
  const sp = CTR.el.querySelector('span'), t0 = sp.textContent;
  sp.textContent = '0'; const w1 = CTR.el.offsetWidth; sp.textContent = '00';
  CTR.cw = CTR.el.offsetWidth - w1; CTR.pad = w1 - CTR.cw; sp.textContent = t0; lastCT = '';
  // banner pieces start assembled (flow layout)
  ban.w = Math.min(W * 0.86, 336);
  let x = 0, y = 0, rh = 0;
  const f = BP.filter((p) => p.f && p.inc), mw = ban.w - 24;
  for (const p of f) { if (x && x + p.w > mw) { x = 0; y += rh + 4; rh = 0; } p.ax = x; p.ay = y; x += p.w + 4; rh = Math.max(rh, p.h); }
  ban.h = y + rh + 24;
  for (const p of f) p.asm = [12 + p.ax + p.w / 2 - ban.w / 2, 12 + p.ay + p.h / 2 - ban.h / 2];
  ban.el.style.width = ban.w + 'px'; ban.el.style.height = ban.h + 'px';
  for (const q of LT) {
    const r = q.el.getBoundingClientRect();
    q.w = r.width; q.h = r.height; q.hx = r.left - sr.left + q.w / 2; q.hy = r.top - sr.top + q.h / 2;
  }
  const n = LT.length;
  LT.forEach((q, i) => { q.heap = [W / 2 + (i - n / 2) * q.w * 0.62 + (rng() - 0.5) * 8, FY - q.h * (0.5 + (i % 3) * 0.55), (rng() - 0.5) * 1.6]; });
  for (const t of $$('.a08-th')) t.style.top = +t.dataset.at + VH - 30 + 'px';
  world = createWorld({ gravity: { x: 0, y: G }, bounds: { w: W, h: FY }, seed: 8 });
  ramps(world);
  if (dust) { dust.destroy(); dust = null; }
  if (!red && tier) dust = cx.canvas.create({ parent: $('.a08-dz'), dprCap: 1.5, alpha: true });
  parts = [];
  precompute(gen);
}

/* Invisible low-friction tent mid-floor: debris slides toward the edges. */
function ramps(wd) {
  const a = 0.24, half = W * 0.34, hA = half * Math.tan(a), len = half / Math.cos(a) + 8, t = 40;
  for (const s of [-1, 1]) wd.addBox({ static: true, friction: 0.04, w: len, h: t, angle: s * a, x: W / 2 + (s * half) / 2 - s * Math.sin(a) * t / 2, y: FY - hA / 2 + Math.cos(a) * t / 2 });
}

function origin(p, bo) {
  const r = cx.util.makeRng(p.i * 7919 + 13);
  if (p.side === 'h') return p === CTR ? { x: W - 12 - p.w / 2, y: p.hy, a: Math.PI, vx: 30, vy: 0, av: 0.6 } : { x: p.hx, y: p.hy, a: 0, vx: (r() - 0.5) * 160, vy: -80 - r() * 80, av: (r() - 0.5) * 5 };
  if (p.side === 'b') {
    const o = p.asm ? at(bo, p.asm) : { x: bo.x + (r() - 0.5) * ban.w * 0.6, y: bo.y, a: r() * 6 };
    o.vx = (bo.vx || 0) + (o.x - bo.x) * 3 + (r() - 0.5) * 140; o.vy = -180 - r() * 320; o.av = (r() - 0.5) * 9;
    return o;
  }
  const l = p.side === 'l';
  return { x: l ? W * (0.03 + r() * 0.3) + p.w / 2 : W * (0.97 - r() * 0.3) - p.w / 2, y: -p.h - r() * 80, a: (r() - 0.5) * 1.4, vx: (l ? -1 : 1) * r() * 60, vy: 260 + r() * 220, av: (r() - 0.5) * 6 };
}
const at = (b, [dx, dy]) => { const c = Math.cos(b.a ?? b.angle), s = Math.sin(b.a ?? b.angle); return { x: b.x + c * dx - s * dy, y: b.y + s * dx + c * dy, a: b.a ?? b.angle }; };

function body(wd, p, o, sleep) {
  const s = p.sc || 1, w = p.w * s, h = p.h * s, o2 = { x: o.x, y: o.y, angle: o.a, vx: o.vx || 0, vy: o.vy || 0, av: o.av || 0, restitution: 0.15, friction: p === CTR ? 1 : 0.5 };
  if (p.m > 1) o2.mass = (w * h * p.m) / 1000;
  const b = p.c ? wd.addCircle({ ...o2, r: w / 2 }) : wd.addBox({ ...o2, w, h });
  if (sleep) { b.vx = b.vy = b.av = 0; b.sleeping = true; b.sleepT = 1; }
  return b;
}

async function precompute(g) {
  const wd = createWorld({ gravity: { x: 0, y: G }, bounds: { w: W, h: FY }, seed: 8 });
  ramps(wd);
  const list = P.filter((p) => p.inc), bo = { x: W / 2, y: FY - ban.h / 2 - 70, a: 0.02, vx: 0 };
  let prev = list[0].at, t0 = performance.now();
  const breathe = async () => {
    if (performance.now() - t0 < 6) return true;
    await new Promise((r) => cx.timers.after(1, r));
    t0 = performance.now();
    return g === gen;
  };
  for (const p of list) {
    for (let k = Math.min(80, Math.round((p.at - prev) / 5.5)); k > 0; k--) wd.step(16.67);
    prev = p.at;
    p.pb = body(wd, p, origin(p, bo));
    if (!(await breathe())) return;
  }
  for (let k = 0; k < 700 && wd.step(16.67); k++) if (!(await breathe())) return;
  for (const p of list) { p.rest = { x: p.pb.x, y: p.pb.y, a: p.pb.angle }; p.pb = null; }
  ready = true;
}

function spawn(p, settled, o) {
  if (settled && !p.rest) return;
  if (p === CTR) setCtr(1);
  o = settled ? { ...p.rest } : o || origin(p, ban.body && { x: ban.body.x, y: ban.body.y, a: ban.body.angle, vx: ban.body.vx });
  p.body = red ? null : body(world, p, o, settled);
  p.on = true; p.drawn = false; p.fk = null;
  p.el.classList.add('is-on');
  if (p.el.classList.contains('a08-al')) p.el.style.opacity = 1;
  draw(p, o.x, o.y, o.a);
}
function off(p) {
  if (p.body && world) world.remove(p.body);
  p.body = null; p.on = false;
  p.el.classList.remove('is-on'); p.el.style.transform = '';
  if (p.in) p.in.style.rotate = '';
  if (p === CTR) { setCtr(0); SLOT.style.opacity = 0; }
}
function banReset() {
  if (ban.body && world) world.remove(ban.body);
  ban.body = null; ban.on = false; ban.el.style.visibility = '';
  for (const p of BP || []) off(p);
}

function draw(p, x, y, a) {
  const hx = p === CTR ? p.w / 2 : p.hx, hy = p.hy;
  p.el.style.transform = `translate(${(x - hx).toFixed(1)}px,${(y - hy).toFixed(1)}px) rotate(${a.toFixed(3)}rad)` + (p.sc !== 1 ? ` scale(${p.sc})` : '');
  p.x = x; p.y = y; p.a = a; p.drawn = true;
  if (p.in && p.on && (!p.body || p.body.sleeping)) { // readable at rest; counter upside down
    const k = Math.round(a / Math.PI), d = (p === CTR ? 180 : 0) - k * 180;
    if (d !== p.fk) { p.fk = d; p.in.style.rotate = d + 'deg'; }
  }
}

export function update(p, dt, ctx) {
  const L = p * 10000;
  if (entered) { entered = false; if (p < 0.05) reset(); }
  const bg = ctx.safe.mix('bg', '#0F1426', '#161616', cl(L / 1200), dt);
  if (bg !== BG) R.style.setProperty('--a08-bg', BG = bg);
  if (L !== lastL) beats(L);
  const s = (0.35 * (1 - cl(L / 300))).toFixed(3);
  if (s !== ls) { ls = s; L1.style.letterSpacing = s + 'em'; }
  SHK.style.visibility = SHK.nextElementSibling.style.visibility = L >= 1500 ? 'visible' : 'hidden';
  if (red) still(L); else live(L, dt);
  counter(L);
  letters(L, dt);
  bugs();
  if (dust) puffs(dt);
  if (turb && tier === 2 && !red && L > 3300 && L < 5500 && (ctx.frame.time - meltT > 100)) { meltT = ctx.frame.time; turb.setAttribute('seed', (meltT / 100) % 40 | 0); }
  lastL = L;
}

function beats(L) {
  for (const b of B) {
    if (b.el._p && b.el._p.on) continue;
    let v = red ? +(L >= b.a && L < b.b) : (b.a <= 0 ? 1 : cl((L - b.a) / 140)) * cl((b.b - L) / 140);
    v = Math.round(v * 200) / 200;
    if (v === b.v) continue;
    b.v = v;
    const st = b.el.style;
    st.opacity = v;
    if (!red && !b.tr) st.transform = v < 1 ? `translateY(${((1 - v) * 14).toFixed(1)}px)` : '';
    if (b.btn) st.visibility = v > 0.02 ? '' : 'hidden';
  }
}

function live(L, dt) {
  for (const p of P) {
    if (!p.inc || p.side === 'b') continue;
    if (!p.on) { if (L >= p.at && (ready || !force)) spawn(p, force || L - p.at > JUMP); }
    else if (p.u && L < p.at - 30) off(p);
  }
  banner(L);
  if (ready) force = false;
  const th = 0.349 * Math.tanh(cx.frame.velocity / 2600);
  world.setGravity(G * Math.sin(th), G * Math.cos(th));
  world.step(dt);
  for (const p of P) {
    if (!p.on) continue;
    if (p.body) { if (!p.body.sleeping || !p.drawn || p.in) draw(p, p.body.x, p.body.y, p.body.angle); }
    else if (ban.body && p.asm) { const o = at(ban.body, p.asm); draw(p, o.x, o.y, o.a); }
  }
  if (ban.body) ban.el.style.transform = `translate(${(ban.body.x - ban.w / 2).toFixed(1)}px,${(ban.body.y - ban.h / 2).toFixed(1)}px) rotate(${ban.body.angle.toFixed(3)}rad)`;
}

function banner(L) {
  if (L < 4670) { if (ban.on) banReset(); return; }
  if (!ban.on && L >= 4700) {
    if (force || L - 4700 > JUMP) { if (!ready) return; for (const p of BP) if (p.inc) spawn(p, 1); ban.on = true; return; }
    ban.on = true;
    ban.body = world.addBox({ x: W / 2 + 10, y: -ban.h, w: ban.w, h: ban.h, angle: 0.03, vy: 320, av: 0.5 });
    ban.el.style.visibility = 'visible';
    for (const p of BP) if (p.asm && p.inc) { p.on = true; p.el.classList.add('is-on'); }
    choice();
  }
  const b = ban.body;
  if (b && (b.y + ban.h / 2 > FY - 64 || world.hits.some((h) => h.a === b || h.b === b))) {
    const bo = { x: b.x, y: b.y, a: b.angle, vx: b.vx };
    world.remove(b); ban.body = null; ban.el.style.visibility = '';
    for (const p of BP) if (p.inc) { p.on = false; spawn(p, 0, origin(p, bo)); }
    if (dust) for (let i = 0; i < 18; i++) puff(bo.x + (rng() - 0.5) * ban.w, bo.y + ban.h / 2);
  }
}
function choice() {
  const c = cx.state.get('cookie.choice'), i = c === 'accept' ? 1 : c === 'reject' ? 2 : 0;
  for (const p of BP) if (p.ch) p.el.textContent = p.ch[i];
}

function still(L) {
  for (const p of P) {
    if (!p.inc) continue;
    const show = ready && L >= p.at && !(p.side === 'b' && L < 4700);
    if (show && !p.on) { if (p.side === 'b') choice(); spawn(p, 1); } else if (!show && p.on) off(p);
  }
}

function reset() {
  for (const p of P) off(p);
  banReset();
  for (const q of LT) { q.el.style.transform = ''; for (const s of q.s) s.x = s.v = 0; }
  lt.on = lt.settle = false; lw = null; parts = []; force = false;
}

function setCtr(down) {
  lastCT = '';
  if (down) { const t = CTR.tpl.replaceAll('{N}', '00'); CTR.w = CTR.pad + t.length * CTR.cw; CTR.el.style.visibility = ''; }
}
function counter(L) {
  const inch = cx.state.get('counter.in') || 0, n = Math.floor(inch / 12);
  let t = cx.state.get('counter.text');
  if (CTR.on) t = CTR.tpl.replaceAll('{N}', n);
  else if (typeof t !== 'string' || !t) t = cx.units.formatLength(inch);
  if (t !== lastCT) {
    lastCT = t;
    CTR.el.querySelector('span').textContent = t;
    CTR.sr.textContent = CTR.on ? CTR.aria.replaceAll('{N}', n) : t;
  }
  if (!CTR.on) {
    CTR.w = CTR.pad + t.length * CTR.cw;
    const tr = red ? 0 : cx.util.noise(cx.frame.time / 110, 0, 3) * 2.5, sy = Math.max(0, VH - cx.frame.travel * (RH + VH));
    CTR.el.style.visibility = cx.state.get('runtime.act') === meta.id ? 'visible' : 'hidden'; // the HUD pill hands over
    draw(CTR, W - 12 - CTR.w / 2 + tr, CTR.hy - sy + cx.util.noise(cx.frame.time / 120, 5, 4) * 1.5, 0);
    return;
  }
  SLOT.style.opacity = 1;
  SLOT.style.transform = `translate(${cl(CTR.x - 76, 8, W - 160).toFixed(0)}px,${(CTR.y - CTR.h / 2 - 34).toFixed(0)}px)`;
  const px = cx.state.get('counter.px') || 0;
  if (L > 2100 && L < 3050 && PXT.textContent !== (t = String(Math.round(px)))) PXT.textContent = t;
  if (lastPx !== undefined && px > lastPx) {
    let hit = null;
    for (const [th, txt] of CTR.caps) if (lastPx < th && px >= th && !said.includes(th)) { said.push(th); hit = txt; }
    if (hit) { cx.state.set(K + 'said', said.slice()); slot(hit); }
  }
  lastPx = px;
}
function slot(t) {
  SLOT.textContent = t;
  if (slotOff) slotOff();
  slotOff = cx.timers.after(3000, () => { SLOT.textContent = CTR.def; slotOff = null; });
}
function say(t, p, ms) {
  SAY.textContent = t;
  SAY.style.transform = `translate(${cl(p.x - 100, 8, W - 216).toFixed(0)}px,${(p.y - p.h / 2 - 48).toFixed(0)}px)`;
  SAY.style.opacity = 1;
  if (sayOff) sayOff();
  sayOff = cx.timers.after(ms, () => { SAY.style.opacity = 0; sayOff = null; });
}

/* 08-04: letters fall as bodies at 3,050 and settle back (springs) at 3,350. */
function letters(L, dt) {
  const down = L >= 3050 && L < 3350;
  if (red) {
    if (down !== lt.on) { lt.on = down; for (const q of LT) q.el.style.transform = down ? tf(q.heap[0] - q.hx, q.heap[1] - q.hy, q.heap[2]) : ''; }
    return;
  }
  if (down && !lt.on) {
    lt.on = true; lt.settle = false;
    lw = createWorld({ gravity: { x: 0, y: G }, bounds: { w: W, h: FY }, seed: 3 });
    for (const q of LT) q.b = lw.addBox({ x: q.hx + q.s[0].x, y: q.hy + q.s[1].x, w: q.w, h: q.h, angle: q.s[2].x, vx: (rng() - 0.5) * 90, vy: -rng() * 140, av: (rng() - 0.5) * 7, friction: 0.8, restitution: 0.1 });
  } else if (!down && lt.on) {
    lt.on = false; lt.settle = true;
    for (const q of LT) { q.s[0].x = q.b.x - q.hx; q.s[1].x = q.b.y - q.hy; q.s[2].x = q.b.angle % (2 * Math.PI); for (const s of q.s) s.v = 0; }
    lw = null;
  }
  if (lt.on) { lw.step(dt); for (const q of LT) q.el.style.transform = tf(q.b.x - q.hx, q.b.y - q.hy, q.b.angle); }
  else if (lt.settle) {
    let moving = 0;
    for (const q of LT) {
      for (const s of q.s) { cx.util.spring(s, 0, dt, cx.util.SPRINGS.polite); moving += Math.abs(s.x) + Math.abs(s.v) * 0.01; }
      q.el.style.transform = tf(q.s[0].x, q.s[1].x, q.s[2].x);
    }
    if (moving < 0.05) { lt.settle = false; for (const q of LT) { q.el.style.transform = ''; for (const s of q.s) s.x = s.v = 0; } }
  }
}
const tf = (x, y, a) => `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${a.toFixed(3)}rad)`;

/* 08-09: bugs walk in at 18 px/s, then wander. They persist (visitor choice). */
function bugs() {
  for (let i = 0; i < BUG.length; i++) {
    const el = BUG[i];
    if (i >= BT.length) { el.style.display = ''; continue; }
    const e = (cx.frame.time - BT[i]) / 1000, tx = W - 54 - i * 46, ph = e * 0.6 + i * 2, sv = el.querySelector('svg');
    let x = red ? tx : Math.max(tx, W + 8 - 18 * e), w = x > tx, back = 0;
    if (!w && !red) { x = tx + Math.sin(ph) * 6; w = Math.abs(Math.cos(ph)) > 0.35; back = Math.cos(ph) > 0; }
    el.style.display = 'block';
    el.style.transform = `translate(${x.toFixed(1)}px,${FY - 38}px)`;
    el.classList.toggle('is-w', w && !red);
    if (sv) sv.style.transform = back ? 'scaleX(-1)' : '';
  }
}

/* Dust: small soft puffs on hits. */
function puff(x, y) { parts.push({ x, y, vx: (rng() - 0.5) * 100, vy: -rng() * 80, t: 0, l: 0.4 + rng() * 0.45, r: 1 + rng() * 2 }); }
function puffs(dt) {
  if (world && !red) for (const h of world.hits) if (h.speed > 280 && parts.length < 140 && (tier === 2 || rng() < 0.4)) for (let k = 0; k < 3; k++) puff(h.x, h.y);
  if (!parts.length && !dust.dirty) return;
  const g = dust.g, h = dt / 1000;
  g.setTransform(dust.scale, 0, 0, dust.scale, 0, 0);
  g.clearRect(0, 0, dust.w, dust.h);
  g.fillStyle = '#9A9A9A';
  dust.dirty = parts.length > 0;
  for (let i = parts.length - 1; i >= 0; i--) {
    const q = parts[i];
    q.t += h;
    if (q.t > q.l) { parts.splice(i, 1); continue; }
    q.vy += 240 * h; q.x += q.vx * h; q.y += q.vy * h;
    g.globalAlpha = 0.4 * (1 - q.t / q.l);
    g.beginPath(); g.arc(q.x, q.y, q.r * (1 + q.t * 2), 0, 6.283); g.fill();
  }
}

/* Drag and fling; a tap shows a piece's line. */
function pdown(e) {
  const el = e.target.closest('[data-p]'), p = el && el._p;
  if (!p || !p.on) return;
  e.preventDefault();
  org = S.getBoundingClientRect();
  drag = { p, id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, h: [[e.clientX, e.clientY, e.timeStamp]] };
  if (!red && p.body && world) { el.setPointerCapture(e.pointerId); drag.g = world.grab(p.body, e.clientX - org.left, e.clientY - org.top); }
  if (p.g) say(p.g[0], p, 1500);
}
function pmove(e) {
  if (!drag || e.pointerId !== drag.id) return;
  drag.h.push([e.clientX, e.clientY, e.timeStamp]);
  if (drag.h.length > 5) drag.h.shift();
  if (drag.g) world.drag(e.clientX - org.left, e.clientY - org.top);
}
function pup(e) {
  if (!drag || e.pointerId !== drag.id) return;
  const p = drag.p, tap = Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8 && e.timeStamp - drag.t < 400;
  if (drag.g && world) {
    const a = drag.h[0], z = drag.h[drag.h.length - 1], d = (z[2] - a[2]) / 1000;
    if (!tap && d > 0.008) world.release((z[0] - a[0]) / d, (z[1] - a[1]) / d); else world.release();
  }
  if (tap && p.tap) { if (p === CTR) slot(p.tap); else say(p.tap, p, 2500); }
  else if (p.g) say(p.g[1], p, 1500);
  drag = null;
}

export function destroy() {
  gen++;
  world = lw = dust = drag = null;
  R = S = P = B = LT = null;
}
export function onEnter(dir) { if (dir === 1) entered = true; }
export function onResize() { if (R) build(); }
export function onConfig() { if (R) config(); }
