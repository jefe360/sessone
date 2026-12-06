/**
 * hud/cookie · the cookie banner HUD (Task 9). HUD contract v1.0 (bible 4.5). Copy: library.js
 * (docs/copy/cookie-library.md). One .u-consent element, re-dressed per appearance.
 * modes:
 *   hidden  nothing (leaving Act 2 downward it first says CB-02x, "I’ll be around.", for 1.5 s)
 *   slam    CB-01 slams up (too big, tilted, bouncy); Act 2’s cookie:say switches it to CB-02, CB-05
 *   follow  shows nothing until its act says something (CB-08 in Act 5, CB-10 in Act 7); '' hides it
 *   debris, sky  this module hides its banner; Acts 8 and 9 draw the stand-ins
 *   final   CB-14: small, level, exact size; presses its own [Accept] after 1.5 s; once per load
 * cookie:say {text, id?} picks the entry by id, else the entry whose body matches text exactly
 * (typographic or straight apostrophes); unknown text shows as a plain banner; '' hides. Only in
 * slam and follow modes, and only an entry that belongs to the current act. The latest say is
 * remembered, so a jump back into an act lands on the right banner. (Acts 5 and 7 draw CB-08 and
 * CB-10 inside the act with their shells on cookie:hidden; the follow path here would serve them
 * if a shell ever switched to cookie:follow and the act emitted cookie:say.)
 * Buttons store nothing: receipts (#0001...) and the balance (−1...) live in this module’s memory,
 * published as cookie.receipt (the last receipt number issued, 0 before any) and cookie.balance
 * (0, −1, −2...) for in-act copies that print them (Act 5’s CB-08).
 * This module owns the write to cookie.choice: its own CB-01, CB-02 and CB-08 buttons, and
 * cookie:choose {choice: 'accept' | 'reject', id?} from in-act banners (Act 2’s CB-04 panel, Act 5’s
 * CB-08, Act 9’s sun). An in-act choice issues a receipt or lowers the balance only when it names a
 * receipt banner ({id: 'CB-01' | 'CB-02' | 'CB-08'}): receipts belong to those presses.
 * reads: cookie.choice, act11-personal-page.quietP · writes: cookie.choice, cookie.receipt, cookie.balance
 * listens: cookie:say {text, id?}, cookie:choose {choice, id?}
 * tiers: A, B, C identical · reduced: no slam overshoot or slides; fades of 450 ms; the night banner
 *   holds a fixed tilt; CB-14 fades in, swaps its label and fades out; every string still appears
 */
import { LIB, REGION_LABEL, CLOSE_LABEL, receipt } from './library.js';

export const meta = { id: 'cookie', css: true };

const FADE = 450, OFF = 260, SHOWING = new Set(['slam', 'follow']);
const Y_SPRING = { k: 420, c: 34 }, S_SPRING = { k: 300, c: 12 }, POLITE = { k: 170, c: 26 };
const CRUMB = '<svg class="hk-crumb" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" focusable="false">'
  + '<path d="M10 1.8a8.2 8.2 0 1 0 8.1 9.4 3 3 0 0 1-3.6-3.4 3 3 0 0 1-3.2-3.3A3 3 0 0 1 10 1.8z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-dasharray="2.2 2"/>'
  + '<circle cx="7" cy="9" r=".9" fill="none" stroke="currentColor" stroke-width=".8" stroke-dasharray="1 1"/>'
  + '<circle cx="10.5" cy="13.5" r=".9" fill="none" stroke="currentColor" stroke-width=".8" stroke-dasharray="1 1"/></svg>';
const CROSS = '<svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true" focusable="false"><path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
const CHECK = '<svg class="hk-check" viewBox="0 0 14 14" width="13" height="13" aria-hidden="true" focusable="false"><path d="M2.5 7.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const STAR = (() => {
  let d = '';
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2, r = i % 2 ? 26 : 32;
    d += (i ? 'L' : 'M') + (32 + r * Math.cos(a)).toFixed(1) + ' ' + (32 + r * Math.sin(a)).toFixed(1);
  }
  return `<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><path d="${d}Z"/></svg>`;
})();

