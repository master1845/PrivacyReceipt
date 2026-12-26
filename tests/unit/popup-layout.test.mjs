import { match, doesNotMatch } from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const css = readFileSync(new URL('../../extension/popup.css', import.meta.url), 'utf8');

test('the popup has an intrinsic width independent of the initial viewport', () => {
  const body = css.match(/(?:^|\n)body\s*\{([^}]+)\}/u)?.[1] ?? '';
  match(body, /(?:^|;)\s*(?:\/\*[^*]*\*\/\s*)?(?:margin:\s*0;\s*)?width:\s*420px\s*;/u);
  doesNotMatch(body, /\b(?:min|max)-width\s*:|\bwidth\s*:[^;]*\b(?:vw|vh)\b/u);
});

test('the separate comparison page retains its responsive width', () => {
  match(css, /\.controlled-page\s*\{[^}]*width:\s*min\(850px,\s*100%\)/u);
});
