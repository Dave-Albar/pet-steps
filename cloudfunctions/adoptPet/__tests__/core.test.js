/**
 * [INPUT]: 依赖 node:test / node:assert（Node 内置）
 * [OUTPUT]: 对外提供 adoptPet core 回归测试集
 * [POS]: T4 验证证据来源，覆盖领养参数校验
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
const test = require('node:test');
const assert = require('node:assert');
const { SPECIES, NAME_MAX, INITIAL_SATIETY, validateAdoptInput } = require('../core');

test('允许的物种: cat / dog', () => {
  assert.deepEqual(SPECIES, ['cat', 'dog']);
});

test('合法输入: cat + 团子', () => {
  const r = validateAdoptInput('cat', '团子');
  assert.equal(r.valid, true);
  assert.equal(r.species, 'cat');
  assert.equal(r.name, '团子');
});

test('名字去首尾空白', () => {
  const r = validateAdoptInput('dog', '  旺财  ');
  assert.equal(r.valid, true);
  assert.equal(r.name, '旺财');
});

test('非法物种拒绝 INVALID_SPECIES', () => {
  const r = validateAdoptInput('pig', '猪猪');
  assert.equal(r.valid, false);
  assert.equal(r.reason, 'INVALID_SPECIES');
});

test('空名拒绝 INVALID_NAME', () => {
  assert.equal(validateAdoptInput('cat', '').reason, 'INVALID_NAME');
  assert.equal(validateAdoptInput('cat', '   ').reason, 'INVALID_NAME');
  assert.equal(validateAdoptInput('cat', undefined).reason, 'INVALID_NAME');
});

test(`超长名（>${NAME_MAX}）拒绝 INVALID_NAME`, () => {
  const r = validateAdoptInput('cat', 'x'.repeat(NAME_MAX + 1));
  assert.equal(r.valid, false);
  assert.equal(r.reason, 'INVALID_NAME');
});

test('初始饱食度为 100', () => {
  assert.equal(INITIAL_SATIETY, 100);
});