let S = null;
const APOS = String.fromCharCode(39);
const norm = (s) => String(s ?? '').replace(/[‘’]/g, APOS).replace(/\s+/g, ' ').trim();
const actNo = (id) => parseInt(String(id || '').slice(3, 5), 10) || 0;
const BODY = new Map(Object.entries(LIB).map(([id, e]) => [norm(e.body), id]));

function h(tag, cls, attrs, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (text != null) e.textContent = text;
  return e;
}

export async function init(root, ctx) {
  S = {
    ctx, mode: 'hidden', prevMode: 'hidden', entered: false, receipts: 0, balance: 0, lastChoice: null,
    view: null, shown: false, slamN: 0, followN: 0, lastSay: null, finalPlayed: false, timers: new Set(),
    y: { x: OFF, v: 0 }, s: { x: 1, v: 0 }, ty: OFF, ts: 1, ySpring: POLITE, op: 0, shrink: 1,
    tilt: 0, scale: 1, fit: 1, drift: '', tf: '', settledAt: 0,
  };
  const wrap = h('div', 'hk');
  wrap.hidden = true;
  const lift = h('div', 'hk-lift');
  const banner = h('section', 'u-consent hk-banner', { role: 'region', 'aria-label': REGION_LABEL });
  lift.appendChild(banner);
  wrap.appendChild(lift);
  root.appendChild(wrap);
  Object.assign(S, { root, wrap, lift, banner });
  ctx.listen(banner, 'click', (e) => {
    const b = e.target.closest && e.target.closest('button[data-k]');
    if (b && banner.contains(b)) press(b.dataset.k, ctx);
  });
  ctx.bus.on('cookie:say', (d) => onSay(d, ctx));
  ctx.bus.on('cookie:choose', (d) => {
    const c = d && d.choice;
    if (c !== 'accept' && c !== 'reject') return;
    if (d.id === 'CB-01' || d.id === 'CB-02' || d.id === 'CB-08') { choose(c); return; } // an in-act copy of a receipt banner
    S.lastChoice = c;
    ctx.state.set('cookie.choice', c);
  });
  ctx.state.set('cookie.receipt', 0);
  ctx.state.set('cookie.balance', 0);
  ctx.state.on('cookie.choice', () => { if (S.view && S.view.id === 'CB-02' && S.view.st === 'ask') render(); });
}

export function setMode(m) {
  if (!S || m === S.mode) return;
  S.prevMode = S.mode;
  S.mode = m;
  S.entered = true;
}

/* ---------- timers (ctx.timers: paused while the tab is hidden, cleared on destroy) ---------- */
function later(ms, fn) {
  const off = S.ctx.timers.after(ms, () => { S.timers.delete(off); fn(); });
  S.timers.add(off);
  return off;
}
function clearLater() { for (const off of S.timers) off(); S.timers.clear(); }

/* ---------- which entry may show now ---------- */
function find(d) {
  if (d && d.id && LIB[d.id]) return d.id;
  return BODY.get(norm(d && d.text)) || null;
}
function candidate(act, now) {
  const L = S.lastSay;
  if (!L) return null;
  if (L.id) return LIB[L.id].act === act ? L : null;
  return now - L.at <= 2000 ? L : null;
}

function onSay(d, ctx) {
  if (!d) return;
  const now = ctx.frame.time, act = actNo(ctx.frame.act);
  const id = find(d);
  const text = String(d.text ?? '');
  S.lastSay = { id, text, at: now };
  if (!SHOWING.has(S.mode)) return;     // remembered for a jump back in, not shown
  if (id && LIB[id].act !== act) return; // another act's banner never shows out of place
  if (!text) { hide(); return; }
  if (id === 'CB-01') { showSlam(S.slamN > 0); return; }
  if (S.view && S.view.id === id && S.shown && !S.away) return;
  show(id ? { id, st: 'ask' } : { id: 'plain', st: 'ask', text }, 'follow');
}

