# cloudfunctions/

L2 | 父级: /CLAUDE.md

成员清单
- login/index.js: 账号入口，openid 即用户标识（D4），返回用户档案与 isNew
- adoptPet/index.js: 领养入口，事务内创建宠物 + 绑定 petId（T4 已实现）
- adoptPet/core.js: 领养参数校验与初始状态（cat/dog，satiety=100）
- adoptPet/__tests__/core.test.js: node --test 回归测试集
- syncSteps/index.js: 步数同步（D7 cloudID → cloud.getOpenData 取数；记账 → 兑换 → 更新宠物）
- syncSteps/core.js: 纯规则层（汇率/防刷上限/北京时间自然日，可单测）
- syncSteps/__tests__/core.test.js: node --test 回归测试集
- feedPet/index.js: 喂食（事务内校验食物袋；消耗库存 + 饱食度懒计算 + 流水）
- feedPet/core.js: 饱食度衰减/心情/喂食决策规则层（可单测）
- feedPet/constants.js: 食物目录（真源在规格 D6）
- feedPet/__tests__/core.test.js: node --test 回归测试集
- getState/index.js: 聚合状态（宠物 + 懒计算饱食度 + 今日步数 + 余额）
- getState/core.js: 北京时间日期/衰减/心情规则（与 feedPet/core 一致，独立部署内联）
- buyFood/index.js: 购买（粮币入袋 + 订单支付入袋；mock 即时成功，wechat 占位 NOT_CONFIGURED）
- buyFood/core.js: 购买参数校验 / 订单号 / 食物袋操作（可单测）
- buyFood/providers.js: 支付抽象层（D10：mock / wechat 占位）
- buyFood/constants.js: 商品目录（真源在规格 D6）
- buyFood/__tests__/: core + providers 回归测试集
- {函数}/response.js: 统一响应 {code,msg,data}；按云函数独立部署要求内联，若逻辑膨胀再提取公共包

法则: 成员完整·一行一文件·父级链接·技术词前置
[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
