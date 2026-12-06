/**
 * act01-home · key S0 · decay 0 · 3,500px (pinned 0)
 * Inline in index.html (data-inline data-module), styled in css/base.css. No act.html or act.css.
 * Copy: docs/copy/act01-home.md (Writer A, final). Labels live in the HTML (data-on / data-off).
 * reads: act01-home.pretend · writes: act01-home.pretend · emits: none
 * tiers: A, B, C identical (static act) · reduced: identical (nothing moves)
 */
export const meta = { id: 'act01-home', prefix: 'a01', ambient: false };

let btn = null;
let out = null;

function render(on) {
  btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  btn.textContent = on ? btn.dataset.on : btn.dataset.off;
  out.hidden = !on;
}

export async function init(root, ctx) {
  btn = root.querySelector('.a01-pretend');
  out = root.querySelector('.a01-pretend-out');
  if (!btn || !out) return;
  render(ctx.state.get('act01-home.pretend') === true);
  ctx.listen(btn, 'click', () => {
    if (ctx.state.get('act01-home.pretend') === true) return;
    ctx.state.set('act01-home.pretend', true);
    render(true);
  });
}

export function update() {}

export function destroy() {
  btn = null;
  out = null;
}
