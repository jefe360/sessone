/**
 * hud/eggs · Task 14 (Easter Egg Lead). The site-wide hidden layer from docs/copy/eggs.md: E02 to E24.
 * E01 and E25 live in index.html (docs/patches/eggs-index.md); E20 to E22 are static files.
 * HUD contract (bible 4.5): meta {id, css}, init, setMode, update(dt, ctx), destroy, onConfig, onResize.
 * modes: on (every shell). Quiet zones are computed here: Act 1 above 1,440 px, and all of Act 11.
 *   A future eggs:quiet mode is honored as a quiet zone too.
 * reads: ctx.frame (act, y, p, docPx, maxY, time), runtime.docPx, cookie.choice, ctx.viewport
 * writes: no state keys · emits: egg:found {id}, egg:hold {key} · listens: egg:cue {id}
 * chrome: ctx.chrome.title (E03 only) · globals: ten console commands (E02), defined in init, deleted in destroy
 * listeners (ctx.listen; none calls preventDefault): document visibilitychange, keydown, selectionchange,
 *   copy, mouseout, pointerdown, pointermove, pointerup, pointercancel; window beforeprint, afterprint;
 *   matchMedia(prefers-color-scheme: dark) change
 * tiers: identical (text only) · reduced: toasts fade without the rise; no avatar boop
 * never: storage, clipboard, network, permission prompts, alert/confirm/prompt, console.warn or console.error
 * QA: under ?qa the motion eggs (E04, E05, E07) stay off unless the URL also has &eggs.
 *   Under ?qa only, window.__eggs is a read-only log of every reaction, for tests.
 */
/* You found the egg code. This is the nest. Everything in here is a joke, written down very carefully. */
import * as C from './copy.js';

export const meta = { id: 'eggs', css: true };

const INK = '.u-ink, .a01-secret';
const AVATAR = '[data-egg=avatar], .a01-avatar';
const PRISTINE = 1440;
const GAP = 8000;
const MPH = 1689.6; /* CSS px per second in 1 mph: 17.6 in/s x 96 */
const CHEAT = 'ArrowUp ArrowUp ArrowDown ArrowDown ArrowLeft ArrowRight ArrowLeft ArrowRight b a';
const WORD_ORDER = ['please', 'giraffe', 'cookie', 'thanks', 'sorry', 'help', 'stop', 'jeff', 'hey'];
const SEEN = ['E02', 'E03', 'E04', 'E05', 'E06', 'E07', 'E08', 'E09', 'E10', 'E11', 'E12', 'E13', 'E14',
  'E15', 'E16', 'E17', 'E18', 'E19', 'E23'];
const STYLE = {
  greet: 'font: 600 18px ui-rounded, system-ui, sans-serif; color: #1A1F27; background: #F4F7FB; padding: 6px 10px; border-radius: 8px;',
  body: 'font: 14px system-ui, sans-serif; color: #5E6673;',
  diary: 'font: 13px ui-monospace, Menlo, Consolas, monospace; color: #5E6673;',
};
const NS = 'http://www.w3.org/2000/svg';

let S = null;

/* ---------- small helpers ---------- */
function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}
function svgEl(tag, attrs) {
  const n = document.createElementNS(NS, tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  return n;
}
function nAct(id) {
  const n = id ? parseInt(id.slice(3, 5), 10) : 1;
  return n >= 1 && n <= 11 ? n : 1;
}
/** Act maps: keys "4", "2-6", "7,8", "1-4,6-8". */
function pick(map, n) {
  if (map == null || typeof map === 'string' || Array.isArray(map)) return map;
  for (const k of Object.keys(map)) {
    for (const part of k.split(',')) {
      const [a, b] = part.split('-').map(Number);
      if (n >= a && n <= (Number.isFinite(b) ? b : a)) return map[k];
    }
  }
  return null;
}
const seq = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);
const fill = (s, vals) => String(s).replace(/\{(\w+)\}/g, (m, k) => (vals && k in vals ? vals[k] : m));
const fineNow = () => matchMedia('(pointer: fine)').matches && !matchMedia('(any-pointer: coarse)').matches;
const docPx = () => S.ctx.frame.docPx || S.ctx.state.get('runtime.docPx') || 0;
const docLen = () => S.ctx.units.formatPx(docPx());

function log(text, style = 'body') {
  console.log('%c%s', STYLE[style], text);
  S.log.push({ id: 'console', kind: 'console', text });
}
function found(id, kind, text) {
  S.found.add(id);
  S.log.push({ id, kind, text: text || '' });
  S.ctx.bus.emit('egg:found', { id });
}

/* ---------- zones (eggs.md 0.3) ---------- */
function zone() {
  if (S.mode === 'quiet' || S.act === 11) return 'still';
  if (S.act === 1 && S.y < PRISTINE) return 'pristine';
  return 'open';
}
function whisper(entry) {
  if (zone() === 'pristine' && !entry.wBoth) {
    const a = seq(pick(entry.act, 1));
    if (a.length) return a.join(' ');
  }
  return entry.w;
}
/** Options for an egg whose copy is an {act, w, wBoth} entry. */
function o(entry, prio, extra) {
  return { lines: pick(entry.act, S.act), w: whisper(entry), prio, announce: prio >= 2, ...extra };
}

