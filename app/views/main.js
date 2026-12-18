// Entry point: holds what is on screen (display settings, language, selection), renders the
// current screen from the Study store, and turns events into store calls.

import { loadLanguages } from '../i18n/i18n.js';
import { createPersistence } from '../study/persistence.js';
import { createStore, freshStudy } from '../study/store.js';
import { MAX_SCENARIOS } from '../study/study-file.js';
import { askCurrency } from './ask-currency.js';
import { confirmDelete } from './confirm-delete.js';
import { confirmReset } from './confirm-reset.js';
import { h, morph } from './dom.js';
import { toggleMessage } from './equations.js';
import { KIND } from './fields.js';
import { editableText, parseTyped } from './format.js';
import { FRAME, NARROW, closeMenu, hiddenBy, leftMenu, menuKey, reachable } from './header.js';
import { SCREENS, page, pageTitle, switchLanguage } from './page.js';
import { nameOf } from './parts.js';
import { pageNumberWords } from './print-words.js';
import { newsIn, resultStatus } from './result-status.js';
import { deleteScenario } from './screens/scenario.js';
import { SWITCHES, remember, remembered, rememberedDisplay, setDisplay } from './settings.js';
import { canContinue, loweredText, newWalk } from './walkthrough.js';
import { choose, selection } from './working-on.js';