/* ---------- show and hide ---------- */
function look(view) {
  const e = LIB[view.id];
  return view.id === 'plain' ? 'follow' : e.look;
}
function show(view, how) {
  clearLater();
  S.away = null;
  const wasUp = S.shown;
  const newFollow = !S.view || S.view.id !== view.id;
  S.view = view;
  const lk = look(view);
  const rng = S.ctx.util.rng;
  if (lk === 'slam') { S.tilt = 1 + rng(); S.scale = 1.06; }
  else if (lk === 'follow' || lk === 'exit') {
    if (newFollow && lk === 'follow') S.followN++;
    if (lk === 'follow') {
      const sign = S.followN % 2 ? -1 : 1;
      S.tilt = sign * (1.6 + rng() * 0.8);
      S.scale = 0.92 * (1 + sign * (0.04 + rng() * 0.04));
    }
  } else if (lk === 'sale') { S.tilt = -2.5; S.scale = 1; }
  else if (lk === 'night') { S.tilt = -3; S.scale = 0.96; }
  else { S.tilt = 0; S.scale = 1; }
  S.shrink = 1;
  S.wrap.hidden = false;
  render();
  S.shown = true;
  S.ty = 0;
  S.ts = 1;
  if (!wasUp || how === 'slam') {
    S.y.x = OFF;
    S.y.v = 0;
    S.s.x = how === 'slam' ? 0.86 : 1;
    S.s.v = 0;
  }
  S.ySpring = how === 'slam' ? Y_SPRING : POLITE;
  S.wrap.classList.remove('is-out');
}
function hide(fast) {
  clearLater();
  S.away = null;
  if (!S.shown) return;
  S.shown = false;
  S.ty = OFF;
  S.wrap.classList.add('is-out');
  if (fast) { S.y.x = OFF; S.wrap.hidden = true; }
}
function showSlam(again) {
  show({ id: 'CB-01', st: S.lastChoice && again ? 'again' : 'ask', again }, 'slam');
  S.slamN++;
}

/* ---------- the banner's content ---------- */
function fill(n) { return n.replace('{n}', receipt(S.receipts)).replaceAll('{b}', String(S.balance)); }
function btn(k, label, primary, extra) {
  const b = h('button', 'u-consent__btn' + (primary ? ' u-consent__btn--primary' : '') + (extra ? ' ' + extra : ''), { type: 'button', 'data-k': k }, label);
  return b;
}
function content(v) {
  const e = LIB[v.id] || {};
  const B = e.buttons || {};
  const ch = S.ctx.state.get('cookie.choice') ?? null;
  let body = e.body, fine = e.fine || '', buttons = [], manage = false, x = false, crumb = true;
  switch (v.id) {
    case 'CB-01': {
      x = true;
      if (v.st === 'ask' || v.st === 'what' || v.st === 'manage') {
        if (v.again) body = e.again;
        if (v.st === 'what') { body = e.what.body; fine = e.what.fine; }
        if (v.st === 'manage') body = e.manage.body;
        buttons = [btn('accept', B.accept, true), btn('reject', B.reject)];
        if (v.st !== 'what') buttons.push(btn('what', B.what));
        manage = true;
      } else if (v.st === 'again') {
        body = e.again;
        buttons = [btn('change', B.change, false, 'hk-quiet'), btn('what', B.what)];
        manage = true;
      } else if (v.st === 'accepted') {
        body = e.accept.body; fine = fill(e.accept.fine);
        buttons = [btn('change', B.change, false, 'hk-quiet')];
      } else if (v.st === 'rejected') {
        body = e.reject.body; fine = S.balance === 1 ? e.reject.fine1 : fill(e.reject.fine);
        buttons = [btn('change', B.change, false, 'hk-quiet')];
      }
      break;
    }
    case 'CB-02':
      x = true;
      fine = e.fineBy[ch] || e.fineBy.null;
      if (v.st === 'accepted') { body = e.accept.body; fine = fill(e.accept.fine); }
      if (v.st === 'rejected') { body = e.reject.body; fine = fill(e.reject.fine); }
      buttons = [btn('accept', B.accept, true), btn('reject', B.reject)];
      break;
    case 'CB-05':
      x = true;
      if (v.st === 'changed') body = e.changed.body;
      if (v.st === 'gotit') body = e.gotit.body;
      buttons = [btn('changed', B.changed), btn('gotit', B.gotit, true)];
      break;
    case 'CB-08':
      if (v.st !== 'ask') { body = e.done.body; fine = fill(v.st === 'accepted' ? e.acceptFine : e.rejectFine); }
      buttons = [btn('accept', B.accept, true), btn('reject', B.reject)];
      break;
    case 'CB-10':
      if (v.st === 'done') body = e.done.body;
      buttons = [btn('accept', B.accept, true, 'hk-dim'), btn('reject', B.reject, false, 'hk-dim')];
      break;
    case 'CB-14': {
      crumb = false;
      const pressed = v.st === 'pressed';
      const b = btn('accept', pressed ? B.accepted : B.accept, true, 'hk-self');
      b.setAttribute('aria-pressed', pressed ? 'true' : 'false');
      if (S.hover) b.title = e.title;
      if (pressed) b.insertAdjacentHTML('afterbegin', CHECK);
      buttons = [b];
      break;
    }
    case 'CB-02x': crumb = false; break;
    default: body = v.text; crumb = false;
  }
  if (S.away) { body = S.away.body; if (S.away.fine) fine = S.away.fine; }
  return { body, fine, buttons, manage, x, crumb, version: e.version || '', sticker: e.sticker || '' };
}

