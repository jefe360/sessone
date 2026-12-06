/**
 * act03-customer-service · key S2 · decay 2-3 · 10,000px (held, by sticky only: FAQ card about 840, survey group
 * about 2,900, the ticket stage from +6,650 to p = 1; the chat arrives during the FAQ hold (dock at +2,140); the chat rides the gap between the FAQ and the survey, so no
 * screen is more than about a third empty, producer density rule)
 * Copy: docs/copy/act03-customer-service.md and cookie-library.md CB-06. Every string lives in act.html;
 * this file only draws decoration (giraffe, faces, headset avatar, icons) and moves things.
 * Layout: help-center blocks sit at fixed act-y positions (act.css). The Page Assistant is sticky to the
 * bottom-right inside its own dock (never position: fixed), takes the largest free gap between held blocks, folds
 * to its pill while a primary block would sit under it on narrow screens, and re-enters 8 to 24 px off each time.
 * Copy stays out of the HUD band (a sticky shelf of act paper covers the top 84 px plus the safe area). Short
 * screens: a held card taller than the room above the pill slides up mid-hold to show its end, and the tickets
 * rise (with a smaller giraffe) to make room for "Hello, giraffe." Ticket #1 status and priority are a
 * pure function of scroll position, read past p = 1 through frame.travel so the giraffe can ride up to the
 * counter at scrollY 20,736 (C03-03, "head right about here").
 * reads: cookie.choice (Ticket #2 title, on init and on enter)
 * writes: none (search, accordions, chat, survey and chips live in memory and reset on reload)
 * emits: none
 * tiers: A and B identical; C: the giraffe slides without the lag spring
 * reduced: giraffe simply present at rest near the end, no chat drift, no chevron or chat transitions
 */
export const meta = { id: 'act03-customer-service', prefix: 'a03', ambient: false };

const ID = 'act03-customer-service';
const ICON = {
  cv: '<svg viewBox="0 0 16 16"><path d="M4 6l4 4 4-4"/></svg>',
  mag: '<svg viewBox="0 0 18 18"><circle cx="7.5" cy="7.5" r="5.5"/><path d="M12 12l4.5 4.5"/></svg>',
  min: '<svg viewBox="0 0 16 16"><path d="M3 8h10"/></svg>',
  arw: '<svg viewBox="0 0 30 18"><path d="M28 3C18 3 8 6 3 15M3 15l1-6M3 15l6-1"/></svg>',
};
const FONT = 'font-family="ui-rounded,-apple-system,Segoe UI,Roboto,Arial,sans-serif" font-weight="700"';
const avatar = (n) => `<svg viewBox="0 0 72 72" width="100%" height="100%" aria-hidden="true"><defs><radialGradient id="a03-g${n}" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#8EC5FF"/><stop offset="1" stop-color="#2F5BD3"/></radialGradient></defs><circle cx="36" cy="36" r="36" fill="url(#a03-g${n})"/><text x="36" y="49" text-anchor="middle" font-size="34" fill="#FFF" ${FONT}>J</text><path d="M9 38A27 27 0 0 1 63 38" fill="none" stroke="#1F7A72" stroke-width="5" stroke-linecap="round"/><rect x="4" y="33" width="9" height="15" rx="4" fill="#1F7A72"/><rect x="59" y="33" width="9" height="15" rx="4" fill="#1F7A72"/><path d="M9 47Q11 60 25 61" fill="none" stroke="#1F7A72" stroke-width="3" stroke-linecap="round"/><circle cx="26" cy="61" r="3.5" fill="#1F7A72"/><circle cx="62" cy="10" r="7" fill="#2B2B2B" stroke="#FFF" stroke-width="2.5"/></svg>`;
const MOUTH = ['M10 22Q16 15 22 22', 'M10 22Q16 18.5 22 22', 'M11 21.5H21', 'M10 20Q16 24.5 22 20', 'M9.5 19Q16 28 22.5 19'];
const FILL = ['#EFE4D6', '#F1E7D3', '#F3EBD2', '#E6EFDF', '#DCEEE8'];
const face = (i) => `<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14.5" fill="${FILL[i]}" stroke="#1C2230" stroke-width="1.5"/><circle cx="11" cy="13" r="1.7" fill="#1C2230"/><circle cx="21" cy="13" r="1.7" fill="#1C2230"/><path d="${MOUTH[i]}" fill="none" stroke="#1C2230" stroke-width="1.6" stroke-linecap="round"/></svg>`;
const S = 'stroke="#5C3B1E" stroke-width="2.5" stroke-linejoin="round"';
const GIRAFFE = `<svg viewBox="0 0 196 290" aria-hidden="true"><path d="M78 11Q100 9 113 21" fill="none" stroke="#5B6577" stroke-width="1"/><path d="M160 118C166 175 174 232 186 290H196C186 232 176 172 170 118Z" fill="#B5793A"/><path d="M100 290C108 230 112 175 116 128L160 120C164 175 172 232 184 290Z" fill="#E9B65C" ${S}/><g fill="#C98A45"><path d="M122 160q10-6 18 2q4 10-6 14q-12 2-12-16z"/><path d="M144 194q12-4 16 6q0 12-12 12q-10-2-4-18z"/><path d="M118 222q10-2 14 8q-2 12-14 8q-6-6 0-16z"/><path d="M142 252q14-2 16 10q-4 10-16 8q-6-8 0-18z"/></g><path d="M120 130L112 152M150 126L148 150" stroke="#5C3B1E" stroke-width="1.2"/><g fill="#E9B65C" ${S}><rect x="111" y="24" width="11" height="38" rx="5.5" transform="rotate(-8 116 43)"/><rect x="133" y="22" width="11" height="40" rx="5.5" transform="rotate(7 138 42)"/></g><g fill="#7A4E2A" ${S}><circle cx="113" cy="26" r="7.5"/><circle cx="140" cy="24" r="7.5"/></g><path d="M156 66C160 46 180 38 192 44C188 58 176 70 162 76Z" fill="#E9B65C" ${S}/><path d="M163 66C167 54 177 49 185 50C181 59 174 65 167 70Z" fill="#F3D39A"/><path d="M48 86C46 64 66 52 96 54L140 56C164 58 176 74 174 94C172 116 156 126 134 126L92 128C66 130 50 110 48 86Z" fill="#E9B65C" ${S}/><ellipse cx="70" cy="101" rx="20" ry="19" fill="#F3D39A"/><g fill="#C98A45"><path d="M138 70q10-6 18 2q2 10-8 12q-12 0-10-14z"/><path d="M150 100q8-2 10 6q-2 8-10 6q-6-4 0-12z"/></g><circle cx="96" cy="103" r="7" fill="#F2A68A" opacity=".55"/><ellipse cx="60" cy="94" rx="3.2" ry="2.2" fill="#5C3B1E"/><path d="M56 112Q66 119 79 114M104 71l-3-5M110 69l-1-5M116 69l1-5" fill="none" stroke="#5C3B1E" stroke-width="2" stroke-linecap="round"/><circle cx="111" cy="80" r="6.5" fill="#1B2333"/><circle cx="113.5" cy="77.5" r="2.2" fill="#FFF"/></svg>`;

