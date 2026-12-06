/**
 * act07-not-jeff · key S5 · decay 5-6 · 11,000px (pinned about 4,800: the confession, the light line, the boxes)
 * Copy: docs/copy/act07-not-jeff.md (Writer C, final), cookie-library.md CB-10 (in-act .u-consent copy).
 * Night falls through the luminance governor over the first 1,500 px; the accent inverts (#D0A42C);
 * tracking widens beat by beat on fixed-size, contained line boxes; lines drift and rotate (cap 10 deg,
 * 6 deg at the exit seam); the confession and the answer line hold dead still in T0 at tracking 0.
 * Live values: {LIVE_FEET} = floor(docY of the line / 1152), {LIVE_NS} = round(counter.in / 11.80285),
 * {LIVE_DIVS} = divs inside this act's root, counted at init.
 * Secondary never sits under text: every column line has a clear box of night, and at every p the
 * constellations, the star chart and the status line route around the column's text (measured in
 * layout, tracked in update from p): a constellation keeps a free slot, moves only while faded out,
 * or steps out; the chart and the status step out while a line passes their corner.
 * reads: counter.in · writes: none (visitor choices stay in module memory) · emits:
 *   counter:say {text: "I'd rather not say.", id: 'C07-02', ms: 4000} at 07-04, once per entry;
 *   counter:say {text: (C07-04 ambient caption), id: 'C07-04', ms: 4000} at 07-05, once per entry
 * tiers: A 150 canvas stars, B 60, C none (constellations are SVG at every tier)
 * reduced: no drift, rotation or twinkle (drifting lines keep their final angle), stars static,
 *   boxes fully drawn, night is a governed fade (at least 400 ms), banner fades instead of sliding
 */
export const meta = { id: 'act07-not-jeff', prefix: 'a07', ambient: true };

// flow geometry: [gap above, sticky top, hold]; the last beat (sound) is anchored near the act's end
// sticky tops stay below the HUD zone (84 px); beats are staggered so one is always near mid-screen
// Integrator (Task 15): comp sits 600 px lower so the counter's 52 ft caption (C07-01, document y
// 59,904, about local 3,900) comes before "stop comparing" (copy order); box and scr holds give back
// 300 px so the beats after the boxes stay near their copy positions and the act still fits 11,000 px.
const GEO = { conf: [360, 150, 1500], file: [140], pers: [150], comp: [770], light: [180, 210, 1100], box: [130, 100, 900], scr: [120, 150, 800], five: [130, 140, 400], there: [120, 220, 260] };
const C52 = 624 * 96; // the counter's 52 ft threshold (C07-01), document px
const SOUND_TOP = 10280, CB_LEN = 820;
const LS = { file: 0.02, pers: 0.06, comp: 0.1, light: 0.14, box: 0.2, five: 0.27, sound: 0.32 };
// constellations: [peak q, side, screen y (fraction of h), stars "x,y ...", lines "a-b ..."]
const CON = [
  [1350, 'l', 0.12, '55,42 55,10 82,27 82,58 55,74 28,58 28,27', '0-1 0-2 0-3 0-4 0-5 0-6'], // was 300: under a still-gray sky it peaked at 0.4 (independent QA N1)
  [1700, 'r', 0.75, '50,4 62,4 62,82 50,82 56,16 56,34', '0-1 1-2 2-3 3-0 4-5'],
  [4400, 'c', 0.115, '18,80 30,62 44,50 60,38 72,22 84,8 64,60 48,74', '0-1 1-2 2-3 3-4 4-5 2-6 6-7 7-1'],
  [5400, 'l', 0.7, '30,26 78,26 30,42 78,42 30,58 78,58', '0-1 2-3 4-5'],
  [6250, 'r', 0.73, '4,40 46,40 46,66 4,66 62,58 76,52 88,42 100,34 112,40 100,45 78,66 74,80 94,50', '0-1 1-2 2-3 3-0 4-5 5-6 6-7 7-8 8-9 9-6 5-10 10-11 6-12'],
  [7350, 'r', 0.72, '56,8 56,44 56,80 46,8 66,8 46,80 66,80', '0-1 1-2 3-4 5-6'],
  [8950, 'r', 0.14, '14,64 46,52 76,40 100,30 64,32 66,54', '0-1 1-2 2-3 2-4 2-5'],
  [10000, 'l', 0.55, '40,80 40,46 52,40 58,14 68,12 70,38 90,40 92,80', '0-1 1-2 2-3 3-4 4-5 5-6 6-7 7-0'],
];
const NOTE = '<ellipse cx="6" cy="18" rx="4.4" ry="3.1" transform="rotate(-22 6 18)"/><path d="M10 17.5V2c0 4 6 5 5 10" fill="none" stroke="currentColor" stroke-width="1.4"/>';