async function start() {
  const languages = await loadLanguages();
  const store = createStore();
  const persistence = createPersistence(store);
  let language = remembered('language', languages.list.map((l) => l.id), languages.default);
  let i18n = languages.translator(language);
  const narrow = window.matchMedia(NARROW);
  // What is open and typed in at the start of a visit, and again after New Study.
  const atStart = () => ({
    screen: 'paradigm',
    paradigmId: 'NBM1',
    scenarioId: 's1',
    instrument: 'A18',
    targetText: editableText('C46', 1.5, i18n.locale),
    mode: 'values',
    measure: 'C46',
    base: null, // the id of the Comparison column that differences are counted from; null is the first
    // texts holds only the fields someone has typed in; the rest show defaults.
    sweep: { cell: 'A28', mode: 'range', measure: 'C46', texts: {} },
    fileError: null, // { where, code, params } after a file could not be used
    notice: null, // { key, params } shown on the Paradigm screen until the person moves on
    rejected: new Map(), // input id -> text that could not be read as a number
    walk: newWalk(), // progress through the walkthrough
  });
  const ui = {
    narrow: narrow.matches, // the header is folded into a menu
    menu: false, // that menu is open
    display: rememberedDisplay(),
    ...atStart(),
  };

  const find = (selector) => document.querySelector(selector);
  const focusById = (id) => document.getElementById(reachable(ui, id))?.focus();

  function context() {
    const state = store.get();
    const { paradigm, scenario } = selection(state, ui);
    return { store, persistence, state, paradigm, scenario, i18n, ui, display: ui.display };
  }

  // What a focused field is scrolled to must be below the header, not under it
  // (WCAG 2.4.11). The header's height changes with the window, the language and
  // the size of text, so it is measured.
  let header = null;
  const sizes = new ResizeObserver(() => {
    // And a little more, for the focus frame.
    document.documentElement.style.scrollPaddingTop = `${header.offsetHeight + FRAME}px`;
  });
  function watchHeader() {
    const now = document.querySelector('.head');
    if (now === header) return;
    header = now;
    sizes.disconnect();
    sizes.observe(header);
  }

  let shown = null; // the results that were on screen after the last render
  function render() {
    document.documentElement.lang = i18n.lang;
    for (const [name, value] of Object.entries(pageNumberWords(i18n))) {
      document.documentElement.style.setProperty(name, value);
    }
    const ctx = context();
    document.title = pageTitle(ctx);
    morph(document.getElementById('app'), page(ctx, languages.list, language));
    watchHeader();
    const now = resultStatus(ctx);
    const news = newsIn(shown, now);
    shown = now;
    if (news !== null) say(news);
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
  let saying;
  function say(text) {
    clearTimeout(saying);
    announcer.textContent = '';
    saying = setTimeout(() => { announcer.textContent = text; }, 100);
  }
  const announce = (key, params) => say(i18n.t(key, params));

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
        focusById('working-on');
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
      focusById('working-on');
      announce(saved ? 'paradigm.deleted' : 'paradigm.deletedNotSaved',
        { name, next: nameOf(context(), next) });
      return;
    }
  }

  const saveFirst = () => persistence.saveFile();

  async function newStudy() {
    const sure = await confirmReset(context(), {
      title: 'newStudy.title', text: ['newStudy.text', 'newStudy.stays'], confirm: 'newStudy.confirm', save: saveFirst,
    });
    if (!sure) {
      document.getElementById('new-study')?.focus();
      return;
    }
    store.replace(freshStudy());
    Object.assign(ui, atStart());
    render();
    window.scrollTo(0, 0);
    focusById('screen-paradigm');
    announce('newStudy.done');
  }

  async function forgetData() {
    const sure = await confirmReset(context(), {
      title: 'forget.title', text: ['forget.text', 'forget.tabs'], confirm: 'forget.confirm', save: saveFirst,
    });
    if (!sure) {
      document.getElementById('forget')?.focus();
      return;
    }
    if (persistence.forget()) window.location.reload();
    else {
      window.alert(i18n.t('forget.failed'));
      document.getElementById('forget')?.focus();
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
    digits: (el) => setDisplay(ui.display, 'digits', el.value),
    ...Object.fromEntries(SWITCHES.map((name) => [name, (el) => setDisplay(ui.display, name, el.checked)])),
    language: (el) => {
      const from = i18n.locale;
      language = el.value;
      i18n = languages.translator(language);
      switchLanguage(ui, from, i18n.locale);
      remember('language', language);
    },
    working: (el) => {
      const picked = choose(store.get(), el.value);
      if (picked) Object.assign(ui, picked, { notice: null });
    },
    instrument: (el) => { ui.instrument = el.value; },
    mode: (el) => { ui.mode = el.value; },
    'sweep-cell': (el) => { ui.sweep.cell = el.value; ui.sweep.texts = {}; },
    'sweep-mode': (el) => { ui.sweep.mode = el.value; },
    'sweep-measure': (el) => { ui.sweep.measure = el.value; },
    'sweep-text': (el) => { ui.sweep.texts[el.dataset.key] = el.value; },
    measure: (el) => { ui.measure = el.value; },
    base: (el) => { ui.base = el.value; },
    column: (el) => store.setComparisonColumn(el.value, el.checked),
    include: (el) => store.setIncluded(el.value, el.checked),
    'full-sheet': (el) => store.setFullSheet(el.checked),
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
        Object.assign(ui, { paradigmId: 'NBM1', scenarioId: null, base: null });
        ui.rejected.clear();
        ui.sweep.texts = {};
      });
    },
    'import-paradigm': (el) => {
      const [file] = el.files;
      el.value = '';
      if (!file) return;
      withFile('paradigm', async () => {
        const id = await persistence.importParadigm(file, (question) => askCurrency(context(), question));
        if (id === null) {
          document.querySelector('button[data-action="import"]')?.focus();
          return;
        }
        Object.assign(ui, { paradigmId: id, scenarioId: null });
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
    screen: (button) => {
      const { screen } = button.dataset;
      if (!Object.hasOwn(SCREENS, screen)) return;
      Object.assign(ui, { screen, fileError: null, notice: null });
      closeMenu(ui, { render, find }); // choosing a tab closes the menu
    },
    menu: () => { ui.menu = !ui.menu; },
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
      focusById('screen-scenario');
    },
    print: () => window.print(),
    save: () => withFile('study', () => persistence.saveFile()),
    open: () => document.getElementById('open-file').click(),
    import: () => document.getElementById('import-file').click(),
    'paradigm-delete': () => { deleteParadigm(); },
    'study-new': () => { newStudy(); },
    forget: () => { forgetData(); },
    'scenario-new': () => {
      const { paradigm, state } = context();
      if (state.scenarios.length >= MAX_SCENARIOS) return; // the screen says why
      ui.scenarioId = store.addScenario(paradigm.id, i18n.t('scenario.newName', { n: state.scenarios.length + 1 }));
    },
    'scenario-delete': () => {
      const ctx = context();
      if (!window.confirm(i18n.t('scenario.confirmDelete', { name: nameOf(ctx, ctx.scenario) }))) return;
      deleteScenario(ctx, { render, find });
    },
  };

  // A <details> does not send `toggle` up, so this listens on the way down. Only
  // the state is said: the summary has the name, and the equation is not read twice.
  document.addEventListener('toggle', (event) => {
    const message = toggleMessage(context(), event.target);
    if (message !== null) say(message);
  }, true);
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
    onClick[button.dataset.action](button);
    schedule();
  });
  // The skip link moves focus without touching the URL.
  document.addEventListener('click', (event) => {
    if (!event.target.closest?.('a.skip')) return;
    event.preventDefault();
    document.getElementById('main').focus();
  });

  document.addEventListener('keydown', (event) => menuKey(event, ui, { render, find }));
  // Keyboard focus only: a click is on something that can be seen.
  document.addEventListener('focusin', ({ target }) => {
    if (header.contains(target) || target.closest('dialog, .skip') || !target.matches(':focus-visible')) return;
    // After the browser has done its own scrolling.
    setTimeout(() => {
      const by = hiddenBy(target.getBoundingClientRect().top, header.getBoundingClientRect().bottom);
      if (by < 0) window.scrollBy(0, by);
    });
  });
  document.addEventListener('focusout', (event) => { if (leftMenu(ui, event.relatedTarget)) schedule(); });
  document.addEventListener('click', (event) => { if (leftMenu(ui, event.target)) schedule(); });
  narrow.addEventListener('change', () => {
    const had = document.activeElement;
    const wasInHeader = Boolean(had?.closest?.('.head'));
    ui.narrow = narrow.matches;
    ui.menu = false;
    render();
    // The header has been rebuilt, so what had the focus in it is a new element,
    // or is now inside the closed menu.
    if (wasInHeader) focusById(had.id);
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