/* ---------- the toast (eggs.md 0.4, 0.5) ---------- */
/** prio: 1 motion, 2 environment, 3 deliberate. Returns 'shown' | 'whisper' | 'queued' | ''. */
function react(id, opt) {
  const z = zone();
  if (z !== 'open' && !(z === 'pristine' && opt.pristine)) {
    if (opt.prio >= 2 && opt.w) {
      log('(whispering) ' + fill(opt.w, opt.vals));
      found(id, 'whisper', opt.w);
      return 'whisper';
    }
    return '';
  }
  const lines = seq(opt.lines).map((l) => fill(l, opt.vals));
  if (!lines.length) return '';
  const r = S.run;
  /* A deliberate action (3) always shows, replacing whatever is up: the visitor just did something new.
     Environment and motion eggs wait for anything of their own rank or higher, and for the 8 s gap. */
  const busy = r && opt.prio < 3 && opt.prio <= r.prio && !(opt.gapFree && r.id === id);
  const gap = !r && opt.prio < 3 && S.clock - S.lastEnd < GAP && S.lastId !== id;
  if (busy || gap) {
    if (opt.retry && S.pending.length < 3) {
      S.pending.push({ id, opt, act: S.act, until: S.clock + 30000 });
      return 'queued';
    }
    return '';
  }
  start(id, lines, opt);
  found(id, 'toast', lines.join(' / '));
  return 'shown';
}
function fireOnce(key, id, opt) {
  if (S.once.has(key)) return false;
  const r = react(id, opt);
  if (r) S.once.add(key);
  return !!r;
}
function start(id, lines, opt) {
  stop(false);
  S.run = {
    id, lines, i: 0, prio: opt.prio, announce: !!opt.announce, pristine: !!opt.pristine,
    abort: opt.abort ? fill(opt.abort, opt.vals) : null, y0: S.y, onEnd: opt.onEnd || null, cancel: null,
  };
  step();
}
function step() {
  const r = S.run;
  const line = r.lines[r.i];
  S.text.textContent = line;
  if (!S.toast.classList.contains('is-on')) S.toast.classList.add('is-on');
  else if (S.ctx.motion !== 'reduced' && S.text.animate) S.text.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200 });
  if (r.announce) S.live.textContent = line;
  const ms = Math.min(4000, Math.max(2400, 55 * line.length));
  r.cancel = S.ctx.timers.after(ms, () => {
    if (S.run !== r) return;
    if (++r.i < r.lines.length) step();
    else { stop(true); if (r.onEnd) r.onEnd(); }
  });
}
function stop(ended) {
  const r = S.run;
  if (!r) return;
  if (r.cancel) r.cancel();
  S.run = null;
  S.toast.classList.remove('is-on');
  if (ended) { S.lastEnd = S.clock; S.lastId = r.id; }
}
function abortRun(line) {
  const r = S.run;
  if (r.cancel) r.cancel();
  r.lines = [line];
  r.i = 0;
  r.abort = null;
  r.onEnd = null;
  step();
}

/** Toast top: below the counter mount when it overlaps the toast's centered column (phones), else 56 px. */
function dodge(counter) {
  if (!S) return;
  const r = counter.getBoundingClientRect();
  const vw = S.ctx.viewport.w || r.right;
  const hit = r.height > 1 && r.left < vw / 2 + 146;
  S.root.style.setProperty('--he-top', hit ? Math.round(r.bottom + 10) + 'px' : '0px');
}

/* ---------- E02 the console ---------- */
function commands() {
  const U = S.ctx.units;
  return {
    help() { log(C.HELP.join('\n')); },
    measure() {
      const doc = docPx();
      const pct = Math.min(100, Math.round((100 * (S.y + (S.ctx.viewport.h || 0))) / Math.max(1, doc)));
      log(fill(C.MEASURE.main, { pos: U.formatPx(S.y), docLen: U.formatPx(doc), pct }));
      log(C.MEASURE.basis);
      const extra = pick(C.MEASURE.act, S.act);
      if (extra) log(extra);
    },
    cookies() {
      log(C.COOKIES.head);
      log(C.COOKIES.empty);
      log(C.COOKIES.storage);
      const ch = S.ctx.state.get('cookie.choice');
      log(ch === 'accept' ? C.COOKIES.accept : ch === 'reject' ? C.COOKIES.reject : S.maxAct >= 2 ? C.COOKIES.none : C.COOKIES.early);
    },
    jeff() { log(pick(C.JEFF, S.act)); },
    facts() { log(S.maxAct >= 11 ? C.FACTS.after : C.FACTS.before); },
    please() { for (const l of C.PLEASE) log(l); },
    giraffe() { log(S.maxAct < 3 ? C.GIRAFFE.none : pick(C.GIRAFFE.act, S.act)); },
    eggs() {
      const n = SEEN.filter((id) => S.found.has(id)).length;
      log(fill(C.EGGS.count, { n }));
      log(C.EGGS.off);
      log(C.EGGS.date);
      log(n >= SEEN.length ? C.EGGS.all : C.EGGS.some);
    },
    sudo() { log(C.SUDO); },
    teapot() { for (const l of C.TEAPOT) log(l); if (S.maxAct >= 8) log(C.TEAPOT_LATE); },
  };
}
function defineGlobal(name, value) {
  try {
    Object.defineProperty(window, name, { value, configurable: true, writable: true, enumerable: false });
    S.globals.push(name);
  } catch (e) { /* a non-configurable global of that name already exists: leave it alone */ }
}

