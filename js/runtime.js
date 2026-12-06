/**
 * runtime.js : entry module. Owner: Integrator. Contract v1.0.
 * Implements bible 4.3 to 4.5 and the plan's "Shared interfaces".
 * Shells in <main> are the manifest; acts and HUD modules load from
 * ../acts/<data-src or id>/ and ../hud/<name>/ relative to this file.
 */
import * as M from './lib/math.js';
import * as U from './lib/units.js';

/* Module-only libraries load after boot (not boot imports, bible 5.1). */
let P, C, T, F;
const libs = Promise.all(['palette', 'canvas', 'text', 'favicons'].map((n) => import(`./lib/${n}.js`)))
  .then(([p, c, t, f]) => { P = p; C = c; T = t; F = f; });

const VERSION = '1.0.0';
const ROOT = new URL('../', import.meta.url);
const Q = new URLSearchParams(location.search);
const DOC = document.documentElement;
const QA = Q.has('qa') || DOC.hasAttribute('data-qa');
const SEED = Q.has('seed') ? parseInt(Q.get('seed'), 10) >>> 0 : (Math.random() * 4294967296) >>> 0;
const NEAR = 2, FAR = 8;
const HUD_NAMES = ['counter', 'cookie', 'controls', 'eggs'];
const HUD_DEFAULT = { counter: 'hidden', cookie: 'hidden', controls: 'hidden', eggs: 'on' };
const BLOCKED_EVENTS = new Set(['scroll', 'wheel', 'mousewheel', 'touchmove']);
const errors = [];

/* ---------- shared state and bus (bible 4.5) ---------- */
const store = new Map(), subs = new Map(), busSubs = new Map();
function report(where, e) {
  errors.push({ where, message: String(e && e.message || e) });
  console.error('[runtime] ' + where, e);
}
function call(fn, ...args) {
  try { return fn(...args); } catch (e) { report('handler', e); }
}
function sget(k) { return store.get(k); }
function sset(k, v) {
  if (store.get(k) === v) return;
  store.set(k, v);
  const s = subs.get(k);
  if (s) for (const fn of [...s]) call(fn, v, k);
}
function subscribe(map, k, fn) {
  let s = map.get(k);
  if (!s) map.set(k, (s = new Set()));
  s.add(fn);
  return () => s.delete(fn);
}
function emit(type, detail) {
  for (const k of [type, type.split(':')[0] + ':*']) {
    const s = busSubs.get(k);
    if (s) for (const fn of [...s]) call(fn, detail, type);
  }
}

/* ---------- clock and timers ---------- */
let clock = 0, timeScale = 1, frozen = false;
const timers = new Set();
function runTimers() {
  for (const t of [...timers]) {
    if (clock < t.due || !timers.has(t)) continue;
    if (t.every) { t.due += Math.max(t.every, 16); if (t.due < clock) t.due = clock + t.every; } else timers.delete(t);
    call(t.fn);
  }
}

/* ---------- luminance governor (bible 6.1 rule 3) ---------- */
const gov = new Map();
function governed(owner) {
  const lum = (key, target, dt, span = 1) => {
    const k = owner + '|' + key;
    const v = gov.get(k);
    if (v === undefined || !Number.isFinite(v)) { gov.set(k, target); return target; }
    const max = (0.5 * (dt / 1000)) / Math.max(span, 1e-3);
    const nv = v + M.clamp(target - v, -max, max);
    gov.set(k, nv);
    return nv;
  };
  /** mix(key, a, b, t, dt): governed OKLab mix of two colors; span from their luminance gap. */
  const mix = (key, a, b, t, dt) => P.mix(a, b, lum(key, t, dt, Math.abs(P.lum(a) - P.lum(b))));
  return { lum, mix, MAX_LUM_PER_SEC: 0.5 };
}
function clearGov(owner) {
  for (const k of gov.keys()) if (k.startsWith(owner + '|')) gov.delete(k);
}

