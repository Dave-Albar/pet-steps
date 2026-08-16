/**
 * [INPUT]: 前端 wx.getWeRunData 返回的 cloudID；依赖 users / daily_steps / transactions / pets 集合
 * [OUTPUT]: 对外提供 syncSteps：服务端取数 → 记账 → 兑换粮币 → 更新宠物
 * [POS]: 步数链路核心（C1 服务端取数，C2 防刷，D7 cloudID 通道）
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
const cloud = require('wx-server-sdk');
const { ok, fail } = require('./response');
const { getTodaySteps, decideExchange } = require('./core');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();
const _ = db.command;

exports.main = async (event) => {
  const { cloudID } = event || {};
  if (!cloudID) {
    return fail('BAD_REQUEST', '缺少 cloudID');
  }
  const { OPENID } = cloud.getWXContext();
  if (!OPENID) {
    return fail('NO_OPENID', '获取用户身份失败');
  }

  let stepInfoList = [];
  try {
    const res = await cloud.getOpenData({ list: [cloudID] });
    const item = res.data && res.data[0];
    stepInfoList = item && item.data ? item.data.stepInfoList : [];
  } catch (e) {
    return fail('OPEN_DATA_FAILED', '读取微信运动数据失败，请重试');
  }

  const { date, steps } = getTodaySteps(stepInfoList);
  const userRes = await db.collection('users').where({ openid: OPENID }).get();
  if (userRes.data.length === 0) {
    return fail('USER_NOT_FOUND', '用户不存在，请先登录');
  }
  const user = userRes.data[0];

  const dayRes = await db.collection('daily_steps').where({ openid: OPENID, date }).get();
  const existing = dayRes.data[0];
  const decision = decideExchange(existing, steps);
  if (!decision.valid) {
    const msg = decision.reason === 'STEP_LIMIT_EXCEEDED' ? '单日步数超过上限' : '步数数据非法';
    return fail(decision.reason, msg);
  }

  if (decision.alreadyExchanged) {
    await db.collection('daily_steps').doc(existing._id).update({ data: { steps } });
    return fail('STEP_ALREADY_EXCHANGED', '今日已兑换过粮币', {
      date,
      todaySteps: steps,
      exchangedSteps: decision.exchangedSteps,
      balance: user.balance || 0
    });
  }

  const now = new Date();
  const transaction = await db.startTransaction();
  try {
    if (existing) {
      await transaction.collection('daily_steps').doc(existing._id).update({
        data: { steps, exchanged: true, exchangedSteps: decision.exchangedSteps, exchangedAt: now }
      });
    } else {
      await transaction.collection('daily_steps').add({
        data: { openid: OPENID, date, steps, exchanged: true, exchangedSteps: decision.exchangedSteps, exchangedAt: now, createdAt: now }
      });
    }
    await transaction.collection('users').doc(user._id).update({
      data: { balance: _.inc(decision.exchangedSteps), lastSyncDate: now }
    });
    await transaction.collection('transactions').add({
      data: { openid: OPENID, type: 'exchange', amount: decision.exchangedSteps, date, steps, createdAt: now }
    });
    await transaction.commit();
  } catch (e) {
    try {
      await transaction.rollback();
    } catch (e2) {
      // 二次失败忽略：事务超时由云平台兜底
    }
    return fail('SYNC_FAILED', '步数同步失败，请重试');
  }

  if (user.petId) {
    const petRes = await db.collection('pets').doc(user.petId).get();
    if (petRes.data) {
      await db.collection('pets').doc(user.petId).update({
        data: { totalSteps: (petRes.data.totalSteps || 0) + steps, lastSyncDate: now }
      });
    }
  }

  return ok({
    date,
    todaySteps: steps,
    exchangedSteps: decision.exchangedSteps,
    balance: (user.balance || 0) + decision.exchangedSteps
  });
};
