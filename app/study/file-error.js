// Why a file could not be used. `code` is a stable identifier that the views
// translate (`file.error.<code>` in the language files), and `params` fills the
// placeholders in that text. Neither ever contains text from inside the file.

export const FILE_ERROR_CODES = Object.freeze([
  'file-unreadable',
  'study-file-type', 'study-too-large', 'study-not-json', 'study-version', 'study-invalid',
  'study-too-large-to-save',
  'csv-file-type', 'csv-too-large', 'csv-malformed', 'csv-not-nbm', 'csv-wrong-row',
  'csv-as-shown', 'csv-missing-value', 'csv-not-a-number', 'csv-decimal-comma',
  'csv-base-year', 'csv-near-zero', 'too-many-paradigms',
]);

export class FileError extends Error {
  constructor(code, params = {}) {
    super(code);
    this.name = 'FileError';
    this.code = code;
    this.params = params;
  }
}
