/**
 * [INPUT]: 无外部依赖（纯函数，便于单测）
 * [OUTPUT]: 对外提供 getBeijingDate / decaySatiety / getMood
 * [POS]: getState 的规则层；与 feedPet/core 规则一致，云函数独立部署要求各自内联
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
function getBeijingDate(timestampMs) {
  const base = timestampMs === undefined ? Date.now() : timestampMs;
  return new Date(base + 8 * 3600 * 1000).toISOString().slice(0, 10);
}

function decaySatiety(satiety, lastUpdateAtMs, nowMs) {
  if (!Number.isFinite(lastUpdateAtMs) || !Number.isFinite(nowMs)) {
    return Math.max(0, satiety);
  }
  const elapsedHours = Math.floor((nowMs - lastUpdateAtMs) / 3600000);
  return Math.max(0, satiety - Math.floor(elapsedHours / 6) * 25);
}

function getMood(satiety) {
  if (satiety <= 0) return 'hungry';
  if (satiety >= 50) return 'happy';
  return 'normal';
}

module.exports = { getBeijingDate, decaySatiety, getMood };