/* ---------- gestures and nudge ---------- */
let lastGesture = -1e9;
for (const t of ['pointerup', 'click', 'keydown']) {
  document.addEventListener(t, () => { lastGesture = performance.now(); }, { capture: true, passive: true });
}
function nudge(px) {
  const ua = navigator.userActivation;
  const active = ua ? ua.isActive && performance.now() - lastGesture < 1000 : performance.now() - lastGesture < 1000;
  if (!active) { if (QA) console.warn('[runtime] nudge ignored outside a tap handler'); return false; }
  window.scrollBy({ top: M.clamp(px, -10, 10), behavior: 'instant' });
  return true;
}

/* ---------- runtime record ---------- */
const rt = { tier: 'A', motion: 'full', motionUser: false, tierLocked: false };
const vp = { w: 0, h: 0, lh: 0, dpr: 1, coarse: false };
const acts = [];
const hud = {};
let probeS, probeL, mainEl, docPx = 0, maxY = 0, innerH = 0;
let cur = -1, y = 0, prevY = 0, vel = 0, dir = 1, last = 0, rafId = 0, needMeasure = true;
let firstScrollAt = 0, monBuf = [], lastDrop = -1e9;
const hframe = { y: 0, velocity: 0, direction: 1, time: 0, global: 0, act: null, actIndex: -1, p: 0, decay: 0, docPx: 0, maxY: 0 };

/* ---------- owner scopes: everything a module registers is freed with it ---------- */
function makeScope(owner, isAct) {
  const offs = new Set(), mine = new Set(), canvases = new Set();
  const track = (off) => { offs.add(off); return () => { off(); offs.delete(off); }; };
  return {
    state: {
      get: sget,
      set(k, v) {
        if (QA && isAct && !k.startsWith(owner + '.')) console.warn(`[runtime] ${owner} wrote foreign key ${k}`);
        sset(k, v);
      },
      on: (k, fn) => track(subscribe(subs, k, fn)),
    },
    bus: { emit, on: (t, fn) => track(subscribe(busSubs, t, fn)) },
    timers: {
      after(ms, fn) { const t = { due: clock + ms, fn, every: 0 }; timers.add(t); mine.add(t); return () => { timers.delete(t); mine.delete(t); }; },
      every(ms, fn) { const t = { due: clock + ms, fn, every: ms }; timers.add(t); mine.add(t); return () => { timers.delete(t); mine.delete(t); }; },
    },
    listen(target, type, fn, opts) {
      if (BLOCKED_EVENTS.has(type)) { console.warn(`[runtime] ${owner}: ${type} listeners are not allowed`); return () => {}; }
      target.addEventListener(type, fn, opts);
      return track(() => target.removeEventListener(type, fn, opts));
    },
    canvas: {
      create(o = {}) {
        const c = C.create({ tier: rt.tier, ...o });
        if (c) { const d = c.destroy; c.destroy = () => { d(); canvases.delete(c); }; canvases.add(c); }
        return c;
      },
    },
    cleanup() {
      for (const off of offs) call(off);
      offs.clear();
      for (const t of mine) timers.delete(t);
      mine.clear();
      for (const c of [...canvases]) call(c.destroy);
      clearGov(owner);
    },
  };
}

const util = {
  clamp: M.clamp, lerp: M.lerp, invLerp: M.invLerp, map: M.map, sub: M.sub, ease: M.ease, bezier: M.bezier,
  damp: M.damp, spring: M.spring, SPRINGS: M.SPRINGS, noise: M.noise, hash: M.hash, makeRng: M.makeRng,
};
const paletteApi = (key) => ({ key, mix: P.mix, get: P.get, lum: P.lum, contrast: P.contrast, PALETTES: P.PALETTES, SEAMS: P.SEAMS });

function tierDown(reason) {
  if (rt.tier === 'C') return;
  rt.tier = rt.tier === 'A' ? 'B' : 'C';
  lastDrop = performance.now();
  if (QA) console.info('[runtime] tier ->', rt.tier, reason || '');
  applyConfig();
}

