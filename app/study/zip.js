// Reading a ZIP archive, as far as .xlsx and .ods need it: the central
// directory, and then only the entries that are asked for, inflated with the
// browser's own DecompressionStream.
//
// The archive is untrusted. Every position and length is checked before it is
// used, and what an entry inflates to is counted as it comes, so that a small
// file cannot fill the memory (a "zip bomb").

import { FileError } from './file-error.js';

export const MAX_ENTRIES = 1000;
/** The most that one entry, and all the entries read from one file, may inflate to. */
export const MAX_ENTRY_BYTES = 8 * 1024 * 1024;
export const MAX_UNPACKED_BYTES = 16 * 1024 * 1024;
/** An entry that inflates to more than `RATIO_FLOOR` may not be more than this many times its size. */
export const MAX_RATIO = 100;
export const RATIO_FLOOR = 1024 * 1024;

const END = 0x06054b50;
const CENTRAL = 0x02014b50;
const LOCAL = 0x04034b50;

const fail = (code) => {
  throw new FileError(code);
};

const CRC_TABLE = Uint32Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c;
});

function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

/** Whether what an entry inflates to is allowed, given how small it was. */
function checkSize(size, packed) {
  if (size > MAX_ENTRY_BYTES) fail('sheet-unpacked-too-large');
  if (size > RATIO_FLOOR && size > MAX_RATIO * packed) fail('sheet-ratio');
}

/**
 * @param {Uint8Array} bytes the whole archive
 * @returns {{has: (name: string) => boolean, read: (name: string) => Promise<Uint8Array>,
 *   text: (name: string) => Promise<string>}}
 * @throws {FileError} with a `sheet-*` code
 */
export function openZip(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const u16 = (at) => view.getUint16(at, true);
  const u32 = (at) => view.getUint32(at, true);

  // The end record is last, but for a comment of at most 65535 bytes.
  let end = bytes.length - 22;
  const lowest = Math.max(0, end - 0xffff);
  while (end >= lowest && !(u32(end) === END && end + 22 + u16(end + 20) === bytes.length)) end -= 1;
  if (end < lowest) fail('sheet-damaged');

  const count = u16(end + 10);
  const size = u32(end + 12);
  let at = u32(end + 16);
  // 0xFFFF and 0xFFFFFFFF say that the real numbers are in a ZIP64 record. No
  // spreadsheet that fits under the upload limit needs one.
  if (count > MAX_ENTRIES || at + size > end) fail('sheet-bad-length');
  const directoryStart = at;

  const entries = new Map();
  const decoder = new TextDecoder();
  for (let i = 0; i < count; i += 1) {
    if (at + 46 > end || u32(at) !== CENTRAL) fail('sheet-damaged');
    const nameLength = u16(at + 28);
    const next = at + 46 + nameLength + u16(at + 30) + u16(at + 32);
    if (next > end) fail('sheet-bad-length');
    const name = decoder.decode(bytes.subarray(at + 46, at + 46 + nameLength));
    if (entries.has(name)) fail('sheet-damaged');
    entries.set(name, {
      flags: u16(at + 8), method: u16(at + 10), crc: u32(at + 16),
      packed: u32(at + 20), size: u32(at + 24), offset: u32(at + 42),
    });
    at = next;
  }

  let unpacked = 0;

  async function inflate(data, entry) {
    const reader = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
    const out = new Uint8Array(entry.size);
    let length = 0;
    for (;;) {
      let chunk;
      try {
        chunk = await reader.read();
      } catch {
        fail('sheet-damaged');
      }
      if (chunk.done) break;
      try {
        // What it really inflates to, whatever the directory claims.
        checkSize(length + chunk.value.length, data.length);
        if (length + chunk.value.length > entry.size) fail('sheet-bad-length');
      } catch (error) {
        reader.cancel().catch(() => {});
        throw error;
      }
      out.set(chunk.value, length);
      length += chunk.value.length;
    }
    if (length !== entry.size) fail('sheet-bad-length');
    return out;
  }

  async function read(name) {
    const entry = entries.get(name) ?? fail('sheet-damaged');
    if (entry.flags & 1) fail('sheet-encrypted');
    checkSize(entry.size, entry.packed);
    unpacked += entry.size;
    if (unpacked > MAX_UNPACKED_BYTES) fail('sheet-unpacked-too-large');

    const { offset, packed } = entry;
    if (offset + 30 > directoryStart || u32(offset) !== LOCAL) fail('sheet-bad-length');
    const start = offset + 30 + u16(offset + 26) + u16(offset + 28);
    if (start + packed > directoryStart) fail('sheet-bad-length');
    const data = bytes.subarray(start, start + packed);

    let out;
    if (entry.method === 0) {
      if (packed !== entry.size) fail('sheet-bad-length');
      out = data;
    } else if (entry.method === 8) {
      out = await inflate(data, entry);
    } else {
      fail('sheet-damaged');
    }
    if (crc32(out) !== entry.crc) fail('sheet-damaged');
    return out;
  }

  return {
    has: (name) => entries.has(name),
    read,
    /** An entry as text. The parts of a spreadsheet are in UTF-8. */
    async text(name) {
      const part = await read(name);
      try {
        return new TextDecoder('utf-8', { fatal: true }).decode(part);
      } catch {
        return fail('sheet-damaged');
      }
    },
  };
}
