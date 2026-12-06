/**
 * act09-fever-dream · key S7 · decay 10-10 · 11,000px (stage pinned for the whole act; 12 sticky scenes over it)
 * The fever dream. A luminance-locked field (bible 6.1: every pixel Y 0.28 to 0.36, hue cycle 6 s or slower),
 * the cookie banner as the sky (CB-12), dream-scale objects with labels, a six-way kaleidoscope, the dream ticker,
 * the dream-logic fine print and [Change the dream], which shifts the palette and swaps the floating set through
 * the luminance governor (2 s or longer per change, one extra change may queue).
 * Seams: p=0 is #161616 (the field fades up through the governor); p=1 is the field desaturated to #9A968F.
 * reads: act09-fever-dream.steps, act09-fever-dream.presses, act09-fever-dream.sky, act09-fever-dream.tick
 * writes: act09-fever-dream.steps, act09-fever-dream.presses, act09-fever-dream.sky, act09-fever-dream.tick
 * emits: counter:say (C09-10 "Distance: a different dream." on each press that changes the dream),
 *        cookie:choose {choice: 'accept'} when the sun (the sky banner's [Accept]) is tapped, once per page load
 * tiers: A WebGL fragment shader field (the only WebGL context; destroyed in destroy(); a lost context calls
 *          ctx.tierDown and drops to B) + canvas kaleidoscope + every floater
 *        B 48x104 canvas 2D plasma, scaled up + canvas kaleidoscope + every floater
 *        C CSS conic field turning slowly (repainted at most 10 times a second) + still kaleidoscope + 4 floaters a dream
 * reduced: still postcards: a static CSS field (no WebGL), a still kaleidoscope, floaters and scene objects placed
 *          statically, the ticker still (items 1 to 3); dream changes and waking still fade through the governor
 * caps: large layers turn 6 degrees per second at most and never scale; nothing changes luminance over a large area
 *       faster than the governor allows; the field itself cannot flash (its whole range is under 0.10).
 */
export const meta = { id: 'act09-fever-dream', prefix: 'a09', ambient: true };

const K = 'act09-fever-dream.';
const NS = 'http://www.w3.org/2000/svg';
const W0 = 0.2126, W1 = 0.7152, W2 = 0.0722;
const TAU = Math.PI * 2;
/* Dream palettes (hue sources). D1: the S7 accents. D2: earlier acts' palettes, but nice. D3: the lighthouse. D4: the Moon comes over. */
const PAL = [
  ['#FF4FD8', '#FF7A1A', '#3DF5A6', '#5B5BFF'],
  ['#1F7A72', '#E0115F', '#C23B26', '#2F5BD3'],
  ['#1E6FA8', '#E8463A', '#FF9E3D', '#2BB3A3'],
  ['#8E7CFF', '#C9D6FF', '#8EC5FF', '#5B5BFF'],
];
/* Kaleidoscope props per dream (sprite names). */
const KAL = [['giraffe', 'pin', 'racquet', 'card'], ['bubbles', 'sale', 'notes', 'crumbs'], ['lighthouse', 'router', 'soup', 'jdot'], ['moon', 'warm', 'cookie', 'paper']];
/* Floater widths in CSS px: dream scale, so deliberately wrong. */
const SIZE = { giraffe: 96, trex: 190, container: 168, pin: 66, racquet: 62, card: 116, paper: 78, bubbles: 118, sale: 92, notes: 70, faq: 132, chat: 150, crumbs: 72, lighthouse: 66, router: 110, soup: 108, jdot: 74, moon: 124, about: 150, footer: 96, warm: 70 };
const FACE = {
  faq: 'display:block;width:132px;padding:7px 9px;border-radius:10px;background:#fff;color:#241C1A;font:600 11px/1.3 var(--f-body);box-shadow:0 0 0 1px #E3D3BF',
  chat: 'display:block;width:150px;padding:8px 10px;border-radius:14px 14px 14px 4px;background:#1F7A72;color:#fff;font:600 11px/1.3 var(--f-body)',
  footer: 'display:block;padding:6px 14px;border-radius:6px;background:#FBF8F3;color:#6B6259;font:400 14px/1.4 var(--f-body);text-align:center',
  about: 'display:block;width:150px;padding:12px;border:1px solid #E8E1D6;border-radius:10px;background:#fff;color:#1F1B16;font:400 12px/1.5 var(--f-body)',
};
const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
/* The field. Plasma hue from four palette colors, then the bible 6.1 clamp: every pixel to relative luminance
   T in 0.284..0.356, a margin inside 0.28..0.36 for 8-bit rounding (T breathes with a 9 s period). Hue speed is at most about 0.16 cycles per second (6 s or slower). */