/* ---------- acts ---------- */
const cssLoads = new Map();
function loadCSS(href) {
  if (!cssLoads.has(href)) {
    cssLoads.set(href, new Promise((res, rej) => {
      const l = document.createElement('link');
      l.rel = 'stylesheet';
      l.href = href;
      l.onload = res;
      l.onerror = () => { cssLoads.delete(href); rej(new Error('css ' + href)); };
      document.head.appendChild(l);
    }));
  }
  return cssLoads.get(href);
}

function parseShell(el, idx) {
  const d = (el.dataset.decay || '0').trim().split(/\s+/).map(Number);
  const hudModes = { ...HUD_DEFAULT };
  for (const tok of (el.dataset.hud || '').trim().split(/\s+/)) {
    const [n, m] = tok.split(':');
    if (n && m) hudModes[n] = m;
  }
  const key = el.dataset.key || 'S0';
  const inline = el.hasAttribute('data-inline');
  const module = !inline || el.hasAttribute('data-module');
  return {
    el, idx, id: el.id, key, decay: [d[0] || 0, d.length > 1 ? d[1] : d[0] || 0], hud: hudModes, inline, module,
    src: el.dataset.src || el.id, title: el.dataset.title || 'Jeff',
    theme: el.dataset.theme || null,
    fav: el.dataset.fav != null ? +el.dataset.fav : idx,
    fallback: inline ? null : el.innerHTML, top: 0, height: 0, state: module ? 'idle' : 'ready',
    gen: 0, inits: module ? 0 : 1, destroys: 0, visible: false, p: 0, lastP: -1, lastD: -1,
    mod: null, ctx: null, scope: null, html: null, base: null,
  };
}

function makeActCtx(a) {
  const sc = a.scope;
  return {
    id: a.id, prefix: a.mod.meta?.prefix || 'a' + a.id.slice(3, 5), root: a.el, key: a.key,
    frame: { travel: 0, global: 0, y: 0, velocity: 0, direction: 1, time: clock, decay: a.decay[0], p: 0 },
    viewport: vp, tier: rt.tier, motion: rt.motion,
    state: sc.state, bus: sc.bus, timers: sc.timers, listen: sc.listen, canvas: sc.canvas,
    safe: governed(a.id), util: { ...util, rng: M.makeRng((SEED ^ M.hash(a.id)) >>> 0) },
    palette: paletteApi(a.key), text: { split: T.split, unsplit: T.unsplit }, units: U,
    nudge, url: (rel) => new URL(rel, a.base).href, tierDown, qa: QA,
  };
}

/* One init per act at a time (Task 15): acts keep module-level state, so a stale init (the visitor jumped
   away and back while it was awaiting) must be destroyed before the next init starts, never after it. */
async function loadAct(a) {
  const gen = ++a.gen;
  a.state = 'loading';
  a.base = new URL(`acts/${a.src}/`, ROOT);
  let mod, ctx, scope;
  try {
    if (a.pending) { await a.pending; if (gen !== a.gen) return; }
    let html;
    [, , html, mod] = await Promise.all([
      libs,
      a.inline || loadCSS(new URL('act.css', a.base).href),
      a.inline || (a.html ?? fetch(new URL('act.html', a.base)).then((r) => { if (!r.ok) throw new Error('act.html ' + r.status); return r.text(); })),
      import(new URL('act.js', a.base).href),
    ]);
    if (gen !== a.gen) return;
    a.mod = mod;
    if (!a.inline) { a.html = html; a.el.innerHTML = html; }
    a.el.dataset.tier = rt.tier;
    a.el.dataset.motion = rt.motion;
    scope = a.scope = makeScope(a.id, true);
    ctx = a.ctx = makeActCtx(a);
    const run = Promise.resolve().then(() => mod.init(a.el, ctx));
    a.pending = run.then(() => {}, () => {});
    try { await run; } finally { a.pending = null; }
    if (gen !== a.gen) { stale(a, mod, ctx, scope); return; }
    a.state = 'ready';
    a.inits++;
    a.lastP = a.lastD = -1;
    a.visible = false;
    a.el.classList.add('is-ready');
  } catch (e) {
    if (gen !== a.gen) { if (ctx) stale(a, mod, ctx, scope); return; }
    report(`${a.id} failed to load`, e);
    a.scope?.cleanup();
    a.state = 'failed';
    a.el.classList.add('is-failed');
    if (!a.inline && !a.el.textContent.trim()) a.el.innerHTML = a.fallback;
  }
}
/** Free an init that finished after the act was unloaded or reloaded (its DOM is already gone). */
function stale(a, mod, ctx, scope) {
  try { mod.destroy(ctx); } catch (e) { report(`${a.id} destroy`, e); }
  scope.cleanup();
  if (a.scope === scope) { a.scope = a.ctx = null; }
}