/* ---------- E11 the certificate ---------- */
function ruler() {
  const s = svgEl('svg', { class: 'he-c-ruler', width: '6in', height: '0.75in', viewBox: '0 0 576 72', 'aria-hidden': 'true' });
  s.appendChild(svgEl('rect', { x: '0.5', y: '0.5', width: '575', height: '71', fill: 'none', stroke: '#1F1B16', 'stroke-width': '1' }));
  let d = '';
  for (let i = 0; i <= 48; i++) {
    const x = Math.min(575.5, Math.max(0.5, i * 12));
    const h = i % 8 === 0 ? 30 : i % 4 === 0 ? 22 : i % 2 === 0 ? 15 : 9;
    d += `M${x} 0.5V${h}`;
  }
  s.appendChild(svgEl('path', { d, fill: 'none', stroke: '#1F1B16', 'stroke-width': '1' }));
  for (let i = 0; i <= 6; i++) {
    const t = svgEl('text', {
      x: String(i === 0 ? 5 : i === 6 ? 571 : i * 96), y: '52', 'font-size': '15',
      'text-anchor': i === 0 ? 'start' : i === 6 ? 'end' : 'middle', fill: '#1F1B16',
    });
    t.textContent = String(i);
    s.appendChild(t);
  }
  return s;
}
function seal() {
  const s = svgEl('svg', { class: 'he-c-seal', width: '1.25in', height: '1.25in', viewBox: '0 0 120 120', 'aria-hidden': 'true' });
  s.appendChild(svgEl('circle', { cx: '60', cy: '60', r: '57', fill: 'none', stroke: '#1F1B16', 'stroke-width': '1.5' }));
  s.appendChild(svgEl('circle', { cx: '60', cy: '60', r: '41', fill: 'none', stroke: '#1F1B16', 'stroke-width': '0.75' }));
  s.appendChild(svgEl('path', { id: 'he-seal-arc', d: 'M60 60m-49 0a49 49 0 1 1 98 0a49 49 0 1 1 -98 0', fill: 'none' }));
  const t = svgEl('text', { 'font-size': '7.4', 'letter-spacing': '0.4', fill: '#1F1B16' });
  const tp = svgEl('textPath', { href: '#he-seal-arc', textLength: '300', lengthAdjust: 'spacingAndGlyphs' });
  tp.textContent = C.CERT.seal;
  t.appendChild(tp);
  s.appendChild(t);
  const j = svgEl('text', { x: '60', y: '73', 'text-anchor': 'middle', 'font-size': '38', 'font-weight': '700', fill: '#1F1B16' });
  j.textContent = 'J';
  s.appendChild(j);
  return s;
}
function buildCert() {
  const c = el('section', 'he-cert');
  c.setAttribute('aria-hidden', 'true');
  const E = (S.cert = {});
  const add = (k, cls, text) => { const n = el('p', cls, text); c.appendChild(n); E[k] = n; };
  add('brand', 'he-c-brand', C.CERT.brand);
  add('title', 'he-c-title', C.CERT.title);
  add('certifies', 'he-c-l', C.CERT.certifies);
  add('who', 'he-c-who', C.CERT.who);
  add('withheld', 'he-c-fine', C.CERT.withheld);
  add('scrolled', 'he-c-l', C.CERT.fbScrolled);
  add('seen', 'he-c-l', C.CERT.fbSeen);
  add('remark', 'he-c-remark', C.CERT.fbRemark);
  add('total', 'he-c-p', C.CERT.fbTotal);
  add('scrolls', 'he-c-p', C.CERT.scrolls);
  const rw = el('div', 'he-c-rulerbox');
  rw.appendChild(ruler());
  c.appendChild(rw);
  add('ruler', 'he-c-cap', C.CERT.ruler);
  add('rulerFine', 'he-c-fine', C.CERT.rulerFine);
  const row = el('div', 'he-c-row');
  E.sig = el('p', 'he-c-sig');
  E.wit = el('p', 'he-c-sig he-c-wit', C.CERT.witnessTouch);
  row.append(E.sig, seal(), E.wit);
  c.appendChild(row);
  add('issued', 'he-c-issued', C.CERT.fbIssued);
  signer(false);
  return c;
}
function signer(struck) {
  const s = S.cert.sig;
  s.textContent = C.CERT.signed + ' ';
  if (struck) {
    s.appendChild(el('s', 'he-c-struck', C.CERT.jeff));
    s.appendChild(document.createTextNode(' '));
    s.appendChild(el('span', 'he-c-script', C.CERT.website));
  } else {
    s.appendChild(el('span', 'he-c-script', C.CERT.jeff));
  }
}
/* A print can come before the next frame (a jump, then Print at once): read the live position and act, so
   the certificate never shows a stale one (independent QA N10: "0.5 in ... Act 1" printed from Act 9). */
