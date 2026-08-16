/**
 * 数据库集合初始化脚本（本地执行）
 * 用法: TCB_ENV_ID=<环境ID> TCB_SECRET_ID=<SecretId> TCB_SECRET_KEY=<SecretKey> node scripts/init-db.js
 * 说明: 依赖 @cloudbase/node-sdk（需先 npm install）
 * 集合: users / pets / daily_steps / transactions / orders
 * 建议: 在云开发控制台为 daily_steps 创建 (openid, date) 唯一索引，防止并发重复兑换
 */
const tcb = require('@cloudbase/node-sdk');

const COLLECTIONS = ['users', 'pets', 'daily_steps', 'transactions', 'orders'];

async function main() {
  const envId = process.env.TCB_ENV_ID;
  const secretId = process.env.TCB_SECRET_ID;
  const secretKey = process.env.TCB_SECRET_KEY;
  if (!envId || !secretId || !secretKey) {
    console.error('[init-db] 缺少环境变量 TCB_ENV_ID / TCB_SECRET_ID / TCB_SECRET_KEY');
    process.exit(1);
  }

  const app = tcb.init({ env: envId, secretId, secretKey });
  const db = app.database();
  for (const name of COLLECTIONS) {
    try {
      await db.createCollection(name);
      console.log(`[init-db] created ${name}`);
    } catch (e) {
      console.log(`[init-db] ${name} 已存在或创建失败: ${e.message}`);
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
