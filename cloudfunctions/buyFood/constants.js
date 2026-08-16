/**
 * [INPUT]: 无外部依赖
 * [OUTPUT]: 对外提供 FOOD_ITEMS 商品目录（粮币价 + 付费价）
 * [POS]: 商品目录真源在规格 D6；云函数独立部署要求，feedPet 侧保留同价目录
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
const FOOD_ITEMS = {
  normal_food: { id: 'normal_food', name: '普通粮', price: 10, satiety: 20, payPriceYuan: 1 },
  premium_food: { id: 'premium_food', name: '高级粮', price: 30, satiety: 50, payPriceYuan: 3 }
};

module.exports = { FOOD_ITEMS };
