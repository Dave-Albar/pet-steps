/**
 * [INPUT]: 依赖 utils/api 云函数调用；getState / feedPet
 * [OUTPUT]: 对外提供 home 页面：宠物状态卡 + 喂食 + 快捷入口
 * [POS]: 主 Tab 页（宠物）；无宠物时跳转领养
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
const { call } = require('../../utils/api');

const MOOD_TEXT = { hungry: '饥饿', normal: '一般', happy: '开心' };

Page({
  data: {
    loading: true,
    pet: null,
    today: null,
    balance: 0,
    foodBag: { normal_food: 0, premium_food: 0 }
  },

  onShow() {
    this.loadState();
  },

  loadState() {
    this.setData({ loading: true });
    call('getState', {})
      .then((state) => {
        if (!state.pet) {
          wx.reLaunch({ url: '/pages/adopt/adopt' });
          return;
        }
        this.setData({
          loading: false,
          pet: { ...state.pet, moodText: MOOD_TEXT[state.pet.mood] || state.pet.mood },
          today: state.today,
          balance: state.balance,
          foodBag: state.foodBag
        });
      })
      .catch((e) => {
        wx.showToast({ title: e.message || '加载失败', icon: 'none' });
        this.setData({ loading: false });
      });
  },

  onFeed(e) {
    const itemId = e.currentTarget.dataset.id;
    call('feedPet', { itemId })
      .then(() => {
        wx.showToast({ title: '喂食成功', icon: 'success' });
        this.loadState();
      })
      .catch((err) => wx.showToast({ title: err.message, icon: 'none' }));
  },

  goShop() {
    wx.switchTab({ url: '/pages/shop/shop' });
  },

  goSteps() {
    wx.switchTab({ url: '/pages/steps/steps' });
  }
});
