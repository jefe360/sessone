/**
 * act02-first-crack · key S1 · decay 1-2 · 7,500px (held, by sticky only: the J row and the banner tower about 1,650,
 * the preferences panel about 2,450, then the pinned notice (flustered line, the fact stuck at "I", the policy card)
 * about 1,000 while the closing lines arrive; no screen is more than about a third empty, producer density rule)
 * Copy: docs/copy/act02-first-crack.md and cookie-library.md (CB-03, CB-04, CB-05b). Every string lives in act.html.
 * The HUD cookie module does the slam (CB-01) and the follow banner (CB-02, CB-05); this act builds the
 * in-flow .u-consent copies: the tower (sticky on top of the HUD banner, raised for the taller slam) and the
 * self-unfolding panel. Copy stays out of the HUD band (a sticky shelf of act paper covers the top 84 px plus the
 * safe area) and held copy stays above the bottom banner. Short screens: the J row steps aside when the tower
 * leaves it no room, the notice group sits higher, and under 760 px tall the panel's buttons move above its rows.
 * reads: runtime.act, act02-first-crack.same, act02-first-crack.guest
 * writes: act02-first-crack.same, act02-first-crack.guest
 * emits: cookie:say {text, id} on each segment change while Act 2 is current (+1,000 CB-02, at the fact's "I" CB-05);
 *   cookie:choose {choice} from CB-04 [Accept all] / [Reject all] (the HUD cookie module owns cookie.choice)
 * tiers: A and B identical; C has no tower drop-in and no avatar glance (static)
 * reduced: panel already open (switches in their q-state), tower already stacked, static highlight, no glance, no wobble
 */
export const meta = { id: 'act02-first-crack', prefix: 'a02', ambient: false };

const ID = 'act02-first-crack';
const PRUN_TOP = 2390, PRUN_H = 3050, PANEL_STICK = 92, FACT_TOP = 5507, NORM_TOP = 6974;
const AUTO_ON = [true, false, true, true, false, false, false, true];
const STATUS_AT = [0, 0.2, 0.35, 0.55, 0.7, 0.85];

let root = null, els = null, geo = null, st = null, vh = 844;

const sub = (v, a, b) => (v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a));

function measure() {
  const H = root.offsetHeight || 7500;
  const ph = els.panel.offsetHeight || 560;
  // Short screens: the pinned notice group (flu, fact, card) moves up together so the card clears the banner.
  root.style.setProperty('--a02-d', Math.max(0, 689 - vh) + 'px');
  geo = { H, ph, th: els.tower.offsetHeight || 334 };
}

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

function setStatus(text) {
  if (els.status.textContent !== text) els.status.textContent = text;
}

function override(ctx, i, ms = 2500) {
  st.ov = els.ovs[i];
  st.ovOff?.();
  st.ovOff = ctx.timers.after(ms, () => { st.ov = null; st.ovOff = null; st.stIdx = -1; });
  setStatus(st.ov);
}

function showSame(n) {
  els.extras.forEach((x, i) => { x.hidden = i >= n; });
}

function setOutfit(i) {
  const w = els.gn;
  w.classList.remove('a02-o0', 'a02-o1', 'a02-o2');
  w.classList.add('a02-o' + i);
  els.badge.textContent = els.badgeL[i];
}

/** The HUD shelf: a sticky band of act paper over the HUD zone (top 84 px plus the safe area), so copy slides under it. */
function shelf(bgVar) {
  const d = root.ownerDocument, w = d.createElement('div'), s = d.createElement('div');
  w.setAttribute('aria-hidden', 'true');
  w.dataset.shelf = '';
  w.style.cssText = 'position:absolute;inset:0;z-index:6;pointer-events:none';
  s.style.cssText = `position:sticky;top:0;height:calc(108px + env(safe-area-inset-top));background:linear-gradient(var(${bgVar}) calc(100% - 24px),transparent)`;
  w.append(s);
  root.append(w);
}

