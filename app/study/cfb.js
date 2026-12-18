// Reading one stream out of a Compound File (the container of a .xls file): the
// header, the sector table (FAT), the directory, and the stream itself, which
// may be in the "mini stream" if it is small.
//
// The file is untrusted. A chain of sectors that leaves the file or comes back
// on itself is refused, and so is a length that the file cannot hold.

import { FileError } from './file-error.js';

const SIGNATURE = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1];
const END_OF_CHAIN = 0xfffffffe;
const NO_STREAM = 0xffffffff;
const HEADER_FAT_SECTORS = 109; // as many as the header can name: enough for 6 MB and more
const MINI_SECTOR = 64;
const MINI_CUTOFF = 4096;
const ENTRY = 128;

const fail = (code) => {
  throw new FileError(code);
};

export const isCompoundFile = (bytes) => SIGNATURE.every((byte, i) => bytes[i] === byte);

const viewOf = (bytes) => new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

/** The sectors of the chain that begins at `start`, by the table `next`, each below `count`. */
function chain(start, next, count) {
  const sectors = [];
  const seen = new Uint8Array(count);
  for (let sector = start; sector !== END_OF_CHAIN; sector = next[sector]) {
    if (sector >= count || sector >= next.length || seen[sector]) fail('sheet-chain');
    seen[sector] = 1;
    sectors.push(sector);
  }
  return sectors;
}

/** The first `size` bytes of the sectors, one after another. */
function join(sectors, sectorAt, length, size) {
  if (size > sectors.length * length) fail('sheet-bad-length');
  const out = new Uint8Array(size);
  for (let i = 0; i * length < size; i += 1) {
    out.set(sectorAt(sectors[i]).subarray(0, Math.min(length, size - i * length)), i * length);
  }
  return out;
}

function words(bytes) {
  const view = viewOf(bytes);
  return Uint32Array.from({ length: Math.floor(bytes.length / 4) }, (_, i) => view.getUint32(i * 4, true));
}

/**
 * @param {Uint8Array} bytes the whole file
 * @returns {(name: string) => Uint8Array|null} the stream of that name at the
 *   top of the file, or null where there is none
 * @throws {FileError} with a `sheet-*` code
 */
export function openCompoundFile(bytes) {
  if (bytes.length < 512 || !isCompoundFile(bytes)) fail('sheet-damaged');
  const view = viewOf(bytes);
  const u16 = (at) => view.getUint16(at, true);
  const u32 = (at) => view.getUint32(at, true);

  const shift = u16(30);
  if (!(shift === 9 && u16(26) === 3) && !(shift === 12 && u16(26) === 4)) fail('sheet-damaged');
  if (u16(28) !== 0xfffe || u16(32) !== 6 || u32(56) !== MINI_CUTOFF) fail('sheet-damaged');
  const size = 1 << shift;
  // Sector 0 begins after the header, which takes the room of one sector.
  const count = Math.max(0, Math.floor(bytes.length / size) - 1);
  const sectorAt = (n) => (n < count ? bytes.subarray((n + 1) * size, (n + 2) * size) : fail('sheet-chain'));
  const whole = (sectors) => join(sectors, sectorAt, size, sectors.length * size);

  const fatSectors = u32(44);
  if (fatSectors > HEADER_FAT_SECTORS || fatSectors > count) fail('sheet-bad-length');
  const perSector = size / 4;
  const fat = new Uint32Array(fatSectors * perSector);
  for (let i = 0; i < fatSectors; i += 1) fat.set(words(sectorAt(u32(76 + 4 * i))), i * perSector);

  const directory = whole(chain(u32(48), fat, count));
  const entries = Math.floor(directory.length / ENTRY);
  const entryView = viewOf(directory);
  const entry = (n) => {
    if (n >= entries) fail('sheet-chain');
    const at = n * ENTRY;
    const nameBytes = entryView.getUint16(at + 64, true);
    if (nameBytes > 64 || nameBytes % 2 !== 0) fail('sheet-bad-length');
    let name = '';
    for (let i = 0; i < nameBytes - 2; i += 2) name += String.fromCharCode(entryView.getUint16(at + i, true));
    return {
      name,
      type: directory[at + 66],
      left: entryView.getUint32(at + 68, true),
      right: entryView.getUint32(at + 72, true),
      child: entryView.getUint32(at + 76, true),
      start: entryView.getUint32(at + 116, true),
      size: entryView.getUint32(at + 120, true),
    };
  };
  const root = entry(0);

  /** The entry of the stream `name` among those at the top: a tree, walked once. */
  function find(name) {
    const seen = new Set();
    const open = [root.child];
    while (open.length > 0) {
      const n = open.pop();
      if (n === NO_STREAM) continue;
      if (seen.has(n)) fail('sheet-chain');
      seen.add(n);
      const found = entry(n);
      if (found.type === 2 && found.name.toUpperCase() === name.toUpperCase()) return found;
      open.push(found.left, found.right);
    }
    return null;
  }

  return (name) => {
    const found = find(name);
    if (found === null) return null;
    if (found.size > bytes.length) fail('sheet-bad-length');
    if (found.size >= MINI_CUTOFF) return join(chain(found.start, fat, count), sectorAt, size, found.size);

    // A small stream: sectors of 64 bytes inside the root entry's stream.
    const miniCount = Math.ceil(root.size / MINI_SECTOR);
    if (root.size > bytes.length) fail('sheet-bad-length');
    const container = join(chain(root.start, fat, count), sectorAt, size, root.size);
    const miniFat = words(whole(chain(u32(60), fat, count)));
    const miniAt = (n) => container.subarray(n * MINI_SECTOR, (n + 1) * MINI_SECTOR);
    return join(chain(found.start, miniFat, miniCount), miniAt, MINI_SECTOR, found.size);
  };
}