function teardown(a, initialized) {
  if (initialized && a.mod) {
    try { a.mod.destroy(a.ctx); } catch (e) { report(`${a.id} destroy`, e); }
    a.destroys++;
  }
  a.scope?.cleanup();
  a.scope = a.ctx = null;
  if (!a.inline) a.el.innerHTML = a.fallback;
  a.el.classList.remove('is-ready');
  a.el.style.removeProperty('--p');
  a.el.style.removeProperty('--d');
  a.state = 'idle';
  a.visible = false;
}

function unloadAct(a) {
  if (!a.module || a.state === 'failed' || a.state === 'idle') return;
  const wasReady = a.state === 'ready';
  a.gen++;
  if (wasReady && a.visible) call(() => a.mod.onExit?.(dir, a.ctx));
  teardown(a, wasReady);
}

/* ---------- HUD ---------- */
const chromeState = { override: null, title: 'Jeff', t: 0, themeAt: -1e9 };
function setTitle(t) {
  chromeState.override = t == null ? null : String(t);
  document.title = chromeState.override ?? chromeState.title;
}

async function loadHud(name) {
  const el = document.getElementById('hud-' + name);
  if (!el) return;
  const base = new URL(`hud/${name}/`, ROOT);
  try {
    const [mod] = await Promise.all([import(new URL('module.js', base).href), libs]);
    if (mod.meta?.css) await loadCSS(new URL('module.css', base).href);
    const h = { name, el, mod, base, mode: null, ready: false, scope: makeScope('hud.' + name, false) };
    const sc = h.scope;
    h.ctx = {
      id: name, root: el, frame: hframe, viewport: vp, tier: rt.tier, motion: rt.motion,
      state: sc.state, bus: sc.bus, timers: sc.timers, listen: sc.listen, canvas: sc.canvas,
      safe: governed('hud.' + name), util: { ...util, rng: M.makeRng((SEED ^ M.hash(name)) >>> 0) },
      palette: paletteApi('S0'), text: { split: T.split, unsplit: T.unsplit }, units: U,
      url: (rel) => new URL(rel, base).href, nudge, qa: QA,
      setMotion: (m) => setMotion(m, true),
      chrome: { title: setTitle },
    };
    await mod.init(el, h.ctx);
    h.ready = true;
    hud[name] = h;
    applyHudModes();
  } catch (e) {
    report(`hud ${name} failed to load`, e);
  }
}

function applyHudModes() {
  const a = acts[cur];
  for (const name of HUD_NAMES) {
    const h = hud[name];
    if (!h || !h.ready) continue;
    const m = a ? a.hud[name] : HUD_DEFAULT[name];
    if (m !== h.mode) {
      h.mode = m;
      call(() => h.mod.setMode(m, h.ctx));
    }
  }
}

/* ---------- browser chrome (bible 3, end) ---------- */
function applyChrome(a) {
  chromeState.title = a.title;
  if (chromeState.override == null) document.title = a.title;
  const icon = document.querySelector('link[rel="icon"]');
  if (icon && F) icon.href = F.icon(a.fav); // lib/favicons.js: the avatar, one decay step per act
  const now = performance.now();
  const meta = document.querySelector('meta[name="theme-color"]');
  const theme = a.theme || P?.get(a.key, 'bg') || '#F4F7FB';
  if (meta && meta.content !== theme) {
    if (now - chromeState.themeAt < 1000) { scheduleChrome(a, 1000); return; }
    meta.content = theme;
    chromeState.themeAt = now;
  }
}
function scheduleChrome(a, ms = 800) {
  clearTimeout(chromeState.t);
  chromeState.t = setTimeout(() => { if (acts[cur] === a) applyChrome(a); }, ms);
}

