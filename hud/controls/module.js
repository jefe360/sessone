/**
 * hud/controls · the motion toggle (Task 9). HUD contract v1.0 (bible 4.5, 6.2).
 * One real button, top left, compact (producer note 2): a 36 px icon (44 px target) named
 * "Less motion" (aria-label), aria-pressed while reduced motion is on. Its text label shows only
 * on keyboard focus, or for a moment after the first tap ("Less motion: on" / "Less motion");
 * after that the squiggle (wavy, or lying flat) says it alone.
 * It calls ctx.setMotion('reduced' | 'full'); the setting lives in memory only and a reload
 * forgets it. Its pressed state follows ctx.motion, so a visitor whose system asks for reduced
 * motion sees it on. It takes the act's palette quietly (data-act), inside the HUD's top band.
 * modes: hidden (Acts 1 and 11, which mirror each other) | shown (Acts 2 to 10)
 * Copy: suggested in docs/copy/act02-first-crack.md notes (no other owner was assigned).
 * reads: runtime.motion (via ctx.motion), ctx.frame.act · writes: none (ctx.setMotion) · listens: none
 * tiers: A, B, C identical · reduced: the squiggle icon lies flat; the toggle fades in and out
 */
export const meta = { id: 'controls', css: true };

const COPY = { name: 'Less motion', off: 'Less motion', on: 'Less motion: on', title: 'Every joke stays. Only the wobble goes.' };
const ICON = '<svg class="hx-icon" viewBox="0 0 22 12" width="20" height="11" aria-hidden="true" focusable="false">'
  + '<path class="hx-wave" d="M1 6c2.5-5 4.5-5 7 0s4.5 5 7 0 4.5-5 6 0"/><path class="hx-flat" d="M1 6h20"/></svg>';
const LABEL_MS = 2600;

let S = null;

function label(ctx) {
  const on = ctx.motion === 'reduced';
  if (S.on === on) return;
  S.on = on;
  S.text.textContent = on ? COPY.on : COPY.off;
  S.btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  S.btn.classList.toggle('is-reduced', on);
}

export async function init(root, ctx) {
  S = { on: null, shown: false, off: null, tip: null, act: '', taps: 0 };
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'hx';
  btn.hidden = true;
  btn.title = COPY.title;
  btn.setAttribute('aria-label', COPY.name);
  btn.innerHTML = ICON + '<span class="hx-t" aria-hidden="true"></span>';
  root.appendChild(btn);
  S.btn = btn;
  S.text = btn.querySelector('.hx-t');
  ctx.listen(btn, 'click', () => {
    ctx.setMotion(ctx.motion === 'reduced' ? 'full' : 'reduced');
    label(ctx);
    if (S.taps++) { if (S.tip) { S.tip(); S.tip = null; } btn.classList.remove('is-told'); return; }
    btn.classList.add('is-told');
    S.tip = ctx.timers.after(LABEL_MS, () => { S.tip = null; btn.classList.remove('is-told'); });
  });
  label(ctx);
}

export function setMode(m, ctx) {
  if (!S) return;
  const show = m === 'shown';
  if (show === S.shown) return;
  S.shown = show;
  if (S.off) { S.off(); S.off = null; }
  if (show) {
    S.btn.hidden = false;
    S.off = ctx.timers.after(20, () => { S.btn.classList.add('is-on'); });
  } else {
    S.btn.classList.remove('is-on', 'is-told');
    S.off = ctx.timers.after(320, () => { S.btn.hidden = true; });
  }
  label(ctx);
}

export function onConfig(ctx) { if (S) label(ctx); }

export function update(dt, ctx) {
  if (!S || !S.shown) return;
  const a = String(parseInt(String(ctx.frame.act || '').slice(3, 5), 10) || 0);
  if (a !== S.act) { S.act = a; S.btn.setAttribute('data-act', a); }
}

export function destroy() {
  if (!S) return;
  if (S.off) S.off();
  if (S.tip) S.tip();
  S.btn.remove();
  S = null;
}