let root = null, els = null, geo = null, st = null, vh = 844;
const sub = (v, a, b) => (v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a));

function measure() {
  const fw = els.fw, mid = els.mid;
  geo = {
    H: root.offsetHeight || 10000,
    dock: els.dock.offsetTop || 2140,
    bh: els.cw.offsetHeight || 330,
    faq: { w: fw.offsetTop, wh: fw.offsetHeight, h: els.faq.offsetHeight || 560 },
    mid: { w: mid.offsetTop, wh: mid.offsetHeight, h: els.ms.offsetHeight || 620 },
    tk: els.tk.offsetTop || 6650,
    // Short screens: how far the tickets must rise to make room for the giraffe and "Hello, giraffe."
    tkUp: Math.max(0, els.tks.offsetTop + els.tks.offsetHeight - (vh - 210)),
  };
  // Short screens: a held card taller than the room above the chat pill slides up mid-hold to show its end.
  for (const c of [geo.faq, geo.mid]) c.up = Math.max(0, 92 + c.h - (vh - 64));
  // Short screens: a smaller giraffe, so it peeks in under the tickets instead of over them.
  const gs = Math.min(1, Math.max(0.6, (vh - 380) / 464));
  els.gh.style.transformOrigin = '100% 100%';
  els.gh.style.scale = gs < 1 ? String(gs.toFixed(2)) : '';
}

/** How far a held card has slid up (short screens only): over the middle of its hold. */
const lift = (c, L) => (c.up ? c.up * sub(L, c.w - 92 + 0.35 * (c.wh - c.h), c.w - 92 + 0.55 * (c.wh - c.h)) : 0);

/** Screen top of a sticky card (top T) inside a wrapper at act-y w with height wh. */
const held = (c, L, T) => Math.min(Math.max(c.w - L, T), c.w + c.wh - c.h - L);

