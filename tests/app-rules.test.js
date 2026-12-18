// Project rules that can be checked by reading the source of app/.

import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

const app = new URL('../app/', import.meta.url);
const modules = readdirSync(app, { recursive: true })
  .filter((path) => path.endsWith('.js'))
  .map((path) => ({ path, source: readFileSync(new URL(path, app), 'utf8') }));

describe('security', () => {
  const html = readFileSync(new URL('index.html', app), 'utf8');
  it('the page has a restrictive Content Security Policy', () => {
    assert.match(html, /Content-Security-Policy/);
    assert.match(html, /default-src 'none'/);
    assert.match(html, /script-src 'self';/);
    assert.doesNotMatch(html, /unsafe-inline|unsafe-eval|https?:/);
  });
  it('the page has no inline scripts, styles or event handlers', () => {
    assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)|<style|\sstyle=|\son\w+=/);
  });
  for (const { path, source } of modules) {
    it(`${path} uses no HTML parsing or dynamic code`, () => {
      assert.doesNotMatch(source,
        /innerHTML|outerHTML|insertAdjacentHTML|document\.write|\beval\s*\(|new Function|parseFromString/);
    });
  }
});

describe('architecture', () => {
  const allowed = {
    engine: ['engine'],
    study: ['engine', 'study'],
    views: ['engine', 'study', 'views', 'i18n', 'version.js'],
    i18n: ['i18n'],
  };
  for (const { path, source } of modules) {
    it(`${path} imports only from allowed modules`, () => {
      const own = path.split('/')[0];
      for (const [, spec] of source.matchAll(/from\s+'([^']+)'/g)) {
        const target = new URL(spec, new URL(path, app)).pathname.slice(app.pathname.length);
        assert.ok(allowed[own].includes(target.split('/')[0]), `${path} -> ${spec}`);
      }
    });
    if (!path.startsWith('engine/') && path !== 'study/evaluate.js') {
      it(`${path} does not call runModel: user input goes through evaluate()`, () => {
        assert.doesNotMatch(source, /runModel\s*\(/);
      });
    }
  }
});
