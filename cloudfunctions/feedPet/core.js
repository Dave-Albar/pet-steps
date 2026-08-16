/**
 * [INPUT]: 无外部依赖（纯函数，便于单测）
 * [OUTPUT]: 对外提供 decaySatiety / getMood / consumeFeed
 * [POS]: 饱食度规则层：每 6 小时 -25（D6），心情阈值，喂食封顶 100
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
const DECAY_HOURS = 6;
const DECAY_AMOUNT = 25;
const SATIETY_MAX = 100;

// 懒计算：按 lastUpdateAt 与 now 的整小时差衰减；结果为 0 不再降
function decaySatiety(satiety, lastUpdateAtMs, nowMs) {
  if (!Number.isFinite(lastUpdateAtMs) || !Number.isFinite(nowMs)) {
    return Math.max(0, satiety);
  }
  const elapsedHours = Math.floor((nowMs - lastUpdateAtMs) / 3600000);
  return Math.max(0, satiety - Math.floor(elapsedHours / DECAY_HOURS) * DECAY_AMOUNT);
}

// 心情：≤0 hungry；≥50 happy；其余 normal
function getMood(satiety) {
  if (satiety <= 0) return 'hungry';
  if (satiety >= 50) return 'happy';
  return 'normal';
}

// 喂食决策：食物袋必须有库存；饱食度封顶 100
function consumeFeed(count, satiety, value) {
  if (!Number.isInteger(count) || count < 1) {
    return { valid: false, reason: 'INSUFFICIENT_FOOD' };
  }
  return { valid: true, newSatiety: Math.min(SATIETY_MAX, satiety + value) };
}

module.exports = { DECAY_HOURS, DECAY_AMOUNT, SATIETY_MAX, decaySatiety, getMood, consumeFeed };
