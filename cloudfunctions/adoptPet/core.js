/**
 * [INPUT]: 无外部依赖（纯函数，便于单测）
 * [OUTPUT]: 对外提供 SPECIES / NAME_MAX / INITIAL_SATIETY / validateAdoptInput
 * [POS]: adoptPet 的纯规则层：领养参数校验与初始状态（D5 默认猫/狗）
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
const SPECIES = ['cat', 'dog'];
const NAME_MAX = 12;
const INITIAL_SATIETY = 100;

function validateAdoptInput(species, name) {
  if (!SPECIES.includes(species)) {
    return { valid: false, reason: 'INVALID_SPECIES' };
  }
  if (typeof name !== 'string' || !name.trim() || name.trim().length > NAME_MAX) {
    return { valid: false, reason: 'INVALID_NAME' };
  }
  return { valid: true, species, name: name.trim() };
}

module.exports = { SPECIES, NAME_MAX, INITIAL_SATIETY, validateAdoptInput };
