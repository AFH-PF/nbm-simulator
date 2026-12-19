// The Norwegian drafts that await approval, as the table in
// docs/norwegian-review.md. After changing a language file, write it again with
//
//   node tests/helpers/review-table.js
//
// tests/i18n.test.js fails while the file and the language files disagree.

import { readFileSync, writeFileSync } from 'node:fs';
import { argv } from 'node:process';
import { pathToFileURL } from 'node:url';
import { readEntry } from '../../app/i18n/i18n.js';

// One note names the textbook measure as a contrast, and one sentence of How this
// was made quotes the word PF dropped. The word stands in the language files and
// the guide only (tests/price-level-wording.test.js). Here it is left out.
const CONTRAST = /(?<=textbook GDP |Lærebokens BNP-|PF dropped the word “|droppet PF ordet «)\p{L}+/gu;

/** Text as the contents of a Markdown table cell. */
function cell(text) {
  return text === '' ? '*(empty)*' : text.replace(CONTRAST, '[…]').replace(/[\\|*_<]/g, '\\$&');
}

export function reviewTable(base, chosen) {
  const drafts = Object.keys(base).filter((key) => key !== '_meta' && readEntry(chosen[key])?.draft);
  const missing = Object.keys(base).filter((key) => key !== '_meta' && readEntry(chosen[key]) === null);
  // Said only when a row has something left out.
  const leftOut = drafts.some((key) => [base[key], chosen[key].text].some((text) => text.search(CONTRAST) >= 0))
    ? 'Where a row has […], a word quoted as a contrast is left out: read it under the same key in the language files.\n\n'
    : '';
  return `# Norwegian drafts awaiting approval

<!-- Written by tests/helpers/review-table.js from app/i18n/en.json and no.json. Do not edit by hand. -->

Every Norwegian text in the app that has no source and has not been approved yet: ${drafts.length} texts. ${missing.length === 0 ? 'No text is waiting to be translated.' : `${missing.length} more have no Norwegian at all yet.`}

${leftOut}Words quoted from the workbooks or from the seminar note are not in this table. They are in the [glossary](glossary.md), which also lists the unsourced terms used inside these drafts.

## How to review
1. Read the rows. \`{name}\`, \`{year}\` and other words in braces are filled in by the app and stay as they are.
2. Say which rows are fine, and what the others should say instead. Keys are grouped by where they appear, so a range such as "all of \`file.error.*\`" works.
3. An approved text gets \`"approved": true\` under its key in \`app/i18n/no.json\`, only on your instruction. It then loses its dotted underline and leaves this table. The "Norwegian awaiting review" note goes away when the table is empty.

## Drafts

| Key | English | Norwegian |
|---|---|---|
${drafts.map((key) => `| \`${key}\` | ${cell(base[key])} | ${cell(chosen[key].text)} |\n`).join('')}`;
}

if (argv[1] && import.meta.url === pathToFileURL(argv[1]).href) {
  const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
  const text = reviewTable(read('../../app/i18n/en.json'), read('../../app/i18n/no.json'));
  writeFileSync(new URL('../../docs/norwegian-review.md', import.meta.url), text);
}
