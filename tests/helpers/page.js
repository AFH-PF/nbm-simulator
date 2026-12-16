// Renders the app's pages in Node: just enough of a DOM for app/views/dom.js to
// build a page, and helpers to read what was built.

import { createStore, defaultStudy } from '../../app/study/store.js';
import { editableText } from '../../app/views/format.js';
import { page } from '../../app/views/page.js';
import { newWalk } from '../../app/views/walkthrough.js';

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

  // For the dialog in confirm-delete.js. Nothing is ever pressed here.
  addEventListener() {}
  showModal() {}
}

export function installDom() {
  globalThis.Node = TestNode;
  globalThis.document = {
    body: new TestElement('body'),
    createElement: (tag) => new TestElement(tag),
    createElementNS: (namespace, tag) => new TestElement(tag),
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

/**
 * One state of the app.
 * @param {object} [options]
 * @param {function} [options.study] changes the default Study in place
 * @param {object} [options.ui] what differs from the start of a visit
 * @param {string} [options.status] whether the Study is being saved in the browser
 */
export function makeApp({ study = () => {}, ui = {}, status = 'on' } = {}, locale = { decimal: '.' }) {
  const state = defaultStudy();
  study(state);
  return {
    store: createStore(state),
    persistence: { can: { save: true, open: true, importParadigm: true }, status: () => status },
    ui: {
      role: 'insider', screen: 'paradigm', paradigmId: 'NBM1', scenarioId: 's1', instrument: 'A18',
      targetText: editableText('C46', 1.5, locale), mode: 'values', measure: 'C46',
      fileError: null, notice: null, rejected: new Map(),
      ...ui,
      sweep: { cell: 'A28', mode: 'range', measure: 'C46', texts: {}, ...ui.sweep },
      walk: { ...newWalk(), ...ui.walk },
    },
  };
}

/** What main.js hands to the views. */
export function contextFor({ store, persistence, ui }, i18n) {
  const state = store.get();
  const paradigm = state.paradigms.find((p) => p.id === ui.paradigmId) ?? state.paradigms[0];
  const own = state.scenarios.filter((s) => s.paradigmId === paradigm.id);
  const scenario = own.find((s) => s.id === ui.scenarioId) ?? own[0] ?? null;
  return { store, persistence, state, paradigm, scenario, i18n, ui, role: ui.role };
}

export function render(app, i18n, languages = [{ id: 'en', label: 'EN' }, { id: 'no', label: 'NO' }], language = 'en') {
  return page(contextFor(app, i18n), languages, language);
}
