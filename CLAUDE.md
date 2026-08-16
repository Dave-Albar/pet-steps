# 步数养宠 - 用步数养一只不吃灰的宠物（微信小程序）

技术栈：微信原生小程序 + 微信云开发（云函数 / 云数据库 / 云存储）+ Jest（云函数单测）

<directory>
- specs/2026-08-16-pet-steps/ - 当前 MVP 功能契约（requirements / plan / validation）
- miniprogram/ - 小程序前端（app 全局配置 + pages，当前仅 home 骨架）
- cloudfunctions/ - 云函数骨架（login / syncSteps / feedPet / getState / buyFood）
- scripts/ - 数据库集合初始化与 GitHub 一键推送脚本
- tools/mock-cloud/ - 本地虚拟环境（mock wx-server-sdk + 内存云数据库 + 端到端场景，D8）
- outputs/pet-steps-demo/ - 对外演示网页（单文件零依赖，暖纸游戏工坊视觉 D13，面向种子用户与投资人，D12）
- memory/ - 记忆库（按需）
</directory>

<config>
- project.config.json - 开发者工具项目配置（appid 待替换为真实值）
- miniprogram/app.json - 小程序全局配置（页面注册 / scope.werun 权限声明）
- miniprogram/app.js - 云开发初始化入口（envId 待替换为真实环境 ID）
- package.json - 测试脚本（node --test，无外部依赖）
</config>

法则：极简·稳定·导航·版本精确。当前阶段：T6 前端 + 对外演示网页（D12）；T7/T8 待真机验证后收尾。
