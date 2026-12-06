/**
 * act05-bargain · key S4 · decay 4-5 · 11,000px (pinned about 5,500: seven sticky beats)
 * Copy: docs/copy/act05-bargain.md (Writer B, final), cookie-library.md CB-08 (in-act .u-consent copy).
 * Layers: back stage (sticker wall, avatar), column (sticky beats), front stage (ticker, CB-08 banner).
 * Every visible string lives in act.html. JS writes only live values (pop count, pixels, minutes, receipt no.).
 * reads: counter.px, runtime.docPx, cookie.receipt and cookie.balance (only if the cookie module publishes them),
 *        act05-bargain.pops
 * writes: act05-bargain.pops (bitmask of popped bubbles, memory only)
 * emits: counter:say {text: "Scroll Rewards: 0 points", ms: 3000} once per entry (C05-01);
 *        cookie:choose {choice, id: 'CB-08'} on the banner buttons (proposed additive event, cosmetic)
 * tiers: A and B identical (bouncy stickers and chair, 3D card, rung and sticker flips, coupon peel);
 *        C: stickers and chair fade in, flips become 450 ms crossfades, peel is a 2D tilt
 * reduced: stickers and chair fade in place (450 ms), ticker static, tag still, bubbles pop without scale,
 *        receipt complete, no flips (crossfades), banner fades instead of sliding
 */
export const meta = { id: 'act05-bargain', prefix: 'a05', ambient: false };

const NS = 'http://www.w3.org/2000/svg';
// beat geometry: [gap above, sticky top, hold] in CSS px (act-local, phone first)
// sticky tops stay below the HUD zone (84 px) and the ticker; small beats sit lower so the screen stays full
const GEO = { neg: [240, 150, 900], cpn: [80, 118, 760], pop: [80, 118, 850], rwd: [80, 114, 650], btt: [80, 240, 520], chr: [60, 136, 1250] };
const FIN_T = 118, CB_LEAD = 150, CB_LEN = 820;
// sticker wall: [side, top %, size, rest rotation (<= 8 deg, exit cap), color]
const STK = [
  ['a', 0, 56, 8, 'r'], ['l', 15, 94, -6, 'y'], ['r', 14, 72, 7, 'g'], ['l', 35, 80, 5, 'r'], ['r', 32, 90, -5, 'y'],
  ['l', 55, 80, -7, 'y'], ['r', 50, 74, 6, 'r'], ['l', 74, 86, 4, 'g'], ['c', 87, 86, -3, 'y'], ['r', 65, 92, -7, 'r'],
];
const COL = { y: '#FFD400', r: '#E0115F', g: '#00875A' };
const STK_Q = (k) => (k ? 700 + (k - 1) * 900 : 140);

let root, ctx0, H, Q, lastQ, els, stk, beats, geo, pops, ups, said, chairS, cb, cbN, govA;

const $ = (s, r = root) => r.querySelector(s);
const $$ = (s, r = root) => [...r.querySelectorAll(s)];
const sty = (el, s) => { el.style.cssText += ';' + s; return el; };
const mk = (tag, s, html) => { const e = document.createElement(tag); if (s) sty(e, s); if (html) e.innerHTML = html; return e; };
const on = (box, i) => $$(':scope > *', box).forEach((c, j) => c.classList.toggle('on', j === i));

function burst(color, seed) {
  const rng = ctx0.util.makeRng(seed);
  const n = 14 + Math.floor(rng() * 5);
  let pts = '';
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2 + rng() * 0.08;
    const r = i % 2 ? 40 + rng() * 3 : 50 + rng() * 3;
    pts += (Math.cos(a) * r).toFixed(1) + ',' + (Math.sin(a) * r).toFixed(1) + ' ';
  }
  return `<svg class="a05-bu" viewBox="-56 -56 112 112" aria-hidden="true"><polygon points="${pts}" fill="#111" transform="translate(4 5)"/><polygon points="${pts}" fill="${color}" stroke="#111" stroke-width="3" stroke-linejoin="round"/></svg>`;
}

/** Largest sticker type size whose words and lines fit inside the burst. */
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