export async function init(r, ctx) {
  root = r;
  vh = ctx.viewport.h || 844;
  shelf('--a02-bg');
  const $ = (s) => root.querySelector(s), $$ = (s) => [...root.querySelectorAll(s)];
  els = {
    says: $('.a02-says').dataset, av: $('.a02-av'), rule: $('.a02-rule'), tower: $('.a02-tower'),
    drop: $('.a02-b3'), b2: $('.a02-b2'), mk: $$('.a02-mk'), extras: $$('.a02-x'),
    panel: $('.a02-panel'), status: $('.a02-st'), sw: $$('.a02-sw'), rs: $$('.a02-rs'),
    hl: $('.a02-hl'), gn: $('.a02-gn'), badge: $('.a02-badge'),
  };
  els.cycle = els.status.dataset.c.split('|');
  els.ovs = els.status.dataset.o.split('|');
  els.badgeL = els.badge.dataset.l.split('|');
  els.offText = els.rs[1].textContent;
  st = { seg: -1, bg: '', gy: 1, gyW: '', drop: -1, d2: -1, s2: {}, s3: {}, u: -1, q: -1, stIdx: -1, ov: null, ovOff: null, tmp: [], k4: -1, h: -1, same: 0, guest: 0 };

  // The tower (CB-03): responses replace the body; [Same] stacks up to three more, then the last tiny one.
  for (const b of $$('.a02-b')) {
    const text = b.querySelector('.u-consent__text');
    for (const btn of b.querySelectorAll('button')) {
      ctx.listen(btn, 'click', () => {
        const k = btn.dataset.k;
        if (k === 's') {
          if (st.same >= els.extras.length) return;
          st.same++;
          ctx.state.set(ID + '.same', st.same);
          showSame(st.same);
          measure();
          return;
        }
        text.textContent = text.dataset[k];
      });
    }
  }
  st.same = Math.min(ctx.state.get(ID + '.same') || 0, els.extras.length);
  showSame(st.same);

  // The panel (CB-04): switches store nothing and mostly ignore you.
  els.sw.forEach((sw, i) => {
    ctx.listen(sw, 'click', () => {
      if (i === 0) return override(ctx, 0);
      if (i === 2) {
        if (!sw.classList.contains('a02-wob')) {
          sw.classList.add('a02-wob');
          ctx.timers.after(600, () => sw.classList.remove('a02-wob'));
        }
        return override(ctx, 1);
      }
      st.tmp[i] = true;
      st.q = -1;
      ctx.timers.after(1000, () => { st.tmp[i] = false; st.q = -1; });
      override(ctx, 2);
    });
  });
  for (const btn of els.panel.querySelectorAll('[data-o]')) {
    ctx.listen(btn, 'click', () => {
      const o = +btn.dataset.o;
      override(ctx, o);
      if (o === 4 || o === 5) ctx.bus.emit('cookie:choose', { choice: o === 4 ? 'accept' : 'reject' });
    });
  }

  // The guest word changes outfits; the badge keeps up.
  st.guest = (ctx.state.get(ID + '.guest') || 0) % 3;
  setOutfit(st.guest);
  ctx.listen(els.badge, 'click', () => {
    st.guest = (st.guest + 1) % 3;
    ctx.state.set(ID + '.guest', st.guest);
    setOutfit(st.guest);
  });

  // Re-say the right banner text whenever Act 2 becomes current (jump-safe).
  ctx.state.on('runtime.act', (v) => { if (v === ID) st.seg = -1; });
  measure();
}

