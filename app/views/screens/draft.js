// A Paradigm that is being made: its name, years and currency, the 19 inputs
// with the workbooks' labels, and beside them the 45 results, each of which
// appears once every input it is computed from has a value. The results cannot
// be typed: they are computed, as in Østmoe's sheet.

import { INPUT_CELLS, RESULT_CELLS } from '../../engine/nbm.js';
import { CURRENCIES } from '../../study/currency.js';
import { draftMissing } from '../../study/draft.js';
import { evaluatePartial } from '../../study/evaluate.js';
import { DEPENDENCIES, RESULT_ORDER, isKnown } from '../dependencies.js';
import { h } from '../dom.js';
import { FORMULAS, LABELS } from '../equations-data.js';
import { equationRow } from '../equations.js';
import { KIND } from '../fields.js';
import { editableText, parseTyped } from '../format.js';
import { cellRef, fieldName, header, label, num, tx, txWith, unit, unitLabel, unitText, warnings } from '../parts.js';
import { warningsFor } from '../warnings.js';

/** The id of a field of the draft `paradigm`: `name`, `year`, `baseYear`, `currency` or an input cell. */
export const fieldId = (paradigm, field) => `new-${paradigm.id}-${field}`;

/** A year as typed: four digits, or null. */
export const parseYear = (text) => (/^\s*[1-9]\d{3}\s*$/.test(text) ? Number(text) : null);

const TREES = Object.fromEntries(FORMULAS.map((formula) => [formula.cell, formula.tree]));

/**
 * The results that can be shown: those whose inputs all have a value. Where
 * 1 − (c − b) is near zero, those that read both c and b cannot be used.
 * @returns {{values: Object<string, number|null>, code: string|null}}
 */
export function draftResults(draft) {
  const { results, code } = evaluatePartial(draft.inputs);
  const usable = (cell) => code === null || !['A29', 'A30'].every((c) => DEPENDENCIES[cell].includes(c));
  return {
    values: Object.fromEntries(RESULT_CELLS.filter((cell) => isKnown(cell, draft.inputs) && usable(cell))
      .map((cell) => [cell, results[cell]])),
    code,
  };
}

/** What stands in a field: what was typed, while it still says what the draft has. */
function shown(ctx, id, stored, read, write) {
  const typed = ctx.ui.typed.get(id);
  if (typed !== undefined && read(typed) === stored) return typed;
  return stored === null ? '' : write(stored);
}

function errorLine(ctx, id, key) {
  return ctx.ui.rejected.has(id) && h('span', { class: 'field-error', id: `${id}-error`, role: 'alert' }, tx(ctx, key));
}

const invalid = (ctx, id) => ctx.ui.rejected.has(id) && 'true';
const described = (...ids) => ids.filter(Boolean).join(' ') || null;

function about(ctx) {
  const { paradigm } = ctx;
  const id = (field) => fieldId(paradigm, field);
  const year = (field, key) => h('div', { class: 'field' },
    h('label', { for: id(field) }, tx(ctx, key)),
    h('span', { class: 'ctl' }, h('input', { id: id(field), type: 'text', inputmode: 'numeric', autocomplete: 'off', maxlength: 4,
      value: shown(ctx, id(field), paradigm[field] ?? null, parseYear, String), 'data-action': 'draft-year',
      'data-field': field, 'aria-invalid': invalid(ctx, id(field)),
      'aria-describedby': described(ctx.ui.rejected.has(id(field)) && `${id(field)}-error`) })),
    errorLine(ctx, id(field), 'draft.badYear'));
  const typed = ctx.ui.typed.get(id('name'));
  const name = typed !== undefined && (typed.trim() === paradigm.name || typed.trim() === '') ? typed : paradigm.name;
  return h('div', { class: 'about' },
    h('div', { class: 'field name' },
      h('label', { for: id('name') }, tx(ctx, 'draft.name')),
      h('span', { class: 'ctl' }, h('input', { id: id('name'), type: 'text', maxlength: 200, value: name,
        'data-action': 'draft-name' }))),
    year('year', 'draft.year'),
    year('baseYear', 'draft.baseYear'),
    h('div', { class: 'field' },
      h('label', { for: id('currency') }, tx(ctx, 'currency.label')),
      h('select', { id: id('currency'), 'data-action': 'draft-currency', 'aria-describedby': `${id('currency')}-note` },
        h('option', { value: '', selected: paradigm.currency === undefined }, ctx.i18n.t('currency.choose')),
        CURRENCIES.map((code) => h('option', { value: code, selected: code === paradigm.currency }, code))),
      h('p', { class: 'note', id: `${id('currency')}-note` }, tx(ctx, 'currency.note'))));
}

/** As the workbook has it, with its arrow. It is Norwegian in every language. */
const workbookLabel = (ctx, cell, id) => h('span', { class: 'wb', id },
  h('span', { class: 'vh' }, tx(ctx, 'draft.inWorkbook'), ' '), h('span', { lang: 'nb', 'data-quote': 'workbook' }, LABELS[cell].label));

