/**
 * 演示页逻辑冒烟测试：用 DOM 桩在 Node 中执行页面脚本，
 * 驱动 领养 → 同步 → 粮币购买 → 喂食 → 模拟支付 → 新的一天 → 衰减 全流程断言。
 * 运行: node work/smoke-demo.js
 */
const fs = require('fs');
const vm = require('vm');
const path = require('path');

const html = fs.readFileSync(path.resolve(__dirname, '../outputs/pet-steps-demo/index.html'), 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
if (!script) { console.error('NO SCRIPT'); process.exit(1); }

function makeEl(id) {
  return {
    id,
    textContent: '',
    value: '',
    _attrs: {},
    style: {},
    className: '',
    disabled: false,
    innerHTML: '',
    _handlers: {},
    _children: [],
    setAttribute(name, value) { this._attrs[name] = String(value); },
    getAttribute(name) { return name in this._attrs ? this._attrs[name] : null; },
    classList: {
      _set: new Set(),
      add(c) { this._set.add(c); },
      remove(c) { this._set.delete(c); },
      toggle(c) { this._set.has(c) ? this._set.delete(c) : this._set.add(c); },
      contains(c) { return this._set.has(c); }
    },
    addEventListener(ev, fn) { this._handlers[ev] = fn; },
    appendChild(child) { this._children.push(child); },
    scrollIntoView() {}
  };
}

const els = {};
const store = {};
const createdButtons = [];

const sandbox = {
  console,
  localStorage: {
    getItem: (k) => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: (k) => { delete store[k]; }
  },
  document: {
    getElementById: (id) => (els[id] ||= makeEl(id)),
    querySelectorAll: (sel) => {
      if (sel === '.pick-item') {
        els.pickCat ||= makeEl('pickCat');
        els.pickDog ||= makeEl('pickDog');
        els.pickCat.setAttribute('data-species', 'cat');
        els.pickDog.setAttribute('data-species', 'dog');
        return [els.pickCat, els.pickDog];
      }
      return [];
    },
    createElement: (tag) => {
      const el = makeEl('created-' + createdButtons.length);
      el.appendChild = (child) => {
        if (child && child._handlers && Object.keys(child._handlers).length) createdButtons.push(child);
      };
      return el;
    }
  },
  setInterval: () => 0,
  clearTimeout: () => {},
  setTimeout: (fn, ms) => { const t = setTimeout(fn, ms); return t; },
  Date, Math, Number, parseInt, Object, JSON, Array, String, Error
};

vm.createContext(sandbox);
vm.runInContext(script, sandbox);

const state = sandbox.state;
const click = (el) => el._handlers.click();

async function main() {
  // 1. 领养
  click(els.pickDog);
  els.petName.value = '旺财';
  click(els.adoptBtn);
  assert(state.adopted === true, '领养后 adopted=true');
  assert(state.species === 'dog', '选择狗狗');
  assert(state.satiety === 100, '初始饱食度 100');
  assert(!els.adoptView.classList.contains('hidden'), 'adoptView 隐藏');
  assert(els.petView.classList.contains('hidden') === false, 'petView 显示');

  // 2. 同步步数（8000 → 800 粮币）
  els.stepsSlider.value = '8000';
  click(els.syncBtn);
  assert(state.balance === 800, '同步后余额 800，实际 ' + state.balance);
  assert(state.exchanged === true, '已兑换标记');

  // 3. 重复同步被拦截
  click(els.syncBtn);
  assert(state.balance === 800, '重复同步不重复发放');

  // 4. 粮币购买普通粮
  const buyBtn = createdButtons.find((b) => b.textContent === '10 粮币');
  assert(!!buyBtn, '商店有粮币购买按钮');
  click(buyBtn);
  assert(state.balance === 790, '购买后余额 790');
  assert(state.foodBag.normal_food === 1, '普通粮入袋');

  // 5. 喂食
  click(els.feedNormal);
  assert(state.foodBag.normal_food === 0, '喂食消耗普通粮');
  assert(state.satiety === 100, '喂食后饱食度 100');

  // 6. 模拟支付购买高级粮（确认支付）
  const payBtn = createdButtons.find((b) => b.textContent === '¥3 付费');
  assert(!!payBtn, '商店有付费按钮');
  click(payBtn);
  assert(!els.payModal.classList.contains('hidden'), '支付弹窗打开');
  click(els.payConfirm);
  await sleep(900);
  assert(state.foodBag.premium_food === 1, '支付成功高级粮入袋');

  // 7. 取消支付不产生入账
  const payBtn2 = createdButtons.find((b) => b.textContent === '¥1 付费');
  click(payBtn2);
  click(els.payCancel);
  assert(state.foodBag.normal_food === 0, '取消支付不入袋');

  // 8. 模拟新的一天
  click(els.newDayBtn);
  assert(state.exchanged === false, '新的一天可再兑换');
  assert(state.stepsToday === 0, '今日步数清零');

  // 9. 饱食度衰减：6 模拟小时 = 90 真实秒 → -25
  state.lastUpdateAt = Date.now() - 90 * 1000;
  sandbox.render();
  assert(els.satietyBar.style.width === '75%', '衰减 6h 后饱食度 75，实际 ' + els.satietyBar.style.width);

  // 10. 饥饿状态：24 模拟小时 = 360 真实秒 → 0
  state.lastUpdateAt = Date.now() - 360 * 1000;
  sandbox.render();
  assert(els.satietyBar.style.width === '0%', '24h 后饱食度 0');
  assert(els.petMsg.className.indexOf('alert') >= 0, '饥饿提示出现');

  console.log('SMOKE PASS: 领养/同步/拦截/购买/喂食/支付/取消/新一天/衰减/饥饿 全部断言通过');
  process.exit(0);
}

function assert(cond, msg) {
  if (!cond) {
    console.error('SMOKE FAIL: ' + msg);
    process.exit(1);
  }
}
function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

main().catch((e) => { console.error('SMOKE ERROR:', e.message); process.exit(1); });
