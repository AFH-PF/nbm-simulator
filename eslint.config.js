import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';

const readonly = (names) => Object.fromEntries(names.map((name) => [name, 'readonly']));

// Browser globals the app may use. Listed by hand to avoid a dependency on the
// `globals` package; add a name here when a module first needs it.
const browser = readonly([
  'AbortController', 'Blob', 'CSS', 'CustomEvent', 'DOMParser', 'DecompressionStream', 'Element', 'Event',
  'EventTarget', 'File', 'FileReader', 'FormData', 'HTMLElement', 'Intl', 'Node', 'ResizeObserver',
  'TextDecoder', 'TextEncoder', 'URL', 'URLSearchParams',
  'cancelAnimationFrame', 'clearInterval', 'clearTimeout', 'console', 'document',
  'fetch', 'history', 'indexedDB', 'localStorage', 'location', 'matchMedia', 'navigator',
  'queueMicrotask', 'requestAnimationFrame', 'sessionStorage', 'setInterval',
  'setTimeout', 'structuredClone', 'window',
]);

export default defineConfig([
  globalIgnores(['_site/', 'dist/', 'build/', 'coverage/']),
  js.configs.recommended,
  {
    languageOptions: { ecmaVersion: 'latest', sourceType: 'module' },
  },
  {
    // The website. The engine is left out: it is pure JavaScript with no DOM,
    // so a browser global there should be a lint error.
    files: ['app/**/*.js'],
    ignores: ['app/engine/**'],
    languageOptions: { globals: browser },
  },
  {
    // Tests and build scripts run in Node.
    files: ['tests/**/*.js', 'scripts/**/*.js'],
    languageOptions: { globals: readonly(['URL']) },
  },
]);
