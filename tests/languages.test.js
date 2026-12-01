const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const context = vm.createContext({});
vm.runInContext(fs.readFileSync('languages.js', 'utf8'), context);
const evaluate = expression => vm.runInContext(expression, context);

test('includes the Decky languages and locale variants', () => {
  assert.equal(evaluate('Object.keys(SLB_LANGUAGES).length'), 30);
  assert.equal(evaluate("resolveLanguage('auto', 'pt-BR')"), 'pt-BR');
  assert.equal(evaluate("resolveLanguage('auto', 'es-MX')"), 'es-419');
  assert.equal(evaluate("resolveLanguage('auto', 'zh-Hant')"), 'zh-TW');
  assert.equal(evaluate("resolveLanguage('auto', 'en-US')"), 'uk');
  assert.equal(evaluate("resolveLanguage('auto', 'nb-NO')"), 'no');
});
test('each language has an included flag asset', () => {
  const flags = evaluate('Object.values(SLB_LANGUAGES).map(x => x.flag)');
  for (const flag of flags) assert.ok(fs.existsSync(`flags/${flag}.svg`), flag);
});