const FS = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 R;uniform float t;uniform vec3 A,B,C,D;
const vec3 W=vec3(.2126,.7152,.0722);
vec3 enc(vec3 c){return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
void main(){
vec2 u=gl_FragCoord.xy/R.y;
float v=sin(u.x*2.9+t*.19)+sin(u.y*2.2-t*.15)+sin((u.x+u.y)*2.4+t*.11)+sin(length(u-vec2(.5*R.x/R.y+.35*sin(t*.06),.6+.3*cos(t*.05)))*5.5-t*.21);
float h=fract(v*.11+t/16.)*4.;float i=floor(h);float f=smoothstep(0.,1.,h-i);
vec3 c0=i<1.?A:i<2.?B:i<3.?C:D;vec3 c1=i<1.?B:i<2.?C:i<3.?D:A;
vec3 c=mix(c0,c1,f);
float T=mix(.284,.356,.5+.5*sin(t*.6981));
c=min(c*(T/max(dot(c,W),1e-4)),1.);
c=min(c+max(T-dot(c,W),0.),1.);
c=min(c+max(T-dot(c,W),0.),1.);
gl_FragColor=vec4(enc(c),1.);}`;

/* ---------- color helpers (linear sRGB) ---------- */
const toLin = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255].map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); };
const ENC = new Uint8ClampedArray(1025);
for (let i = 0; i <= 1024; i++) { const v = i / 1024; ENC[i] = Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)); }
const enc = (v) => ENC[(v * 1024 + 0.5) | 0];
const LIN = PAL.map((p) => p.map(toLin));
const sm = (x) => x * x * (3 - 2 * x);
/** The bible 6.1 clamp, in place on out[]. */
function clampY(r, g, b, T, out) {
  const k = T / Math.max(r * W0 + g * W1 + b * W2, 1e-4);
  r = Math.min(r * k, 1); g = Math.min(g * k, 1); b = Math.min(b * k, 1);
  for (let i = 0; i < 2; i++) {
    const d = Math.max(T - (r * W0 + g * W1 + b * W2), 0);
    r = Math.min(r + d, 1); g = Math.min(g + d, 1); b = Math.min(b + d, 1);
  }
  out[0] = r; out[1] = g; out[2] = b;
  return out;
}
const tmp = [0, 0, 0];
function hueColor(P, h, T, out) {
  const s = (((h % 1) + 1) % 1) * 4, i = s | 0, f = sm(s - i), a = P[i & 3], b = P[(i + 1) & 3];
  return clampY(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f, T, out);
}
const hex = (c) => '#' + c.map((v) => enc(v).toString(16).padStart(2, '0')).join('');

/* ---------- module state (reset in init) ---------- */
let root, X, E, field, kal, floaters, anims, secs, lines, tick, dream, glLost, rl, at, frame, fadeV, desatV, lastSlot, lastLbl, gen;
let H = 11000, vh = 844;

export async function init(r, ctx) {
  root = r; X = ctx; field = kal = null; floaters = []; anims = []; secs = []; glLost = false; rl = new Map();
  at = 0; frame = 0; fadeV = desatV = -1; lastSlot = -1; lastLbl = ''; gen = (gen || 0) + 1;
  const $ = (s) => root.querySelector(s), $$ = (s) => [...root.querySelectorAll(s)];
  E = {
    st: $('.a09-st'), f: $('.a09-f'), k: $('.a09-k'), fl: $('.a09-fl'), gy: $('.a09-gy'), bk: $('.a09-bk'),
    sun: $('.a09-sun'), acc: $('.a09-acc'), tk: $('.a09-tk'), dl: $('.a09-dl'), L: $('.a09-L'),
    chg: $('.a09-chg'), cap: $('.a09-cap'), pk: $('.a09-pk'),
  };
  try {
    const res = await fetch(ctx.url('objects.svg'));
    if (res.ok) root.insertAdjacentHTML('afterbegin', await res.text());
  } catch (e) { /* objects are decoration; the act still reads without them */ }

  for (const s of '.a09-f .a09-sky .a09-k .a09-calm .a09-gy .a09-bk .a09-tk .a09-dl .a09-esc .a09-pdf .a09-ab .a09-pk .a09-gap .a09-d3 .a09-cks'.split(' ')) for (const el of $$(s)) el.setAttribute('aria-hidden', 'true');
  for (const el of $$('[data-u]')) el.prepend(use(el.dataset.u));
  for (const el of $$('.a09-ck')) el.prepend(use('cookie'));
  for (const el of $$('.a09-cres,.a09-cloud')) el.querySelector('i').replaceWith(svgMarkup(el.classList.contains('a09-cres') ? CRES : CLOUD));
  constellation($('.a09-con svg'));
  $('.a09-calm').style.cssText = 'right:-50px;top:-60px;width:250px;height:180px;border-radius:50%;background:radial-gradient(closest-side,#9A968F 58%,#9A968F00)';
  E.k.style.cssText = 'left:50%;top:40%;width:min(600px,135vmin);height:min(600px,135vmin);transform:translate(-50%,-50%)';
  const esc = $('.a09-esc');
  const sw = svgMarkup('<svg viewBox="0 0 28 16" width="28" height="16"><rect width="28" height="16" rx="8" fill="#00875A"/><circle cx="20" cy="8" r="6" fill="#fff"/></svg>');
  sw.style.cssText = 'width:28px;flex:none';
  esc.querySelector('i').replaceWith(sw);
  esc.style.cssText = 'display:flex;gap:6px;align-items:center;border-radius:99px;font-weight:600';
  const br = document.createElement('i');
  br.className = 'a09-br';
  $('.a09-pair').append(br);

  const fr = E.L.dataset.h.split(' ').map(Number), sum = fr.reduce((a, b) => a + b, 0);
  $$('.a09-s').forEach((s, i) => { s.style.height = (fr[i] / sum) * 100 + '%'; });
  let acc = 0;
  secs = fr.map((v) => { const s = { a: acc / sum, b: (acc + v) / sum }; acc += v; return s; });
  lines = E.dl.dataset.l.split('|');

  buildScenes($, $$);
  buildFloaters($$);
  buildTicker();
  buildEggs($, $$);
  buildDream();
  buildField();
  buildKal(gen);
  onResize(ctx);
}

/* ---------- small DOM helpers ---------- */
const CRES = '<svg viewBox="0 0 44 44" width="44" height="44"><path d="M27 4a19 19 0 1 0 13 30A16 16 0 0 1 27 4z" fill="#F2EEE2"/></svg>';
const CLOUD = '<svg viewBox="0 0 88 40" width="88" height="40"><path d="M14 36a10 10 0 0 1 2-20 14 14 0 0 1 26-6 12 12 0 0 1 22 4 10 10 0 0 1 12 22z" fill="#F4F1F8"/></svg>';
function svgMarkup(s) {
  const t = document.createElement('template');
  t.innerHTML = s;
  const el = t.content.firstChild;
  el.setAttribute('class', 'a09-i');
  el.setAttribute('aria-hidden', 'true');
  return el;
}
function use(name) {
  const s = document.createElementNS(NS, 'svg'), u = document.createElementNS(NS, 'use');
  s.setAttribute('class', 'a09-i');
  s.setAttribute('aria-hidden', 'true');
  const sym = root.querySelector('#a09-' + name);
  if (sym) s.setAttribute('viewBox', sym.getAttribute('viewBox'));
  u.setAttribute('href', '#a09-' + name);
  s.append(u);
  return s;
}
function constellation(svg) {
  if (!svg) return;
  svg.setAttribute('width', '160');
  svg.setAttribute('height', '40');
  const p = svg.querySelector('path');
  p.setAttribute('fill', 'none');
  p.setAttribute('stroke', '#FFF8');
  const n = p.getAttribute('d').match(/[\d.]+/g);
  let d = '';
  for (let i = 0; i + 1 < n.length; i += 2) d += `M${n[i]} ${n[i + 1]}h0`;
  const dots = document.createElementNS(NS, 'path');
  dots.setAttribute('d', d);
  dots.setAttribute('stroke', '#FFF8D6');
  dots.setAttribute('stroke-width', '5');
  dots.setAttribute('stroke-linecap', 'round');
  svg.append(dots);
}
/** Rate limiter for p-driven values on large layers (bible 3: 90 degrees per second at most). */
function lim(key, v, rate, dt) {
  const o = rl.get(key);
  if (o === undefined || !dt) { rl.set(key, v); return v; }
  const m = (rate * dt) / 1000, n = o + Math.max(-m, Math.min(m, v - o));
  rl.set(key, n);
  return n;
}
const still = () => X.motion === 'reduced';

/* ---------- scenes: dream-scale objects that float near their gag lines ---------- */
function buildScenes($, $$) {
  const add = (el, sec, fn) => el && anims.push({ el, sec, fn, last: '' });
  const ease = X.util.ease.outCubic, sub = X.util.sub;
  add($('.a09-pdf'), 1, (u, t) => [X.util.lerp(130, -110, u), 6 * Math.sin(t * 0.7), -6 + 3 * Math.sin(t * 0.4)]);
  const CK = [['-4px', 28, 66, 1], ['calc(100% - 66px)', 96, 66, -1], ['36%', 190, 52, 1], ['60%', -58, 44, -1]];
  $$('.a09-ck').forEach((el, i) => {
    const [l, tp, w, s] = CK[i] || CK[0];
    el.style.cssText = `left:${l};top:${tp < 0 ? tp + 'px' : `calc(100% + ${tp}px)`};width:${w}px`;
    add(el, 2, (u, t) => [X.util.lerp(-34, 34, u) * s, 8 * Math.sin(t * 0.8 + i), i < 2 ? 9 * Math.sin(t * 0.6 + i) : (t * 12 * s) % 360]);
  });
  add($('.a09-moon'), 3, (u, t) => [X.util.lerp(-90, 0, ease(sub(u, 0.1, 0.42))), 8 * Math.sin(t * 0.5), 3 * Math.sin(t * 0.3)]);
  add($('.a09-gir'), 4, (u, t) => [X.util.lerp(220, 0, ease(sub(u, 0.08, 0.42))), 10 * Math.sin(t * 0.6), 2 * Math.sin(t * 0.4)]);
  const inR = (u) => ease(sub(u, 0.05, 0.42));
  add($('.a09-rex'), 5, (u, t) => [X.util.lerp(-260, 0, inR(u)), 4 * Math.sin(t * 0.7), 0]);
  add($('.a09-box'), 5, (u, t) => [X.util.lerp(260, 0, inR(u)), 4 * Math.sin(t * 0.7), 0]);
  for (const el of [$('.a09-gap'), $('.a09-br')]) add(el, 5, (u) => ({ o: sub(u, 0.4, 0.46) }));
  $$('.a09-sf').forEach((el, i) => add(el, 7, (u, t) => [14 * Math.sin(t * 0.5 + i * 2), 0, 0]));
  add(E.pk, 8, (u) => ({ v: sub(u, 0.3, 0.5) }));
  add($('.a09-ab'), 9, (u, t) => [X.util.lerp(60, -20, u), 6 * Math.sin(t * 0.6), -5 + 2 * Math.sin(t * 0.4)]);
  add($('.a09-g2'), 11, (u, t) => [0, 8 * Math.sin(t * 0.5), 2 * Math.sin(t * 0.3)]);
  /* 09-07: if Dream 3 isn't showing, its three objects drift past for this beat only. */
  const d3 = $('.a09-d3'), list = $$('.a09-d')[2];
  if (d3 && list) {
    [...list.children].slice(0, 3).forEach((li, i) => {
      const el = makeObj(li.dataset.o, li, false);
      el.style.cssText = `position:absolute;left:0;top:${i * 92}px;width:${Math.round(SIZE[li.dataset.o] * 0.8)}px`;
      d3.append(el);
      add(el, 7, (u, t) => ({ x: X.util.lerp(-160, (vw() || 390) + 40, u * 1.25 - i * 0.14), y: 8 * Math.sin(t * 0.6 + i), r: 4 * Math.sin(t * 0.4 + i), o3: 1 }));
      anims[anims.length - 1].sx = 12 + i * 118;
    });
  }
}
const vw = () => X.viewport.w;

/* ---------- floaters: the current dream's set drifts through the stage ---------- */
function makeObj(o, li, tagged = true) {
  const tag = li.firstChild && li.firstChild.nodeType === 3 ? li.firstChild.textContent.trim() : li.textContent.trim();
  const isBtn = !!li.dataset.b;
  const el = document.createElement(isBtn ? 'button' : 'div');
  el.className = 'a09-fo';
  if (isBtn) el.setAttribute('aria-label', li.dataset.b); else el.setAttribute('aria-hidden', 'true');
  el.style.width = (SIZE[o] || 90) + 'px';
  if (FACE[o]) {
    const f = document.createElement('span');
    f.style.cssText = FACE[o];
    if (o === 'about') {
      const card = root.querySelector('.a09-ab');
      f.innerHTML = '<b style="display:block;color:#6B6259;font-size:10px;letter-spacing:.08em;text-transform:uppercase"></b>';
      f.firstChild.textContent = card ? card.querySelector('h3').textContent : '';
      f.append(card ? card.querySelector('p').firstChild.textContent : '');
    } else f.textContent = li.dataset.f || '';
    el.append(f);
  } else {
    el.append(use(o));
    if (li.dataset.f) {
      const f = document.createElement('b');
      f.style.cssText = 'position:absolute;left:0;right:0;top:0;aspect-ratio:1;display:grid;place-items:center;font:900 19px/1 var(--f-rec);transform:rotate(-12deg)';
      f.textContent = li.dataset.f;
      el.append(f);
    }
  }
  if (tagged && tag) {
    const t = document.createElement('span');
    t.className = 'a09-t';
    t.textContent = tag;
    el.append(t);
  }
  if (isBtn) eggButton(el, li.dataset.l.split('|'));
  return el;
}
function buildFloaters($$) {
  const rng = X.util.rng;
  $$('.a09-d').forEach((ul, j) => {
    [...ul.children].forEach((li, i) => {
      const el = makeObj(li.dataset.o, li);
      E.fl.append(el);
      floaters.push({ el, j, i, band: rng(), x0: rng(), vx: (8 + rng() * 8) * (rng() < 0.75 ? -1 : 1), ph: rng() * TAU, r0: (rng() - 0.5) * 24, s: 1, last: '', on: null });
    });
  });
  const esc = E.fl.querySelector('.a09-esc');
  floaters.push({ el: esc, j: -1, i: 0, band: 0.55, x0: 0.3, vx: -10, ph: 1, r0: -6, last: '', on: null });
}

/* ---------- ticker ---------- */
function buildTicker() {
  const tw = E.tk.querySelector('.a09-tw'), p = tw.querySelector('p'), egg = p.querySelector('span');
  egg.remove();
  egg.hidden = false;
  const items = p.textContent.split(' · ').map((s) => s.trim()).filter(Boolean);
  p.textContent = '';
  for (const s of items) { const sp = document.createElement('span'); sp.textContent = s + ' · '; p.append(sp); }
  const track = document.createElement('div');
  track.append(p, p.cloneNode(true));
  tw.append(track);
  const badge = E.tk.querySelector('b');
  tick = { tw, track, egg, badge, chars: X.text.split(badge, 'chars'), off: 0, W: 1, lefts: [], wEgg: 0, done: !!X.state.get(K + 'tick'), time: 0 };
  if (tick.done) for (const c of track.children) c.append(egg.cloneNode(true));
}

/* ---------- eggs ---------- */
function eggButton(btn, list) {
  const b = document.createElement('span');
  b.className = 'a09-bub';
  b.setAttribute('aria-live', 'polite');
  btn.append(b);
  let n = 0, off = null;
  X.listen(btn, 'click', () => {
    b.textContent = list[n++ % list.length];
    b.classList.add('is-on');
    if (off) off();
    off = X.timers.after(3000, () => b.classList.remove('is-on'));
  });
}
function buildEggs($) {
  for (const s of ['.a09-gir', '.a09-rex', '.a09-box']) { const el = $(s); if (el) eggButton(el, el.dataset.l.split('|')); }
  const moon = $('.a09-moon');
  if (moon) {
    const L = moon.dataset.l.split('|'), pl = moon.querySelector('b');
    let n = 0;
    X.listen(moon, 'click', () => { if (n < L.length) pl.textContent = L[n++]; });
  }
  const sun = E.sun, label = sun.querySelector('span');
  const accept = () => { label.textContent = sun.dataset.l; E.acc.hidden = false; sun.classList.add('is-done'); };
  if (X.state.get(K + 'sky')) accept();
  X.listen(sun, 'click', () => {
    if (X.state.get(K + 'sky')) return;
    X.state.set(K + 'sky', true);
    accept();
    /* the sun is the sky banner's [Accept]; the cookie module owns cookie.choice (bible 4.5) */
    X.bus.emit('cookie:choose', { choice: 'accept' });
  });
}

/* ---------- [Change the dream] ---------- */
function caption(n) {
  const L = E.cap.dataset.l.split('|');
  return n === 9 ? L[4] : L[(n < 9 ? n - 1 : n - 10) % 4];
}
function buildDream() {
  dream = { steps: X.state.get(K + 'steps') || 0, presses: X.state.get(K + 'presses') || 0, q: 0, label: E.chg.textContent };
  dream.q = dream.steps;
  if (dream.presses) E.cap.textContent = caption(dream.presses);
  X.listen(E.chg, 'click', () => {
    if (dream.steps - dream.q > 1.001) return; /* one change running and one queued: that's the limit */
    dream.presses++;
    /* Press 9 is the egg: the caption notices, the dream stays. Press 10 resumes the cycle from press 1. */
    if (dream.presses !== 9) {
      dream.steps++;
      X.bus.emit('counter:say', { text: E.chg.dataset.say, ms: 2000 });
    }
    E.cap.textContent = caption(dream.presses);
    X.state.set(K + 'steps', dream.steps);
    X.state.set(K + 'presses', dream.presses);
  });
}

/* ---------- the field: A shader, B canvas plasma, C CSS conic ---------- */
function destroyField() {
  if (!field) return;
  field.destroy();
  field = null;
}
function buildField() {
  destroyField();
  const reduced = still();
  if (!reduced && X.tier === 'A' && !glLost) field = makeGL(E.f);
  if (!field && !reduced && X.tier !== 'C') field = make2D(E.f);
  if (!field) field = makeCSS(E.f);
}
function onGLLost() {
  if (glLost) return;
  glLost = true;
  const before = field;
  X.tierDown('webgl context lost');
  if (field === before) buildField();
}
function makeGL(parent) {
  const c = X.canvas.create({ parent, type: 'webgl', alpha: false, dprCap: 1, maxPixels: 160000 });
  if (!c) return null;
  const gl = c.g;
  const fail = () => { c.destroy(); return null; };
  if (!gl) return fail();
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return fail();
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = {};
  for (const n of ['R', 't', 'A', 'B', 'C', 'D']) U[n] = gl.getUniformLocation(pr, n);
  X.listen(c.el, 'webglcontextlost', (e) => { e.preventDefault(); onGLLost(); });
  return {
    kind: 'gl',
    draw(t, P) {
      if (gl.isContextLost()) return;
      const w = c.el.width, h = c.el.height;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(U.R, w, h);
      gl.uniform1f(U.t, t);
      gl.uniform3fv(U.A, P[0]); gl.uniform3fv(U.B, P[1]); gl.uniform3fv(U.C, P[2]); gl.uniform3fv(U.D, P[3]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    destroy: () => c.destroy(),
  };
}
function make2D(parent) {
  /* maxPixels 4992 = 48 x 104 on the 390 x 844 reference phone; the browser scales it up smoothly. */
  const c = X.canvas.create({ parent, alpha: false, dprCap: 1, maxPixels: 4992 });
  if (!c || !c.g) return null;
  let img = null, cA, dS, dC;
  const o = [0, 0, 0];
  return {
    kind: '2d',
    draw(t, P) {
      const w = c.el.width, h = c.el.height;
      if (w < 2 || h < 2) return;
      if (!img || img.width !== w) { img = c.g.createImageData(w, h); cA = new Float32Array(w); dS = new Float32Array(w); dC = new Float32Array(w); }
      const d = img.data, T = 0.32 + 0.036 * Math.sin(t * 0.6981);
      const cx = (0.5 * w) / h + 0.35 * Math.sin(t * 0.06), cy = 0.6 + 0.3 * Math.cos(t * 0.05), s4 = t * 0.21, hb = t / 16;
      /* the same plasma as the shader, with the separable terms precomputed per column and row */
      for (let x = 0; x < w; x++) { const ux = x / h; cA[x] = Math.sin(ux * 2.9 + t * 0.19); dS[x] = Math.sin(ux * 2.4 + t * 0.11); dC[x] = Math.cos(ux * 2.4 + t * 0.11); }
      let k = 0;
      for (let y = 0; y < h; y++) {
        const uy = (h - y) / h, a2 = Math.sin(uy * 2.2 - t * 0.15), sy = Math.sin(uy * 2.4), cyy = Math.cos(uy * 2.4), dy = uy - cy;
        for (let x = 0; x < w; x++) {
          const dx = x / h - cx;
          const v = cA[x] + a2 + dS[x] * cyy + dC[x] * sy + Math.sin(Math.sqrt(dx * dx + dy * dy) * 5.5 - s4);
          hueColor(P, v * 0.11 + hb, T, o);
          d[k] = enc(o[0]); d[k + 1] = enc(o[1]); d[k + 2] = enc(o[2]); d[k + 3] = 255;
          k += 4;
        }
      }
      c.g.putImageData(img, 0, 0);
    },
    destroy: () => c.destroy(),
  };
}
function makeCSS(parent) {
  let key = '', ang = -1, css = '';
  return {
    kind: 'css',
    draw(t, P, pk) {
      const a = still() ? 0 : Math.round((t * 5) % 360 * 2) / 2;
      if (pk === key && a === ang) return;
      if (pk !== key) {
        key = pk;
        const stops = [];
        for (let i = 0; i <= 12; i++) stops.push(hex(hueColor(P, i / 12, 0.32, tmp)));
        css = stops.join();
      }
      ang = a;
      parent.style.background = `conic-gradient(from ${a}deg at 50% 42%,${css})`;
    },
    destroy() { parent.style.background = ''; },
  };
}

/* ---------- kaleidoscope: six mirrored segments drawn from white silhouettes of the current dream's props ---------- */
async function buildKal(g) {
  const c = X.canvas.create({ parent: E.k, alpha: true, dprCap: 1.5, maxPixels: 400000 });
  if (!c || !c.g) return;
  kal = { c, imgs: {}, key: '' };
  const defs = root.querySelector('.a09-spr defs');
  const names = [...new Set(KAL.flat())];
  await Promise.all(names.map(async (n) => {
    const sym = root.querySelector('#a09-' + n);
    if (!sym) return;
    const vb = sym.getAttribute('viewBox').split(' ').map(Number), sc = 128 / Math.max(vb[2], vb[3]);
    const w = Math.round(vb[2] * sc), h = Math.round(vb[3] * sc);
    const src = `<svg xmlns="${NS}" viewBox="${vb.join(' ')}" width="${w}" height="${h}">${defs ? defs.outerHTML : ''}${sym.innerHTML}</svg>`;
    const im = new Image();
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src);
    try { await im.decode(); } catch (e) { return; }
    if (g !== gen || !kal) return;
    const o = document.createElement('canvas');
    o.width = w; o.height = h;
    const og = o.getContext('2d');
    og.drawImage(im, 0, 0, w, h);
    og.globalCompositeOperation = 'source-in';
    og.fillStyle = '#fff';
    og.fillRect(0, 0, w, h);
    kal.imgs[n] = o;
  }));
  if (kal) kal.key = '';
}
function drawKal(t, wA, dA, wB, dB) {
  const c = kal.c, g = c.g, w = c.el.width, h = c.el.height;
  if (w < 2) return;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, w, h);
  const R = Math.min(w, h) / 2;
  g.translate(w / 2, h / 2);
  for (const [wt, d] of [[wA, dA], [wB, dB]]) {
    if (wt < 0.01) continue;
    const names = KAL[d];
    for (let k = 0; k < 6; k++) {
      g.save();
      g.rotate((k * Math.PI) / 3);
      if (k & 1) g.scale(1, -1);
      names.forEach((n, i) => {
        const im = kal.imgs[n];
        if (!im) return;
        const ph = (t * 0.022 + i / 4) % 1, r = R * (0.14 + 0.78 * ph), sz = R * (0.16 + 0.2 * ph);
        g.globalAlpha = 0.17 * wt * Math.sin(Math.PI * ph);
        g.save();
        g.rotate(i % 2 ? 0.34 : 0.14);
        g.translate(r, 0);
        g.rotate(t * 0.25 + i * 1.7);
        const ar = im.height / im.width;
        g.drawImage(im, -sz / 2, (-sz * ar) / 2, sz, sz * ar);
        g.restore();
      });
      g.restore();
    }
  }
  g.globalAlpha = 1;
}

/* ---------- frame ---------- */
export function update(p, dt, ctx) {
  X = ctx;
  frame++;
  const U = X.util, sub = U.sub, reduced = still(), tierC = X.tier === 'C';
  const yl = p * Math.max(H - vh, 1), yc = yl + vh / 2;
  /* Seams through the governor: the field fades up from #161616 over the first ~500 px and desaturates to #9A968F at the end. */
  const fade = X.safe.lum('fade', sub(yl, 20, 520), dt, 0.31);
  const desat = X.safe.lum('desat', sub(yl, H - vh - 520, H - vh - 30), dt, 0.06);
  if (Math.abs(fade - fadeV) > 0.002) { fadeV = fade; E.bk.style.opacity = (1 - fade).toFixed(3); }
  if (Math.abs(desat - desatV) > 0.002) { desatV = desat; E.gy.style.opacity = desat.toFixed(3); }
  const slow = 1 - 0.85 * desat;
  if (!reduced) at += (dt / 1000) * slow;
  const t = at;

  /* the dream: a governed position between dream sets (2 s per step) */
  dream.q = X.safe.lum('dream', dream.steps, dt, 1);
  const a = Math.floor(dream.q + 1e-6), frq = Math.min(1, Math.max(0, dream.q - a)), dA = a % 4, dB = (a + 1) % 4, f = sm(frq);
  const P = [0, 1, 2, 3].map((i) => { const x = LIN[dA][i], y = LIN[dB][i]; return [x[0] + (y[0] - x[0]) * f, x[1] + (y[1] - x[1]) * f, x[2] + (y[2] - x[2]) * f]; });
  const lbl = dream.q < dream.steps - 0.002 ? E.chg.dataset.c : dream.label;
  if (lbl !== lastLbl) { lastLbl = lbl; E.chg.textContent = lbl; }

  if (field) field.draw(t, P, `${a}:${f.toFixed(2)}`);
  if (kal && kal.c) {
    const k = E.k.style;
    if (!reduced && !tierC) { drawKal(t, 1 - f, dA, f, dB); k.transform = `translate(-50%,-50%) rotate(${((t * 6) % 360).toFixed(2)}deg)`; }
    else {
      const key = `${a}:${f.toFixed(2)}:${Object.keys(kal.imgs).length}`;
      if (key !== kal.key) { kal.key = key; drawKal(9, 1 - f, dA, f, dB); }
    }
  }

  /* floaters */
  const W = vw() || 390, span = W + 440, wts = [0, 0, 0, 0];
  wts[dA] += 1 - f; wts[dB] += f;
  for (const o of floaters) {
    const wt = o.j < 0 ? 1 : (tierC && o.i > 3 ? 0 : wts[o.j]);
    const on = wt > 0.004;
    if (on !== o.on) { o.on = on; o.el.style.visibility = on ? '' : 'hidden'; }
    if (!on) continue;
    const yb = 110 + o.band * Math.max(vh - 250 - (o.h || 120), 60);
    let x = (o.x0 * span + o.vx * t) % span;
    if (x < 0) x += span;
    x -= 220;
    const y = yb + (reduced ? 0 : 14 * Math.sin(t * 0.4 + o.ph));
    const r = o.r0 + (reduced ? 0 : 5 * Math.sin(t * 0.3 + o.ph));
    const s = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${r.toFixed(2)}deg)`;
    if (s !== o.last) { o.last = s; o.el.style.transform = s; }
    const op = o.j < 0 ? 1 : Math.min(1, wt * 1.4);
    if (op !== o.op) { o.op = op; o.el.style.opacity = op.toFixed(3); }
    if (o.j === 2 && o.i === 1) o.el.style.setProperty('--a09-blink', (0.55 + 0.45 * Math.cos(t * 4.4)).toFixed(2));
  }

  /* scenes */
  const w3 = wts[2];
  for (const an of anims) {
    const s = secs[an.sec];
    if (!s) continue;
    const top = s.a * H, bot = s.b * H;
    if (bot < yl - 300 || top > yl + vh + 300) continue;
    const u = U.clamp((yl + vh - top) / (bot - top + vh));
    const v = an.fn(u, reduced ? 0 : t);
    let str;
    if (Array.isArray(v)) {
      const x = reduced ? 0 : v[0], y = reduced ? 0 : v[1], r = reduced ? 0 : lim(an.sec + an.el.className, v[2], 60, dt);
      str = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${r.toFixed(2)}deg)`;
      if (str !== an.last) { an.last = str; an.el.style.transform = str; }
    } else if ('o' in v) {
      const o = reduced ? 1 : v.o;
      if (o !== an.last) { an.last = o; an.el.style.opacity = o; }
    } else if ('v' in v) {
      const o = reduced ? 1 : v.v;
      if (o !== an.last) { an.last = o; an.el.style.setProperty('--a09-o', o.toFixed(3)); }
    } else {
      const x = reduced ? (an.sx || 0) : v.x;
      str = `translate3d(${x.toFixed(1)}px,${(reduced ? 0 : v.y).toFixed(1)}px,0) rotate(${(reduced ? 0 : v.r).toFixed(2)}deg)`;
      if (str !== an.last) { an.last = str; an.el.style.transform = str; }
      const o = (1 - Math.min(1, w3 * 2)).toFixed(2);
      if (o !== an.op) { an.op = o; an.el.style.opacity = o; }
    }
  }

  /* the ticker crawls at 32 px/s; after 60 s of watching, the third-loop item joins the loop */
  if (tick) {
    if (!reduced) {
      tick.off += (32 * dt * slow) / 1000;
      if (tick.off >= tick.W) tick.off -= tick.W;
      tick.time += dt;
      if (!tick.done && tick.time > 60000 && tick.lefts.length) insertEgg();
    }
    const s = `translate3d(${(-tick.off).toFixed(1)}px,0,0)`;
    if (s !== tick.last) { tick.last = s; tick.track.style.transform = s; }
    if (!reduced && frame % 3 === 0) tick.chars.forEach((ch, i) => {
      ch.style.fontVariationSettings = `"wght" ${(650 + 300 * Math.sin(t * 1.6 + i * 0.6)).toFixed(0)}, "CASL" ${(0.5 + 0.5 * Math.sin(t * 1.1 + i * 0.4)).toFixed(2)}, "slnt" ${(-7.5 - 7.5 * Math.sin(t * 0.9 + i * 0.5)).toFixed(1)}`;
    });
  }
  const uiO = fade;
  const ui = (uiO < 0.98 ? uiO.toFixed(2) : '');
  if (ui !== E.uiO) { E.uiO = ui; E.tk.style.opacity = ui; E.dl.style.opacity = ui; }
  const sunOn = fade > 0.3 && desat < 0.7;
  if (sunOn !== E.sunOn) { E.sunOn = sunOn; E.sun.style.visibility = sunOn ? '' : 'hidden'; E.acc.style.visibility = sunOn ? '' : 'hidden'; }

  /* the dream-logic fine print: one line per scene, in order */
  let slot = secs.findIndex((s) => yc < s.b * H);
  if (slot < 0) slot = secs.length - 1;
  if (slot !== lastSlot) { lastSlot = slot; E.dl.textContent = lines[slot % lines.length]; }
}

function insertEgg() {
  const T = tick, vwT = T.vwT || 300;
  let j = T.lefts.findIndex((l) => l > T.off + vwT + 4), inFirst = true;
  if (j < 0) { j = T.lefts.findIndex((l) => l + T.W > T.off + vwT + 4); inFirst = false; }
  if (j < 0) return;
  for (const c of T.track.children) c.insertBefore(T.egg.cloneNode(true), c.children[j] || null);
  if (!inFirst) T.off += T.wEgg;
  T.W += T.wEgg;
  T.done = true;
  X.state.set(K + 'tick', true);
}

export function destroy() {
  destroyField();
  if (kal) { kal.c.destroy(); kal = null; }
  gen++;
  root = E = X = null;
  floaters = anims = [];
  tick = null;
}

export function onResize(ctx) {
  X = ctx;
  H = root.offsetHeight || 11000;
  vh = ctx.viewport.h || 844;
  if (tick) {
    const p = tick.track.firstElementChild;
    tick.W = p.offsetWidth || 1;
    tick.lefts = [...p.children].map((s) => s.offsetLeft - p.offsetLeft);
    tick.vwT = Math.min(tick.tw.clientWidth, ctx.viewport.w || 390);
    if (!tick.wEgg) {
      p.append(tick.egg);
      tick.wEgg = tick.egg.offsetWidth;
      tick.egg.remove();
    }
    tick.off %= tick.W;
  }
  for (const o of floaters) o.h = o.el.offsetHeight;
}

export function onConfig(ctx) {
  X = ctx;
  const want = still() ? 'css' : ctx.tier === 'A' && !glLost ? 'gl' : ctx.tier === 'C' ? 'css' : '2d';
  if (!field || field.kind !== want) buildField();
  if (kal) kal.key = '';
  for (const an of anims) an.last = '';
  for (const o of floaters) o.last = '';
}
