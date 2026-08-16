/**
 * [INPUT]: 无外部依赖（Node 内置 structuredClone）
 * [OUTPUT]: 对外提供 MockDB（内存云数据库）与 MockTransaction
 * [POS]: tools/mock-cloud 的内存数据库，模拟 wx-server-sdk database 的 where/doc/add/事务语义
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

function genId() {
  return 'id_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
}

// 应用更新数据：支持 { __op: 'inc', value } 增量标记（对应真实 SDK 的 _.inc()）
function applyUpdate(row, data) {
  Object.entries(data || {}).forEach(([key, value]) => {
    if (value && value.__op === 'inc') {
      row[key] = (Number(row[key]) || 0) + value.value;
    } else {
      row[key] = value;
    }
  });
}

class MockDB {
  constructor(state) {
    this.state = state || { users: [], pets: [], daily_steps: [], transactions: [], orders: [] };
  }

  get command() {
    return {
      inc: (value) => ({ __op: 'inc', value })
    };
  }

  serverDate() {
    return new Date();
  }

  collection(name) {
    const rows = () => {
      if (!this.state[name]) this.state[name] = [];
      return this.state[name];
    };
    return {
      where: (filters = {}) => ({
        get: async () => {
          const data = rows()
            .filter((row) => Object.entries(filters).every(([key, value]) => row[key] === value))
            .map((row) => ({ ...row })); // 快照语义：与真实 SDK 一致，避免调用方引用被后续更新污染
          return { data };
        }
      }),
      doc: (id) => ({
        get: async () => {
          const row = rows().find((r) => r._id === id);
          return { data: row ? { ...row } : null }; // 快照语义
        },
        update: async ({ data }) => {
          const row = rows().find((r) => r._id === id);
          if (row) applyUpdate(row, data);
          return { stats: { updated: row ? 1 : 0 } };
        }
      }),
      add: async ({ data }) => {
        const _id = genId();
        rows().push({ ...data, _id });
        return { _id };
      }
    };
  }

  async startTransaction() {
    return new MockTransaction(this);
  }
}

class MockTransaction {
  constructor(db) {
    this.db = db;
    this.staging = new MockDB(structuredClone(db.state));
  }

  collection(name) {
    return this.staging.collection(name);
  }

  async commit() {
    this.db.state = structuredClone(this.staging.state);
  }

  async rollback() {
    this.staging = null;
  }
}

module.exports = { MockDB };
