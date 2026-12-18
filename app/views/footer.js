// The foot of every screen: what this is, its version, and where to read more.
// The links leave the app. Nothing from the Study goes into any of them.

import { DATE, RELEASED, VERSION } from '../version.js';
import { h } from './dom.js';
import { newTabLink, tx } from './parts.js';

export const REPOSITORY = 'https://github.com/AFH-PF/nbm-simulator';
export const repositoryFile = (path) => `${REPOSITORY}/blob/main/${path}`;

// The guide has this section in English and in Norwegian.
export const MADE = { en: '#how-this-was-made', nb: '#slik-ble-dette-laget' };

/** The links, each with the key of its text, in the order they are shown. */
export const footerLinks = (lang) => [
  ['footer.licence', repositoryFile('LICENSE')],
  ['footer.source', REPOSITORY],
  ['footer.download', RELEASED ? `${REPOSITORY}/releases/latest` : `${REPOSITORY}/archive/refs/heads/main.zip`],
  ['footer.cite', repositoryFile('CITATION.cff')],
  ['footer.report', `${REPOSITORY}/issues`],
  ['footer.security', repositoryFile('SECURITY.md')],
  ['footer.made', repositoryFile(`docs/user-guide.md${MADE[lang] ?? MADE.en}`)],
  ['footer.contact', repositoryFile('CODE_OF_CONDUCT.md#enforcement')],
];

export function footer(ctx) {
  const links = footerLinks(ctx.i18n.lang);
  return h('footer', { class: 'foot' },
    h('p', {}, tx(ctx, 'footer.about')),
    h('p', {}, tx(ctx, 'footer.version', { version: VERSION, date: DATE })),
    h('p', {}, tx(ctx, 'footer.local'), ' ',
      h('button', { type: 'button', id: 'forget', 'data-action': 'forget' }, tx(ctx, 'footer.forget'))),
    h('ul', {}, links.map(([key, href]) => h('li', {}, newTabLink(ctx, href, tx(ctx, key))))));
}
