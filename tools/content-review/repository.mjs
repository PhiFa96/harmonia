import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import prettier from 'prettier';
import { parseCatalogue } from '../../packages/content/src/index.ts';
import { contentMessages } from '../../packages/i18n/src/authoring-content-messages.ts';
import { validateContentExample } from '../validate-content-example.mjs';

export const root = fileURLToPath(new URL('../..', import.meta.url));
export const paths = {
  catalogue: resolve(root, 'packages/content/src/catalogue.json'),
  log: resolve(root, 'packages/content/src/release-log.json'),
  published: [
    'packages/content/src/published.json',
    'packages/content/src/published-knowledge-stages.json',
    'packages/i18n/src/published-content.json',
  ].map((file) => resolve(root, file)),
};
export { contentMessages };
export const messages = Object.fromEntries(
  Object.entries(contentMessages).map(([locale, content]) => [locale, { content }]),
);
export const validate = (input) =>
  parseCatalogue(input, { messages, validateScore: validateContentExample });
export const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));

export async function formatJson(file, value) {
  return prettier.format(JSON.stringify(value), {
    ...(await prettier.resolveConfig(file)),
    parser: 'json',
  });
}

function replaceFile(file, content) {
  const temp = resolve(dirname(file), `.m5-${randomUUID()}.tmp`);
  try {
    writeFileSync(temp, content, { flag: 'wx' });
    renameSync(temp, file);
  } finally {
    rmSync(temp, { force: true });
  }
}

/** Roll back replaced files if a later replacement or the publisher fails. */
export function writeTransaction(changes, followup = () => undefined, publisherFiles = []) {
  const backup = new Map(
    [...changes.map(([file]) => file), ...publisherFiles].map((file) => [file, readFileSync(file)]),
  );
  const touched = new Set();
  try {
    for (const [file, content] of changes) {
      replaceFile(file, content);
      touched.add(file);
    }
    for (const file of publisherFiles) touched.add(file);
    followup();
  } catch (error) {
    for (const file of touched)
      if (!readFileSync(file).equals(backup.get(file))) replaceFile(file, backup.get(file));
    throw error;
  }
}

export async function withWriteLock(operation) {
  const parent = resolve(root, 'artifacts/quality');
  mkdirSync(parent, { recursive: true });
  const lock = resolve(parent, 'm5-freigabe.lock');
  try {
    mkdirSync(lock);
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
    throw new Error(`Ein anderes Freigabewerkzeug schreibt gerade (${lock})`, { cause: error });
  }
  try {
    return await operation(lock);
  } finally {
    rmSync(lock, { recursive: true });
  }
}
