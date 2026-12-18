// The colours of app/views/style.css and the pairs of them that meet on screen.
// `node tests/helpers/colours.js` prints the contrast table.

import { readFileSync } from 'node:fs';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

export const readStyles = () => readFileSync(new URL('../../app/views/style.css', import.meta.url), 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '');

/** The variables of :root, as { name: '#rrggbb' }. The two shadows are not colours of anything read. */
export function colours(css) {
  const root = css.match(/:root\s*\{([^}]*)\}/)[1];
  return Object.fromEntries([...root.matchAll(/--([a-z-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim()]));
}

function luminance(hex) {
  const digits = hex.slice(1);
  const pairs = digits.length === 3 ? [...digits].map((d) => d + d) : digits.match(/../g);
  const [r, g, b] = pairs.map((pair) => {
    const c = parseInt(pair, 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a, b) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

const each = (name, colour, backgrounds) => backgrounds.map((background) => [name, colour, background]);

/** [what it is, colour, what it sits on], each a variable of :root. */
export const PAIRS = {
  text: [
    ...each('text', 'ink', ['surface', 'bg', 'changed', 'warn-bg']),
    ...each('muted text', 'muted', ['surface', 'bg', 'changed', 'warn-bg']),
    ...each('accent text, links and "was" values', 'accent', ['surface', 'bg', 'changed']),
    ...each('text on salmon', 'on-fill', ['fill']),
    ...each('warning text', 'warn-ink', ['warn-bg']),
    ...each('text of the report', 'paper-ink', ['surface', 'changed', 'warn-bg']),
    ...each('muted text of the report', 'paper-muted', ['surface', 'changed', 'warn-bg']),
    ...each('skip link', 'bg', ['ink']),
  ],
  lines: [
    ...each('focus frame', 'focus', ['surface', 'bg', 'changed', 'warn-bg', 'fill']),
    ...each('field and button border', 'control', ['surface', 'bg']),
    ...each('accent line', 'accent', ['surface', 'bg', 'changed', 'fill']),
    ...each('warning line', 'warn-line', ['surface', 'bg', 'warn-bg']),
  ],
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const palette = colours(readStyles());
  const rows = (pairs, least) => pairs.map(([name, colour, background]) => (
    `| ${name} | \`${palette[colour]}\` | \`${palette[background]}\` | ${contrast(palette[colour], palette[background]).toFixed(2)}:1 | ${least}:1 |`));
  process.stdout.write(`${['| What | Colour | On | Contrast | At least |', '|---|---|---|---:|---:|',
    ...rows(PAIRS.text, 4.5), ...rows(PAIRS.lines, 3)].join('\n')}\n`);
}
