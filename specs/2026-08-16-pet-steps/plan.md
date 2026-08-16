# MVP 实施计划

按依赖排序，一次只实现一组；每组列出产物与客观完成条件（finish condition）。

## T1 项目脚手架与 L1 地图

- 产物：app.json、app.js、project.config.json、云开发环境配置、CLAUDE.md（L1）
- 完成条件：微信开发者工具可打开项目；云开发控制台可访问；CLAUDE.md 与实际目录一致

## T2 数据模型与云函数骨架

- 产物：cloudfunctions/ 下 login / adoptPet / syncSteps / feedPet / getState / buyFood 骨架；数据库集合（users / pets / daily_steps / transactions / orders）初始化脚本；tools/mock-cloud/ 本地模拟环境（D8）
- 完成条件：云函数可部署、可调用，统一返回 {code, msg, data} 结构

## T3 步数同步链路

- 产物：syncSteps 完整实现（解密 → 记账 → 兑换 → 更新宠物）
- 完成条件：单测覆盖汇率、防刷上限、重复兑换、跨日快照；真机授权流走通（UI 入口 T6 完善）

## T4 宠物核心状态

- 产物：adoptPet / feedPet / getState 完整实现（领养、饱食度懒计算、喂食、状态聚合）；tools/mock-cloud 端到端场景脚本
- 完成条件：单测覆盖衰减边界（0/100）、心情阈值、余额不足、领养参数校验；mock 场景链（登录→领养→同步→重复同步拦截→喂食→查询状态）退出码 0

## T5 商店与付费救急

- 产物：buyFood（粮币购买 + 支付抽象层 mock/wechat 占位）、食物袋模型（users.foodBag）、feedPet 改为消耗食物袋、utils/platform.js（iOS 支付判断）、mock 场景扩展
- 完成条件：模拟支付全流程（下单 → 支付 → 入袋 → 喂食）走通；wechat 占位返回 NOT_CONFIGURED；订单状态机与 iOS 判断单测通过

## T6 前端页面

- 产物：pages/home、pages/adopt、pages/steps、pages/shop
- 完成条件：四页可交互、状态刷新一致、开发者工具无报错告警

## T7 验证与回归

- 产物：node --test 单测、mock 场景断言、手工流清单、截图证据
- 完成条件：validation.md 全部用例通过，Definition of Done 达成

## T8 合并

- 产物：规格、代码、测试、CLAUDE.md 同步入库
- 完成条件：GEB 回环检查通过（L3 头部齐全、L2/L1 与实际一致）
