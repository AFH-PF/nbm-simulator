// Building and updating the page with safe DOM APIs only: text goes in as text
// nodes and attributes go in through setAttribute. No HTML parsing.

const SVG_NS = 'http://www.w3.org/2000/svg';
const SVG_TAGS = new Set(['svg', 'g', 'rect', 'line', 'text', 'tspan', 'title', 'defs', 'pattern', 'path']);
const MATHML_NS = 'http://www.w3.org/1998/Math/MathML';
const MATHML_TAGS = new Set(['math', 'mrow', 'mi', 'mo', 'mn', 'mtext', 'mfrac']);

function create(tag) {
  if (SVG_TAGS.has(tag)) return document.createElementNS(SVG_NS, tag);
  if (MATHML_TAGS.has(tag)) return document.createElementNS(MATHML_NS, tag);
  return document.createElement(tag);
}

/** Create an element. Attributes that are null or false are left out. */
export function h(tag, attrs = {}, ...children) {
  const el = create(tag);
  for (const [name, value] of Object.entries(attrs)) {
    if (value === null || value === undefined || value === false) continue;
    el.setAttribute(name, value === true ? '' : String(value));
  }
  for (const child of children.flat(Infinity)) {
    if (child === null || child === undefined || child === false || child === '') continue;
    el.append(child instanceof Node ? child : String(child));
  }
  return el;
}

/**
 * Make `current` look like `next`, keeping existing nodes where the structure
 * is the same, so that focus, caret and open <details> survive an update.
 */
export function morph(current, next) {
  if (current.nodeType !== next.nodeType || current.nodeName !== next.nodeName
    || (current.id || '') !== (next.id || '')) {
    current.replaceWith(next);
    return;
  }
  if (current.nodeType === Node.TEXT_NODE) {
    if (current.data !== next.data) current.data = next.data;
    return;
  }
  const isDetails = current.nodeName === 'DETAILS';
  for (const { name } of [...current.attributes]) {
    if (!next.hasAttribute(name) && !(isDetails && name === 'open')) current.removeAttribute(name);
  }
  for (const { name, value } of [...next.attributes]) {
    if (isDetails && name === 'open') continue;
    if (current.getAttribute(name) !== value) current.setAttribute(name, value);
  }
  const before = [...current.childNodes];
  const after = [...next.childNodes];
  after.forEach((child, i) => {
    if (i < before.length) morph(before[i], child);
    else current.append(child);
  });
  before.slice(after.length).forEach((extra) => extra.remove());
  if (current.nodeName === 'SELECT') {
    const chosen = [...next.options].find((option) => option.hasAttribute('selected'));
    if (chosen) current.value = chosen.value;
  }
  if (current.nodeName === 'INPUT') {
    if (current.type === 'radio' || current.type === 'checkbox') {
      current.checked = next.hasAttribute('checked');
    } else if (current.type !== 'file') {
      const value = next.getAttribute('value') ?? '';
      // Leave a field alone while someone is typing in it.
      if (current.dataset.rendered !== value) current.value = value;
      current.dataset.rendered = value;
    }
  }
}
