// New CSS-only privacy derivative. Default mode is read-only.
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, relative, resolve, sep } from 'node:path';

execFileSync(process.execPath, ['tools/qualification/prepare-ui-fix-104c.mjs', '--verify']);
const base = resolve('evidence/session-104-b-review/p01-candidate');
const out = resolve('evidence/session-104-c-native/ui-fix-q-01');
const dest = join(out, 'p01-candidate');
const css = readFileSync('extension/popup.css');
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
function tree(root) {
  const files = [];
  function visit(dir) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) visit(path);
      else if (entry.isFile()) files.push({ path: relative(root, path).split(sep).join('/'), sha256: hash(readFileSync(path)) });
      else throw Error('Unexpected filesystem entry');
    }
  }
  visit(root);
  return files.sort((a, b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0);
}
const expected = tree(base).map(f => f.path === 'popup.css' ? { ...f, sha256: hash(css) } : f);
if (process.argv[2] === '--prepare') {
  mkdirSync(out);
  cpSync(base, dest, { recursive: true, force: false, errorOnExist: true });
  writeFileSync(join(dest, 'popup.css'), css);
  writeFileSync(join(out, 'CANDIDATE-INVENTORY.json'), JSON.stringify({
    change: 'popup.css only', files: tree(dest), treeSha256: hash(JSON.stringify(tree(dest))),
  }, null, 2) + '\n', { flag: 'wx' });
} else if (process.argv.length > 2 && process.argv[2] !== '--verify') throw Error('Use --prepare or --verify');
const inventory = JSON.parse(readFileSync(join(out, 'CANDIDATE-INVENTORY.json')));
const actual = tree(dest);
if (JSON.stringify(actual) !== JSON.stringify(expected) || JSON.stringify(actual) !== JSON.stringify(inventory.files) ||
    hash(JSON.stringify(actual)) !== inventory.treeSha256) throw Error('Privacy derivative mismatch');
process.stdout.write('p01-candidate ' + inventory.treeSha256 + '\n');
