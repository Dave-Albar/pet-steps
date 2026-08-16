/**
 * [INPUT]: 依赖 utils/api 云函数调用；adoptPet
 * [OUTPUT]: 对外提供 adopt 页面：选物种 + 命名 + 领养
 * [POS]: 用户流 A 领养流程页；成功后回主页
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
const { call } = require('../../utils/api');

Page({
  data: {
    species: 'cat',
    name: '',
    canAdopt: false,
    speciesOptions: [
      { id: 'cat', emoji: '🐱', label: '猫咪' },
      { id: 'dog', emoji: '🐶', label: '狗狗' }
    ]
  },

  onSpecies(e) {
    this.setData({ species: e.currentTarget.dataset.id });
  },

  onName(e) {
    const name = e.detail.value;
    this.setData({ name, canAdopt: name.trim().length > 0 });
  },

  onAdopt() {
    const { species, name } = this.data;
    call('adoptPet', { species, name })
      .then(() => {
        wx.showToast({ title: '领养成功', icon: 'success' });
        setTimeout(() => wx.reLaunch({ url: '/pages/home/home' }), 800);
      })
      .catch((err) => wx.showToast({ title: err.message, icon: 'none' }));
  }
});
