/**
 * [INPUT]: 依赖 wx.getSystemInfoSync（可选，Node 测试时注入）
 * [OUTPUT]: 对外提供 canVirtualPay(platform) / isIOS()
 * [POS]: iOS 虚拟支付限制（C3）的前端判定；T6 商店页按此隐藏付费入口
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
function canVirtualPay(platform) {
  return platform !== 'ios';
}

function isIOS() {
  try {
    const info = wx.getSystemInfoSync();
    return !canVirtualPay(info.platform);
  } catch (e) {
    return false;
  }
}

module.exports = { canVirtualPay, isIOS };