/** Governed palette move: the luminance itself is limited to 0.5 per second (bible 6.1 rule 3). */
function govMix(key, a, b, t, dt) {
  const P = ctx0.palette;
  const tab = govA[key] || (govA[key] = Array.from({ length: 33 }, (_, i) => P.lum(P.mix(a, b, i / 32))));
  const at = (x) => { const f = Math.min(31.999, Math.max(0, x * 32)), i = f | 0; return tab[i] + (tab[i + 1] - tab[i]) * (f - i); };
  const Y = ctx0.safe.lum(key, at(t), dt, 1);
  let lo = 0, hi = 1, up = tab[32] > tab[0];
  for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if ((at(m) < Y) === up) lo = m; else hi = m; }
  return P.mix(a, b, (lo + hi) / 2);
}

function build(ctx) {
  const wall = $('.a05-wall');
  // the J avatar replica (motif 1) wearing the SALE sticker
  wall.insertAdjacentHTML('afterbegin', '<svg class="u-avatar a05-av" data-egg="avatar" viewBox="0 0 72 72" aria-hidden="true"><defs><radialGradient id="a05-g" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#8EC5FF"/><stop offset="1" stop-color="#2F5BD3"/></radialGradient></defs><circle cx="36" cy="36" r="36" fill="url(#a05-g)"/><text x="36" y="48" text-anchor="middle" font-size="34">J</text></svg>');
  $('.a05-bk').prepend(mk('div', 'position:absolute;inset:0;opacity:var(--a05-dots,0);background:radial-gradient(#1111111c 1px,transparent 1.4px) 0 0/13px 13px'));
  stk = $$('.a05-st', wall).map((el, k) => {
    const [side, top, s, rot, c] = STK[k];
    el.style.setProperty('--s', s + 'px');
    if (side === 'a') sty(el, 'right:2px;top:calc(78% - 24px)');
    else if (side === 'c') sty(el, `left:38%;top:${top}%`);
    else sty(el, `${side === 'l' ? 'left' : 'right'}:6px;top:${top}%`);
    if (c !== 'y') el.classList.add('is-r');
    const bt = $('b', el);
    bt.style.fontSize = fitFs(s, bt.textContent, !!$('small', el)).toFixed(1) + 'px';
    if (el.tagName === 'BUTTON') {
      const fi = mk('span');
      fi.className = 'a05-fi';
      const fa = $('.a05-fa', el), fb = $('.a05-fb', el);
      fa.insertAdjacentHTML('afterbegin', burst(COL[c], 40 + k));
      fb.insertAdjacentHTML('afterbegin', burst('#111', 90 + k));
      fi.append(fa, fb);
      el.append(fi);
    } else {
      el.setAttribute('aria-hidden', 'true');
      el.insertAdjacentHTML('afterbegin', burst(COL[c], 40 + k));
    }
    return { el, k, rot, q: STK_Q(k), on: false, a: 0, s: { x: 1, v: 0 }, y: { x: 0, v: 0 }, r: { x: rot, v: 0 }, live: false };
  });
  const tp = $('.a05-tick p');
  tp.append(tp.firstElementChild.cloneNode(true));
  // coupon scissors; a barcode that is only a drawing
  const cp = $('.a05-cp');
  cp.insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 26 22" aria-hidden="true" style="position:absolute;left:4px;top:-13px;width:26px;height:22px"><g fill="none" stroke="#111" stroke-width="2"><circle cx="5" cy="5" r="3.6" fill="#FFF8E1"/><circle cx="5" cy="17" r="3.6" fill="#FFF8E1"/><path d="M8 7l16 9M8 15l16-9"/></g></svg>');
  const rng = ctx.util.makeRng(1957);
  let bars = '', x = 2;
  while (x < 118) { const w = 0.8 + Math.floor(rng() * 3) * 0.9; bars += `<rect x="${x.toFixed(1)}" width="${w.toFixed(1)}" height="${x < 6 || x > 112 || Math.abs(x - 60) < 2 ? 34 : 30}"/>`; x += w + 0.9 + Math.floor(rng() * 2) * 0.9; }
  $('.a05-bar').insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 120 34" preserveAspectRatio="none" style="display:block;width:150px;height:30px" aria-hidden="true"><g fill="#111">${bars}</g></svg>`);
  // packing bubbles: each word becomes a <button>
  const sheet = $('.a05-sheet');
  const edge = $('.a05-edge', sheet);
  edge.textContent += ' ' + edge.textContent;
  root.insertAdjacentHTML('afterbegin', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><radialGradient id="a05-bub" cx="38%" cy="34%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".45" stop-color="#eaf3f8" stop-opacity=".55"/><stop offset="1" stop-color="#9db6c6" stop-opacity=".75"/></radialGradient></svg>');
  sty(sheet, 'max-width:300px');
  els.bub = $$('.a05-grid > span', sheet).map((w, i) => {
    const b = document.createElement('button');
    b.className = 'a05-b a05-b' + String(i + 1).padStart(2, '0');
    b.setAttribute('aria-label', sheet.dataset.label.replace('{n}', i + 1));
    const r2 = ctx.util.makeRng(300 + i);
    let d = '';
    for (let j = 0; j < 13; j++) { const a = (j / 13) * Math.PI * 2, r = 12 + r2() * 6; d += (j ? 'L' : 'M') + (20 + Math.cos(a) * r).toFixed(1) + ' ' + (20 + Math.sin(a) * r * 0.82).toFixed(1); }
    b.innerHTML = `<svg viewBox="0 0 40 40" aria-hidden="true"><g class="u"><circle cx="20" cy="20" r="17" fill="url(#a05-bub)" stroke="#6f8a9a" stroke-opacity=".55"/><ellipse cx="14" cy="12.5" rx="5" ry="2.8" fill="#fff" opacity=".9" transform="rotate(-32 14 12.5)"/></g><g class="f"><path d="${d}Z" fill="#eef3f6" fill-opacity=".9" stroke="#6f8a9a" stroke-linejoin="round"/><path d="M12 16l6 3 4-4 7 5M14 25l5-2 6 3" fill="none" stroke="#9db0bd" stroke-width=".8"/></g></svg>`;
    w.replaceWith(b);
    b.append(w);
    ctx.listen(b, 'click', () => pop(i, ctx));
    return b;
  });
  $('.a05-grid', sheet).textContent = '';
  $('.a05-grid', sheet).append(...els.bub);
  // card back, ladder arrow, a 1-inch ruler for the 3 px taps
  const card = $('.a05-card');
  const band = $('.a05-band', card).textContent;
  const back = mk('div', 'position:absolute;inset:0;transform:rotateY(180deg);background:#00875A;color:#fff;display:grid;align-content:space-between;padding:22px 0 18px;text-align:center', `<i style="height:30px;background:#111"></i><p class="a05-band" style="background:none">${band}</p><i style="height:22px;margin:0 18px;background:repeating-linear-gradient(135deg,#fff 0 5px,#e7efe9 5px 10px)"></i>`);
  back.className = 'a05-face';
  back.setAttribute('aria-hidden', 'true');
  card.append(back);
  sty($('.a05-lad'), 'margin-left:20px');
  $('.a05-here').append(mk('i', 'position:absolute;left:-23px;top:50%;margin-top:-7px;border:7px solid transparent;border-left:11px solid #E0115F'));
  const rul = mk('div', 'position:relative;width:96px;height:14px;margin-top:10px;border-bottom:1px solid #111;background:linear-gradient(90deg,#111 1px,transparent 1px) 0 0/24px 100%,linear-gradient(90deg,#111 1px,transparent 1px) 0 100%/3px 6px repeat-x', '<i style="position:absolute;inset:0 auto 0 0;width:calc(var(--a05-n,0) * 3px);background:#00875A99"></i>');
  rul.setAttribute('aria-hidden', 'true');
  els.up.after(rul);
  els.rul = rul;
  // price tags on strings
  for (const t of $$('.a05-tag')) {
    const two = t.classList.contains('a05-tag2');
    sty(t, two ? 'position:absolute;left:-150px;top:-6px;transform-origin:100% 0' : 'position:absolute;right:-6px;top:calc(100% + 26px);transform-origin:70% -26px');
    t.prepend(mk('i', two ? 'position:absolute;right:-26px;top:12px;width:28px;border-top:1.5px solid #111' : 'position:absolute;left:70%;bottom:100%;height:28px;border-left:1.5px solid #111;transform:rotate(-14deg);transform-origin:bottom'));
    const tagP = 'display:grid;background:#fff;color:#111;border:1.5px solid #111;padding:9px 9px 6px;font:600 .75rem/1.25 var(--f-mono);clip-path:polygon(16% 0,84% 0,100% 12%,100% 100%,0 100%,0 12%)';
    sty($('p', t), tagP + (two ? ';font-size:.6875rem;max-width:9.5rem' : ''));
    for (const s of $$('s', t)) s.style.color = '#C40E52';
    const sm = $('small', t);
    if (sm) sty(sm, 'display:block;max-width:9rem;margin-top:-1.5px;padding:2px 6px 5px;background:#fff;color:#111;border:1.5px solid #111;font:500 .5625rem/1.3 var(--f-mono)');
  }
  // the tiny chair: exactly 96 CSS px (1 in) tall, seat exactly 96 px wide
  sty($('.a05-chair'), 'position:relative;width:96px;height:96px;margin:30px 0 12px 46%;transform-origin:50% 100%');
  $('.a05-chair').insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 96 96" aria-hidden="true" style="display:block;width:96px;height:96px;overflow:visible"><g stroke="#111" stroke-width="2" stroke-linejoin="round"><path d="M19 61v29h5V61M73 61v29h5V61" fill="#A86A35"/><path d="M15 50V8h6v42M75 50V8h6v42" fill="#C98A4B"/><rect x="11" y="1" width="74" height="12" rx="3" fill="#D9A066"/><path d="M21 22h54v5H21zM21 34h54v5H21z" fill="#D9A066"/><path d="M8 46h80l7 8H1z" fill="#E3AE76"/><path d="M1 54h94v7H1z" fill="#C98A4B"/><path d="M5 61v34h8V61M83 61v34h8V61" fill="#C98A4B"/></g></svg>');
  // receipt: torn zigzag edge
  sty($('.a05-receipt'), 'mask:conic-gradient(from -45deg at bottom,#0000,#000 1deg 89deg,#0000 90deg) 50%/14px 100%;-webkit-mask:conic-gradient(from -45deg at bottom,#0000,#000 1deg 89deg,#0000 90deg) 50%/14px 100%');
  const cbs = $('.a05-cbs');
  sty(cbs, '--s:68px;position:absolute;width:68px;height:68px;top:-36px;right:2px;margin:0;display:grid;place-content:center;text-align:center;color:#fff;font-size:.8125rem;transform:rotate(12deg)');
  cbs.insertAdjacentHTML('afterbegin', burst(COL.r, 7));
  sty($('.a05-cb .u-consent__text'), 'padding-right:52px');
}

function layout(ctx) {
  const h = ctx.viewport.h || 844;
  beats = {};
  for (const b of $$('.a05-bt')) {
    const id = b.dataset.b, inner = $('.a05-in', b);
    if (id === 'fin') {
      inner.style.top = FIN_T + 'px';
    } else {
      const [gap, T, hold] = GEO[id];
      b.style.marginTop = gap + 'px';
      let sp = $('.a05-sp', b);
      if (!sp) { sp = mk('i', 'display:block'); sp.className = 'a05-sp'; b.append(sp); }
      sp.style.height = hold + 'px';
      inner.style.top = T + 'px';
    }
  }
  // the final offer: one banner length after the chair, held to the act's end (anchored, so p = 1 shows it)
  const ch = $('[data-b="chr"]'), cqa = ch.offsetTop - GEO.chr[1];
  const F = Math.min(H - 760, Math.max(ch.offsetTop + ch.offsetHeight + 80, cqa + CB_LEAD + CB_LEN + h));
  sty($('[data-b="fin"]'), `position:absolute;left:18px;right:18px;top:${F}px;height:${H - F}px;margin:0;padding:0`);
  for (const b of $$('.a05-bt')) {
    const inner = $('.a05-in', b), id = b.dataset.b;
    const L = b.offsetTop, T = parseFloat(inner.style.top);
    beats[id] = { L, T, qa: L - T, el: b, inner };
  }
  const off = (el, top) => { let y = 0; while (el && el !== top) { y += el.offsetTop; el = el.offsetParent; } return y; };
  const rw = beats.rwd;
  geo = {
    cpn: beats.cpn.L,
    card: rw.L + off(els.card, rw.inner) + els.card.offsetHeight / 2,
    cardTop: rw.L + off(els.card, rw.inner),
    rungs: els.rungs.map((li) => rw.L + off(li, rw.inner)),
    chair: beats.chr.L + off($('.a05-chair'), beats.chr.inner),
    cbA: beats.chr.qa + CB_LEAD,
    cbB: beats.fin.L - h,
    fin: beats.fin.L,
  };
  const tp = $('.a05-tick p');
  root.style.setProperty('--a05-td', Math.max(20, tp.scrollWidth / 2 / 40).toFixed(1) + 's');
}

function pop(i, ctx) {
  const b = els.bub[i];
  if (b.classList.contains('is-p')) return;
  b.classList.add('is-p');
  b.removeAttribute('aria-label');
  pops |= 1 << i;
  ctx.state.set('act05-bargain.pops', pops);
  renderPops();
}
function renderPops() {
  let n = 0;
  els.bub.forEach((b, i) => { const p = !!(pops & (1 << i)); if (p) n++; b.classList.toggle('is-p', p); if (p) b.removeAttribute('aria-label'); });
  $('.a05-cnt b').textContent = n;
  const ms = $$('[data-at]', els.outPop);
  let k = -1;
  ms.forEach((m, j) => { if (n >= +m.dataset.at) k = j; });
  on(els.outPop, k);
}

function cbChoose(v, ctx) {
  ctx.bus.emit('cookie:choose', { choice: v, id: 'CB-08' });
  const fine = $$('.u-consent__fine > span', cb.el), text = $$('.u-consent__text > span', cb.el);
  text[0].hidden = true; text[1].hidden = false;
  fine.forEach((s) => { s.hidden = true; });
  if (v === 'accept') {
    const n = ctx.state.get('cookie.receipt');
    cbN.r = Number.isFinite(n) ? n : cbN.r + 1;
    $('b', fine[1]).textContent = String(cbN.r).padStart(4, '0');
    fine[1].hidden = false;
  } else {
    const n = ctx.state.get('cookie.balance');
    cbN.b = Number.isFinite(n) ? Math.abs(n) : cbN.b + 1;
    $('b', fine[2]).textContent = cbN.b;
    fine[2].hidden = false;
  }
}

function setCut(ctx) {
  const v = ctx.motion === 'reduced' ? 'none' : ctx.tier === 'C' ? 'rotate(-1.5deg)' : 'perspective(800px) rotateY(-9deg) rotateX(5deg) rotate(-1.5deg)';
  root.style.setProperty('--a05-cut', v);
}

export async function init(r, ctx) {
  root = r; ctx0 = ctx;
  H = parseFloat(root.style.getPropertyValue('--h')) || 11000;
  Q = lastQ = -1; said = false; ups = 0; govA = {}; cbN = { r: 0, b: 0 };
  pops = ctx.state.get('act05-bargain.pops') | 0;
  chairS = { on: false, s: { x: 1, v: 0 }, a: 0 };
  els = {
    up: $('.a05-up'), card: $('.a05-card'), rungs: $$('.a05-lad li'), outPop: $('[data-k="pop"]'),
    neg: $('.a05-neg'), tagN: $('.a05-neg .a05-tag'), chair: $('.a05-chair'), rcp: $('.a05-receipt'),
    stamp: $$('.a05-stamp span'), min: $('.a05-min'),
  };
  cb = { el: $('.a05-cb'), wrap: $('.a05-cbw'), on: false, y: { x: 240, v: 0 }, a: 0 };
  build(ctx);
  layout(ctx);
  renderPops();
  setCut(ctx);
  // coupon [Clip]
  const clip = $('.a05-clip'), cp = $('.a05-cp'), outC = $('[data-k="clip"]');
  let clips = 0;
  ctx.listen(clip, 'click', () => { clips++; clip.textContent = clip.dataset.on; cp.classList.add('is-cut'); on(outC, Math.min(clips, 2) - 1); });
  // [Redeem points]
  let red = 0;
  const outR = $('[data-k="rwd"]');
  ctx.listen($('[data-b="rwd"] .a05-btn'), 'click', () => { red++; on(outR, Math.min(red, 2) - 1); });
  // [Back to top]: 3 px per tap, honored only inside the tap (ctx.nudge)
  const outU = $('[data-k="up"]'), labels = $$('span', els.up);
  ctx.listen(els.up, 'click', () => {
    if (!ctx.nudge(-3)) return;
    ups++;
    labels.forEach((l, i) => { l.hidden = i !== (ups >= 32 ? 2 : ups >= 4 ? 1 : 0); });
    const key = ups >= 33 ? 33 : ups === 32 ? 32 : ups >= 5 ? 5 : ups;
    const items = $$('[data-t]', outU);
    on(outU, items.findIndex((p) => +p.dataset.t === key));
    if (key === 5) $('b', items[4]).textContent = ups * 3;
    els.rul.style.setProperty('--a05-n', Math.min(ups, 32));
  });
  // [Have a seat]
  let seats = 0;
  const outS = $('[data-k="chr"]');
  ctx.listen($('[data-b="chr"] .a05-btn'), 'click', () => { seats++; on(outS, Math.min(seats, 3) - 1); });
  // ONLY 1 LEFT! flips (3D at A and B; crossfade at C and in reduced motion)
  const fl = $('.a05-fl'), fa = $('.a05-fa', fl), fb = $('.a05-fb', fl);
  ctx.listen(fl, 'click', () => {
    const p = fl.getAttribute('aria-pressed') !== 'true';
    fl.setAttribute('aria-pressed', String(p));
    fa.setAttribute('aria-hidden', String(p));
    fb.setAttribute('aria-hidden', String(!p));
    flipMode(ctx);
  });
  flipMode(ctx);
  // CB-08 buttons
  for (const b of $$('.u-consent__btn', cb.el)) ctx.listen(b, 'click', () => cbChoose(b.dataset.v, ctx));
}

function flipMode(ctx) {
  const fl = $('.a05-fl'), flat = ctx.tier === 'C' || ctx.motion === 'reduced', p = fl.getAttribute('aria-pressed') === 'true';
  const fa = $('.a05-fa', fl), fb = $('.a05-fb', fl);
  fa.style.opacity = flat && p ? 0 : '';
  fb.style.opacity = flat && !p ? 0 : '';
  fb.style.transform = flat ? 'none' : '';
  $('.a05-fi', fl).style.transform = flat ? 'none' : '';
}

export function update(p, dt, ctx) {
  const h = ctx.viewport.h || 844;
  const q = p * (H - h);
  const jump = lastQ < 0 || Math.abs(q - lastQ) > 420;
  const U = ctx.util, red = ctx.motion === 'reduced', flat = red || ctx.tier === 'C';
  const set = (k, v) => root.style.setProperty(k, v);
  // palette: Act 4 blush to store cream, governed
  const t = U.sub(q, 0, 600);
  const bg = govMix('bg', '#D9E5F7', '#FFF8E1', t, dt);
  if (bg !== els.bgV) { els.bgV = bg; set('--a05-bg', bg); set('--a05-ink', ctx.palette.mix('#1B2333', '#111111', t)); }
  if (q !== Q) {
    set('--a05-dots', U.sub(q, 80, 700).toFixed(3));
    set('--a05-avo', U.sub(q, 0, 220).toFixed(3));
    set('--a05-tko', U.sub(q, 20, 260).toFixed(3));
    // NEG plate slips in (entry seam cap 4 deg) and partly corrects
    els.neg.style.transform = `rotate(${(-0.8 - 3 * (1 - U.sub(q, 0, 110))).toFixed(2)}deg)`;
    // coupon stamp: expires once its top passes the top third of the viewport
    const exp = geo.cpn - q < h / 3;
    const st = els.stamp;
    if (st[1].hidden === exp) { st[0].hidden = exp; st[1].hidden = !exp; }
    // card flips in on entry (3D at A and B), rungs flip down one by one
    const e = U.ease.out(U.sub(q, geo.cardTop - h + 40, geo.cardTop - h + 420));
    set('--a05-fy', flat ? '0deg' : (180 * (1 - e)).toFixed(1) + 'deg');
    els.rungs.forEach((li, i) => { li.style.setProperty('--a05-rx', flat ? '0deg' : (-90 * (1 - U.ease.out(U.sub(q, geo.rungs[i] - h + 30, geo.rungs[i] - h + 230)))).toFixed(1) + 'deg'); });
    // Scroll Rewards caption, once per entry, when the card reaches mid-viewport
    if (!said && q >= geo.card - h / 2 && q < geo.card - h / 2 + 1500) {
      said = true;
      ctx.bus.emit('counter:say', { text: beats.rwd.el.dataset.say, ms: 3000 });
    }
    // live minutes on the coupon (whole page only; the harness keeps the copy's 3)
    const docPx = ctx.state.get('runtime.docPx') || 0;
    if (docPx > 50000) {
      const n = Math.floor((docPx - (ctx.frame.y + h)) / 333 / 60);
      if (n >= 2 && n < 10 && els.min.textContent !== String(n)) els.min.textContent = n;
    }
    // receipt prints downward as the final offer settles (complete in reduced motion)
    const pr = red ? 1 : U.sub(q, geo.fin - FIN_T - 200, H - h - 60);
    els.rcp.style.setProperty('--a05-rp', ((1 - pr) * 100).toFixed(1) + '%');
  }
  // price tag wobble (period 3.6 s)
  els.tagN.style.transform = red ? '' : `rotate(${(4.5 * Math.sin(ctx.frame.time / 573)).toFixed(2)}deg)`;
  // stickers slap on with the bouncy spring (scale overshoot capped at 1.15)
  for (const s of stk) {
    const want = q >= s.q;
    if (want !== s.on) {
      s.on = want;
      if (want && !jump && !flat) { s.s = { x: 0.55, v: 0 }; s.y = { x: -26, v: 0 }; s.r = { x: s.rot + (s.rot >= 0 ? 4 : -4), v: 0 }; }
      else { s.s.x = 1; s.y.x = 0; s.r.x = s.rot; s.s.v = s.y.v = s.r.v = 0; }
      if (jump) s.a = want ? 1 : 0;
      s.live = true;
    }
    if (!s.live) continue;
    const ta = s.on ? 1 : 0;
    s.a = U.clamp(s.a + Math.sign(ta - s.a) * dt / (red ? 450 : flat ? 250 : 110), 0, 1);
    if (!flat) {
      U.spring(s.s, 1, dt, U.SPRINGS.bouncy); U.spring(s.y, 0, dt, U.SPRINGS.bouncy); U.spring(s.r, s.rot, dt, U.SPRINGS.bouncy);
    }
    const sc = Math.min(1.15, s.s.x);
    s.el.style.opacity = s.a.toFixed(3);
    s.el.style.transform = `translateY(${s.y.x.toFixed(1)}px) rotate(${s.r.x.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
    if (s.a === ta && Math.abs(s.s.v) + Math.abs(s.y.v) + Math.abs(s.r.v) < 0.01 && Math.abs(s.s.x - 1) < 0.002) s.live = false;
  }
  // the chair springs in beside its line
  const cWant = q >= geo.chair - h + 60;
  if (cWant !== chairS.on) {
    chairS.on = cWant;
    if (cWant && !jump && !flat) chairS.s = { x: 0.4, v: 0 }; else chairS.s = { x: 1, v: 0 };
    if (jump) chairS.a = cWant ? 1 : 0;
  }
  chairS.a = U.clamp(chairS.a + Math.sign((chairS.on ? 1 : 0) - chairS.a) * dt / (flat ? 450 : 140), 0, 1);
  if (!flat) U.spring(chairS.s, 1, dt, U.SPRINGS.bouncy);
  els.chair.style.opacity = chairS.a.toFixed(3);
  els.chair.style.transform = `scale(${Math.min(1.15, chairS.s.x).toFixed(3)})`;
  // CB-08: one appearance between the chair and the final offer
  const cOn = q >= geo.cbA && q < geo.cbB;
  if (cOn !== cb.on) { cb.on = cOn; if (jump) { cb.y.x = cOn ? 0 : 240; cb.a = cOn ? 1 : 0; } }
  if (cb.on) cb.el.hidden = false;
  if (red) { cb.y.x = 0; cb.a = U.clamp(cb.a + Math.sign((cb.on ? 1 : 0) - cb.a) * dt / 450, 0, 1); }
  else { U.spring(cb.y, cb.on ? 0 : 240, dt, U.SPRINGS.polite); cb.a = cb.on || cb.y.x < 225 ? 1 : 0; }
  cb.wrap.style.transform = `translateY(${cb.y.x.toFixed(1)}px)`;
  cb.wrap.style.opacity = cb.a.toFixed(3);
  if (!cb.on && (red ? cb.a === 0 : cb.y.x > 230)) cb.el.hidden = true;
  lastQ = Q = q;
}

export function destroy() {
  root = ctx0 = els = stk = beats = geo = cb = null;
}

export function onEnter() { said = false; }

export function onResize(ctx) { layout(ctx); lastQ = -1; }

export function onConfig(ctx) { setCut(ctx); flipMode(ctx); lastQ = -1; Q = -2; }