/* ---------- config: tier and motion ---------- */
function initialTier() {
  const q = Q.get('tier');
  if (/^[ABC]$/.test(q || '')) { rt.tierLocked = true; return q; }
  const n = navigator;
  if (n.connection && n.connection.saveData) return 'B';
  if (/Android/i.test(n.userAgent) && ((n.deviceMemory && n.deviceMemory <= 4) || (n.hardwareConcurrency && n.hardwareConcurrency <= 4))) return 'B';
  return 'A';
}
function setMotion(m, fromUser) {
  if (m !== 'full' && m !== 'reduced') return;
  if (fromUser) rt.motionUser = true;
  if (m === rt.motion) return;
  rt.motion = m;
  applyConfig();
}
function setTier(t) {
  if (!/^[ABC]$/.test(t) || t === rt.tier) return;
  rt.tier = t;
  rt.tierLocked = true;
  applyConfig();
}
function applyConfig() {
  DOC.dataset.tier = rt.tier;
  DOC.dataset.motion = rt.motion;
  sset('runtime.tier', rt.tier);
  sset('runtime.motion', rt.motion);
  for (const a of acts) {
    if (a.inline) { a.el.dataset.tier = rt.tier; a.el.dataset.motion = rt.motion; }
    if (a.state !== 'ready' || !a.ctx) continue;
    a.el.dataset.tier = rt.tier;
    a.el.dataset.motion = rt.motion;
    a.ctx.tier = rt.tier;
    a.ctx.motion = rt.motion;
    call(() => a.mod.onConfig?.(a.ctx));
  }
  for (const name of HUD_NAMES) {
    const h = hud[name];
    if (!h || !h.ready) continue;
    h.ctx.tier = rt.tier;
    h.ctx.motion = rt.motion;
    call(() => h.mod.onConfig?.(h.ctx));
  }
}

/* ---------- measurement ---------- */
function measureViewport() {
  vp.h = probeS.offsetHeight || window.innerHeight;
  vp.lh = probeL.offsetHeight || window.innerHeight;
  vp.w = DOC.clientWidth;
  vp.dpr = window.devicePixelRatio || 1;
  vp.coarse = matchMedia('(pointer: coarse)').matches;
  innerH = window.innerHeight;
}
function measure() {
  const sy = window.scrollY;
  for (const a of acts) {
    const r = a.el.getBoundingClientRect();
    a.top = r.top + sy;
    a.height = r.height;
  }
  measureViewport();
  docPx = DOC.scrollHeight;
  maxY = Math.max(0, docPx - innerH);
  sset('runtime.docPx', docPx);
  needMeasure = false;
}
/* Debounced resize. Compare with the viewport at the last onResize dispatch, never with the last
   measure: the ResizeObserver re-measures first, so comparing with vp would always see "no change". */
let rzT = 0, resizes = 0;
const lastDispatch = { w: 0, h: 0 };
function onResize() {
  measureViewport();
  if (vp.w !== lastDispatch.w || Math.abs(vp.h - lastDispatch.h) >= 160) {
    lastDispatch.w = vp.w;
    lastDispatch.h = vp.h;
    resizes++;
    measure();
    for (const a of acts) if (a.state === 'ready' && a.ctx) call(() => a.mod.onResize?.(a.ctx));
    for (const name of HUD_NAMES) { const h = hud[name]; if (h?.ready) call(() => h.mod.onResize?.(h.ctx)); }
  } else {
    maxY = Math.max(0, docPx - innerH);
  }
}