/** The HUD shelf: a sticky band of act paper over the HUD zone (top 84 px plus the safe area), so copy slides under it. */
function shelf(bgVar) {
  const d = root.ownerDocument, w = d.createElement('div'), sh = d.createElement('div');
  w.setAttribute('aria-hidden', 'true');
  w.dataset.shelf = '';
  w.style.cssText = 'position:absolute;inset:0;z-index:6;pointer-events:none';
  sh.style.cssText = `position:sticky;top:0;height:calc(108px + env(safe-area-inset-top));background:linear-gradient(var(${bgVar}) calc(100% - 24px),transparent)`;
  w.append(sh);
  root.append(w);
}

/* ---------- chat ---------- */
function tpl(k) {
  const n = els.tpl.content.querySelector(`[data-k="${k}"]`).cloneNode(true);
  n.removeAttribute('data-k');
  if (!n.classList.contains('a03-sys')) n.className = 'a03-m';
  return n;
}
function post(node) {
  els.log.append(node);
  while (els.log.children.length > 7) els.log.firstElementChild.remove();
  // The bubble grows with its log (capped in CSS): keep the space reserved for it honest.
  const sh = els.cw.scrollHeight;
  if (geo && sh > geo.bh) geo.bh = sh;
  return node;
}
function peek(ctx, text) {
  if (st.open) return;
  els.peek.textContent = text;
  els.peek.hidden = false;
  st.peekOff?.();
  st.peekOff = ctx.timers.after(1700, () => { els.peek.hidden = true; });
}
function setMode(m) {
  st.mode = m;
  els.cm.hidden = m !== 'main';
  els.cy.hidden = m !== 'yn';
}
function reply(ctx, k) {
  st.busy = true;
  const typing = post(tpl('typ'));
  ctx.timers.after(800, () => {
    typing.remove();
    post(tpl(k));
    if (k === 'yes') {
      ctx.timers.after(1500, () => { post(tpl('yes2')); setMode('main'); st.busy = false; });
      return;
    }
    setMode(k === 'dm' || k === 'no' ? 'yn' : 'main');
    st.busy = false;
  });
}
function drift(ctx) {
  if (ctx.motion === 'reduced') { st.dx = st.dy = 0; }
  else {
    for (let i = 0; i < 6; i++) {
      const a = ctx.util.rng() * Math.PI * 2, m = 8 + ctx.util.rng() * 16;
      const dx = Math.max(-28, Math.min(0, st.dx + Math.cos(a) * m)), dy = Math.max(-30, Math.min(0, st.dy + Math.sin(a) * m));
      if (Math.hypot(dx - st.dx, dy - st.dy) >= 8) { st.dx = dx; st.dy = dy; break; }
    }
  }
  els.chat.style.setProperty('--a03-dx', st.dx.toFixed(1) + 'px');
  els.chat.style.setProperty('--a03-dy', st.dy.toFixed(1) + 'px');
}
function showChat(ctx, open) {
  if (open === st.open) return;
  st.open = open;
  els.cw.hidden = !open;
  els.pill.hidden = open;
  els.chat.classList.toggle('is-min', !open);
  if (open) { els.peek.hidden = true; drift(ctx); }
}

function ticket2(ctx) {
  const c = ctx.state.get('cookie.choice');
  const t = els.t2.dataset.v.split('|')[c === 'accept' ? 1 : c === 'reject' ? 2 : 0];
  if (els.t2.textContent !== t) els.t2.textContent = t;
}

