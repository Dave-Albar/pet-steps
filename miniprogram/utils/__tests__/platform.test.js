/**
 * [INPUT]: 依赖 node:test / node:assert（Node 内置）
 * [OUTPUT]: 对外提供 platform 工具回归测试集
 * [POS]: T5 验证证据来源，覆盖 iOS 虚拟支付判定
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
const test = require('node:test');
const assert = require('node:assert');
const { canVirtualPay, isIOS } = require('../platform');

test('canVirtualPay: iOS 返回 false', () => {
  assert.equal(canVirtualPay('ios'), false);
});

test('canVirtualPay: android / devtools 返回 true', () => {
  assert.equal(canVirtualPay('android'), true);
  assert.equal(canVirtualPay('devtools'), true);
});

test('isIOS: 注入 ios 平台返回 true', () => {
  global.wx = { getSystemInfoSync: () => ({ platform: 'ios' }) };
  assert.equal(isIOS(), true);
  delete global.wx;
});

test('isIOS: 注入 android 平台返回 false', () => {
  global.wx = { getSystemInfoSync: () => ({ platform: 'android' }) };
  assert.equal(isIOS(), false);
  delete global.wx;
});

test('isIOS: 无 wx 环境返回 false 不抛错', () => {
  assert.equal(isIOS(), false);
});
