// Entry point: holds what is on screen (role, language, selection), renders the
// current screen from the Study store, and turns events into store calls.

import { loadLanguages } from '../i18n/i18n.js';
import { createPersistence } from '../study/persistence.js';
import { createStore } from '../study/store.js';
import { confirmDelete } from './confirm-delete.js';
import { h, morph } from './dom.js';
import { KIND } from './fields.js';
import { ROLES, editableText, parseTyped } from './format.js';
import { nameOf, reviewNote, seg, tx } from './parts.js';
import { compareScreen } from './screens/compare.js';
import { goalScreen } from './screens/goal.js';
import { paradigmScreen } from './screens/paradigm.js';
import { scenarioScreen } from './screens/scenario.js';
import { studyScreen } from './screens/study.js';
import { sweepScreen } from './screens/sweep.js';
import { walkthroughScreen } from './screens/walkthrough.js';
import { canContinue, loweredText, newWalk } from './walkthrough.js';

const SCREENS = {
  paradigm: paradigmScreen, scenario: scenarioScreen, goal: goalScreen, sweep: sweepScreen,
  compare: compareScreen, study: studyScreen, walkthrough: walkthroughScreen,
};
const available = (screen, role) => screen !== 'walkthrough' || role === 'student';

// Only the role and the language are remembered, on this device. Stored values
// are untrusted and are used only if they are in the allowed list.
function remembered(key, allowed, fallback) {
  try {
    const value = window.localStorage.getItem(`nbm.${key}`);
    return allowed.includes(value) ? value : fallback;
  } catch {
    return fallback;
  }
}
function remember(key, value) {
  try {
    window.localStorage.setItem(`nbm.${key}`, value);
  } catch {
    // Storage can be switched off. The choice then lasts for this visit.
  }
}

