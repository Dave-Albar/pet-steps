/**
 * [INPUT]: 前端传入 itemId / mode / payChannel；依赖 users / orders / transactions 集合
 * [OUTPUT]: 对外提供 buyFood：粮币购买入袋 或 订单支付入袋
 * [POS]: 付费救急入口（D1 支付抽象层，iOS 受平台限制由前端隐藏支付入口）
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
const cloud = require('wx-server-sdk');
const { ok, fail } = require('./response');
const { validatePurchase, createOrderNo, addFoodToBag } = require('./core');
const { FOOD_ITEMS } = require('./constants');
const { createPayment } = require('./providers');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();
const _ = db.command;

exports.main = async (event) => {
  const { itemId, mode = 'currency', payChannel = 'mock' } = event || {};
  const item = FOOD_ITEMS[itemId];
  const check = validatePurchase(itemId, mode, payChannel, item);
  if (!check.valid) {
    return fail(check.reason, '购买参数不合法');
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
  if (!user.petId) {
    return fail('PET_NOT_FOUND', '尚未领养宠物');
  }
  const now = new Date();

  if (mode === 'currency') {
    return purchaseWithCurrency(user, item, now);
  }
  return purchaseWithPay(user, item, payChannel, now);
};

async function purchaseWithCurrency(user, item, now) {
  const transaction = await db.startTransaction();
  try {
    const userTxn = await transaction.collection('users').doc(user._id).get();
    if (!userTxn.data) throw new Error('user missing in transaction');
    if ((userTxn.data.balance || 0) < item.price) {
      await transaction.rollback();
      return fail('INSUFFICIENT_BALANCE', '粮币不足');
    }
    const newBag = addFoodToBag(userTxn.data.foodBag || {}, item.id);
    await transaction.collection('users').doc(user._id).update({
      data: { balance: _.inc(-item.price), foodBag: newBag }
    });
    await transaction.collection('transactions').add({
      data: { openid: user.openid, type: 'purchase_currency', itemId: item.id, amount: -item.price, createdAt: now }
    });
    await transaction.commit();
    return ok({ mode: 'currency', itemId: item.id, foodBag: newBag, balance: (userTxn.data.balance || 0) - item.price });
  } catch (e) {
    try {
      await transaction.rollback();
    } catch (e2) {
      // 二次失败忽略
    }
    return fail('PURCHASE_FAILED', '购买失败，请重试');
  }
}

async function purchaseWithPay(user, item, payChannel, now) {
  const orderNo = createOrderNo();
  const order = {
    orderNo,
    openid: user.openid,
    itemId: item.id,
    itemName: item.name,
    amountFen: Math.round(item.payPriceYuan * 100),
    payChannel,
    status: 'pending',
    createdAt: now
  };
  const orderAdd = await db.collection('orders').add({ data: order });

  const payment = createPayment(payChannel, order);
  if (!payment.success) {
    await db.collection('orders').doc(orderAdd._id).update({ data: { status: 'failed' } });
    return fail(payment.reason, payment.msg);
  }

  const transaction = await db.startTransaction();
  try {
    await transaction.collection('orders').doc(orderAdd._id).update({
      data: { status: 'paid', providerOrderId: payment.providerOrderId, paidAt: now }
    });
    const userTxn = await transaction.collection('users').doc(user._id).get();
    if (!userTxn.data) throw new Error('user missing in transaction');
    const newBag = addFoodToBag(userTxn.data.foodBag || {}, item.id);
    await transaction.collection('users').doc(user._id).update({ data: { foodBag: newBag } });
    await transaction.collection('transactions').add({
      data: { openid: user.openid, type: 'purchase_pay', itemId: item.id, orderNo, amountFen: order.amountFen, createdAt: now }
    });
    await transaction.commit();
    return ok({ mode: 'pay', orderNo, status: 'paid', foodBag: newBag });
  } catch (e) {
    try {
      await transaction.rollback();
    } catch (e2) {
      // 二次失败忽略；真实微信支付需在 T5 后接入回调确认，见规格 C3
    }
    return fail('PAY_FAILED', '支付入账失败，请重试');
  }
}
