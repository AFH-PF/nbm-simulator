// A small reader for the XML inside .xlsx and .ods files. It walks the text once
// and reports the tags and the text to its caller; it builds no tree, so it can
// stop as soon as the caller has what it needs.
//
// It reads what spreadsheet programs write and no more. A document type
// declaration is refused, so there are no entities of a file's own, and nothing
// is ever fetched or run.

import { FileError } from './file-error.js';

const MAX_TAG = 64 * 1024;
const MAX_DEPTH = 100;
const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };

const damaged = () => {
  throw new FileError('sheet-damaged');
};

function decode(text) {
  if (!text.includes('&')) return text;
  return text.replace(/&(#x[0-9a-fA-F]{1,6}|#\d{1,7}|[a-z]{2,4})?(;)?/g, (whole, name, end) => {
    if (!name || !end) damaged();
    if (name[0] !== '#') return Object.hasOwn(NAMED, name) ? NAMED[name] : damaged();
    const code = name[1] === 'x' ? Number.parseInt(name.slice(2), 16) : Number(name.slice(1));
    return code <= 0x10ffff ? String.fromCodePoint(code) : damaged();
  });
}

// One attribute after another, from where the last one ended: the pattern is
// sticky, so a long tag is still read in one pass.
function attributes(body, from) {
  const pattern = /\s+([^\s=/"'<>]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/y;
  const found = Object.create(null);
  let at = from;
  pattern.lastIndex = from;
  for (let match = pattern.exec(body); match; match = pattern.exec(body)) {
    found[match[1]] = decode(match[2] ?? match[3]);
    at = pattern.lastIndex;
  }
  if (body.slice(at).trim() !== '') damaged();
  return found;
}

/**
 * @param {string} xml
 * @param {object} handlers `open(name, attributes)`, `close(name)` and
 *   `text(string)`, each optional. Names are as written, with their prefix. When
 *   `open` or `close` returns `false`, reading stops there.
 * @throws {FileError} `sheet-damaged`
 */
export function readXml(xml, { open, close, text } = {}) {
  const stack = [];
  let at = xml.startsWith('\uFEFF') ? 1 : 0;
  let root = false;

  /** The position after `end`, which must follow `from`. */
  const past = (end, from) => {
    const found = xml.indexOf(end, from);
    return found === -1 ? damaged() : found + end.length;
  };

  while (at < xml.length) {
    const start = xml.indexOf('<', at);
    const end = start === -1 ? xml.length : start;
    if (end > at && stack.length > 0) text?.(decode(xml.slice(at, end)));
    if (start === -1) break;

    if (xml.startsWith('<!--', start)) {
      at = past('-->', start + 4);
    } else if (xml.startsWith('<![CDATA[', start)) {
      at = past(']]>', start + 9);
      if (stack.length > 0) text?.(xml.slice(start + 9, at - 3));
    } else if (xml.startsWith('<!', start)) {
      damaged(); // a document type declaration
    } else if (xml.startsWith('<?', start)) {
      at = past('?>', start + 2);
    } else {
      // The tag ends at the first '>' that is not inside an attribute's quotes.
      let quote = null;
      let stop = start + 1;
      for (; stop < xml.length && stop - start <= MAX_TAG; stop += 1) {
        const ch = xml[stop];
        if (quote) {
          if (ch === quote) quote = null;
        } else if (ch === '"' || ch === "'") quote = ch;
        else if (ch === '>') break;
        else if (ch === '<') damaged();
      }
      if (xml[stop] !== '>') damaged();
      let body = xml.slice(start + 1, stop);
      at = stop + 1;

      if (body.startsWith('/')) {
        const name = body.slice(1).trimEnd();
        if (stack.pop() !== name) damaged();
        if (close?.(name) === false) return;
      } else {
        const empty = body.endsWith('/');
        if (empty) body = body.slice(0, -1);
        const name = /^[^\s/="'<>]+/.exec(body)?.[0] ?? damaged();
        root = true;
        if (open?.(name, attributes(body, name.length)) === false) return;
        if (empty) {
          if (close?.(name) === false) return;
        } else if (stack.push(name) > MAX_DEPTH) {
          damaged();
        }
      }
    }
  }
  // Cut off before its end.
  if (!root || stack.length > 0) damaged();
}

/** A name without its prefix: `x:c` is `c`. */
export const localName = (name) => name.slice(name.indexOf(':') + 1);
