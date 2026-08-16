/**
 * [INPUT]: 依赖 utils/api + config/shop + utils/platform；buyFood / getState
 * [OUTPUT]: 对外提供 shop 页面：粮币购买 / 付费购买（iOS 隐藏）
 * [POS]: Tab 页（商店）；付费入口按 C3 在 iOS 隐藏
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
const { call } = require('../../utils/api');
const { SHOP_ITEMS } = require('../../config/shop');
const { canVirtualPay } = require('../../utils/platform');

Page({
  data: {
    items: SHOP_ITEMS,
    foodBag: { normal_food: 0, premium_food: 0 },
    balance: 0,
    showPay: true
  },

  onShow() {
    let showPay = true;
    try {
      const info = wx.getSystemInfoSync();
      showPay = canVirtualPay(info.platform);
    } catch (e) {
      showPay = false;
    }
    this.setData({ showPay });
    this.loadState();
  },

  loadState() {
    call('getState', {})
      .then((s) => this.setData({ foodBag: s.foodBag, balance: s.balance }))
      .catch((e) => wx.showToast({ title: e.message || '加载失败', icon: 'none' }));
  },

  onBuyCurrency(e) {
    const itemId = e.currentTarget.dataset.id;
    call('buyFood', { itemId, mode: 'currency' })
      .then(() => {
        wx.showToast({ title: '购买成功', icon: 'success' });
        this.loadState();
      })
      .catch((err) => wx.showToast({ title: err.message, icon: 'none' }));
  },

  onBuyPay(e) {
    if (!this.data.showPay) return;
    const itemId = e.currentTarget.dataset.id;
    call('buyFood', { itemId, mode: 'pay', payChannel: 'wechat' })
      .then(() => {
        wx.showToast({ title: '购买成功', icon: 'success' });
        this.loadState();
      })
      .catch((err) => wx.showToast({ title: err.message, icon: 'none' }));
  }
});
