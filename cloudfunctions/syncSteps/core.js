/**
 * [INPUT]: 无外部依赖（纯函数，便于单测）
 * [OUTPUT]: 对外提供 RATE / DAILY_STEP_CAP / getBeijingDate / getTodaySteps / computeExchange / decideExchange
 * [POS]: syncSteps 的纯规则层：北京时间自然日、汇率与防刷上限（C2/D6）
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
const RATE = 10; // 10 步 = 1 粮币（D6 默认值）
const DAILY_STEP_CAP = 100000; // 单日步数上限（C2）

// 北京时间自然日 YYYY-MM-DD（UTC+8）
function getBeijingDate(timestampMs) {
  const base = timestampMs === undefined ? Date.now() : timestampMs;
  return new Date(base + 8 * 3600 * 1000).toISOString().slice(0, 10);
}

// 从微信 stepInfoList 提取今日步数；无今日记录按 0 处理，不产生脏数据
function getTodaySteps(stepInfoList) {
  const list = Array.isArray(stepInfoList) ? stepInfoList : [];
  const today = getBeijingDate();
  const entry = list.find((e) => e && getBeijingDate((e.timestamp || 0) * 1000) === today);
  return { date: today, steps: entry ? Math.max(0, Number(entry.step) || 0) : 0 };
}

// 汇率换算：floor(steps / RATE)；非法或超上限时拒绝
function computeExchange(steps) {
  if (!Number.isInteger(steps) || steps < 0) {
    return { valid: false, reason: 'INVALID_STEPS' };
  }
  if (steps > DAILY_STEP_CAP) {
    return { valid: false, reason: 'STEP_LIMIT_EXCEEDED' };
  }
  return { valid: true, exchangedSteps: Math.floor(steps / RATE) };
}

// 决策：当日已兑换则不再发放（C2 防刷）
function decideExchange(existing, steps) {
  const check = computeExchange(steps);
  if (!check.valid) {
    return check;
  }
  if (existing && existing.exchanged) {
    return { valid: true, alreadyExchanged: true, exchangedSteps: existing.exchangedSteps };
  }
  return { valid: true, alreadyExchanged: false, exchangedSteps: check.exchangedSteps };
}

module.exports = { RATE, DAILY_STEP_CAP, getBeijingDate, getTodaySteps, computeExchange, decideExchange };