let root, ctx0, H, lastQ, els, beats, said, stars, cv, govA, cb, cons, sw, there, feet, actTop;

const $ = (s, r = root) => r.querySelector(s);
const $$ = (s, r = root) => [...r.querySelectorAll(s)];
const sty = (el, s) => { el.style.cssText += ';' + s; return el; };

/** Governed palette move: luminance changes by at most 0.5 per second. Returns the mix amount actually shown. */
function govT(key, a, b, t, dt) {
  const P = ctx0.palette;
  const tab = govA[key] || (govA[key] = Array.from({ length: 33 }, (_, i) => P.lum(P.mix(a, b, i / 32))));
  const at = (x) => { const f = Math.min(31.999, Math.max(0, x * 32)), i = f | 0; return tab[i] + (tab[i + 1] - tab[i]) * (f - i); };
  const Y = ctx0.safe.lum(key, at(t), dt, 1);
  let lo = 0, hi = 1;
  const up = tab[32] > tab[0];
  for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if ((at(m) < Y) === up) lo = m; else hi = m; }
  return (lo + hi) / 2;
}

function build(ctx) {
  const sk = $('.a07-sk');
  // the last of Act 6's music notes, settled at 30%, fading as night falls
  let nh = '';
  for (let i = 0; i < 7; i++) nh += `<svg viewBox="0 0 22 22" style="position:absolute;left:${[8, 82, 18, 86, 6, 74, 44][i]}%;top:${[14, 22, 41, 57, 72, 84, 6][i]}%;width:16px;height:22px;color:#6E685E"><g fill="currentColor">${NOTE}</g></svg>`;
  sk.insertAdjacentHTML('afterbegin', `<div class="a07-notes" aria-hidden="true" style="position:absolute;inset:0;opacity:.3">${nh}</div>`);
  els.notes = $('.a07-notes');
  // constellations: SVG figures at every tier; the labels are the buttons
  cons = $$('.a07-c').map((el, i) => {
    const [peak, side, fy, pts, lines] = CON[i];
    const P = pts.split(' ').map((p) => p.split(',').map(Number));
    let svg = `<svg viewBox="0 0 120 88" aria-hidden="true"><g stroke="#9095AD" stroke-opacity=".55" stroke-width="1">`;
    for (const l of lines.split(' ')) { const [a, b] = l.split('-').map(Number); svg += `<path d="M${P[a][0]} ${P[a][1]}L${P[b][0]} ${P[b][1]}"/>`; }
    svg += '</g><g fill="#FBF8F3">' + P.map((p, j) => `<circle cx="${p[0]}" cy="${p[1]}" r="${j % 3 ? 1.6 : 2.3}"/>`).join('') + '</g></svg>';
    el.insertAdjacentHTML('afterbegin', svg);
    el.setAttribute('aria-pressed', 'false');
    if (side === 'r') { el.classList.add('is-rt'); el.style.right = '10px'; } else if (side === 'c') { el.style.left = '50%'; el.style.marginLeft = '-75px'; el.style.textAlign = 'center'; $('svg', el).style.margin = '0 auto 4px'; } else el.style.left = '10px';
    const sub = el.lastElementChild;
    const c = { el, peak, fy, o: 0, sub, orig: sub.textContent, alt: el.hasAttribute('data-real') ? el.parentNode.dataset.real : el.parentNode.dataset.mine };
    ctx.listen(el, 'click', () => {
      const on = el.getAttribute('aria-pressed') !== 'true';
      el.setAttribute('aria-pressed', String(on));
      sub.textContent = on ? c.alt : c.orig;
    });
    return c;
  });
  // the J, alone in the sky: a J-shaped hole in the night (pale gold outline)
  $('.a07-jl').insertAdjacentHTML('beforebegin', '<svg class="a07-j" data-egg="avatar" viewBox="0 0 72 72" aria-hidden="true" style="display:block;width:64px;height:64px;margin:0 auto;overflow:visible;touch-action:manipulation"><circle cx="36" cy="36" r="35" fill="#151B33" stroke="#262C45"/><text x="36" y="48" text-anchor="middle" font-size="32" font-weight="700" font-family="ui-rounded,-apple-system,Segoe UI,Roboto,Arial,sans-serif" fill="none" stroke="#D0A42C" stroke-width="1.3">J</text><circle cx="60" cy="10" r="1" fill="#FBF8F3"/></svg>');
  // the scrolls, three tiny pale line drawings
  const dr = ['<path d="M8 8h40M8 32h40M8 8c-6 0-6 24 0 24M48 8c6 0 6 24 0 24M14 15h28M14 21h28M14 27h20"/>', '<path d="M28 8v28M28 8C20 4 10 5 4 8v28c6-3 16-4 24 0 8-4 18-3 24 0V8c-6-3-16-4-24 0M9 15h14M9 21h14M33 15h14M33 21h14"/>', '<path d="M18 2h20a3 3 0 013 3v30a3 3 0 01-3 3H18a3 3 0 01-3-3V5a3 3 0 013-3zM20 9h14M20 14h14M20 19h14M20 24h10M38.5 8v6"/>'];
  $$('.a07-draw p').forEach((p, i) => p.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 56 40" aria-hidden="true"><g fill="none" stroke="#9095AD" stroke-width="1.2" stroke-linecap="round">${dr[i]}</g></svg>`));
  els.bxs.at(-1).style.cssText = 'height:24px;padding:0';
  // the 0 x 0 self gets a crosshair
  const self = $('.a07-self');
  self.insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 44 44" aria-hidden="true" style="position:absolute;inset:0;width:44px;height:44px"><path d="M22 15v5M22 24v5M15 22h5M24 22h5" stroke="#D0A42C" stroke-width="1"/><circle cx="22" cy="22" r=".9" fill="#FBF8F3"/></svg>');
}

function layout(ctx) {
  const h = ctx.viewport.h || 844;
  beats = {};
  for (const b of $$('.a07-bt')) {
    const id = b.dataset.b, g = GEO[id];
    if (id === 'sound') continue;
    else {
      b.style.marginTop = g[0] + 'px';
      if (g[1] != null) {
        $('.a07-in', b).style.top = g[1] + 'px';
        let sp = $('.a07-sp', b);
        if (!sp) { sp = document.createElement('i'); sp.className = 'a07-sp'; sp.style.display = 'block'; b.append(sp); }
        sp.style.height = g[2] + 'px';
      }
    }
  }
  // fixed-size line boxes, measured at the widest tracking they will reach
  for (const b of $$('.a07-bt')) {
    const id = b.dataset.b;
    for (const t of $$('.a07-tx', b)) {
      t.style.cssText = `contain:none;height:auto;letter-spacing:${(LS[id] || 0) + 0.04}em`;
      const hh = t.offsetHeight;
      t.style.cssText = `height:${hh}px`;
    }
  }
  // the [Jeff voice] replies grow the pinned confession; the spacer shrinks by the same amount (setCf),
  // so nothing below moves and the text rects stay true without reading layout after init/onResize
  const cin = $('[data-b="conf"] .a07-in'), vh = [els.v1.hidden, els.v2.hidden];
  els.v1.hidden = els.v2.hidden = true; const h0 = cin.offsetHeight;
  els.v1.hidden = false; const h1 = cin.offsetHeight;
  els.v2.hidden = false; const h2 = cin.offsetHeight;
  [els.v1.hidden, els.v2.hidden] = vh;
  els.cfV = [h1 - h0, h2 - h1];
  els.cfD = (vh[0] ? 0 : els.cfV[0]) + (vh[1] ? 0 : els.cfV[1]);
  $('.a07-sp', cin.parentNode).style.height = GEO.conf[2] - els.cfD + 'px';
  // constellation boxes, at the taller of their two sub-lines (a tap swaps the sub-line)
  for (const c of cons) {
    const now = c.sub.textContent;
    c.sub.textContent = c.orig; const a = c.el.offsetHeight;
    c.sub.textContent = c.alt; const z = c.el.offsetHeight;
    c.sub.textContent = now;
    c.hh = Math.max(a, z) + 8; c.x0 = c.el.offsetLeft; c.x1 = c.x0 + c.el.offsetWidth;
  }
  const box = (e) => [e.offsetTop, e.offsetTop + e.offsetHeight, e.offsetLeft, e.offsetLeft + e.offsetWidth];
  els.legR = box(els.leg); els.stR = box(els.status);
  // the cookie banner gets one clear stretch after the boxes; five stages arrives only once it is gone
  const bxEl = $('[data-b="box"]'), fv = $('[data-b="five"]');
  els.cbA = bxEl.offsetTop - GEO.box[1] + GEO.box[2] + 80;
  els.cbB = els.cbA + CB_LEN;
  fv.style.marginTop = GEO.five[0] + Math.max(0, els.cbB + h - fv.offsetTop) + 'px';
  const th = $('[data-b="there"]');
  sty($('[data-b="sound"]'), `position:absolute;left:22px;right:22px;top:${Math.max(SOUND_TOP, th.offsetTop + th.offsetHeight + 40)}px;margin:0 auto`);
  for (const b of $$('.a07-bt')) {
    const id = b.dataset.b, g = GEO[id] || [], sp = (g[2] || 0) - (id === 'conf' ? els.cfD : 0);
    beats[id] = { el: b, L: b.offsetTop, C: b.offsetHeight - sp, end: b.offsetTop + b.offsetHeight, T: g[1], qa: g[1] != null ? b.offsetTop - g[1] : 0, x0: b.offsetLeft, x1: b.offsetLeft + b.offsetWidth };
  }
  // loose column text outside the beats (the opening monologue) is text too
  els.free = $$('.a07-col > :not(.a07-bt)').map(box);
  els.ansT = els.ans.offsetTop;
  // act-local y of the {LIVE_FEET} line: offsets up to the act root (the root is positioned). The old walk
  // stopped at the beat, which is not an offsetParent, so it ran on to the body and counted the act's
  // document top twice (103 ft instead of 51 in full-page context; Integrator, Task 15)
  const off = (el) => { let y = 0; while (el && el !== root && root.contains(el)) { y += el.offsetTop; el = el.offsetParent; } return y; };
  feet = { line: off($('.a07-ft').parentNode), shown: -1 };
  // place the self button on the 0 x 0 point at the center of the boxes
  const bx = $('.a07-in > .a07-bx'), inner = bx.parentNode;
  sty($('.a07-self'), `left:${bx.offsetLeft + 84 - 22}px;top:${bx.offsetTop + 84 - 22}px`);
  if (inner) els.boxQa = beats.box.qa;
}

function drawStars(ctx, q, red) {
  if (!cv || !stars.length) return;
  const { g, w, h, scale } = cv;
  if (!w) return;
  g.setTransform(scale, 0, 0, scale, 0, 0);
  g.clearRect(0, 0, w, h);
  const t = ctx.frame.time;
  g.fillStyle = '#FBF8F3';
  for (const s of stars) {
    let y = (s.y * h - (red ? 0 : q * s.d)) % h;
    if (y < 0) y += h;
    g.globalAlpha = red ? s.a : s.a * (0.72 + 0.28 * Math.sin(t * s.f + s.p));
    g.fillRect(s.x * w, y, s.r, s.r);
  }
  g.globalAlpha = 1;
}

function makeStars(ctx) {
  cv?.destroy();
  cv = null;
  const n = { A: 150, B: 60, C: 0 }[ctx.tier] || 0;
  const rng = ctx.util.makeRng(711);
  stars = Array.from({ length: n }, () => ({ x: rng(), y: rng(), r: rng() < 0.15 ? 2 : rng() < 0.5 ? 1.4 : 1, a: 0.25 + rng() * 0.65, f: 0.0006 + rng() * 0.0015, p: rng() * 6.3, d: 0.03 + rng() * 0.09 }));
  if (n) {
    cv = ctx.canvas.create({ parent: $('.a07-sky'), dprCap: 2, alpha: true });
    if (cv) { cv.el.style.opacity = '0'; $('.a07-sky').prepend(cv.el); }
  }
}

export async function init(r, ctx) {
  root = r; ctx0 = ctx;
  H = parseFloat(root.style.getPropertyValue('--h')) || 11000;
  lastQ = -1; govA = {}; said = {}; actTop = null;
  els = { v1: $('.a07-v1'), v2: $('.a07-v2'), ns: $('.a07-ns'), ft: $('.a07-ft'), cf: $$('.a07-cf'), late: $('.a07-late'), file: $('.a07-file'), logs: $$('.a07-log'), bxs: $$('.a07-bx'), ans: $('.a07-ans'), q: $('.a07-q'), status: $('.a07-status'), leg: $('.a07-leg') };
  build(ctx);
  layout(ctx);
  makeStars(ctx);
  els.swf = [$('.a07-sw'), $('.a07-sw ~ .a07-mono:not(.a07-late)')];
  $('.a07-dv').textContent = root.querySelectorAll('div').length;
  // [Jeff voice: off]
  sw = { n: 0, busy: false };
  const swb = $('.a07-sw'), lab = $('span', swb), off = lab.textContent;
  // the replies take room from the confession's hold, not from the page below (sizes measured in layout)
  const setCf = () => {
    const d = (els.v1.hidden ? 0 : els.cfV[0]) + (els.v2.hidden ? 0 : els.cfV[1]), b = beats.conf;
    b.C += d - els.cfD; els.cfD = d;
    $('.a07-sp', b.el).style.height = GEO.conf[2] - d + 'px';
  };
  ctx.listen(swb, 'click', () => {
    if (sw.busy) return;
    sw.busy = true; sw.n++;
    swb.setAttribute('aria-checked', 'true'); lab.textContent = swb.dataset.on;
    els.v1.hidden = false; els.v2.hidden = true;
    const s = $$('span', els.v2);
    s[0].hidden = sw.n > 1; s[1].hidden = sw.n === 1;
    setCf();
    ctx.timers.after(600, () => { if (els) { els.v2.hidden = false; setCf(); } });
    ctx.timers.after(1500, () => { if (!els) return; swb.setAttribute('aria-checked', 'false'); lab.textContent = off; sw.busy = false; });
  });
  // [div.self]
  const self = $('.a07-self'), ss = $$('span', self);
  ctx.listen(self, 'click', () => { const on = ss[0].hidden === false; ss[0].hidden = on; ss[1].hidden = !on; });
  // [There, there]
  there = 0;
  const slot = $$('.a07-slot span');
  ctx.listen($('.a07-there'), 'click', () => { there++; slot.forEach((s, i) => s.classList.toggle('on', i === Math.min(there, 4) - 1)); });
  // CB-10: either button gets the same answer; neither changes cookie.choice
  cb = { el: $('.a07-cb'), wrap: $('.a07-cbw'), on: false, y: { x: 240, v: 0 }, a: 0 };
  for (const b of $$('.u-consent__btn', cb.el)) ctx.listen(b, 'click', () => { const t = $$('.u-consent__text span', cb.el); t[0].hidden = true; t[1].hidden = false; });
}

export function update(p, dt, ctx) {
  const h = ctx.viewport.h || 844;
  const q = p * (H - h), U = ctx.util, P = ctx.palette, f = ctx.frame;
  const red = ctx.motion === 'reduced', jump = lastQ < 0 || Math.abs(q - lastQ) > 1200, step = dt / 600;
  const set = (k, v) => root.style.setProperty(k, v);
  // night falls (governed): bg, ink, muted and the inverted accent follow the luminance actually shown
  const t = govT('bg', '#E6E2DA', '#0F1426', U.sub(q, 0, 1500), dt);
  if (t !== els.t) {
    els.t = t;
    const k = U.sub(t, 0.42, 0.62);
    set('--a07-bg', P.mix('#E6E2DA', '#0F1426', t));
    set('--a07-ink', P.mix('#3A3631', '#E6E4F0', k));
    set('--a07-mut', P.mix('#625D55', '#9095AD', k));
    set('--a07-acc', P.mix('#6E685E', '#D0A42C', k));
  }
  const night = U.sub(t, 0.35, 1);
  // stars and constellations
  if (cv) { cv.el.style.opacity = (night * U.sub(q, 600, 1400)).toFixed(3); drawStars(ctx, q, red); }
  // where the text is on screen right now: [top, bottom, left, right]. Secondary layers (constellations,
  // the star chart, the status line) never sit under it: they find a free slot or step out (18 px of air)
  const rects = [], w = ctx.viewport.w || 390;
  for (const id in beats) { const b = beats[id], top = b.T == null || q < b.qa ? b.L - q : q < b.end - b.C - b.T ? b.T : b.end - b.C - q; if (top < h && top + b.C > 0) rects.push([top, top + b.C, b.x0, b.x1]); }
  for (const r of els.free) if (r[0] - q < h && r[1] - q > 0) rects.push([r[0] - q, r[1] - q, r[2], r[3]]);
  if (cb.on) rects.push([h - 210, h, 0, w]);
  const meet = (a, z, x0, x1, r) => r[0] - 18 < z && r[1] + 18 > a && r[2] - 6 < x1 && r[3] + 6 > x0;
  const hit = (a, z, x0, x1) => rects.some((r) => meet(a, z, x0, x1, r));
  // constellations route around the text (and the status line, and each other): keep a free slot,
  // move only while faded out, else hide
  const used = q >= 200 && q < 1500 ? [els.stR] : [];
  const free = (y, c) => y >= 92 && y <= h - 96 - c.hh && !hit(y - 6, y + c.hh, c.x0, c.x1) && !used.some((r) => meet(y - 6, y + c.hh, c.x0, c.x1, r));
  for (const c of cons) {
    const want = c.fy * h, hh = c.hh;
    let slot = null;
    if (Math.abs(q - c.peak) < 620 && night > 0.01) {
      if (c.y != null && free(c.y, c)) slot = c.y;
      for (let d = 0; slot == null && d <= h; d += 16) for (const y of [want - d, want + d]) if (slot == null && free(y, c)) slot = y;
    }
    if (slot != null) used.push([slot, slot + hh, c.x0, c.x1]);
    if (c.y == null || jump) c.y = slot ?? want;
    let tgt = slot == null ? 0 : night;
    if (slot != null && slot !== c.y) { tgt = 0; if (c.o < 0.03) c.y = slot; }
    c.o = jump ? tgt : U.clamp(c.o + U.clamp(tgt - c.o, -dt / 180, step), 0, 1);
    c.el.style.opacity = c.o.toFixed(3);
    c.el.style.visibility = c.o > 0.02 ? '' : 'hidden';
    const fl = red ? 0 : 4 * Math.sin(f.time / 2300 + c.peak);
    c.el.style.transform = `translateY(${(c.y + fl).toFixed(1)}px)`;
  }
  const fade = (el, tgt) => { const o = jump || el._o == null ? tgt : U.clamp(el._o + U.clamp(tgt - el._o, -dt / 180, step), 0, 1); if (o !== el._o) { el._o = o; el.style.opacity = o.toFixed(3); } };
  const S = els.stR, L = els.legR;
  fade(els.status, q >= 200 && q < 1500 && !hit(S[0], S[1], S[2], S[3]) ? 1 : 0);
  // the star chart steps out while a line passes its corner
  fade(els.leg, q >= 1500 && !hit(L[0], L[1], L[2], L[3]) ? night : 0);
  fade(els.notes, q < 700 ? 0.3 : 0);
  if (q !== lastQ) {
    const B = beats;
    // the confession: lines arrive 200 px apart, then hold; nothing in this block moves
    const qa = B.conf.qa;
    els.cf.forEach((l, i) => l.style.setProperty('--o', U.sub(q, qa + 150 + i * 200, qa + 270 + i * 200).toFixed(3)));
    els.late.style.opacity = U.sub(q, qa + 650, qa + 770).toFixed(3);
    const o3 = U.sub(q, qa + 550, qa + 670);
    for (const e of els.swf) e.style.opacity = o3.toFixed(3);
    els.swf[0].inert = o3 < 0.5;
    // the whole file: the card slides up, the search log types one line per 120 px
    const fe = U.sub(q, B.file.L - h * 0.8, B.file.L - h * 0.45);
    els.file.style.transform = `translateY(${(22 * (1 - fe)).toFixed(1)}px)`;
    els.logs.forEach((l, i) => l.style.setProperty('--o', q >= B.file.L - h * 0.55 + i * 120 ? 1 : 0));
    // tracking widens beat by beat (contained, fixed-size line boxes)
    for (const id in LS) {
      const b = B[id];
      if (!b || q < b.L - h - 50 || q > b.end + 50) continue;
      const ls = LS[id] + 0.03 * U.sub(q, b.L - h, b.L + b.C);
      b.el.style.setProperty('--a07-ls', ls.toFixed(3) + 'em');
    }
    // {LIVE_FEET}: the document y of that line, in whole feet (12 x 96 px)
    if (f.travel > 0 && f.travel < 1) actTop = f.y + h - f.travel * (H + h);
    if (actTop != null) { const ft = Math.floor((actTop + feet.line) / 1152); if (ft !== feet.shown && ft > 0) { feet.shown = ft; els.ft.textContent = ft; } }
    // the counter stops comparing (07-04) and then measures in light (07-05), once per entry
    const say = (id, key, at) => { if (!said[id] && q >= at && q < at + 2500) { said[id] = 1; ctx.bus.emit('counter:say', { text: B[key].el.dataset.say, id, ms: 4000 }); } };
    // never before the counter's 52 ft caption: "I'm not going to say what" comes first (copy order)
    say('C07-02', 'comp', Math.max(B.comp.L - h / 2, actTop != null ? C52 + 1 - actTop : 0));
    say('C07-04', 'light', B.light.qa);
    // the boxes draw from the outside in
    els.bxs.forEach((b, i) => { const e = red ? 1 : U.sub(q, els.boxQa - 260 + i * 95, els.boxQa - 120 + i * 95); const v = e >= 1 ? 'none' : `inset(0 ${((1 - e) * 100).toFixed(1)}% ${((1 - e) * 100).toFixed(1)}% 0)`; if (b._c !== v) { b._c = v; b.style.clipPath = v; } });
    // the answer snaps straight once it reaches the reading zone
    const ansIn = B.sound.L + els.ansT - q < h * 0.72;
    if (ansIn !== els.ansIn) { els.ansIn = ansIn; els.ans.style.transform = ansIn || red ? '' : 'rotate(5deg) translateX(14px)'; }
  }
  // {LIVE_NS}: light covers 11.80285 inches per nanosecond
  const ns = Math.max(1, Math.round((ctx.state.get('counter.in') || 0) / 11.80285));
  if (ns !== els.nsV) { els.nsV = ns; els.ns.textContent = ns; }
  // drift and rotation (float verb): lines come loose; the cap tightens toward the exit seam
  const tm = f.time, fl = (a, s) => (red ? 1 : Math.sin(tm / s + a));
  const cap = q > H - h - 600 ? 6 : 10;
  const B = beats;
  const drift = (id, x, r, sel) => {
    const b = B[id];
    if (q < b.L - h - 50 || q > b.end + 50) return;
    const e = U.sub(q, b.L - h * 0.9, b.L + b.C * 0.5);
    const el = sel ? $(sel, b.el) : b.el;
    el.style.transform = `translate(${(x * e * (0.75 + 0.25 * fl(1, 2900))).toFixed(1)}px,${(red ? 0 : 3 * fl(2, 3700)).toFixed(1)}px) rotate(${Math.max(-cap, Math.min(cap, r * e * (0.8 + 0.2 * fl(3, 3300)))).toFixed(2)}deg)`;
  };
  drift('pers', 24, 3); drift('light', 30, 6, '.a07-rec'); drift('five', -16, -2.5); drift('sound', 18, 8, '.a07-q');
  if (B.box) drift('scr', 10, 2);
  if (!red) $('.a07-rec').style.setProperty('--a07-casl', (0.5 + 0.5 * Math.sin(tm / 1700)).toFixed(3));
  // CB-10: one appearance in the scrolls stretch, floating loose and tilted
  const cOn = q >= els.cbA && q < els.cbB;
  if (cOn !== cb.on) { cb.on = cOn; if (jump) { cb.y.x = cOn ? 0 : 240; cb.a = cOn ? 1 : 0; } }
  if (cb.on) cb.el.hidden = false;
  if (red) { cb.y.x = 0; cb.a = U.clamp(cb.a + Math.sign((cb.on ? 1 : 0) - cb.a) * dt / 450, 0, 1); }
  else { U.spring(cb.y, cb.on ? 0 : 240, dt, U.SPRINGS.polite); cb.a = cb.on || cb.y.x < 225 ? 1 : 0; }
  const tilt = red ? -4 : -4 + 2 * Math.sin(tm / 2600);
  cb.wrap.style.transform = `translateY(${(cb.y.x + (red ? 0 : 6 * Math.sin(tm / 3100))).toFixed(1)}px)`;
  cb.el.style.setProperty('--u-consent-tilt', tilt.toFixed(2) + 'deg');
  cb.wrap.style.opacity = cb.a.toFixed(3);
  if (!cb.on && (red ? cb.a === 0 : cb.y.x > 230)) cb.el.hidden = true;
  lastQ = q;
}

export function destroy() {
  cv?.destroy();
  cv = null;
  root = ctx0 = els = beats = cons = cb = stars = null;
}

export function onEnter() { said = {}; }
export function onResize(ctx) { layout(ctx); lastQ = -1; }
export function onConfig(ctx) { makeStars(ctx); lastQ = -1; }