function render() {
  const v = S.view;
  if (!v) return;
  const c = content(v);
  const b = S.banner;
  const lk = look(v);
  b.className = `u-consent hk-banner hk-look-${lk}`;
  b.textContent = '';
  if (c.x) b.appendChild(btn('x', '', false, 'hk-x')).setAttribute('aria-label', CLOSE_LABEL);
  if (c.x) b.querySelector('.hk-x').innerHTML = CROSS;
  if (c.sticker) { const st = h('span', 'hk-sticker'); st.innerHTML = STAR; st.appendChild(h('span', 'hk-sticker-t', null, c.sticker)); b.appendChild(st); }
  const p = h('p', 'u-consent__text');
  if (c.crumb) p.innerHTML = CRUMB;
  p.appendChild(document.createTextNode(c.body));
  b.appendChild(p);
  if (c.fine) b.appendChild(h('p', 'u-consent__fine', null, c.fine));
  if (c.buttons.length) {
    const row = h('div', 'u-consent__actions');
    for (const x of c.buttons) row.appendChild(x);
    if (c.manage && v.st === 'what') row.appendChild(btn('manage', LIB['CB-01'].buttons.manage, false, 'hk-text'));
    b.appendChild(row);
  }
  if (c.manage && v.st !== 'what') b.appendChild(btn('manage', LIB['CB-01'].buttons.manage, false, 'hk-text hk-manage'));
  if (c.version) b.appendChild(h('span', 'hk-ver', { 'aria-hidden': 'true' }, c.version));
  fit();
}

/** Keep the banner under 22% of the screen: shrink a little (never below 0.85), then drop the fine print. */
function fit() {
  const b = S.banner, vh = S.ctx.viewport.h || 844, max = vh * 0.22;
  b.classList.remove('is-nofine');
  const want = S.scale * S.shrink, rad = (Math.abs(S.tilt) + 2.2 * (look(S.view) === 'night')) * Math.PI / 180;
  const vis = () => b.offsetHeight * Math.cos(rad) + b.offsetWidth * Math.sin(rad); // the tilted box
  let hgt = vis();
  if (want * hgt > max && max / hgt < 0.85) {
    b.classList.add('is-nofine');
    hgt = vis();
  }
  S.fit = Math.max(0.85 / want, Math.min(1, max / (want * hgt)));
  b.style.setProperty('--u-consent-scale', (want * S.fit).toFixed(3));
  b.style.setProperty('--u-consent-tilt', S.tilt.toFixed(2) + 'deg');
  S.drift = '';
}

