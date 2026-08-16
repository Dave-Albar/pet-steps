# miniprogram/

L2 | 父级: /CLAUDE.md

成员清单
- app.js: 入口，初始化云开发，envId 待替换
- app.json: 全局配置，注册页面并声明 scope.werun 用途
- app.wxss: 全局样式，仅基础色板与字号
- sitemap.json: 索引规则（全量允许）
- pages/home/: 宠物主页（状态卡/饱食度条/喂食/快捷入口，无宠物跳领养）
- pages/adopt/: 领养流程（选物种 + 命名）
- pages/steps/: 步数页（微信运动授权 + 同步 + 兑换状态）
- pages/shop/: 商店（粮币购买 + 付费购买，iOS 隐藏付费入口）
- utils/api.js: 云函数调用统一封装（code!==0 抛错并透传 code）
- utils/platform.js: iOS 虚拟支付判定（C3，T6 商店页使用）
- config/shop.js: 前端商品目录（真源 D6，D11）

法则: 成员完整·一行一文件·父级链接·技术词前置
[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
