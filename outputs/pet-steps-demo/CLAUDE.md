# outputs/pet-steps-demo/

L2 | 父级: [CLAUDE.md](../../CLAUDE.md)

## 成员清单

- index.html: 对外演示站唯一页面，单文件零依赖（HTML+CSS+JS 内联），实现 领养/同步步数/粮币商店/喂食/付费救急/模拟新一天/饱食度衰减 全流程；视觉风格为"暖纸游戏工坊"（D13，参考 refero.design 风格库），逻辑契约由 work/smoke-demo.js 以 DOM 桩锁定
- vercel.json: Vercel 静态托管配置（cleanUrls + 基础安全头 + 缓存策略），使本目录可被直接部署
- README.md: 部署说明（拖拽 / CLI / Git 导入 三种方式 + 自定义域名），面向部署执行者

法则: 成员完整·一行一文件·父级链接·技术词前置

[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
