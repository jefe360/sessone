/**
 * text.js : accessible text splitting (bible 6.3).
 * Exposed to modules as ctx.text. Frozen v1.0; additive only.
 *
 * split(el, 'chars' | 'words') -> span[]
 *   Spans are aria-hidden; the full text is a .u-sr copy inside el (aria-label if el has a role or
 *   is a heading, link or button: aria-label is not allowed on a plain p or span).
 *   Chars are grouped in nowrap word wrappers so lines never break mid-word.
 *   Plain text only: inline markup inside el is flattened.
 * unsplit(el) restores the original text.
 */
const originals = new WeakMap();

export function split(el, mode = 'chars') {
  const text = originals.get(el) ?? el.textContent;
  originals.set(el, text);
  const label = text.replace(/\s+/g, ' ').trim();
  const named = el.hasAttribute('role') || /^(H[1-6]|A|BUTTON)$/.test(el.tagName);
  if (named) el.setAttribute('aria-label', label);
  const frag = document.createDocumentFragment();
  const out = [];
  const parts = text.split(/(\s+)/);
  let wi = 0;
  for (const part of parts) {
    if (!part) continue;
    if (/^\s+$/.test(part)) {
      frag.appendChild(document.createTextNode(' '));
      continue;
    }
    if (mode === 'words') {
      const s = document.createElement('span');
      s.className = 'u-w';
      s.setAttribute('aria-hidden', 'true');
      s.style.setProperty('--i', wi++);
      s.textContent = part;
      frag.appendChild(s);
      out.push(s);
    } else {
      const w = document.createElement('span');
      w.className = 'u-w';
      w.setAttribute('aria-hidden', 'true');
      for (const ch of part) {
        const s = document.createElement('span');
        s.className = 'u-c';
        s.style.setProperty('--i', out.length);
        s.textContent = ch;
        w.appendChild(s);
        out.push(s);
      }
      frag.appendChild(w);
    }
  }
  el.textContent = '';
  el.appendChild(frag);
  if (!named) {
    const sr = document.createElement('span');
    sr.className = 'u-sr';
    sr.textContent = label;
    el.appendChild(sr);
  }
  return out;
}

export function unsplit(el) {
  if (!originals.has(el)) return;
  el.textContent = originals.get(el);
  el.removeAttribute('aria-label');
  originals.delete(el);
}