export async function init(r, ctx) {
  root = r;
  vh = ctx.viewport.h || 844;
  shelf('--a03-bg');
  const $ = (s) => root.querySelector(s), $$ = (s) => [...root.querySelectorAll(s)];
  els = {
    dock: $('.a03-dock'), chat: $('.a03-chat'), cw: $('.a03-cw'), log: $('.a03-log'), pill: $('.a03-pill'), peek: $('.a03-peek'),
    cm: $('.a03-cm'), cy: $('.a03-cy'), tpl: $('.a03-tpl'), mid: $('.a03-mid'), ms: $('.a03-ms'), fw: $('.a03-fw'), faq: $('.a03-faq'), tk: $('.a03-tk'), tks: $('.a03-tks'),
    gir: $('.a03-gir'), gh: $('.a03-gh'), st: $('.a03-st'), pri: $('.a03-t1 dd[data-v]'), tags: $$('.a03-t1 dd[data-v]')[1], t2: $('.a03-t2 .a03-tt'),
  };
  st = { open: true, userMin: false, over: false, mode: 'main', busy: false, dx: 0, dy: 0, ly: -1, bg: '', idx: -1, tag: -1, gx: { x: 220, v: 0 }, gxW: '', said: false, peekOff: null };

  // Decoration.
  $$('.a03-av').forEach((el, i) => { el.innerHTML = avatar(i); });
  $('.a03-mag').innerHTML = ICON.mag;
  $('.a03-close i').innerHTML = ICON.arw;
  $('.a03-min').innerHTML = `<i aria-hidden="true">${ICON.min}</i>`;
  for (const b of $$('.a03-art button, .a03-tg')) b.insertAdjacentHTML('beforeend', `<i class="a03-cv" aria-hidden="true">${ICON.cv}</i>`);
  $$('.a03-faces button').forEach((b, i) => b.insertAdjacentHTML('afterbegin', face(i)));
  els.gh.insertAdjacentHTML('afterbegin', GIRAFFE);

  // Fake search: a button with the page's own recent searches.
  const sf = $('.a03-sf'), dd = $('.a03-dd'), [cleared, none] = $$('.a03-dd > .a03-mu');
  const rec = $('.a03-rec'), clr = $('.a03-clr');
  const srch = { open: false, cleared: false, msg: false };
  const paint = () => {
    dd.hidden = !srch.open;
    sf.setAttribute('aria-expanded', String(srch.open));
    rec.hidden = clr.hidden = srch.cleared;
    cleared.hidden = !(srch.cleared && srch.msg);
    none.hidden = !(srch.cleared && !srch.msg);
  };
  ctx.listen(sf, 'click', () => {
    if (srch.cleared && srch.open && srch.msg) srch.msg = false;
    else { srch.open = !srch.open; srch.msg = false; }
    paint();
  });
  ctx.listen(clr, 'click', () => { srch.cleared = srch.msg = true; paint(); });

  // Popular articles and the FAQ accordion.
  for (const b of $$('.a03-art button')) {
    ctx.listen(b, 'click', () => {
      const on = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', String(on));
      b.nextElementSibling.hidden = !on;
    });
  }
  for (const b of $$('.a03-tg')) {
    ctx.listen(b, 'click', () => {
      const on = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', String(on));
      b.setAttribute('aria-label', on ? 'Collapse answer' : 'Expand answer');
      b.nextElementSibling.hidden = !on;
    });
  }

  // Page Assistant.
  for (const c of $$('.a03-dock .a03-chip')) {
    ctx.listen(c, 'click', () => {
      if (st.busy) return;
      const m = root.ownerDocument.createElement('p');
      m.className = 'a03-m a03-u';
      m.textContent = c.textContent;
      post(m);
      reply(ctx, c.dataset.r);
    });
  }
  ctx.listen($('.a03-min'), 'click', () => { st.userMin = true; st.over = false; showChat(ctx, false); });
  ctx.listen(els.pill, 'click', () => {
    st.userMin = false;
    st.over = true;
    showChat(ctx, true);
    post(tpl('re'));
  });

  // Survey and related pages.
  const faces = $$('.a03-faces button');
  for (const f of faces) {
    ctx.listen(f, 'click', () => {
      for (const g of faces) g.setAttribute('aria-pressed', String(g === f));
      $('.a03-h3').classList.add('u-sr');
      $('.a03-thx').hidden = false;
      const fp = $('.a03-svf');
      fp.textContent = fp.dataset.done;
    });
  }
  const rr = $('.a03-rr'), rel = $$('.a03-rel .a03-chip');
  for (const c of rel) {
    ctx.listen(c, 'click', () => {
      for (const d of rel) d.setAttribute('aria-pressed', String(d === c));
      rr.textContent = c.dataset.r;
      rr.hidden = false;
    });
  }

  ticket2(ctx);
  measure();
}