/* ---------- buttons ---------- */
function choose(c) {
  S.lastChoice = c;
  if (c === 'accept') S.receipts++; else S.balance++;
  S.ctx.state.set('cookie.receipt', S.receipts);
  S.ctx.state.set('cookie.balance', -S.balance);
  S.ctx.state.set('cookie.choice', c);
}
function press(k, ctx) {
  const v = S.view;
  if (!v) return;
  if (k === 'x') { sendAway(v); return; }
  switch (v.id) {
    case 'CB-01':
      if (k === 'accept') { choose('accept'); v.st = 'accepted'; }
      else if (k === 'reject') { choose('reject'); v.st = 'rejected'; }
      else if (k === 'change') {
        const was = ctx.state.get('cookie.choice') ?? S.lastChoice;
        const next = was === 'accept' ? 'reject' : 'accept';
        choose(next);
        v.st = next === 'accept' ? 'accepted' : 'rejected';
      } else if (k === 'what') v.st = 'what';
      else if (k === 'manage') v.st = 'manage';
      break;
    case 'CB-02':
      if (k === 'accept') { choose('accept'); v.st = 'accepted'; }
      if (k === 'reject') { choose('reject'); v.st = 'rejected'; }
      break;
    case 'CB-05': v.st = k; break;
    case 'CB-08':
      if (k === 'accept') { choose('accept'); v.st = 'accepted'; }
      if (k === 'reject') { choose('reject'); v.st = 'rejected'; }
      break;
    case 'CB-10': v.st = 'done'; break; // nobody knows what was agreed to: cookie.choice is untouched
    case 'CB-14': pressSelf(); return;
    default: return;
  }
  render();
}
function sendAway(v) {
  const e = LIB[v.id];
  if (!e || !e.away) return;
  clearLater();
  S.ty = OFF;
  S.wrap.classList.add('is-out');
  later(2000, () => {
    if (!S.view || S.view !== v || !SHOWING.has(S.mode)) return;
    S.away = { body: e.away.body, fine: e.away.fine || '' };
    S.shrink = Math.max(0.8, S.shrink * 0.9);
    S.ty = 0;
    S.y.x = OFF;
    S.wrap.classList.remove('is-out');
    render();
    later(3000, () => { if (S.view === v) { S.away = null; render(); } });
  });
}

/* ---------- CB-14 ---------- */
function playFinal() {
  S.finalPlayed = true;
  S.hover = matchMedia('(hover: hover)').matches;
  show({ id: 'CB-14', st: 'ask' }, 'follow');
  later(2000, pressSelf);
}
function pressSelf() {
  if (!S.view || S.view.id !== 'CB-14' || S.view.st === 'pressed') return;
  clearLater();
  S.view.st = 'pressed';
  render();
  later(1000, () => hide());
}

