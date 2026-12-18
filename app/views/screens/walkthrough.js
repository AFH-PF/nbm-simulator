import { h } from '../dom.js';
import { explainer } from '../explainer.js';
import {
  changeTable, claimList, header, seg, tx, unitLabel, valueText,
} from '../parts.js';
import {
  CANDIDATES, PARADIGM, PREDICTIONS, STEPS, UNCHANGED,
  canContinue, direction, explainJobs, loweredText, readTest, startText,
} from '../walkthrough.js';

const TABLE_ROWS = ['C46', 'C44', 'C53', 'C63', 'C50'];

function body(ctx, id, test) {
  const { walk } = ctx.ui;
  const { locale } = ctx.i18n;
  const value = (cell, number) => valueText(ctx, cell, number, PARADIGM);
  const name = (cell) => ctx.i18n.t(`field.${cell}`);
  const p = (key, params) => h('p', {}, tx(ctx, key, params));
  const notYet = () => p('walk.run.untouched');

  switch (id) {
    case 'meet': {
      const all = { ...test.before.inputs, ...test.before.results };
      return [p('walk.meet.text', { year: PARADIGM.year }),
        p('walk.meet.fact', Object.fromEntries(['A7', 'C44', 'C46', 'A28'].map((c) => [c, value(c, all[c])]))),
        p('walk.meet.term')];
    }
    case 'predict':
      return seg(ctx, {
        legend: tx(ctx, 'walk.predict.question'), name: 'walk-prediction', value: walk.prediction, className: 'walk-choice',
        options: PREDICTIONS.map((option) => ({ id: option, content: tx(ctx, `walk.predict.${option}`) })),
      });
    case 'run': {
      let message;
      if (test.state === 'untouched') message = notYet();
      else if (test.state === 'invalid') message = h('p', { class: 'field-error' }, tx(ctx, 'walk.run.invalid', { example: loweredText(locale) }));
      else {
        const went = direction(test);
        message = [
          p(`walk.run.${went}`, { before: value('C46', test.before.results.C46), after: value('C46', test.after.results.C46) }),
          walk.prediction && p(went === walk.prediction ? 'walk.run.match' : 'walk.run.miss',
            { prediction: ctx.i18n.t(`walk.predict.${walk.prediction}`) }),
        ];
      }
      return [p('walk.run.text'),
        h('div', { class: 'field walk-field' },
          h('label', { for: 'walk-margin' }, tx(ctx, 'walk.run.field')),
          h('span', { class: 'ctl' },
            h('input', { id: 'walk-margin', type: 'text', inputmode: 'decimal', autocomplete: 'off',
              value: walk.text ?? startText(locale), 'data-action': 'walk-text',
              'aria-describedby': 'walk-margin-unit',
              'aria-invalid': test.state === 'invalid' && 'true' }),
            h('span', { class: 'unit', id: 'walk-margin-unit' }, unitLabel(ctx, 'A28', PARADIGM)))),
        h('div', { class: 'actions' },
          h('button', { type: 'button', 'data-action': 'walk-lower' }, tx(ctx, 'walk.run.lower'))),
        h('div', { class: 'walk-said', role: 'status' }, message),
        test.state === 'ran' && changeTable(ctx, {
          caption: ['walk.run.caption'], rows: TABLE_ROWS, paradigm: PARADIGM,
          before: test.before.results, after: test.after.results,
          heads: [tx(ctx, 'table.before'), tx(ctx, 'table.after'), tx(ctx, 'table.change')],
        })];
    }
    case 'same': {
      if (test.state !== 'ran') return notYet();
      let message = false;
      if (walk.answer === UNCHANGED) {
        message = p('walk.same.right', { field: name(UNCHANGED), value: value(UNCHANGED, test.after.results[UNCHANGED]) });
      } else if (CANDIDATES.includes(walk.answer)) {
        message = p('walk.same.wrong', { field: name(walk.answer),
          before: value(walk.answer, test.before.results[walk.answer]), after: value(walk.answer, test.after.results[walk.answer]) });
      }
      return [seg(ctx, {
        legend: tx(ctx, 'walk.same.question'), name: 'walk-answer', value: walk.answer, className: 'walk-choice',
        options: CANDIDATES.map((cell) => ({ id: cell, content: tx(ctx, `field.${cell}`) })),
      }), h('div', { class: 'walk-said', role: 'status' }, message)];
    }
    case 'why': {
      if (test.state !== 'ran') return notYet();
      const { less, amount, jobs } = explainJobs(test);
      return p(less ? 'walk.why.less' : 'walk.why.more', {
        product: value('C50', test.after.results.C50), amount: value('C50', amount),
        wage: value('A9', test.after.inputs.A9), jobs: value('C44', jobs),
      });
    }
    default:
      // The second paragraph points at the sources, which are under it only with Explanations on.
      return [p('walk.limits.text'), ctx.display.explanations && p('walk.limits.sources')];
  }
}

export function walkthroughScreen(ctx) {
  const { walk } = ctx.ui;
  const button = (action, key, attrs = {}) => h('button', { type: 'button', 'data-action': action, ...attrs }, tx(ctx, key));
  let content;
  if (walk.done) {
    content = h('section', { class: 'walk', 'aria-labelledby': 'walk-done' },
      h('h3', { id: 'walk-done', class: 'walk-head', tabindex: -1 }, tx(ctx, 'walk.done.title', { year: PARADIGM.year })),
      h('p', {}, tx(ctx, 'walk.done.text')),
      h('div', { class: 'actions walk-nav' },
        button('walk-restart', 'walk.restart'), button('walk-scenario', 'walk.toScenario', { class: 'primary' })));
  } else {
    const { id, claims } = STEPS[walk.step];
    const last = walk.step === STEPS.length - 1;
    content = h('section', { class: 'walk', 'aria-labelledby': `walk-${id}` },
      h('p', { class: 'walk-progress' }, tx(ctx, 'walk.progress', { n: walk.step + 1, total: STEPS.length })),
      h('h3', { id: `walk-${id}`, class: 'walk-head', tabindex: -1 }, tx(ctx, `walk.${id}.title`)),
      h('div', { class: 'walk-body', id: `walk-body-${id}` }, body(ctx, id, readTest(walk.text, ctx.i18n.locale))),
      ctx.display.explanations && claimList(ctx, claims),
      h('div', { class: 'actions walk-nav' },
        walk.step > 0 && button('walk-back', 'walk.back', { id: 'walk-back' }),
        button(last ? 'walk-finish' : 'walk-next', last ? 'walk.finish' : 'walk.next',
          { id: 'walk-forward', class: 'primary', disabled: !canContinue(walk, ctx.i18n.locale) })));
  }
  return h('div', { class: 'work' },
    header(tx(ctx, 'walk.kicker'), tx(ctx, 'walk.title', { year: PARADIGM.year })),
    explainer(ctx, 'learn').intro(), content);
}
