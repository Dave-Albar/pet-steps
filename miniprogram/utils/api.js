/**
 * [INPUT]: 依赖 app.js 初始化的 wx.cloud
 * [OUTPUT]: 对外提供 call(name, data)：云函数统一调用，code!==0 抛错并带 code
 * [POS]: 前端云函数调用封装，错误码透传给页面做提示
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
function call(name, data = {}) {
  return wx.cloud.callFunction({ name, data }).then((res) => {
    const result = res.result || {};
    if (result.code !== 0) {
      const err = new Error(result.msg || '操作失败');
      err.code = result.code;
      throw err;
    }
    return result.data;
  });
}

module.exports = { call };