function syncNow() {
  const d = S.root.ownerDocument, w = d.defaultView, y = Math.max(0, w.scrollY);
  if (Math.abs(y - S.y) <= 1) return;
  S.y = y;
  const a = d.elementFromPoint(w.innerWidth / 2, w.innerHeight / 2)?.closest('main > .act');
  if (a && a.id !== S.actId) enterAct(a.id);
}
function fillCert() {
  const E = S.cert, n = S.act, doc = docPx();
  const sheets = Math.round(doc / 96 / 11);
  E.scrolled.textContent = fill(C.CERT.scrolled, { pos: S.ctx.units.formatPx(S.y) });
  E.seen.textContent = fill(C.CERT.seen, { n, name: C.ACT_NAMES[n] });
  E.remark.textContent = fill(C.CERT.remark, { remark: C.REMARKS[n] });
  E.total.textContent = fill(C.CERT.total, { docLen: docLen(), sheets, saved: Math.max(0, sheets - 1) });
  signer(n >= 7);
  E.wit.textContent = S.fine ? C.CERT.witnessFine : C.CERT.witnessTouch;
  const date = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  E.issued.textContent = fill(C.CERT.issued, { date });
}

/* ---------- act entry: diary (E02), fine print (E19), dark at load (E10), calendar (E24) ---------- */
function enterAct(id) {
  S.actId = id;
  const n = (S.act = nAct(id));
  S.maxAct = Math.max(S.maxAct, n);
  S.root.classList.toggle('is-night', n === 7 || n === 8);
  S.root.classList.toggle('is-dream', n === 9);
  const fp = C.FINE[n];
  S.small.hidden = !fp;
  if (fp && S.smallText.textContent !== fp) {
    S.smallText.textContent = fp;
    if (S.ctx.motion !== 'reduced' && S.smallText.animate) S.smallText.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
  }
  if (!S.diary.has(n)) { S.diary.add(n); log(C.DIARY[n], 'diary'); }
  if (n === 7 && S.darkAtLoad) fireOnce('E10:load', 'E10', { lines: C.DARK_LOAD, prio: 2, announce: true, retry: true });
  calendar(n);
}
function clockStr(d) {
  const h = d.getHours();
  return `${h % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')} ${h < 12 ? 'a.m.' : 'p.m.'}`;
}
function calendar(n) {
  const d = S.date;
  const cal = (key, line, vals) => fireOnce('E24:' + key, 'E24', { lines: line, vals, prio: 2, announce: true, retry: true });
  if (n === 8 && d.m === 4 && d.d === 1) cal('april', C.CAL.april, { years: d.y - 1998 });
  if (n === 7) {
    if (d.m === 2 && d.d === 29) cal('leap', C.CAL.leap);
    else {
      const now = new Date(), h = now.getHours();
      if (h >= 22 || h < 5) cal('night', C.CAL.night, { time: clockStr(now) });
    }
  }
  if (n === 2 && d.m === 1 && d.d === 1) cal('newyear', C.CAL.newyear);
}

/* ---------- E23 desktop thumb ---------- */
function thumb(id) {
  if (!S.fine) return;
  if ((id === 'thumb' && S.act !== 4) || (id === 'thumb-correction' && S.act !== 10)) return;
  const lines = id === 'thumb' ? (S.keyScroll >= 10 ? C.THUMB_KEYS : C.THUMB_MOUSE) : C.THUMB_FIX;
  fireOnce('E23:' + id, 'E23', { lines, prio: 2, announce: true, retry: true });
}

