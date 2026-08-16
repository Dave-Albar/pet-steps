/**
 * [INPUT]: 无入参（openid 取自调用上下文）；依赖 users / pets / daily_steps 集合
 * [OUTPUT]: 对外提供 getState：宠物（含懒计算饱食度）+ 今日步数 + 余额 + 食物袋聚合
 * [POS]: 主页数据聚合接口（T4 实现，冷启动性能约束 C6）
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
const cloud = require('wx-server-sdk');
const { ok, fail } = require('./response');
const { getBeijingDate, decaySatiety, getMood } = require('./core');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async () => {
  const { OPENID } = cloud.getWXContext();
  if (!OPENID) {
    return fail('NO_OPENID', '获取用户身份失败');
  }

  const userRes = await db.collection('users').where({ openid: OPENID }).get();
  if (userRes.data.length === 0) {
    return fail('USER_NOT_FOUND', '用户不存在，请先登录');
  }
  const user = userRes.data[0];

  let pet = null;
  if (user.petId) {
    const petRes = await db.collection('pets').doc(user.petId).get();
    if (petRes.data) {
      const satiety = decaySatiety(
        petRes.data.satiety,
        new Date(petRes.data.lastUpdateAt).getTime(),
        Date.now()
      );
      pet = {
        _id: petRes.data._id,
        species: petRes.data.species,
        name: petRes.data.name,
        satiety,
        mood: getMood(satiety),
        level: petRes.data.level,
        totalSteps: petRes.data.totalSteps || 0
      };
    }
  }

  const today = getBeijingDate();
  const dayRes = await db.collection('daily_steps').where({ openid: OPENID, date: today }).get();
  const day = dayRes.data[0] || null;

  return ok({
    user: {
      nickname: user.nickname || '',
      avatarUrl: user.avatarUrl || '',
      hasPet: !!pet
    },
    pet,
    foodBag: { normal_food: 0, premium_food: 0, ...(user.foodBag || {}) },
    today: day
      ? { date: day.date, steps: day.steps, exchangedSteps: day.exchangedSteps, exchanged: day.exchanged }
      : { date: today, steps: 0, exchangedSteps: 0, exchanged: false },
    balance: user.balance || 0,
    exchangeRate: 10
  });
};