/* ---------- frame ---------- */
export function update(dt, ctx) {
  if (!S) return;
  const f = ctx.frame, now = f.time, reduced = ctx.motion === 'reduced';
  const act = actNo(f.act);
  if (S.entered) {
    S.entered = false;
    const m = S.mode, prev = S.prevMode;
    if (m === 'hidden') {
      if (SHOWING.has(prev) && S.shown && S.view && LIB[S.view.id]?.act === 2 && f.direction > 0 && act === 3) {
        show({ id: 'CB-02x', st: 'ask' }, 'follow');
        later(1500, () => { if (S.mode === 'hidden') hide(); });
      } else hide();
    } else if (m === 'debris' || m === 'sky') hide(true);
    else if (m === 'slam') {
      const c = candidate(act, now);
      if (f.direction < 0 && c && c.text) show(c.id ? { id: c.id, st: 'ask' } : { id: 'plain', st: 'ask', text: c.text }, 'follow');
      else showSlam(S.slamN > 0);
    } else if (m === 'follow') {
      const c = candidate(act, now);
      if (c && c.text) show(c.id ? { id: c.id, st: 'ask' } : { id: 'plain', st: 'ask', text: c.text }, 'follow');
      else hide();
    } else if (m === 'final') {
      const qp = ctx.state.get('act11-personal-page.quietP') ?? 0.62;
      if (!S.finalPlayed && f.p < qp) playFinal(); else hide();
    }
  }

  /* motion: springs in full motion, fades in reduced */
  const w = S.wrap;
  if (w.classList.contains('is-reduced') !== reduced) w.classList.toggle('is-reduced', reduced);
  if (w.hidden) return;
  // Opacity, governed (bible 6.1 rule 3; independent QA S4): a show or hide behaves as designed, but within a
  // second of the banner reversing (shaking the scroll across a mode boundary) it moves at the governor's rate,
  // 0.5 luminance per second over its contrast (about 0.9 on paper), so it cannot flash.
  const tgt = reduced ? (S.shown && !w.classList.contains('is-out') ? 1 : 0) : (S.ty >= OFF ? 0 : 1);
  if (tgt !== S.tgt) { if (S.tgt != null && now - S.tgtAt < 1000) S.govUntil = now + 1000; S.tgt = tgt; S.tgtAt = now; }
  const gm = (0.5 / 0.9) * dt / 1000;
  if (reduced) {
    S.y.x = 0;
    S.s.x = 1;
    S.op = Math.max(0, Math.min(1, S.op + (tgt ? 1 : -1) * Math.min(dt / FADE, now < S.govUntil ? gm : 1)));
  } else {
    ctx.util.spring(S.y, S.ty, dt, S.ySpring);
    ctx.util.spring(S.s, S.ts, dt, S_SPRING);
    S.op = now < S.govUntil ? S.op + Math.max(-gm, Math.min(gm, tgt - S.op)) : tgt ? 1 : Math.max(0, S.op - dt / 220);
  }
  const gone = S.ty >= OFF && (reduced ? S.op <= 0 : S.y.x >= OFF - 2);
  if (gone && !S.shown) { w.hidden = true; S.op = 0; return; }
  const away = S.ty >= OFF;
  if (S.lift.inert !== away) S.lift.inert = away;
  const moving = Math.abs(S.y.x - S.ty) > 0.5 || Math.abs(S.y.v) > 2 || Math.abs(S.s.x - S.ts) > 0.002 || (S.op > 0 && S.op < 1);
  if (w.classList.contains('is-anim') !== moving) w.classList.toggle('is-anim', moving);
  const tf = `translate3d(0,${S.y.x.toFixed(1)}px,0) scale(${S.s.x.toFixed(4)})`;
  if (tf !== S.tf) { S.tf = tf; S.lift.style.transform = tf; }
  const op = S.op.toFixed(3);
  if (S.lift.style.opacity !== op) S.lift.style.opacity = op;
  if (S.view && look(S.view) === 'night') {
    const t = now / 1000;
    const tilt = reduced ? S.tilt : S.tilt + 2.2 * ctx.util.noise(t * 0.11, 5.5);
    const dx = reduced ? 0 : 9 * ctx.util.noise(t * 0.13, 2.2);
    const d = tilt.toFixed(2) + '|' + dx.toFixed(1);
    if (d !== S.drift) {
      S.drift = d;
      S.banner.style.setProperty('--u-consent-tilt', tilt.toFixed(2) + 'deg');
      S.banner.style.translate = dx.toFixed(1) + 'px 0';
    }
  }
}

export function onResize() { if (S && S.view && S.shown) fit(); }
export function onConfig() { if (S) S.tf = ''; }

export function destroy() {
  if (!S) return;
  clearLater();
  S.wrap.remove();
  S = null;
}
