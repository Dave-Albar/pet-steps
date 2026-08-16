/**
 * [INPUT]: 依赖 node:test / node:assert（Node 内置）
 * [OUTPUT]: 对外提供 feedPet core 回归测试集
 * [POS]: T4/T5 验证证据来源，覆盖衰减/心情/喂食决策
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
const test = require('node:test');
const assert = require('node:assert');
const { decaySatiety, getMood, consumeFeed } = require('../core');
const { FOOD_ITEMS } = require('../constants');

const HOUR = 3600000;
const NOW = Date.UTC(2026, 7, 16, 12, 0, 0);

test('衰减: 0 小时不变', () => {
  assert.equal(decaySatiety(100, NOW, NOW), 100);
});

test('衰减: 5 小时不变（不足 6 小时）', () => {
  assert.equal(decaySatiety(100, NOW - 5 * HOUR, NOW), 100);
});

test('衰减: 6 小时 -25', () => {
  assert.equal(decaySatiety(100, NOW - 6 * HOUR, NOW), 75);
});

test('衰减: 12 小时 -50', () => {
  assert.equal(decaySatiety(100, NOW - 12 * HOUR, NOW), 50);
});

test('衰减: 24 小时从 100 → 0', () => {
  assert.equal(decaySatiety(100, NOW - 24 * HOUR, NOW), 0);
});

test('衰减: 30 小时封底 0，不再降', () => {
  assert.equal(decaySatiety(100, NOW - 30 * HOUR, NOW), 0);
});

test('衰减: 已是 0 保持 0', () => {
  assert.equal(decaySatiety(0, NOW - 30 * HOUR, NOW), 0);
});

test('心情: 0 = hungry', () => {
  assert.equal(getMood(0), 'hungry');
});

test('心情: 49 = normal', () => {
  assert.equal(getMood(49), 'normal');
});

test('心情: 50 = happy', () => {
  assert.equal(getMood(50), 'happy');
});

test('心情: 100 = happy', () => {
  assert.equal(getMood(100), 'happy');
});

test('喂食: 食物袋为空拒绝 INSUFFICIENT_FOOD', () => {
  const r = consumeFeed(0, 50, 20);
  assert.equal(r.valid, false);
  assert.equal(r.reason, 'INSUFFICIENT_FOOD');
});

test('喂食: 食物数量非法拒绝', () => {
  assert.equal(consumeFeed(undefined, 50, 20).valid, false);
  assert.equal(consumeFeed(-1, 50, 20).valid, false);
});

test('喂食: 消耗 1 份正常', () => {
  const r = consumeFeed(1, 50, 20);
  assert.equal(r.valid, true);
  assert.equal(r.newSatiety, 70);
});

test('喂食: 饱食度封顶 100', () => {
  assert.equal(consumeFeed(1, 95, 20).newSatiety, 100);
});

test('食物目录: 普通粮 10 粮币/+20，高级粮 30 粮币/+50（D6）', () => {
  assert.deepEqual(FOOD_ITEMS.normal_food, { id: 'normal_food', name: '普通粮', price: 10, satiety: 20 });
  assert.deepEqual(FOOD_ITEMS.premium_food, { id: 'premium_food', name: '高级粮', price: 30, satiety: 50 });
});
