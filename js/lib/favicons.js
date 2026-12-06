/* favicons.js: the J avatar, one decay step per act (copy favicon notes). Index = shell data-fav. */
const J = (fill, y = 44, size = 34, more = '') =>
  `<text x="32" y="${y}" text-anchor="middle" font-family="ui-rounded,-apple-system,Segoe UI,Roboto,Arial,sans-serif" font-weight="700" font-size="${size}" ${fill} ${more}>J</text>`;
const DISC = (a, b) => `<defs><radialGradient id="g" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient></defs><circle cx="32" cy="32" r="32" fill="url(#g)"/>`;
const BASE = DISC('#8EC5FF', '#2F5BD3');
const WHITE = 'fill="#fff"';
const DOT = '<circle cx="53" cy="11" r="8" fill="#2B2B2B" stroke="#F4F7FB" stroke-width="2"/>';
const BURST = (() => {
  let d = '';
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2, r = i % 2 ? 9 : 14;
    d += (i ? 'L' : 'M') + (50 + r * Math.cos(a)).toFixed(1) + ' ' + (14 + r * Math.sin(a)).toFixed(1);
  }
  return `<path d="${d}Z" fill="#FFD400" stroke="#111" stroke-width="1.5" stroke-linejoin="round"/>`;
})();

const ICONS = [
  // 0 Acts 1, 11
  BASE + J(WHITE),
  // 1 Act 2: unread dot, J a pixel low
  BASE + J(WHITE, 48) + DOT,
  // 2 Act 3: teal headset, dot stays
  BASE + J(WHITE, 48) + '<path d="M7 34a25 25 0 0 1 50 0" fill="none" stroke="#1F7A72" stroke-width="4" stroke-linecap="round"/><path d="M8 36q2 14 14 16" fill="none" stroke="#1F7A72" stroke-width="3.5" stroke-linecap="round"/><circle cx="23" cy="52" r="3.5" fill="#1F7A72"/>' + DOT,
  // 3 Act 4: blush, warmer
  DISC('#76B3F7', '#2747A8') + '<circle cx="14" cy="42" r="6" fill="#23449E" opacity=".55"/><circle cx="50" cy="42" r="6" fill="#23449E" opacity=".55"/>' + J(WHITE, 48),
  // 4 Act 5: burst sticker
  BASE + J(WHITE) + BURST,
  // 5 Act 6: flat
  '<circle cx="32" cy="32" r="32" fill="#CFC9BE"/>' + J('fill="#6E685E"'),
  // 6 Act 7: navy, gold outline J, one star
  '<circle cx="32" cy="32" r="32" fill="#0F1426"/>' + J('fill="none" stroke="#D0A42C" stroke-width="1.6"', 42, 30) + '<rect x="47" y="12" width="4" height="4" fill="#F4F7FB"/>',
  // 7 Act 8: on its side, cracked, drained, channel split
  DISC('#ABA59E', '#8C8C8C') + '<g transform="rotate(90 32 32)">' + J('fill="#FF2E2E" opacity=".8"', 44, 34, 'dx="-3"') + J('fill="#00E5FF" opacity=".8"', 44, 34, 'dx="3"') + J(WHITE) + '</g><path d="M4 22l14 9 8-5 12 12 9-4 13 8" fill="none" stroke="#3A3A3A" stroke-width="2"/>',
  // 8 Act 9: tilted 20 deg, pink, a dot above the J
  BASE + '<circle cx="32" cy="32" r="32" fill="#FF4FD8" opacity=".6"/><g transform="rotate(20 32 32)">' + J(WHITE, 48) + '<circle cx="35" cy="9" r="4.5" fill="#fff"/></g>',
  // 9 Act 10: upright, one paler pixel
  BASE + J(WHITE) + '<rect x="34" y="6" width="4" height="4" fill="#C2DEFF"/>',
];

export function icon(n) {
  const i = Math.max(0, Math.min(ICONS.length - 1, n | 0));
  return 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${ICONS[i]}</svg>`);
}
export const COUNT = ICONS.length;