/* ---------- motion detectors: E04, E05, E07 ---------- */
function idle(z) {
  const r = S.run;
  if (r && r.id === 'E04') {
    if (r.abort && Math.abs(S.y - r.y0) > 40) abortRun(r.abort);
    return;
  }
  if (Math.abs(S.y - S.idleY) > 2) { S.idleY = S.y; S.still = S.clock; S.frozeAt = 0; }
  if (S.frozeAt && S.clock >= S.frozeAt) {
    S.frozeAt = 0;
    if (S.act === 4) react('E04', { lines: C.IDLE_FROZE, prio: 1 });
    return;
  }
  const n = S.act;
  if (z !== 'open' || S.clock - S.still < (n === 6 ? 20000 : 15000) || S.once.has('E04:' + n) || !C.IDLE[n]) return;
  const onEnd = n === 4 ? () => { if (Math.abs(S.y - S.idleY) <= 2) S.frozeAt = S.clock + 6000; } : null;
  if (react('E04', { lines: C.IDLE[n], prio: 1, abort: C.IDLE_ABORT[n] || null, onEnd })) S.once.add('E04:' + n);
}
function speed(dy, raw, z) {
  if (!(raw > 0) || raw > 100 || Math.abs(dy) > 3000) { S.fastN = 0; S.vbuf.length = 0; return; }
  const v = (Math.abs(dy) * 1000) / raw;
  S.vbuf.push(v);
  if (S.vbuf.length > 3) S.vbuf.shift();
  S.fastN = v >= 12000 ? S.fastN + 1 : 0;
  if (S.fastN < 3 || z !== 'open' || !C.SPEED[S.act]) return;
  const avg = S.vbuf.reduce((a, b) => a + b, 0) / S.vbuf.length;
  fireOnce('E05:' + S.act, 'E05', { lines: C.SPEED[S.act], prio: 1, vals: { mph: (avg / MPH).toFixed(1) } });
}
function reverse(dy, raw, z) {
  if (Math.abs(dy) > 3000) { S.up = 0; return; }
  if (dy < 0) {
    if (!S.up) S.upT0 = S.clock;
    S.up -= dy;
    S.downMs = S.zeroMs = 0;
  } else if (S.up) {
    if (dy > 0) S.downMs += raw; else S.zeroMs += raw;
    if (S.downMs > 200 || S.zeroMs > 1000) S.up = 0;
  }
  if (S.up >= 1500 && S.clock - S.upT0 >= 800 && z === 'open' && C.UP[S.act]) {
    if (fireOnce('E07:' + S.act, 'E07', { lines: C.UP[S.act], prio: 1 })) S.up = 0;
  }
}
/** E05 sweep: 20,000 px or more within 1 s, landing in Act 1. Console only. */
function sweep(now) {
  const ring = S.ring;
  ring.push({ t: now, y: S.y, n: S.act });
  while (ring.length > 1 && now - ring[0].t > 1000) ring.shift();
  if (now < S.sweepCool || S.act !== 1) return;
  let far = ring[0];
  for (const s of ring) if (Math.abs(S.y - s.y) > Math.abs(S.y - far.y)) far = s;
  if (Math.abs(S.y - far.y) < 20000 || far.n === 1) return;
  let t0 = far.t;
  for (const s of ring) if (Math.abs(s.y - far.y) <= 2) t0 = s.t;
  S.sweepCool = now + 2000;
  S.ring = [{ t: now, y: S.y, n: S.act }];
  found('E05', 'sweep');
  if (far.n === 11) { log(C.SWEEP.back); return; }
  const secs = Math.max(now - t0, 1) / 1000;
  const mph = Math.round(Math.abs(S.y - far.y) / secs / MPH).toLocaleString('en-US');
  log(fill(C.SWEEP.top, { pos: S.ctx.units.formatPx(far.y), sec: secs < 0.1 ? secs.toFixed(2) : secs.toFixed(1), mph }));
}

