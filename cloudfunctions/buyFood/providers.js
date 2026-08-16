/**
 * [INPUT]: 无外部依赖
 * [OUTPUT]: 对外提供 createPayment(channel, order)：mock 即时成功 / wechat 占位
 * [POS]: 支付抽象层（D1）：mock 用于本地验证；wechat 需企业主体 + 商户号后接入
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
function createPayment(channel, order) {
  if (channel === 'mock') {
    return { success: true, providerOrderId: 'mock_' + order.orderNo };
  }
  if (channel === 'wechat') {
    return { success: false, reason: 'NOT_CONFIGURED', msg: '微信支付未接入（需企业主体 + 商户号，D1）' };
  }
  return { success: false, reason: 'INVALID_PAY_CHANNEL', msg: '未知支付通道' };
}

module.exports = { createPayment };
