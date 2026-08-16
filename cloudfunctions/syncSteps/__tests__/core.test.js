/**
 * [INPUT]: 依赖 node:test / node:assert（Node 内置，无需安装）
 * [OUTPUT]: 对外提供 syncSteps core 的回归测试集
 * [POS]: T3 验证证据来源，覆盖汇率/防刷/跨日/北京时间边界
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
const test = require('node:test');
const assert = require('node:assert');
const {
  RATE,
  DAILY_STEP_CAP,
  getBeijingDate,
  getTodaySteps,
  computeExchange,
  decideExchange
} = require('../core');

// 北京自然日 dateStr 对应的 UTC 毫秒时间戳（该日北京 00:00）
function beijingDayStartTs(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return Date.UTC(y, m - 1, d) - 8 * 3600 * 1000;
}

test('汇率常量: 10 步 = 1 粮币（D6）', () => {
  assert.equal(RATE, 10);
});

test('汇率: 10 步 = 1 粮币', () => {
  assert.equal(computeExchange(10).exchangedSteps, 1);
});

test('汇率: 19 步 = 1 粮币（向下取整）', () => {
  assert.equal(computeExchange(19).exchangedSteps, 1);
});

test('汇率: 0 步 = 0 粮币', () => {
  assert.equal(computeExchange(0).exchangedSteps, 0);
});

test('负数步数拒绝 INVALID_STEPS', () => {
  const r = computeExchange(-1);
  assert.equal(r.valid, false);
  assert.equal(r.reason, 'INVALID_STEPS');
});

test('超过单日上限拒绝 STEP_LIMIT_EXCEEDED', () => {
  const r = computeExchange(DAILY_STEP_CAP + 1);
  assert.equal(r.valid, false);
  assert.equal(r.reason, 'STEP_LIMIT_EXCEEDED');
});

test('上限边界值放行', () => {
  assert.equal(computeExchange(DAILY_STEP_CAP).valid, true);
});

test('北京时间边界: UTC 前一日 17:00 = 北京次日 01:00', () => {
  const ts = Date.UTC(2026, 7, 15, 17, 0, 0);
  assert.equal(getBeijingDate(ts), '2026-08-16');
});

test('今日有步数记录取今日', () => {
  const today = getBeijingDate();
  const list = [{ timestamp: beijingDayStartTs(today) / 1000, step: 8000 }];
  const r = getTodaySteps(list);
  assert.equal(r.date, today);
  assert.equal(r.steps, 8000);
});

test('仅昨日数据: 今日按 0 步处理，不产生兑换', () => {
  const yesterdayTs = Date.now() - 86400 * 1000;
  const list = [{ timestamp: Math.floor(yesterdayTs / 1000), step: 5000 }];
  const r = getTodaySteps(list);
  assert.equal(r.steps, 0);
});

test('stepInfoList 缺失或非法: 按 0 步处理不抛错', () => {
  assert.equal(getTodaySteps(undefined).steps, 0);
  assert.equal(getTodaySteps(null).steps, 0);
  assert.equal(getTodaySteps('bad').steps, 0);
});

test('重复兑换拦截: 同日已兑换不再发放', () => {
  const existing = { exchanged: true, exchangedSteps: 200 };
  const r = decideExchange(existing, 5000);
  assert.equal(r.valid, true);
  assert.equal(r.alreadyExchanged, true);
  assert.equal(r.exchangedSteps, 200);
});

test('首次兑换正常发放', () => {
  const r = decideExchange(null, 5000);
  assert.equal(r.valid, true);
  assert.equal(r.alreadyExchanged, false);
  assert.equal(r.exchangedSteps, 500);
});
