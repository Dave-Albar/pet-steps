/**
 * [INPUT]: 无外部依赖
 * [OUTPUT]: 对外提供 SHOP_ITEMS 前端商品目录
 * [POS]: 商店页展示用；真源在规格 D6，与云函数 buyFood/constants.js 保持一致（D11）
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
const SHOP_ITEMS = [
  { id: 'normal_food', name: '普通粮', desc: '饱食度 +20', price: 10, payPriceYuan: 1, satiety: 20 },
  { id: 'premium_food', name: '高级粮', desc: '饱食度 +50', price: 30, payPriceYuan: 3, satiety: 50 }
];

module.exports = { SHOP_ITEMS };