export function update(p, dt, ctx) {
  const h = ctx.viewport.h, L = p * Math.max(geo.H - h, 1);
  const still = ctx.motion === 'reduced';
  const calm = still || ctx.tier === 'C';

  const bg = ctx.safe.mix('bg', '#F4F7FB', '#EDF2F9', p, dt);
  if (bg !== st.bg) { st.bg = bg; root.style.setProperty('--a02-bg', bg); }

  // cookie:say segments (offsets from the act top), only while this act owns the HUD.
  const seg = L < 1000 ? 0 : L < FACT_TOP + 40 - 0.5 * h ? 1 : 2;
  if (seg !== st.seg && ctx.state.get('runtime.act') === ID) {
    st.seg = seg;
    if (seg === 1) ctx.bus.emit('cookie:say', { text: els.says.cb02, id: 'CB-02' });
    if (seg === 2) ctx.bus.emit('cookie:say', { text: els.says.cb05, id: 'CB-05' });
  }

  // The J glances toward the scroll (lag), only while it is on screen.
  if (L < 2100) {
    const target = calm ? 1 : 1 + Math.max(-1, Math.min(1, ctx.frame.velocity / 900)) * 2.2;
    st.gy = calm ? 1 : ctx.util.damp(st.gy, target, 5, dt);
    const w = st.gy.toFixed(2);
    if (w !== st.gyW) { st.gyW = w; els.av.style.setProperty('--a02-gy', w + 'px'); }
  }

  // The tower sits on the HUD banner (the slam is taller than the follow banner); "Same." drops onto it once
  // the banner starts following (+1,000).
  const hud = L < 1000 ? '188px' : '130px';
  if (hud !== st.hud) { st.hud = hud; els.tower.style.setProperty('--a02-hud', hud); }
  // The J row steps aside when the tower (or a short screen) leaves it no room.
  const jv = h - parseFloat(hud) - geo.th >= 269 ? '1' : '0';
  if (jv !== st.jv) { st.jv = jv; els.rule.style.opacity = jv; }
  // Integrator (Task 15): the tower stacks with the scroll (the second banner drops on at +330), so the page
  // never looks stuck while the slam owns the screen; the panel run starts 350 px earlier for the same reason.
  const e2 = calm ? 1 : ctx.util.ease.outCubic(sub(L, 330, 530));
  const now = ctx.frame.time;
  const o2 = Math.round(steady(st.s2, e2 * e2, dt, now, 0.9) * 100) / 100;
  if (Math.round(e2 * 100) !== st.d2 || o2 !== st.o2) {
    st.d2 = Math.round(e2 * 100); st.o2 = o2;
    els.b2.style.setProperty('--a02-dy', ((e2 - 1) * 24).toFixed(1) + 'px');
    els.b2.style.setProperty('--a02-op', o2.toFixed(2));
    els.b2.style.visibility = o2 > 0 ? '' : 'hidden';
  }
  const e = calm ? 1 : ctx.util.ease.outCubic(sub(L, 1020, 1220));
  const o3 = Math.round(steady(st.s3, e * e, dt, now, 0.9) * 100) / 100;
  if (Math.round(e * 100) !== st.drop || o3 !== st.o3) {
    st.drop = Math.round(e * 100); st.o3 = o3;
    els.drop.style.setProperty('--a02-dy', ((e - 1) * 24).toFixed(1) + 'px');
    els.drop.style.setProperty('--a02-op', o3.toFixed(2));
  }

  // The panel: u unfolds it, q flips its switches and cycles its status.
  const q = sub(L, PRUN_TOP - 0.85 * h, PRUN_TOP + PRUN_H - geo.ph - PANEL_STICK + 100);
  const u = still ? 1 : sub(q, 0, 0.06);
  if (Math.abs(u - st.u) > 0.002) { st.u = u; els.panel.style.setProperty('--a02-u', u.toFixed(3)); }
  if (q !== st.q) {
    st.q = q;
    for (let i = 0; i < 8; i++) {
      let on = AUTO_ON[i];
      if (i === 1) on = q >= 0.35 && q < 0.55;
      if (st.tmp[i]) on = !on;
      const v = on ? 'true' : 'false';
      if (els.sw[i].getAttribute('aria-checked') !== v) els.sw[i].setAttribute('aria-checked', v);
    }
    const perf = els.sw[1].getAttribute('aria-checked') === 'true' && !st.tmp[1];
    const pt = perf ? els.rs[1].dataset.on : els.offText;
    if (els.rs[1].textContent !== pt) els.rs[1].textContent = pt;
    const k4 = st.tmp[4] ? 1 : Math.round(Math.max(0, 1 - Math.abs(q - 0.7) / 0.05) * 50) / 100;
    if (k4 !== st.k4) { st.k4 = k4; els.sw[4].style.setProperty('--a02-k', k4); }
  }
  if (!st.ov) {
    let i = 0;
    while (i < 5 && q >= STATUS_AT[i + 1]) i++;
    if (i !== st.stIdx) { st.stIdx = i; setStatus(els.cycle[i]); }
  }

  // While the notice is pinned, the highlighter reads down the policy clause by clause, then reaches "normal".
  els.mk.forEach((m, i) => {
    const k = still ? 1 : sub(L, FACT_TOP - 30 + i * 140, FACT_TOP + 90 + i * 140);
    if (m._k !== k) { m._k = k; m.style.setProperty('--a02-m', k.toFixed(3)); }
  });

  // The highlighter sweeps under the "normal" line as it arrives.
  const hl = still ? 1 : sub(L, NORM_TOP - 0.84 * h, NORM_TOP - 0.56 * h);
  if (Math.abs(hl - st.h) > 0.002) { st.h = hl; els.hl.style.setProperty('--a02-h', hl.toFixed(3)); }
}

export function onResize(ctx) {
  vh = ctx.viewport.h || vh;
  if (root) measure();
}

export function onConfig() {
  if (!st) return;
  st.u = st.h = st.q = -1;
  st.drop = st.d2 = -1;
  if (els) for (const m of els.mk) m._k = -1;
}

export function onEnter() {
  if (st) st.seg = -1;
}

export function destroy() {
  st?.ovOff?.();
  root = els = geo = st = null;
}
