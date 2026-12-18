// Builds _site/, the folder that is served as the website: app/, and beside it
// the documents that the app links to. Nothing else of the repository goes in.
//
//   node scripts/build-site.js

import { copyFile, cp, mkdir, rm } from 'node:fs/promises';
import { basename, dirname, join, resolve } from 'node:path';
import { argv } from 'node:process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { DOCUMENTS } from '../app/views/documents.js';

const root = fileURLToPath(new URL('..', import.meta.url));

export async function build(out = join(root, '_site')) {
  // The folder is emptied first, so never anything but a folder called _site.
  if (basename(resolve(out)) !== '_site') throw new Error(`not a folder called _site: ${out}`);
  await rm(out, { recursive: true, force: true });
  await cp(join(root, 'app'), out, { recursive: true });
  for (const path of DOCUMENTS) {
    await mkdir(join(out, dirname(path)), { recursive: true });
    await copyFile(join(root, path), join(out, path));
  }
}

if (argv[1] && import.meta.url === pathToFileURL(argv[1]).href) await build();
