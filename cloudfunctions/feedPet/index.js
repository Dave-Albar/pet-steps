/**
 * [INPUT]: 前端传入 itemId；依赖 users / pets / transactions 集合
 * [OUTPUT]: 对外提供 feedPet：消耗食物袋 → 更新饱食度 → 记流水
 * [POS]: 宠物状态写路径（事务内校验食物袋，防并发超耗）
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
const cloud = require('wx-server-sdk');
const { ok, fail } = require('./response');
const { decaySatiety, getMood, consumeFeed } = require('./core');
const { FOOD_ITEMS } = require('./constants');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event) => {
  const { itemId } = event || {};
  const item = FOOD_ITEMS[itemId];
  if (!item) {
    return fail('INVALID_ITEM', '未知的食物');
  }
  const { OPENID } = cloud.getWXContext();
  if (!OPENID) {
    return fail('NO_OPENID', '获取用户身份失败');
  }

  const userRes = await db.collection('users').where({ openid: OPENID }).get();
  if (userRes.data.length === 0) {
    return fail('USER_NOT_FOUND', '用户不存在，请先登录');
  }
  const userId = userRes.data[0]._id;
  if (!userRes.data[0].petId) {
    return fail('PET_NOT_FOUND', '尚未领养宠物');
  }

  const now = new Date();
  const transaction = await db.startTransaction();
  try {
    // 事务内重读，保证并发喂食时食物袋与饱食度一致
    const userTxn = await transaction.collection('users').doc(userId).get();
    if (!userTxn.data) throw new Error('user missing in transaction');
    const petTxn = await transaction.collection('pets').doc(userTxn.data.petId).get();
    if (!petTxn.data) throw new Error('pet missing in transaction');

    const bag = userTxn.data.foodBag || {};
    const count = bag[itemId] || 0;
    const currentSatiety = decaySatiety(
      petTxn.data.satiety,
      new Date(petTxn.data.lastUpdateAt).getTime(),
      now.getTime()
    );
    const feed = consumeFeed(count, currentSatiety, item.satiety);
    if (!feed.valid) {
      await transaction.rollback();
      return fail(feed.reason, '食物不足，请先购买');
    }

    const newBag = { ...bag, [itemId]: count - 1 };
    await transaction.collection('users').doc(userId).update({
      data: { foodBag: newBag }
    });
    await transaction.collection('pets').doc(petTxn.data._id).update({
      data: { satiety: feed.newSatiety, lastUpdateAt: now }
    });
    await transaction.collection('transactions').add({
      data: { openid: OPENID, type: 'feed', itemId, amount: -1, createdAt: now }
    });
    await transaction.commit();

    return ok({ satiety: feed.newSatiety, mood: getMood(feed.newSatiety), foodBag: newBag });
  } catch (e) {
    try {
      await transaction.rollback();
    } catch (e2) {
      // 二次失败忽略
    }
    return fail('FEED_FAILED', '喂食失败，请重试');
  }
};
