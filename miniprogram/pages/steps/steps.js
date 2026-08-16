/**
 * [INPUT]: 依赖 utils/api；wx.getWeRunData + syncSteps
 * [OUTPUT]: 对外提供 steps 页面：今日步数/兑换状态/同步入口
 * [POS]: Tab 页（步数）；授权与同步链路前端入口（D7）
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
const { call } = require('../../utils/api');

Page({
  data: {
    today: null,
    balance: 0,
    syncing: false,
    statusText: ''
  },

  onShow() {
    this.loadState();
  },

  loadState() {
    call('getState', {})
      .then((s) => this.setData({ today: s.today, balance: s.balance }))
      .catch((e) => wx.showToast({ title: e.message || '加载失败', icon: 'none' }));
  },

  onSync() {
    if (this.data.syncing) return;
    const self = this;
    self.setData({ syncing: true, statusText: '同步中…' });

    const getData = () => {
      wx.getWeRunData({
        success(res) {
          call('syncSteps', { cloudID: res.cloudID })
            .then((d) => {
              self.setData({ statusText: `已兑换 ${d.exchangedSteps} 粮币，余额 ${d.balance}` });
              self.loadState();
            })
            .catch((err) => {
              self.setData({ statusText: err.message });
              self.loadState();
            })
            .finally(() => self.setData({ syncing: false }));
        },
        fail() {
          self.setData({ statusText: '获取微信运动数据失败', syncing: false });
        }
      });
    };

    wx.getSetting({
      success(res) {
        if (res.authSetting['scope.werun']) {
          getData();
        } else {
          wx.authorize({
            scope: 'scope.werun',
            success: getData,
            fail() {
              self.setData({ statusText: '未授权微信运动，请到设置中开启', syncing: false });
            }
          });
        }
      },
      fail() {
        self.setData({ statusText: '读取授权状态失败', syncing: false });
      }
    });
  }
});
