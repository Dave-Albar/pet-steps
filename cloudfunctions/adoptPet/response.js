/**
 * [INPUT]: 无外部依赖（云函数内自包含）
 * [OUTPUT]: 对外提供 ok(data) / fail(code, msg, data) 统一响应
 * [POS]: 云函数响应约定 {code,msg,data}；code=0 成功
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
function ok(data) {
  return { code: 0, msg: 'ok', data };
}
function fail(code, msg, data = null) {
  return { code, msg, data };
}
module.exports = { ok, fail };