export function update(p, dt, ctx) {
  const h = ctx.viewport.h, vw = ctx.viewport.w, H = geo.H;
  const L = ctx.frame.travel * (H + h) - h, E = H - h;
  const still = ctx.motion === 'reduced';

  const bg = ctx.safe.mix('bg', '#EDF2F9', '#E5EDF8', p, dt);
  if (bg !== st.bg) {
    st.bg = bg;
    root.style.setProperty('--a03-bg', bg);
    root.style.setProperty('--a03-ink', ctx.palette.mix('#1A1F27', '#1C2230', p));
  }

  const lf = Math.round(lift(geo.faq, L)), lm = Math.round(lift(geo.mid, L));
  if (lf !== st.lf) { st.lf = lf; els.faq.style.translate = lf ? `0 ${-lf}px` : ''; }
  if (lm !== st.lm) { st.lm = lm; els.ms.style.translate = lm ? `0 ${-lm}px` : ''; }

  // Page Assistant. Held cards (FAQ, survey) and the ticket stage are primary blocks. On narrow screens the chat
  // takes the largest free gap between them (centred when alone, squeezed from below as the next block rises)
  // and folds to its pill when the gap is too small. It never sits over a primary block.
  if (L > geo.dock - h) {
    const T = 92, bw = Math.min(318, vw - 24), cx0 = vw - 12 - bw + st.dx, bh = geo.bh;
    const colR = Math.max(vw - Math.max(0, (vw - Math.min(vw, 624)) / 2) - 24, vw / 2 + 352);
    let mh = bh, cTop = h - 12 - bh, auto = false;
    if (colR > cx0) {
      const ft = held(geo.faq, L, T) - lf, mt = held(geo.mid, L, T) - lm, tt = Math.max(geo.tk - L, 0) + T;
      const lo = T + 40, hi = h - 12;
      const bl = [[ft, ft + geo.faq.h], [mt, mt + geo.mid.h], [tt, 1e9]].filter((b) => b[1] > lo && b[0] < hi).sort((a, b) => a[0] - b[0]);
      let best = [0, 0], cur = lo;
      for (const [a, b] of bl) { if (a - cur > best[1] - best[0]) best = [cur, a]; cur = Math.max(cur, b); }
      if (hi - cur > best[1] - best[0]) best = [cur, hi];
      const s0 = best[0] === lo ? lo : best[0] + 24, s1 = best[1] === hi ? hi : best[1] - 24;
      mh = Math.min(bh, s1 - s0);
      auto = mh < (best[0] === lo ? 190 : 236);
      cTop = Math.min(Math.max((84 + h - bh) / 2, s0), s1 - mh);
    }
    if (auto && els.chat.contains(root.ownerDocument.activeElement)) auto = false;
    if (!auto) st.over = false;
    showChat(ctx, !st.userMin && (!auto || st.over));
    if (st.over || !st.open) { mh = bh; cTop = h - 12 - bh; }
    const ly = st.open ? Math.round(h - 12 - mh - cTop) : 0, mw = mh < bh ? Math.round(mh) + 'px' : '';
    if (ly !== st.ly) { st.ly = ly; els.chat.style.transform = ly ? `translateY(${-ly}px)` : ''; }
    if (els.cw.style.maxHeight !== mw) els.cw.style.maxHeight = mw;
  }

  // Ticket #1: Open, In progress, Waiting on customer (you), Escalated (last, at p = 1).
  // (Task 15: the stage starts 600 px later and the first two flips sit 150 px later, so no stretch of the hold is
  // much over 900 px without a change)
  const idx = L < E - 1950 ? 0 : L < E - 1050 ? 1 : L < E - 50 ? 2 : 3;
  if (idx !== st.idx) {
    st.idx = idx;
    els.st.textContent = els.st.dataset.v.split('|')[idx];
    els.pri.textContent = els.pri.dataset.v.split('|')[idx];
  }

  // The giraffe peeks in with lag (at most about 16 px of overshoot), then rides up with the act.
  const g = still ? (L >= E - 300 ? 1 : 0) : ctx.util.ease.out(sub(L, E - 360, E - 130));
  const target = (1 - g) * 220;
  let x;
  if (still || ctx.tier === 'C' || Math.abs(target - st.gx.x) > 400) { st.gx.x = target; st.gx.v = 0; x = target; }
  else x = ctx.util.spring(st.gx, target, dt, { k: 120, c: 15 });
  const w = Math.round(x) + 'px';
  if (w !== st.gxW) { st.gxW = w; els.gh.style.setProperty('--a03-gx', w); els.gir.style.setProperty('--a03-g', g.toFixed(2)); }
  const up = Math.round(geo.tkUp * sub(L, E - 360, E - 130));
  if (up !== st.up) { st.up = up; els.tks.style.translate = up ? `0 ${-up}px` : ''; }
  const tag = g > 0.6 ? 1 : 0;
  if (tag !== st.tag) { st.tag = tag; els.tags.textContent = els.tags.dataset.v.split('|')[tag]; }
  if (g > 0.5 && !st.said) {
    st.said = true;
    ['g1', 'g2', 'g3'].forEach((k, i) => ctx.timers.after(i * 1200, () => { const n = post(tpl(k)); peek(ctx, n.textContent); }));
  }
}

export function onEnter(dir, ctx) {
  if (!st) return;
  ticket2(ctx);
  if (st.open) drift(ctx);
}

export function onResize(ctx) {
  vh = ctx.viewport.h || vh;
  if (root) measure();
}

export function onConfig(ctx) {
  if (st && ctx.motion === 'reduced') drift(ctx);
}

export function destroy() {
  st?.peekOff?.();
  root = els = geo = st = null;
}