async function start() {
  const languages = await loadLanguages();
  const store = createStore();
  const persistence = createPersistence(store);
  let language = remembered('language', languages.list.map((l) => l.id), languages.default);
  let i18n = languages.translator(language);
  const ui = {
    role: remembered('role', ROLES, 'insider'),
    screen: 'paradigm',
    paradigmId: 'NBM1',
    scenarioId: 's1',
    instrument: 'A18',
    targetText: editableText('C46', 1.5, i18n.locale),
    mode: 'values',
    measure: 'C46',
    // texts holds only the fields someone has typed in; the rest show defaults.
    sweep: { cell: 'A28', mode: 'range', measure: 'C46', texts: {} },
    fileError: null, // { where, code, params } after a file could not be used
    notice: null, // { key, params } shown on the Paradigm screen until the person moves on
    rejected: new Map(), // input id -> text that could not be read as a number
    walk: newWalk(), // progress through the Student walkthrough
  };

  function context() {
    const state = store.get();
    const paradigm = state.paradigms.find((p) => p.id === ui.paradigmId) ?? state.paradigms[0];
    const own = state.scenarios.filter((s) => s.paradigmId === paradigm.id);
    const scenario = own.find((s) => s.id === ui.scenarioId) ?? own[0] ?? null;
    return { store, persistence, state, paradigm, scenario, i18n, ui, role: ui.role };
  }

  function page(ctx) {
    const screens = Object.keys(SCREENS).filter((id) => available(id, ui.role));
    return h('div', { id: 'app' },
      h('a', { class: 'skip', href: '#main' }, tx(ctx, 'app.skip')),
      h('header', { class: 'top' },
        h('h1', {}, tx(ctx, 'app.name')),
        seg(ctx, { legend: tx(ctx, 'roles.legend'), name: 'role', value: ui.role, className: 'roles',
          options: ROLES.map((role) => ({ id: role, content: tx(ctx, `role.${role}`) })) }),
        seg(ctx, { legend: tx(ctx, 'language.legend'), name: 'language', value: language, className: 'lang',
          options: languages.list.map((l) => ({ id: l.id, content: l.label })) })),
      h('div', {}, !i18n.isBase && h('p', { class: 'no-notice' },
        reviewNote(ctx), ' ', tx(ctx, 'notice.detail'))),
      h('div', { class: 'shell' },
        h('nav', { 'aria-label': i18n.t('screens.label') },
          h('fieldset', { class: 'screens' }, h('legend', { class: 'vh' }, tx(ctx, 'screens.legend')),
            screens.map((id, n) => h('label', {},
              h('input', { type: 'radio', name: 'screen', id: `screen-${id}`, value: id, 'data-action': 'screen', checked: id === ui.screen }),
              h('span', { class: 'num', 'aria-hidden': 'true' }, n + 1),
              h('span', { class: 'txt' }, tx(ctx, `screen.${id}`)))))),
        h('main', { id: 'main', tabindex: -1 },
          h('section', { class: 'screen', id: ui.screen }, SCREENS[ui.screen](ctx)))));
  }

  function render() {
    document.documentElement.lang = i18n.lang;
    document.title = i18n.t('app.name');
    morph(document.getElementById('app'), page(context()));
  }

  // Rendering waits until the current event has finished, so that leaving a
  // field by clicking a button does not replace the button under the pointer.
  let queued = false;
  function schedule() {
    if (queued) return;
    queued = true;
    setTimeout(() => {
      queued = false;
      render();
    });
  }
  store.subscribe(schedule);

  persistence.subscribe(schedule);

  // Outside #app and never re-rendered: a live region has to exist before its
  // text changes, or screen readers do not announce it.
  const announcer = h('p', { class: 'vh', id: 'announcer', role: 'status' });
  document.body.append(announcer);
  function announce(key, params) {
    announcer.textContent = '';
    setTimeout(() => { announcer.textContent = i18n.t(key, params); }, 100);
  }

  async function deleteParadigm() {
    const asked = store.removalOf(context().paradigm.id);
    if (asked === null) return;
    const { id, name } = asked.paradigm;
    let changed = false;
    for (;;) {
      const plan = store.removalOf(id);
      // Another tab may have deleted it, or put a different one under this id.
      if (JSON.stringify(plan?.paradigm) !== JSON.stringify(asked.paradigm)) {
        ui.notice = { key: 'paradigm.deleteGone' };
        render();
        document.getElementById(`paradigm-${context().paradigm.id}`)?.focus();
        announce(ui.notice.key);
        return;
      }
      if (!(await confirmDelete(context(), plan, changed))) {
        document.getElementById('paradigm-delete')?.focus();
        return;
      }
      const index = store.get().paradigms.findIndex((p) => p.id === id);
      let saved;
      try {
        saved = persistence.removeParadigm(plan);
      } catch (error) {
        if (!['removal-changed', 'not-removable'].includes(error.message)) throw error;
        changed = true;
        continue; // ask again, with what would be deleted now
      }
      const { paradigms } = store.get();
      const next = paradigms[Math.min(Math.max(index - 1, 0), paradigms.length - 1)];
      Object.assign(ui, { paradigmId: next.id, scenarioId: null, fileError: null,
        notice: saved ? null : { key: 'paradigm.deletedNotSaved', params: { name } } });
      ui.rejected.clear();
      render();
      document.getElementById(`paradigm-${next.id}`)?.focus();
      announce(saved ? 'paradigm.deleted' : 'paradigm.deletedNotSaved',
        { name, next: nameOf(context(), next) });
      return;
    }
  }

  async function withFile(where, action) {
    ui.fileError = null;
    try {
      await action();
    } catch (error) {
      ui.fileError = { where, code: error?.code, params: error?.params ?? {} };
    }
    schedule();
  }

  const onChange = {
    screen: (el) => { ui.screen = el.value; ui.fileError = null; ui.notice = null; },
    role: (el) => {
      ui.role = el.value;
      if (!available(ui.screen, ui.role)) ui.screen = 'paradigm';
      remember('role', ui.role);
    },
    language: (el) => {
      const target = parseTyped(ui.targetText, 'percent', i18n.locale);
      const margin = parseTyped(ui.walk.text, 'fractionAsPercent', i18n.locale);
      language = el.value;
      i18n = languages.translator(language);
      if (target !== null) ui.targetText = editableText('C46', target, i18n.locale);
      if (margin !== null) ui.walk.text = editableText('A28', margin, i18n.locale);
      ui.sweep.texts = {}; // typed with the other decimal sign
      ui.rejected.clear();
      remember('language', language);
    },
    paradigm: (el) => { ui.paradigmId = el.value; ui.scenarioId = null; ui.notice = null; },
    scenario: (el) => { ui.scenarioId = el.value; },
    instrument: (el) => { ui.instrument = el.value; },
    mode: (el) => { ui.mode = el.value; },
    'sweep-cell': (el) => { ui.sweep.cell = el.value; ui.sweep.texts = {}; },
    'sweep-mode': (el) => { ui.sweep.mode = el.value; },
    'sweep-measure': (el) => { ui.sweep.measure = el.value; },
    'sweep-text': (el) => { ui.sweep.texts[el.dataset.key] = el.value; },
    measure: (el) => { ui.measure = el.value; },
    column: (el) => store.setComparisonColumn(el.value, el.checked),
    include: (el) => store.setIncluded(el.value, el.checked),
    'goal-target': (el) => { ui.targetText = el.value; },
    'walk-prediction': (el) => { ui.walk.prediction = el.value; },
    'walk-answer': (el) => { ui.walk.answer = el.value; },
    'walk-text': (el) => { ui.walk.text = el.value; },
    'scenario-name': (el) => {
      const { scenario } = context();
      if (el.value.trim() !== '' && el.value !== nameOf(context(), scenario)) {
        store.renameScenario(scenario.id, el.value);
      }
    },
    'input-cell': (el) => {
      const { scenario, paradigm } = context();
      const { cell } = el.dataset;
      const value = parseTyped(el.value, KIND[cell], i18n.locale);
      if (value === null) {
        ui.rejected.set(el.id, el.value);
        return;
      }
      ui.rejected.delete(el.id);
      // Typing the Paradigm's value back removes the change, and with it any
      // difference between the displayed digits and the stored double.
      const same = editableText(cell, value, i18n.locale) === editableText(cell, paradigm.inputs[cell], i18n.locale);
      store.setChange(scenario.id, cell, same ? null : value);
    },
    'open-file': (el) => {
      const [file] = el.files;
      el.value = '';
      if (!file || !window.confirm(i18n.t('study.confirmOpen', { file: file.name }))) return;
      withFile('study', async () => {
        await persistence.openFile(file);
        // Ids in the opened Study may match old ones without being the same things.
        Object.assign(ui, { paradigmId: 'NBM1', scenarioId: null });
        ui.rejected.clear();
        ui.sweep.texts = {};
      });
    },
    'import-paradigm': (el) => {
      const [file] = el.files;
      el.value = '';
      if (!file) return;
      withFile('paradigm', async () => {
        ui.paradigmId = await persistence.importParadigm(file);
        ui.scenarioId = null;
      });
    },
  };

  // A new step replaces what was on screen, so focus goes to its heading.
  function walkTo(change) {
    change();
    render();
    document.querySelector('.walk-head')?.focus();
  }

  const onClick = {
    'walk-lower': () => { ui.walk.text = loweredText(i18n.locale); },
    'walk-back': () => walkTo(() => { ui.walk.step = Math.max(0, ui.walk.step - 1); }),
    'walk-next': () => {
      if (canContinue(ui.walk, i18n.locale)) walkTo(() => { ui.walk.step += 1; });
    },
    'walk-finish': () => walkTo(() => { ui.walk.done = true; }),
    'walk-restart': () => walkTo(() => { ui.walk = newWalk(); }),
    'walk-scenario': () => {
      ui.screen = 'scenario';
      render();
      document.getElementById('screen-scenario')?.focus();
    },
    print: () => window.print(),
    save: () => withFile('study', () => persistence.saveFile()),
    open: () => document.getElementById('open-file').click(),
    import: () => document.getElementById('import-file').click(),
    'paradigm-delete': () => { deleteParadigm(); },
    'scenario-new': () => {
      const { paradigm, state } = context();
      ui.scenarioId = store.addScenario(paradigm.id, i18n.t('scenario.newName', { n: state.scenarios.length + 1 }));
    },
    'scenario-delete': () => {
      const ctx = context();
      if (!window.confirm(i18n.t('scenario.confirmDelete', { name: nameOf(ctx, ctx.scenario) }))) return;
      store.removeScenario(ctx.scenario.id);
      ui.scenarioId = null;
    },
  };

  document.addEventListener('change', (event) => {
    const handler = onChange[event.target.dataset?.action];
    if (!handler) return;
    handler(event.target);
    schedule();
  });
  // The walkthrough answers while the margin is being typed, so that Next is
  // ready without first having to leave the field.
  document.addEventListener('input', (event) => {
    if (event.target.dataset?.action !== 'walk-text') return;
    ui.walk.text = event.target.value;
    schedule();
  });
  document.addEventListener('click', (event) => {
    const button = event.target.closest?.('button[data-action]');
    if (!button || !Object.hasOwn(onClick, button.dataset.action)) return;
    onClick[button.dataset.action]();
    schedule();
  });
  // The skip link moves focus without touching the URL.
  document.addEventListener('click', (event) => {
    if (!event.target.closest?.('a.skip')) return;
    event.preventDefault();
    document.getElementById('main').focus();
  });

  render();
}

start().catch(() => {
  // No details for the page. The language files may be what failed to load,
  // so this one message has its own request for the English text.
  fetch(new URL('../i18n/en.json', import.meta.url))
    .then((response) => response.json())
    .then((text) => { document.getElementById('app').textContent = text['app.loadError']; })
    .catch(() => {});
});
