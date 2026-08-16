/**
 * [INPUT]: 前端传入 species/name；依赖 users / pets 集合
 * [OUTPUT]: 对外提供 adoptPet：创建宠物并绑定用户
 * [POS]: 用户流 A 领养入口；事务内创建宠物 + 绑定 petId
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
const cloud = require('wx-server-sdk');
const { ok, fail } = require('./response');
const { validateAdoptInput, INITIAL_SATIETY } = require('./core');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event) => {
  const { species, name } = event || {};
  const check = validateAdoptInput(species, name);
  if (!check.valid) {
    return fail(check.reason, '领养参数不合法');
  }

  const { OPENID } = cloud.getWXContext();
  if (!OPENID) {
    return fail('NO_OPENID', '获取用户身份失败');
  }
  const userRes = await db.collection('users').where({ openid: OPENID }).get();
  if (userRes.data.length === 0) {
    return fail('USER_NOT_FOUND', '用户不存在，请先登录');
  }
  const user = userRes.data[0];
  if (user.petId) {
    return fail('PET_EXISTS', '已有宠物，无法重复领养');
  }

  const now = new Date();
  const pet = {
    openid: OPENID,
    species: check.species,
    name: check.name,
    satiety: INITIAL_SATIETY,
    mood: 'happy',
    level: 1,
    totalSteps: 0,
    lastUpdateAt: now,
    createdAt: now
  };

  const transaction = await db.startTransaction();
  try {
    const addRes = await transaction.collection('pets').add({ data: pet });
    await transaction.collection('users').doc(user._id).update({ data: { petId: addRes._id } });
    await transaction.commit();
    return ok({ ...pet, _id: addRes._id });
  } catch (e) {
    try {
      await transaction.rollback();
    } catch (e2) {
      // 二次失败忽略
    }
    return fail('ADOPT_FAILED', '领养失败，请重试');
  }
};
