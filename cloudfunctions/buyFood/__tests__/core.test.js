/**
 * [INPUT]: 依赖 node:test / node:assert（Node 内置）
 * [OUTPUT]: 对外提供 buyFood core 回归测试集
 * [POS]: T5 验证证据来源，覆盖购买参数/订单号/食物袋
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
const test = require('node:test');
const assert = require('node:assert');
const { validatePurchase, createOrderNo, addFoodToBag } = require('../core');
const { FOOD_ITEMS } = require('../constants');

test('购买参数: 粮币模式合法', () => {
  assert.equal(validatePurchase('normal_food', 'currency', 'mock', FOOD_ITEMS.normal_food).valid, true);
});

test('购买参数: 非法商品 INVALID_ITEM', () => {
  const r = validatePurchase('unknown', 'currency', 'mock', undefined);
  assert.equal(r.valid, false);
  assert.equal(r.reason, 'INVALID_ITEM');
});

test('购买参数: 非法模式 INVALID_MODE', () => {
  const r = validatePurchase('normal_food', 'hack', 'mock', FOOD_ITEMS.normal_food);
  assert.equal(r.valid, false);
  assert.equal(r.reason, 'INVALID_MODE');
});

test('购买参数: pay 模式非法通道 INVALID_PAY_CHANNEL', () => {
  const r = validatePurchase('normal_food', 'pay', 'alipay', FOOD_ITEMS.normal_food);
  assert.equal(r.valid, false);
  assert.equal(r.reason, 'INVALID_PAY_CHANNEL');
});

test('订单号: PO 前缀且两次不同', () => {
  const a = createOrderNo();
  const b = createOrderNo();
  assert.equal(a.slice(0, 2), 'PO');
  assert.notEqual(a, b);
});

test('食物袋: 空袋添加', () => {
  assert.deepEqual(addFoodToBag({}, 'normal_food'), { normal_food: 1 });
});

test('食物袋: 累加且保留其他项', () => {
  const bag = addFoodToBag({ normal_food: 1 }, 'premium_food');
  assert.deepEqual(bag, { normal_food: 1, premium_food: 1 });
  const bag2 = addFoodToBag(bag, 'premium_food');
  assert.equal(bag2.premium_food, 2);
});

test('商品目录: 付费价普通粮 ¥1 / 高级粮 ¥3（D6）', () => {
  assert.equal(FOOD_ITEMS.normal_food.payPriceYuan, 1);
  assert.equal(FOOD_ITEMS.premium_food.payPriceYuan, 3);
});