function input(ctx, cell, units) {
  const { paradigm } = ctx;
  const id = fieldId(paradigm, cell);
  const stored = Object.hasOwn(paradigm.inputs, cell) ? paradigm.inputs[cell] : null;
  const { locale } = ctx.i18n;
  const value = shown(ctx, id, stored, (text) => parseTyped(text, KIND[cell], locale),
    (number) => editableText(cell, number, locale));
  return h('div', { class: 'field' },
    h('label', { for: id }, fieldName(ctx, cell), cellRef(ctx, cell)),
    workbookLabel(ctx, cell, `${id}-wb`),
    h('span', { class: 'ctl' },
      h('input', { id, type: 'text', inputmode: 'decimal', autocomplete: 'off', value, 'data-action': 'draft-input',
        'data-cell': cell, 'aria-invalid': invalid(ctx, id),
        'aria-describedby': described(unitText(ctx, cell, units) !== '' && `${id}-unit`,
          ctx.ui.rejected.has(id) && `${id}-error`, `${id}-wb`) }),
      h('span', { class: 'unit', id: `${id}-unit` }, unitLabel(ctx, cell, units))),
    errorLine(ctx, id, 'input.invalid'));
}

function results(ctx, values, units) {
  const { addresses } = ctx.display;
  const row = (cell) => {
    // The cells of the identity rows show another cell again, and are called by its name.
    const repeats = typeof TREES[cell] === 'string';
    const as = repeats ? TREES[cell] : cell;
    return [h('tr', {},
      addresses && h('td', {}, h('code', {}, cell)),
      h('th', { scope: 'row' }, fieldName(ctx, as), repeats && h('small', { class: 'unit' }, tx(ctx, 'draft.repeat'))),
      h('td', { class: 'r' }, Object.hasOwn(values, cell)
        ? num(ctx, as, values[cell])
        : [h('span', { 'aria-hidden': 'true' }, '—'), h('span', { class: 'vh' }, tx(ctx, 'draft.waiting'))]),
      h('td', {}, unit(ctx, as, units))), equationRow(ctx, cell, addresses ? 4 : 3)];
  };
  return h('div', { class: 'scroll', tabindex: 0, role: 'region', 'aria-label': ctx.i18n.t('draft.results') },
    h('table', { class: 'fields' },
      h('caption', { class: 'vh' }, tx(ctx, 'draft.results')),
      h('thead', {}, h('tr', {},
        addresses && h('th', { scope: 'col' }, tx(ctx, 'table.cell')),
        h('th', { scope: 'col' }, tx(ctx, 'table.field')),
        h('th', { scope: 'col', class: 'r' }, tx(ctx, 'table.value')),
        h('th', { scope: 'col' }, tx(ctx, 'table.unit')))),
      h('tbody', {}, RESULT_ORDER.map(row))));
}

/** What keeps the draft from being saved, as keys and what fills them in. */
export function stillNeeded(draft) {
  const missing = draftMissing(draft);
  return [
    missing.inputs.length > 0 && ['draft.needInputs', { count: String(missing.inputs.length) }],
    missing.baseYear && ['draft.needBaseYear'],
    missing.currency && ['draft.needCurrency'],
    missing.error !== null && ['draft.needUsable'],
  ].filter(Boolean);
}

export function draftScreen(ctx) {
  const { paradigm, i18n } = ctx;
  const { values, code } = draftResults(paradigm);
  // Until a currency and a price base year are chosen, the units say that there is one.
  const units = {
    ...paradigm,
    currency: paradigm.currency ?? i18n.t('draft.someCurrency'),
    baseYear: paradigm.baseYear ?? i18n.t('draft.someYear'),
  };
  const needed = stillNeeded(paradigm);
  const complete = needed.length === 0;
  return [h('div', { class: 'work' },
    header(tx(ctx, 'draft.kicker', { id: paradigm.id }), label(ctx, paradigm)),
    h('p', {}, tx(ctx, 'draft.intro')),
    h('div', { id: 'paradigm-manage' }, ctx.store.removalOf(paradigm.id) !== null && h('div', { class: 'actions manage' },
      h('button', { type: 'button', id: 'paradigm-delete', 'data-action': 'paradigm-delete' }, tx(ctx, 'paradigm.delete')))),
    // Only warnings about what has a value: what is missing compares as nothing.
    warnings(ctx, warningsFor(paradigm.inputs, { C46: values.C46 ?? null })),
    h('div', { role: 'status' }, code !== null && h('p', { class: 'field-error' }, tx(ctx, `error.${code}`))),
    h('div', { class: 'split making' },
      h('div', {},
        about(ctx),
        h('h3', {}, tx(ctx, 'group.inputs'), ' ', h('span', { class: 'count' }, INPUT_CELLS.length)),
        h('div', { class: 'grid-in' }, INPUT_CELLS.map((cell) => input(ctx, cell, units))),
        h('div', { class: 'save-draft' },
          h('div', { id: 'draft-missing' }, complete
            ? h('p', {}, tx(ctx, 'draft.ready'))
            : needed.map(([key, params]) => h('p', { class: 'note' }, tx(ctx, key, params)))),
          // Not `disabled`: pressing it says what is still needed.
          h('button', { type: 'button', id: 'draft-save', class: 'primary', 'data-action': 'draft-save',
            'aria-disabled': !complete && 'true', 'aria-describedby': 'draft-missing' }, tx(ctx, 'draft.save')))),
      h('div', {},
        h('h3', {}, tx(ctx, 'draft.results'), ' ', h('span', { class: 'count' }, RESULT_CELLS.length)),
        h('p', {}, txWith(ctx, 'draft.progress', {
          inputs: String(INPUT_CELLS.filter((c) => Object.hasOwn(paradigm.inputs, c)).length),
          results: String(Object.keys(values).length),
        })),
        h('p', { class: 'note' }, tx(ctx, 'draft.resultsNote')),
        results(ctx, values, units))))];
}
