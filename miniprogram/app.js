/**
 * [INPUT]: 依赖微信小程序运行环境 wx.cloud
 * [OUTPUT]: 对外提供 App 实例（云开发初始化，envId 见 globalData）
 * [POS]: miniprogram 入口，负责云环境初始化与全局数据；envId 需替换为真实环境 ID
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
App({
  globalData: {
    envId: 'YOUR_ENV_ID'
  },
  onLaunch() {
    if (!wx.cloud) {
      console.error('[app] 当前基础库过低，无法使用云能力，请升级微信开发者工具/基础库');
      return;
    }
    wx.cloud.init({
      env: this.globalData.envId,
      traceUser: true
    });
  }
});