/* ---------- frame loop (bible 4.3) ---------- */
function frame(now) {
  rafId = requestAnimationFrame(frame);
  let raw = now - last;
  last = now;
  if (!(raw >= 0)) raw = 0;
  const scaled = frozen ? 0 : raw * timeScale;
  clock += scaled;
  const dt = Math.min(scaled, 50);
  if (needMeasure) measure();
  if (R.driver) R.driver.step(scaled);

  y = M.clamp(window.scrollY, 0, maxY);
  if (y !== prevY) {
    if (!firstScrollAt) firstScrollAt = now;
    dir = y > prevY ? 1 : -1;
  }
  vel = raw > 0 ? M.damp(vel, ((y - prevY) * 1000) / raw, 12, raw) : vel;
  sset('counter.px', y);
  sset('counter.in', U.pxToIn(y));

  const h = vp.h || innerH, lh = Math.max(vp.lh, h);
  const mid = y + h / 2;
  const prevCur = cur;
  let c = acts.length - 1;
  for (let i = 0; i < acts.length; i++) {
    if (mid < acts[i].top + acts[i].height) { c = i; break; }
  }
  if (c !== cur) {
    if (acts[cur]) acts[cur].el.classList.remove('is-current');
    cur = c;
    const a = acts[cur];
    a.el.classList.add('is-current');
    sset('runtime.act', a.id);
    applyHudModes();
    scheduleChrome(a);
  }

  const global = maxY ? y / maxY : 0;
  const ca = acts[cur];
  if (ca) {
    const cs = ca.height - h;
    hframe.p = cs > 1 ? M.clamp((y - ca.top) / cs) : y >= ca.top ? 1 : 0;
    hframe.decay = M.lerp(ca.decay[0], ca.decay[1], hframe.p);
  }
  for (const a of acts) {
    const top = a.top, bot = a.top + a.height;
    const dist = top > y + lh ? top - (y + lh) : bot < y ? y - bot : 0;
    if (a.state === 'idle' && dist <= NEAR * h) loadAct(a);
    else if (dist > FAR * h && (a.state === 'ready' || a.state === 'loading')) unloadAct(a);
    if (a.state !== 'ready') continue;
    const span = a.height - h;
    const p = span > 1 ? M.clamp((y - top) / span) : y >= top ? 1 : 0;
    const D = M.lerp(a.decay[0], a.decay[1], p);
    a.p = p;
    if (!a.module) continue;
    const visible = top < y + lh && bot > y;
    if (visible !== a.visible) {
      a.visible = visible;
      const d = y !== prevY ? dir : top > y ? 1 : -1;
      call(() => (visible ? a.mod.onEnter : a.mod.onExit)?.(visible ? d : bot <= y ? 1 : -1, a.ctx));
    }
    if (!visible) continue;
    if (Math.abs(p - a.lastP) > 0.0005 || ((p === 0 || p === 1) && p !== a.lastP)) {
      a.el.style.setProperty('--p', p.toFixed(4));
      a.lastP = p;
    }
    if (Math.abs(D - a.lastD) > 0.005) {
      a.el.style.setProperty('--d', D.toFixed(3));
      a.lastD = D;
    }
    const f = a.ctx.frame;
    f.travel = M.clamp((y + h - top) / (a.height + h));
    f.global = global; f.y = y; f.velocity = vel; f.direction = dir; f.time = clock; f.decay = D; f.p = p;
    try { a.mod.update(p, dt, a.ctx); } catch (e) {
      report(`${a.id} update`, e);
      a.state = 'failed';
      a.el.classList.add('is-failed');
    }
  }

  hframe.y = y; hframe.velocity = vel; hframe.direction = dir; hframe.time = clock;
  hframe.global = global; hframe.act = acts[cur]?.id || null; hframe.actIndex = cur;
  hframe.docPx = docPx; hframe.maxY = maxY;
  for (const name of HUD_NAMES) {
    const hm = hud[name];
    if (!hm || !hm.ready) continue;
    try { hm.mod.update(dt, hm.ctx); } catch (e) { report(`hud ${name} update`, e); hm.ready = false; }
  }

  runTimers();
  if (R.driver) R.driver.after(scaled, prevCur < 0 ? cur : prevCur);
  monitor(raw, now);
  prevY = y;
  if (R.onFrame) R.onFrame(raw, now);
}

