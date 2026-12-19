// Renders the app's pages in Node: just enough of a DOM for app/views/dom.js to
// build a page, and helpers to read what was built.

import { createStore, defaultStudy } from '../../app/study/store.js';
import { editableText } from '../../app/views/format.js';
import { page } from '../../app/views/page.js';
import { DEFAULT_DISPLAY } from '../../app/views/settings.js';
import { newWalk } from '../../app/views/walkthrough.js';
import { selection } from '../../app/views/working-on.js';

class TestNode {}

class TestText extends TestNode {
  constructor(data) {
    super();
    this.data = data;
  }
}

class TestElement extends TestNode {
  constructor(tag) {
    super();
    this.tag = tag;
    this.attrs = {};
    this.children = [];
  }

  setAttribute(name, value) {
    this.attrs[name] = String(value);
  }

  append(...items) {
    this.children.push(...items.map((item) => (item instanceof TestNode ? item : new TestText(String(item)))));
  }

  // For the dialogs. A test presses a button with `fire`, and Escape is `close()`.
  // Closing does not give the focus back, as a browser would: the app has to.
  addEventListener(type, listener) {
    this.listeners ??= {};
    (this.listeners[type] ??= []).push(listener);
  }

  fire(type, event) {
    return Promise.all((this.listeners?.[type] ?? []).map((listener) => listener(event)));
  }

  focus() {
    globalThis.document.activeElement = this;
  }

  // Where a test says the box is.
  getBoundingClientRect() {
    return this.box ?? { left: 0, right: 0, top: 0, bottom: 0 };
  }

  showModal() {
    this.returnValue = '';
    this.focus();
  }

  close(value) {
    if (value !== undefined) this.returnValue = value;
    this.fire('close');
  }

  replaceChildren(...items) {
    this.children = [];
    this.append(...items);
  }

  remove() {
    const { body } = globalThis.document;
    body.children = body.children.filter((child) => child !== this);
  }
}

export function installDom() {
  globalThis.Node = TestNode;
  globalThis.document = {
    body: new TestElement('body'),
    createElement: (tag) => new TestElement(tag),
    createElementNS: (namespace, tag) => new TestElement(tag),
    getElementById: (id) => elements(globalThis.document.body).find((e) => e.attrs.id === id) ?? null,
  };
}

export const hasClass = (element, name) => (element.attrs.class ?? '').split(' ').includes(name);

/** Every text node below `root`, each with the elements it is inside, outermost first. */
export function textNodes(root, inside = []) {
  if (root instanceof TestText) return [{ text: root.data, inside }];
  return root.children.flatMap((child) => textNodes(child, [...inside, root]));
}

/** Every element below and including `root`. */
export function elements(root) {
  if (root instanceof TestText) return [];
  return [root, ...root.children.flatMap(elements)];
}

export const textOf = (root) => textNodes(root).map((node) => node.text).join('');

/** Display settings that between them have each one both ways, for tests that go through them. */
export const VIEWS = Object.freeze({
  'as it starts': {},
  'with Equations': { equations: true },
  'rounded, without cell addresses': { digits: 'rounded', addresses: false },
  'without Explanations': { explanations: false },
});

/**
 * One state of the app.
 * @param {object} [options]
 * @param {function} [options.study] changes the default Study in place
 * @param {object} [options.ui] what differs from the start of a visit; `ui.display` may name only some settings
 * @param {string} [options.status] whether the Study is being saved in the browser
 */
export function makeApp({ study = () => {}, ui = {}, status = 'on' } = {}, locale = { decimal: '.' }) {
  const state = defaultStudy();
  study(state);
  return {
    store: createStore(state),
    persistence: { can: { save: true, open: true, importParadigm: true }, status: () => status },
    ui: {
      narrow: false, menu: false, info: new Set(), folded: {}, screen: 'paradigm', paradigmId: 'NBM1', scenarioId: 's1', instrument: 'A18',
      targetText: editableText('C46', 1.5, locale), mode: 'values', measure: 'C46',
      fileError: null, notice: null, rejected: new Map(), typed: new Map(), copyFrom: null, checks: new Map(),
      ...ui,
      display: { ...DEFAULT_DISPLAY, ...ui.display },
      sweep: { cell: 'A28', mode: 'range', measure: 'C46', texts: {}, ...ui.sweep },
      walk: { ...newWalk(), ...ui.walk },
    },
  };
}

/** What main.js hands to the views. */
export function contextFor({ store, persistence, ui }, i18n) {
  const state = store.get();
  const { paradigm, scenario } = selection(state, ui);
  return { store, persistence, state, paradigm, scenario, i18n, ui, display: ui.display };
}

export function render(app, i18n, languages = [{ id: 'en', label: 'EN' }, { id: 'no', label: 'NO' }], language = 'en') {
  return page(contextFor(app, i18n), languages, language);
}
