/**
 * [INPUT]: 依赖 node:test / node:assert（Node 内置）
 * [OUTPUT]: 对外提供 buyFood providers 回归测试集
 * [POS]: T5 验证证据来源，覆盖支付抽象层行为
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
const test = require('node:test');
const assert = require('node:assert');
const { createPayment } = require('../providers');

test('mock 支付即时成功', () => {
  const r = createPayment('mock', { orderNo: 'PO1' });
  assert.equal(r.success, true);
  assert.ok(r.providerOrderId.startsWith('mock_'));
});

test('wechat 占位返回 NOT_CONFIGURED', () => {
  const r = createPayment('wechat', { orderNo: 'PO1' });
  assert.equal(r.success, false);
  assert.equal(r.reason, 'NOT_CONFIGURED');
});

test('未知通道拒绝 INVALID_PAY_CHANNEL', () => {
  const r = createPayment('alipay', { orderNo: 'PO1' });
  assert.equal(r.success, false);
  assert.equal(r.reason, 'INVALID_PAY_CHANNEL');
});
