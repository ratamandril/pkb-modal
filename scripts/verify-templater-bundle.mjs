import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(scriptDirectory, '..');
const bundlePath = path.join(projectRoot, 'dist', 'templater', 'activity.js');
const source = await readFile(bundlePath, 'utf8');

const moduleRecord = { exports: {} };
const sandbox = {
  module: moduleRecord,
  exports: moduleRecord.exports,
  console,
  setTimeout,
  clearTimeout,
  queueMicrotask,
  performance,
  require(specifier) {
    throw new Error(`Unexpected external dependency in Templater bundle: ${specifier}`);
  },
};

vm.runInNewContext(source, sandbox, {
  filename: bundlePath,
  timeout: 15_000,
});

assert.equal(
  typeof moduleRecord.exports,
  'function',
  'Templater bundle must export one callable CommonJS function.',
);

await assert.rejects(
  moduleRecord.exports(undefined),
  /Invalid Templater context|Templater context must expose/,
  'The exported function should validate the tp argument before touching the DOM.',
);

console.info('[templater] Bundle contract verified: callable CommonJS export, no external require, and tp validation.');