/* tier monitor (bible 5.4) */
function monitor(raw, now) {
  if (rt.tierLocked || timeScale !== 1 || frozen || !firstScrollAt || now - firstScrollAt < 1000) return;
  if (raw > 250) return;
  monBuf.push(raw);
  if (monBuf.length < 90) return;
  const slow = monBuf.filter((d) => d > 24).length / monBuf.length;
  const steady = monBuf.filter((d) => Math.abs(d - 33.3) < 4).length / monBuf.length > 0.7;
  monBuf = [];
  if (slow > 0.2 && !steady && now - lastDrop > 4000) tierDown('frame budget');
}

/* ---------- QA (bible 4.3): js/qa.js loads only with ?qa and gets this internal view ---------- */
const R = {
  VERSION, SEED, acts, hud, rt, vp, store, errors, emit, sget, tierDown,
  setTier, setMotion: (m) => setMotion(m, true),
  get cur() { return cur; }, get y() { return y; }, get maxY() { return maxY; }, get docPx() { return docPx; },
  get clock() { return clock; }, get resizes() { return resizes; },
  get timeScale() { return timeScale; }, set timeScale(v) { timeScale = v; },
  get frozen() { return frozen; }, set frozen(v) { frozen = v; },
  driver: null, onFrame: null,
};

/* ---------- boot ---------- */
/** Producer decision: the site-wide "please" count is declared, not counted live.
 *  Each act shell and HUD mount carries data-please-n="N" (qa/check.mjs verifies N against
 *  the [data-please] markers in that act's copy, and the counter's caption strings);
 *  the runtime sums them at boot into runtime.pleaseTotal. */
function pleaseTotal() {
  let t = 0;
  for (const el of document.querySelectorAll('main > .act[data-please-n], #hud [data-please-n]')) t += parseInt(el.dataset.pleaseN, 10) || 0;
  return t;
}

function probe(cls) {
  let el = document.querySelector('.' + cls);
  if (!el) {
    el = document.createElement('div');
    el.className = 'u-probe ' + cls;
    el.setAttribute('aria-hidden', 'true');
    document.body.appendChild(el);
  }
  return el;
}

async function boot() {
  probeS = probe('u-probe-s');
  probeL = probe('u-probe-l');
  mainEl = document.querySelector('main');
  [...mainEl.querySelectorAll(':scope > .act')].forEach((el, i) => acts.push(parseShell(el, i)));
  rt.tier = initialTier();
  const mq = matchMedia('(prefers-reduced-motion: reduce)');
  const qm = Q.get('motion');
  rt.motionUser = qm === 'full' || qm === 'reduced';
  rt.motion = rt.motionUser ? qm : mq.matches ? 'reduced' : 'full';
  mq.addEventListener?.('change', (e) => { if (!rt.motionUser) setMotion(e.matches ? 'reduced' : 'full'); });
  sset('cookie.choice', null);
  sset('runtime.pleaseTotal', pleaseTotal());
  applyConfig();
  measure();
  lastDispatch.w = vp.w;
  lastDispatch.h = vp.h;
  prevY = y = M.clamp(window.scrollY, 0, maxY);

  new ResizeObserver(() => { needMeasure = true; }).observe(mainEl);
  window.addEventListener('resize', () => { clearTimeout(rzT); rzT = setTimeout(onResize, 150); });
  window.addEventListener('pageshow', (e) => { if (e.persisted) { needMeasure = true; last = performance.now(); } });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { cancelAnimationFrame(rafId); rafId = 0; }
    else if (!rafId) { last = performance.now(); rafId = requestAnimationFrame(frame); }
  });

  last = performance.now();
  if (!document.hidden) rafId = requestAnimationFrame(frame);
  await Promise.all(HUD_NAMES.map(loadHud));

  const fonts = DOC.dataset.fonts;
  if (fonts) {
    const go = () => setTimeout(() => {
      loadCSS(new URL(fonts, document.baseURI).href)
        .then(() => document.fonts.load('400 1em "Sess Recursive"'))
        .then(() => { needMeasure = true; })
        .catch((e) => report('fonts', e));
    }, 1500);
    if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once: true });
  }
}

const booted = boot().catch((e) => report('boot', e));
if (QA) {
  window.__qa = { ready: Promise.all([booted, import('./qa.js')]).then(([, m]) => { m.install(R, window.__qa); }) };
}
