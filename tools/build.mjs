#!/usr/bin/env node
/*
 * Strike Zone build script (no dependencies, Node 18+).
 *
 * Turns the multi-file dev version (index.html + src/) into two self-contained
 * single-file games that can be opened directly, shared, or published:
 *
 *   dist/strike-zone.html         desktop build (auto-switches to touch controls on phones)
 *   dist/strike-zone-mobile.html  always uses touch controls (for Android / iPhone)
 *
 * How it works:
 *   1. Reads index.html.
 *   2. Replaces <link rel="stylesheet" href="src/styles.css"> with an inline <style>.
 *   3. Replaces everything between <!-- BUILD:JS --> and <!-- /BUILD:JS --> with ONE
 *      inline <script> that contains every src/js file, in the same order, wrapped in
 *      a block { ... } so nothing leaks onto window.
 *   4. For the mobile build, sets SZ_FORCE_MOBILE before the game code runs.
 *
 * Usage:  node tools/build.mjs
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');

const html = read('index.html');
const css = read('src/styles.css');

const start = html.indexOf('<!-- BUILD:JS');
const end = html.indexOf('<!-- /BUILD:JS -->');
if (start < 0 || end < 0) throw new Error('BUILD:JS markers not found in index.html');

const block = html.slice(start, end);
const files = [...block.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
if (!files.length) throw new Error('No <script src> tags found between BUILD:JS markers');

// Each file starts with 'use strict'; keep one at the top of the block.
const js = files
  .map((f) => `/* ---------- ${f} ---------- */\n` + read(f).replace(/^'use strict';\s*$/m, ''))
  .join('\n');

function build({ mobile }) {
  let out = html.replace(
    /<link rel="stylesheet" href="src\/styles\.css">/,
    () => `<style>\n${css}</style>`
  );
  const pre = mobile ? 'var SZ_FORCE_MOBILE=true;\n' : '';
  const script = `<script>\n${pre}{\n'use strict';\n${js}\n}\n</script>\n`;
  out = out.slice(0, out.indexOf('<!-- BUILD:JS')) + script + out.slice(out.indexOf('<!-- /BUILD:JS -->') + '<!-- /BUILD:JS -->'.length).replace(/^\n/, '');
  if (mobile) out = out.replace('<title>Strike Zone</title>', '<title>Strike Zone Mobile</title>');
  return out;
}

mkdirSync(join(root, 'dist'), { recursive: true });
const targets = [
  ['dist/strike-zone.html', build({ mobile: false })],
  ['dist/strike-zone-mobile.html', build({ mobile: true })],
];
for (const [path, content] of targets) {
  writeFileSync(join(root, path), content);
  console.log(`built ${path}  (${(content.length / 1024).toFixed(0)} KB, ${files.length} source files)`);
}
