/**
 * [INPUT]: 无外部依赖（纯函数，便于单测）
 * [OUTPUT]: 对外提供 validatePurchase / createOrderNo / addFoodToBag
 * [POS]: buyFood 纯规则层：购买模式、订单号、食物袋操作
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
const MODES = ['currency', 'pay'];
const PAY_CHANNELS = ['mock', 'wechat'];

function validatePurchase(itemId, mode, payChannel, item) {
  if (!item) {
    return { valid: false, reason: 'INVALID_ITEM' };
  }
  if (!MODES.includes(mode)) {
    return { valid: false, reason: 'INVALID_MODE' };
  }
  if (mode === 'pay' && !PAY_CHANNELS.includes(payChannel)) {
    return { valid: false, reason: 'INVALID_PAY_CHANNEL' };
  }
  return { valid: true };
}

function createOrderNo() {
  return 'PO' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase();
}

function addFoodToBag(bag, itemId, count = 1) {
  return { ...bag, [itemId]: (bag[itemId] || 0) + count };
}

module.exports = { MODES, PAY_CHANNELS, validatePurchase, createOrderNo, addFoodToBag };
