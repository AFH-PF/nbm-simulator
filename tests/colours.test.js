// The colours of the style sheet: one accent family, green table heads, neutral greys, and the
// contrasts of WCAG 2.2 AA between each colour and what it sits on.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { PAIRS, colours, contrast, readStyles } from './helpers/colours.js';

const css = readStyles();
const palette = colours(css);
const outsideRoot = css.replace(/:root\s*\{[^}]*\}/, '');
/** The declarations of the first rule with exactly this selector. */
function rule(selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const found = css.match(new RegExp(`(?:^|\\n)\\s*${escaped}\\s*\\{([^}]*)\\}`));
  assert.ok(found, `a rule for ${selector}`);
  return found[1];
}

describe('contrast is calculated as WCAG does it', () => {
  it('gives 21 for black on white and 1 for a colour on itself', () => {
    assert.equal(contrast('#000', '#ffffff'), 21);
    assert.equal(contrast('#fba6a0', '#fba6a0'), 1);
  });
  it('gives 4.48 for #777 on white, which is just too little', () => {
    assert.equal(contrast('#777777', '#fff').toFixed(2), '4.48');
  });
});

describe('text is at least 4.5:1 against its background', () => {
  for (const [name, colour, background] of PAIRS.text) {
    it(`${name}: --${colour} on --${background}`, () => {
      const ratio = contrast(palette[colour], palette[background]);
      assert.ok(ratio >= 4.5, ratio.toFixed(2));
    });
  }
});

describe('focus frame, field borders and lines are at least 3:1 against what they sit on', () => {
  for (const [name, colour, background] of PAIRS.lines) {
    it(`${name}: --${colour} on --${background}`, () => {
      const ratio = contrast(palette[colour], palette[background]);
      assert.ok(ratio >= 3, ratio.toFixed(2));
    });
  }
});

describe('the palette', () => {
  it('has the accent family and the focus colour that PF chose', () => {
    assert.deepEqual([palette.fill, palette['on-fill'], palette.accent, palette.focus],
      ['#fba6a0', '#111111', '#9e2f27', '#000']);
  });

  it('has no colour outside :root, so that the pairs above are all there are', () => {
    assert.deepEqual(outsideRoot.match(/#[0-9a-fA-F]{3}(?:[0-9a-fA-F]{3})?\b|rgba?\(|hsla?\(/g) ?? [], []);
  });

  it('has neutral greys, with no tint', () => {
    for (const name of ['surface', 'ink', 'muted', 'line', 'control', 'on-fill', 'focus', 'on-head', 'head-print',
      'paper-ink', 'paper-muted', 'paper-line']) {
      const hex = palette[name].slice(1);
      const channels = hex.length === 3 ? [...hex] : hex.match(/../g);
      assert.equal(new Set(channels).size, 1, `--${name}: ${palette[name]}`);
    }
  });

  it('has white for the page, and no grey fill', () => {
    assert.equal(palette.surface, '#fff');
    const fills = [...outsideRoot.matchAll(/background(?:-color)?:\s*var\(--([a-z-]+)\)/g)].map((match) => match[1]);
    // The two lines are drawn as the gaps of a grid, and the ink is the skip link.
    const allowed = ['surface', 'fill', 'warn-bg', 'head', 'head-print', 'ink', 'line', 'control', 'shade'];
    assert.deepEqual(fills.filter((name) => !allowed.includes(name)), []);
  });

  it('every variable that is used is defined, and every one defined is used', () => {
    // The --page-* are not colours: main.js sets them from the language files.
    const used = new Set([...css.matchAll(/var\(--([a-z-]+)\)/g)].map((match) => match[1])
      .filter((name) => !name.startsWith('page-')));
    assert.deepEqual([...used].sort(), Object.keys(palette).sort());
  });
});

describe('where the colours are used', () => {
  const has = (selector, ...declarations) => {
    const body = rule(selector);
    for (const declaration of declarations) assert.ok(body.includes(declaration), `${selector} { ${declaration} }`);
  };

  it('salmon fill with near-black text: primary buttons, the chosen option and the current tab', () => {
    for (const selector of ['button.primary', '.seg label:has(input:checked)', '.tab[aria-current="page"]']) {
      has(selector, 'background: var(--fill)', 'color: var(--on-fill)');
    }
  });
  it('salmon chart bars with a 1px dark outline, on screen and in the report', () => {
    has('.chart .bar', 'fill: var(--fill)', 'stroke: var(--accent)', 'stroke-width: 1');
    has('.sheet .bar-row .bar', 'fill: var(--fill)', 'stroke: var(--accent)', 'stroke-width: 1');
  });
  it('dark salmon-red for links, headings, was values, changed fields, equations and checkboxes', () => {
    has('a', 'color: var(--accent)');
    has('.intro-toggle', 'color: var(--accent)');
    has('.info', 'color: var(--accent)');
    has('.was', 'color: var(--accent)');
    has('.field.changed input', 'var(--accent)');
    has('.eqn > summary', 'color: var(--accent)');
    has('.eqn-body', 'border-left: 3px solid var(--accent)');
    has('.sheet .full-sheet tr.changed > *', 'border-top: 2px solid var(--accent)', 'border-bottom: 2px solid var(--accent)');
    has('.sheet .full-sheet tr.changed > :first-child', 'border-left: 5px solid var(--accent)');
    has('input[type="checkbox"], input[type="radio"]', 'accent-color: var(--accent)');
  });
  it('a black focus frame, 3px, 2px off what it frames, with a white ring inside it', () => {
    assert.match(css, /:focus-visible,[^{]*\{\s*outline: 3px solid var\(--focus\); outline-offset: 2px; box-shadow: 0 0 0 2px var\(--surface\); \}/);
  });
  it('dark green for the head of every table, with white text, and dark grey on paper', () => {
    assert.deepEqual([palette.head, palette['on-head']], ['#1f5c4a', '#fff']);
    has('thead th, thead td', 'background: var(--head)', 'color: var(--on-head)', 'print-color-adjust: exact');
    assert.match(css, /@media print \{[\s\S]*thead th, thead td \{ background: var\(--head-print\); \}/);
  });
  it('a grey line above the foot, and around the explanations', () => {
    has('.foot', 'border-top: 1px solid var(--control)');
    has('.intro', 'border: 1px solid var(--control)');
    has('.info-text', 'border: 1px solid var(--control)');
    assert.equal(palette.control, '#767676');
  });
  it('a flagged table head stays amber', () => {
    has('thead th.bad', 'background: var(--warn-bg)', 'color: var(--warn-ink)');
  });
  it('a white header with a thin salmon band under it', () => {
    has('.head', 'background: var(--surface)', 'border-bottom: 4px solid var(--fill)');
  });
  it('warnings stay amber', () => {
    assert.deepEqual([palette['warn-bg'], palette['warn-ink'], palette['warn-line']], ['#fff2cc', '#593800', '#8a5a00']);
  });
  it('keeps the rules for forced colours', () => {
    assert.match(css, /@media \(forced-colors: active\)\s*\{[\s\S]*?\.seg label:has\(input:checked\), \.tab\[aria-current="page"\] \{ outline: 2px solid/);
    assert.match(css, /forced-colors[\s\S]*?\.chart \.bar, \.sheet \.bar-row \.bar \{ fill: CanvasText; \}/);
  });
});

describe('the style sheet file', () => {
  it('is the one the page loads', () => {
    assert.match(readFileSync(new URL('../app/index.html', import.meta.url), 'utf8'), /href="views\/style\.css"/);
  });
});