/* ---------- event handlers ---------- */
function onInput() {
  S.still = S.clock;
  S.idleY = S.y;
  S.frozeAt = 0;
}
function onKey(e) {
  onInput();
  const k = e.key || '';
  if (k === ' ' || k === 'PageDown' || k === 'ArrowDown') S.keyScroll++;
  if (e.metaKey || e.ctrlKey) {
    const c = k.toLowerCase();
    const kind = c === 'f' ? 'find' : c === 'z' ? 'undo' : c === 's' ? 'save' : null;
    if (kind && !e.repeat) fireOnce(`E14:${kind}:${S.act}`, 'E14', o(C.SHORTCUTS[kind], 3));
    return;
  }
  if (e.altKey || e.repeat) return;
  if (k === 'Escape') { fireOnce('E14:esc:' + S.act, 'E14', o(C.SHORTCUTS.esc, 3)); return; }
  S.keys.push(k.length === 1 ? k.toLowerCase() : k);
  if (S.keys.length > 10) S.keys.shift();
  if (S.keys.join(' ') === CHEAT) {
    S.keys.length = 0;
    fireOnce('E13:' + S.act, 'E13', o(C.CHEAT, 3, { vals: { docLen: docLen() } }));
    return;
  }
  if (S.act === 6 && /^[0-9#*]$/.test(k)) { keypad(k); return; }
  if (/^[a-z]$/i.test(k)) {
    S.buf = (S.buf + k.toLowerCase()).slice(-12);
    for (const w of WORD_ORDER) {
      if (S.buf.endsWith(w)) { fireOnce(`E12:${w}:${S.act}`, 'E12', o(C.WORDS[w], 3)); break; }
    }
  }
}
function keypad(k) {
  if (k === '1' || k === '2') {
    S.ctx.bus.emit('egg:hold', { key: k });
    S.log.push({ id: 'E15', kind: 'bus', text: 'egg:hold ' + k });
  }
  if (k === '1') S.ones++;
  const pro = k === '1' && S.ones === 5;
  if (!pro && S.clock - S.padAt < 1200) return;
  S.padAt = S.clock;
  const line = pro ? C.KEYPAD.pro : C.KEYPAD[k] || C.KEYPAD.other;
  react('E15', { lines: line, prio: 3, announce: true, gapFree: true });
}
function onDown(e) {
  onInput();
  const a = e.target && e.target.closest ? e.target.closest(AVATAR) : null;
  if (!a) return;
  if (S.press && S.press.cancel) S.press.cancel();
  const p = (S.press = { a, x: e.clientX, y: e.clientY, long: false, moved: false, cancel: null });
  p.cancel = S.ctx.timers.after(650, () => {
    if (S.press === p && !p.moved) { p.long = true; face(true); }
  });
}
function onMove(e) {
  onInput();
  const p = S.press;
  if (p && !p.moved && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 8) {
    p.moved = true;
    if (p.cancel) p.cancel();
  }
}
function onUp() {
  const p = S.press;
  if (!p) return;
  S.press = null;
  if (p.cancel) p.cancel();
  if (p.long || p.moved) return;
  boop(p.a);
  const now = performance.now();
  S.taps = S.taps.filter((t) => now - t < 700);
  S.taps.push(now);
  if (S.taps.length >= 3) { S.taps.length = 0; face(false); }
}
function onCancel() {
  if (S.press && S.press.cancel) S.press.cancel();
  S.press = null;
}
function boop(a) {
  if (S.ctx.motion === 'reduced' || typeof a.animate !== 'function') return;
  a.animate([{ transform: 'scale(1)' }, { transform: 'scale(.94)' }, { transform: 'scale(1)' }],
    { duration: 320, easing: 'cubic-bezier(.2, .7, .2, 1)' });
}
function face(long) {
  if (S.clock - S.faceAt < 1000) return;
  let lines;
  if (long) lines = pick(C.FACE.long, S.act);
  else if (S.act === 1) lines = C.FACE.first[Math.min(S.faceN, C.FACE.first.length - 1)];
  else lines = pick(C.FACE.later, S.act);
  const r = react('E16', { lines, prio: 3, announce: true, pristine: true, gapFree: true, w: long ? C.FACE.wLong : C.FACE.w });
  if (!r) return;
  S.faceAt = S.clock;
  if (!long && S.act === 1) S.faceN++;
}
function onSelection() {
  if (S.selCancel) S.selCancel();
  S.selCancel = S.ctx.timers.after(900, checkSelection);
}
function inkIn(sel, len) {
  const out = [];
  const add = (n) => { const t = n && n.textContent.trim(); if (t && !out.includes(t)) out.push(t); };
  for (const node of [sel.anchorNode, sel.focusNode]) {
    const e = node && (node.nodeType === 1 ? node : node.parentElement);
    if (e && e.closest) add(e.closest(INK));
  }
  if (len < 3000) sel.getRangeAt(0).cloneContents().querySelectorAll(INK).forEach(add);
  return out;
}
function checkSelection() {
  S.selCancel = null;
  const sel = window.getSelection();
  if (!sel || sel.isCollapsed || !sel.rangeCount) return;
  const text = sel.toString();
  for (const t of inkIn(sel, text.length)) {
    if (S.inkSeen.has(t)) continue;
    if (react('E18', { lines: t, prio: 3, announce: true, pristine: true, w: t })) S.inkSeen.add(t);
    return;
  }
  if (text.length >= 3000) { fireOnce('E17:all', 'E17', o(C.SELECT_ALL, 3, { vals: { docLen: docLen() } })); return; }
  if (text.replace(/\s+/g, '').length >= 12) fireOnce('E17:sel:' + S.act, 'E17', o(C.HIGHLIGHT, 3));
}
function onCopy() {
  fireOnce('E17:copy:' + S.act, 'E17', o(C.COPY, 3));
}
function onMouseOut(e) {
  if (e.relatedTarget || e.clientY > 0 || !S.fine) return;
  if (typeof document.hasFocus === 'function' && !document.hasFocus()) return;
  if (S.clock - S.exitAt < 20000) return;
  if (fireOnce('E06:' + S.act, 'E06', o(C.EXIT, 3))) S.exitAt = S.clock;
}
function title(t) {
  S.title = t;
  S.ctx.chrome.title(t);
}
function onVisibility() {
  if (document.hidden) {
    S.away = null;
    if (zone() !== 'open' || !C.AWAY[S.act]) return;
    S.away = performance.now();
    title(C.AWAY[S.act]);
    return;
  }
  if (S.away == null) return;
  const ms = performance.now() - S.away;
  S.away = null;
  S.returns++;
  const line = ms >= 1800000 ? C.BACK.long
    : S.returns >= 3 ? fill(C.BACK.count, { n: S.returns })
      : ms < 5000 ? C.BACK.quick
        : ms < 120000 ? C.BACK.back
          : fill(C.BACK.mins, { n: Math.floor(ms / 60000) });
  title(line);
  found('E03', 'title', line);
  if (S.titleCancel) S.titleCancel();
  S.titleCancel = S.ctx.timers.after(4000, () => { if (S.title === line) title(null); });
}
function onScheme(e) {
  const dark = !!e.matches;
  fireOnce(`E10:${dark ? 'dark' : 'light'}:${S.act}`, 'E10', o(dark ? C.DARK : C.LIGHT, 2));
}

/* ---------- HUD contract ---------- */
export async function init(root, ctx) {
  const d = new Date(), v = ctx.viewport, f = ctx.frame;
  S = {
    ctx, mount: root, root: null, mode: 'on', act: 1, actId: null, maxAct: 1,
    y: f.y || 0, clock: f.time || 0, tPrev: performance.now(),
    once: new Set(), found: new Set(), diary: new Set(), inkSeen: new Set(),
    run: null, lastEnd: -1e9, lastId: null, pending: [],
    motionOk: !ctx.qa || new URLSearchParams(location.search).has('eggs'),
    fine: fineNow(), still: f.time || 0, idleY: f.y || 0, frozeAt: 0,
    vbuf: [], fastN: 0, up: 0, upT0: 0, downMs: 0, zeroMs: 0, ring: [], sweepCool: 0, signed: false,
    land: v.w > v.h, wLast: v.w, dpr0: v.dpr || 1, dprLast: v.dpr || 1, portAt: -1e9, exitAt: -1e9,
    buf: '', keys: [], keyScroll: 0, padAt: -1e9, ones: 0, press: null, taps: [], faceN: 0, faceAt: -1e9,
    selCancel: null, away: null, returns: 0, title: null, titleCancel: null,
    darkAtLoad: false, date: { m: d.getMonth() + 1, d: d.getDate(), y: d.getFullYear() },
    globals: [], log: [], vvTick: 0, cert: null, ro: null, counterEl: null, vw: v.w, vh: v.h, vdpr: v.dpr, vAt: 0, vDirty: false,
  };

  const R = (S.root = el('div', 'he-root'));
  S.toast = el('div', 'he-toast');
  S.toast.setAttribute('aria-hidden', 'true');
  S.text = el('span', 'he-toast__t');
  S.toast.appendChild(S.text);
  S.live = el('div', 'u-sr he-live');
  S.live.setAttribute('aria-live', 'polite');
  S.small = el('div', 'he-small');
  S.small.setAttribute('aria-hidden', 'true');
  S.small.hidden = true;
  S.smallText = el('span', 'he-small__t');
  S.small.appendChild(S.smallText);
  R.append(S.toast, S.live, S.small, buildCert());
  root.appendChild(R);
  onConfig(ctx);
  /* Make room for the counter's caption bubble and its panel, which hang under the top-right pill.
     A ResizeObserver watches that mount's size (read only; its DOM is never touched). */
  const counter = root.parentElement && root.parentElement.querySelector('#hud-counter');
  if (counter && typeof ResizeObserver === 'function') {
    S.counterEl = counter;
    S.ro = new ResizeObserver(() => dodge(counter));
    S.ro.observe(counter);
  }

  /* E02: greeting, date lines (E24), commands */
  C.GREET.forEach((l, i) => log(l, i ? 'body' : 'greet'));
  if (S.date.m === 4 && S.date.d === 1) log(fill(C.CAL.aprilLog, { years: S.date.y - 1998 }));
  if (S.date.m === 2 && S.date.d === 29) log(C.CAL.leapLog);
  if (S.date.m === 1 && S.date.d === 1) log(C.CAL.newyearLog);
  for (const [name, fn] of Object.entries(commands())) {
    defineGlobal(name, () => { found('E02', 'command', name); fn(); });
  }
  if (ctx.qa) {
    defineGlobal('__eggs', Object.freeze({
      get log() { return S ? S.log.slice() : []; },
      get found() { return S ? [...S.found] : []; },
      get zone() { return S ? zone() : null; },
      get act() { return S ? S.act : null; },
      get toast() { return S && S.run ? S.run.lines[S.run.i] : null; },
      get motionOk() { return S ? S.motionOk : null; },
    }));
  }

  const doc = root.ownerDocument;
  ctx.listen(doc, 'visibilitychange', onVisibility);
  ctx.listen(doc, 'keydown', onKey);
  ctx.listen(doc, 'selectionchange', onSelection);
  ctx.listen(doc, 'copy', onCopy, { passive: true });
  ctx.listen(doc, 'mouseout', onMouseOut, { passive: true });
  ctx.listen(doc, 'pointerdown', onDown, { passive: true });
  ctx.listen(doc, 'pointermove', onMove, { passive: true });
  ctx.listen(doc, 'pointerup', onUp, { passive: true });
  ctx.listen(doc, 'pointercancel', onCancel, { passive: true });
  ctx.listen(window, 'beforeprint', () => { syncNow(); fillCert(); found('E11', 'print'); });
  /* Printing lays the page out with main hidden, and the runtime can briefly re-measure that collapsed
     page. Waiting 600 ms lets it settle back on the visitor's real act before the toast decides anything. */
  ctx.listen(window, 'afterprint', () => { ctx.timers.after(600, () => { if (S) react('E11', o(C.AFTERPRINT, 3)); }); });
  const mq = matchMedia('(prefers-color-scheme: dark)');
  S.darkAtLoad = mq.matches;
  ctx.listen(mq, 'change', onScheme);
  ctx.bus.on('egg:cue', (detail) => { if (detail && detail.id) thumb(detail.id); });
}

export function setMode(mode) {
  if (!S) return;
  S.mode = mode;
}

export function onConfig(ctx) {
  if (S && S.root) S.root.classList.toggle('is-reduced', ctx.motion === 'reduced');
}

/* The runtime's onResize hook can be skipped when its ResizeObserver re-measures first (reported to the
   Integrator), so update() also watches ctx.viewport and calls this once the values settle for 200 ms.
   It only reacts to changes it hasn't handled yet, so being called twice is harmless. */
export function onResize(ctx) {
  if (!S) return;
  const v = ctx.viewport;
  S.fine = fineNow();
  if (S.counterEl) dodge(S.counterEl);
  if (v.coarse) {
    const land = v.w > v.h;
    if (land === S.land) return;
    S.land = land;
    if (land) fireOnce('E08:' + S.act, 'E08', o(C.SIDE, 2, { vals: { docLen: docLen() } }));
    else if (S.clock - S.portAt > 30000 && react('E08', { lines: C.PORTRAIT, prio: 2, announce: true })) S.portAt = S.clock;
    return;
  }
  if (!S.fine) return;
  if (Math.abs((v.dpr || 1) - S.dprLast) > 0.01) {
    S.dprLast = v.dpr || 1;
    S.wLast = v.w;
    const ratio = S.dprLast / S.dpr0;
    if (ratio >= 1.5) {
      found('E19', 'zoom');
      fireOnce('E09:zoom-in', 'E09', { lines: C.ZOOM_IN, prio: 2, announce: true, w: C.RESIZE.w });
    } else if (ratio <= 0.67) {
      fireOnce('E09:zoom-out', 'E09', { lines: C.ZOOM_OUT, prio: 2, announce: true, w: C.RESIZE.w, vals: { docLen: docLen() } });
    }
    return;
  }
  if (Math.abs(v.w - S.wLast) < 120) return;
  S.wLast = v.w;
  const special = v.w < 816 ? C.NARROW : v.w >= 1920 ? C.WIDE : null;
  const opt = o(C.RESIZE, 2, { vals: { w: ctx.units.formatPx(v.w) } });
  if (special) opt.lines = special;
  fireOnce('E09:' + S.act, 'E09', opt);
}

export function update(dt, ctx) {
  if (!S) return;
  const f = ctx.frame, now = performance.now();
  const raw = now - S.tPrev;
  S.tPrev = now;
  S.clock = f.time;
  const dy = f.y - S.y;
  S.y = f.y;
  if (f.act && f.act !== S.actId) enterAct(f.act);
  const v = ctx.viewport;
  if (v.w !== S.vw || v.h !== S.vh || v.dpr !== S.vdpr) { S.vw = v.w; S.vh = v.h; S.vdpr = v.dpr; S.vAt = now; S.vDirty = true; }
  else if (S.vDirty && now - S.vAt > 200) { S.vDirty = false; onResize(ctx); }
  const z = zone();
  if (S.run && z !== 'open' && !(z === 'pristine' && S.run.pristine)) stop(false);
  if (!S.run && S.pending.length) {
    const p = S.pending[0];
    if (p.act !== S.act || S.clock > p.until) S.pending.shift();
    else if (react(p.id, { ...p.opt, retry: false }) === 'shown') S.pending.shift();
  }
  if (S.motionOk) {
    idle(z);
    speed(dy, raw, z);
    reverse(dy, raw, z);
    sweep(now);
  }
  if (!S.signed && S.act === 11 && f.maxY > 0 && f.y >= f.maxY - 4) {
    S.signed = true;
    log(C.SIGNOFF, 'greet');
  }
  if (S.fine && ((S.act === 4 && f.p >= 0.5) || (S.act === 10 && f.p >= 0.6))) thumb(S.act === 4 ? 'thumb' : 'thumb-correction');
  if (++S.vvTick % 30 === 0 && !S.found.has('E19') && window.visualViewport && window.visualViewport.scale >= 3) found('E19', 'zoom');
}

export function destroy(ctx) {
  if (!S) return;
  for (const name of S.globals) { try { delete window[name]; } catch (e) { /* keep going */ } }
  if (S.title != null && ctx && ctx.chrome) ctx.chrome.title(null);
  if (S.run && S.run.cancel) S.run.cancel();
  if (S.ro) S.ro.disconnect();
  if (S.root) S.root.remove();
  S = null;
}
