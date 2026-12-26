// Prepare a new, CSS-only derivative once. Default mode verifies without writing.
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, relative, resolve, sep } from 'node:path';

const root = resolve('evidence/session-104-b-review');
const output = resolve('evidence/session-104-c-native/ui-fix-01');
const production = resolve('extension');
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const read = path => readFileSync(path);
const inventory = JSON.parse(read(join(root, 'CANDIDATE-INVENTORY.json')));
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
function tree(directory) {
  const files = [];
  function visit(folder) {
    for (const entry of readdirSync(folder, { withFileTypes: true })) {
      const path = join(folder, entry.name);
      if (entry.isDirectory()) visit(path);
      else if (entry.isFile()) files.push({ path: relative(directory, path).split(sep).join('/'), sha256: hash(read(path)) });
      else throw Error('Unexpected filesystem entry');
    }
  }
  visit(directory);
  return files.sort((a, b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0);
}
function match(files, expected) {
  return files.length === expected.length && files.every(f => expected.some(e => e.path === f.path && e.sha256 === f.sha256));
}
function requireTrue(condition, message) { if (!condition) throw Error(message); }

requireTrue(git('branch', '--show-current') === 'stage/03-build' &&
  git('rev-parse', 'HEAD') === '756ec054cbda3dd5cc553b9970ca341582f3a9fb' &&
  !git('diff', '--cached', '--name-only'), 'Repository identity changed');
for (const [key, folder] of [['production', 'production-snapshot'], ['calibration', 'p01-calibration'],
  ['privacy', 'p01-candidate'], ['worker', 'worker-candidate']]) {
  const entry = inventory[key];
  requireTrue(hash(JSON.stringify(entry.files)) === entry.treeSha256 &&
    match(tree(join(root, folder)), entry.files), 'Historical candidate changed: ' + key);
}
const oldCss = read(join(root, 'production-snapshot', 'popup.css')).toString('utf8');
requireTrue(oldCss === read(join(root, 'p01-calibration', 'popup.css')).toString('utf8'), 'CSS baseline differs');
const oldRule = '  margin: 0; width: min(420px, 100vw); background: #f5f4ef; color: #172921;';
const newRule = "  /* Give Chrome's extension popup an intrinsic width before its viewport exists. */\n" +
  '  margin: 0; width: 420px; background: #f5f4ef; color: #172921;';
requireTrue(oldCss.split(oldRule).length === 2, 'Unexpected baseline CSS');
const corrected = oldCss.replace(oldRule, newRule);
requireTrue(read(join(production, 'popup.css')).toString('utf8').replace(/\r\n/g, '\n') === corrected.replace(/\r\n/g, '\n'),
  'Production CSS has additional changes');
const live = tree(production);
const expectedLive = inventory.production.files.map(f => f.path === 'popup.css' ? { ...f, sha256: hash(read(join(production, 'popup.css'))) } : f);
requireTrue(match(live, expectedLive), 'Production has changes beyond popup.css');

if (process.argv[2] === '--prepare') {
  mkdirSync(output); // Refuse to overwrite any prior attempt.
  for (const folder of ['production-snapshot', 'p01-calibration']) {
    const dest = join(output, folder);
    cpSync(join(root, folder), dest, { recursive: true, errorOnExist: true, force: false });
    writeFileSync(join(dest, 'popup.css'), read(join(production, 'popup.css')));
  }
  const candidates = {};
  for (const folder of ['production-snapshot', 'p01-calibration']) {
    const files = tree(join(output, folder));
    candidates[folder] = { treeSha256: hash(JSON.stringify(files)), files };
  }
  writeFileSync(join(output, 'CANDIDATE-INVENTORY.json'), JSON.stringify({
    attempt: 'ui-fix-01', createdUtc: new Date().toISOString(),
    change: 'popup.css intrinsic width only', candidates,
  }, null, 2) + '\n', { flag: 'wx' });
} else requireTrue(process.argv.length === 2 || process.argv[2] === '--verify', 'Use --prepare or --verify');

const derivative = JSON.parse(read(join(output, 'CANDIDATE-INVENTORY.json')));
for (const [folder, key] of [['production-snapshot', 'production'], ['p01-calibration', 'calibration']]) {
  const expected = inventory[key].files.map(f => f.path === 'popup.css' ? { ...f, sha256: hash(read(join(production, 'popup.css'))) } : f);
  const actual = tree(join(output, folder));
  requireTrue(match(actual, expected) && match(actual, derivative.candidates[folder].files) &&
    hash(JSON.stringify(actual)) === derivative.candidates[folder].treeSha256, 'Derivative mismatch: ' + folder);
  process.stdout.write(folder + ' ' + derivative.candidates[folder].treeSha256 + '\n');
}
