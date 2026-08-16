/**
 * [INPUT]: 依赖 mock wx-server-sdk（经 NODE_PATH 注入）与 cloudfunctions/* 云函数
 * [OUTPUT]: 端到端场景：登录 → 领养 → 同步 → 重复同步拦截 → 粮币购买 → 喂食 → 模拟支付 → 微信占位 → 查询状态
 * [POS]: D8 本地虚拟环境验证入口；命令 npm run mock，断言失败退出码 1
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
const path = require('path');
const assert = require('node:assert');
const cloudMock = require('wx-server-sdk');

const ROOT = path.resolve(__dirname, '../..');
const OPENID = 'mock-openid-001';

// 北京时间今日的自然日
function beijingToday() {
  return new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10);
}

function beijingDayStartUtcMs(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return Date.UTC(y, m - 1, d) - 8 * 3600 * 1000;
}

async function runFunction(name, event) {
  const fn = require(path.join(ROOT, 'cloudfunctions', name, 'index.js'));
  return fn.main(event);
}

async function step(name, event, label) {
  const result = await runFunction(name, event);
  const brief = result.code === 0 ? 'OK' : `FAIL(${result.code})`;
  console.log(`${label} [${name}] => ${brief} ${JSON.stringify(result.data || result.msg)}`);
  return result;
}

async function main() {
  const today = beijingToday();
  const dbState = { users: [], pets: [], daily_steps: [], transactions: [], orders: [] };
  cloudMock.__configure({
    openid: OPENID,
    dbState,
    openDataByCloudID: {
      'cloud:mock:steps': {
        stepInfoList: [{ timestamp: beijingDayStartUtcMs(today) / 1000, step: 8000 }]
      }
    }
  });

  // 1. 登录建档
  const login = await step('login', {}, '1. 登录建档');
  assert.equal(login.code, 0, 'login 应成功');
  assert.equal(login.data.isNew, true, '首次登录应为新用户');

  // 2. 领养宠物
  const adopt = await step('adoptPet', { species: 'cat', name: '团子' }, '2. 领养宠物');
  assert.equal(adopt.code, 0, '领养应成功');
  assert.equal(adopt.data.satiety, 100, '初始饱食度应为 100');

  // 3. 同步今日步数（8000 步 → 800 粮币）
  const sync = await step('syncSteps', { cloudID: 'cloud:mock:steps' }, '3. 同步步数');
  assert.equal(sync.code, 0, '同步应成功');
  assert.equal(sync.data.exchangedSteps, 800, '8000 步应兑换 800 粮币');
  assert.equal(sync.data.balance, 800, '余额应为 800');

  // 4. 重复同步应拦截
  const sync2 = await step('syncSteps', { cloudID: 'cloud:mock:steps' }, '4. 重复同步(应拦截)');
  assert.equal(sync2.code, 'STEP_ALREADY_EXCHANGED', '重复同步应返回 STEP_ALREADY_EXCHANGED');

  // 5. 粮币购买普通粮（余额 800 → 790，食物袋 +1）
  const buy = await step('buyFood', { itemId: 'normal_food', mode: 'currency' }, '5. 粮币购买普通粮');
  assert.equal(buy.code, 0, '粮币购买应成功');
  assert.equal(buy.data.balance, 790, '购买后余额应为 790');
  assert.equal(buy.data.foodBag.normal_food, 1, '食物袋普通粮应为 1');

  // 6. 喂食消耗食物袋
  const feed = await step('feedPet', { itemId: 'normal_food' }, '6. 喂食普通粮');
  assert.equal(feed.code, 0, '喂食应成功');
  assert.equal(feed.data.satiety, 100, '饱食度应封顶 100');
  assert.equal(feed.data.mood, 'happy', '心情应为 happy');
  assert.equal(feed.data.foodBag.normal_food, 0, '喂食后食物袋普通粮应为 0');

  // 7. 模拟支付购买高级粮（订单 paid，食物袋 +1）
  const pay = await step('buyFood', { itemId: 'premium_food', mode: 'pay', payChannel: 'mock' }, '7. 模拟支付购买高级粮');
  assert.equal(pay.code, 0, '模拟支付应成功');
  assert.equal(pay.data.status, 'paid', '订单应为 paid');
  assert.equal(pay.data.foodBag.premium_food, 1, '食物袋高级粮应为 1');

  // 8. 微信支付占位（应返回 NOT_CONFIGURED）
  const wechat = await step('buyFood', { itemId: 'normal_food', mode: 'pay', payChannel: 'wechat' }, '8. 微信支付(应占位拒绝)');
  assert.equal(wechat.code, 'NOT_CONFIGURED', '微信支付未接入应返回 NOT_CONFIGURED');

  // 9. 查询聚合状态
  const state = await step('getState', {}, '9. 查询状态');
  assert.equal(state.code, 0, '查询状态应成功');
  assert.equal(state.data.pet.name, '团子', '宠物名应为团子');
  assert.equal(state.data.pet.satiety, 100, '状态中的饱食度应为 100');
  assert.equal(state.data.today.steps, 8000, '今日步数应为 8000');
  assert.equal(state.data.balance, 790, '状态中的余额应为 790');
  assert.equal(state.data.foodBag.normal_food, 0, '状态中普通粮应为 0');
  assert.equal(state.data.foodBag.premium_food, 1, '状态中高级粮应为 1');

  console.log('\nSCENARIO PASS: 全部 9 步断言通过');
}

main().catch((e) => {
  console.error('SCENARIO FAIL:', e.message);
  process.exit(1);
});
