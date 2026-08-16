/**
 * [INPUT]: 微信小程序 wx.cloud.callFunction({ name: 'login' })
 * [OUTPUT]: 对外提供 login 云函数：返回 openid 与用户档案
 * [POS]: 账号体系入口，openid 即用户标识（决策 D4）
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
const cloud = require('wx-server-sdk');
const { ok, fail } = require('./response');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async () => {
  const { OPENID } = cloud.getWXContext();
  if (!OPENID) {
    return fail('NO_OPENID', '获取用户身份失败');
  }

  const users = db.collection('users');
  const found = await users.where({ openid: OPENID }).get();
  if (found.data.length > 0) {
    return ok({ isNew: false, user: found.data[0] });
  }

  const user = {
    openid: OPENID,
    nickname: '',
    avatarUrl: '',
    createdAt: db.serverDate(),
    petId: null,
    lastSyncDate: null
  };
  const addRes = await users.add({ data: user });
  return ok({ isNew: true, user: { ...user, _id: addRes._id } });
};
