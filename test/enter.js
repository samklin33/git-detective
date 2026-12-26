// 進到某一關，照順序做一串事：指令、[檔案, 改法]，或要在編輯器裡回答的指令。
const { test, assert, Story } = require('./helper.js');
const { HOME, World } = globalThis.Shell, { LEVELS, CHAPTERS, begin } = globalThis.Levels;

function enter(id, round = 0) {
  const l = LEVELS.find(x => x.id === id), { world, w } = begin(l, round);
  // 每一步都順便確認判定和旁白不會出錯
  const go = (...lines) => { let r; for (const c of lines) {
    if (Array.isArray(c)) { const p = w.resolve(c[0]); w.save(p, c[1](w.stat(p)?.file || '')); r = { out: [], code: 0 }; } else { r = w.run(c); if (r.ask && c.todo) r = w.answer(c.todo(r.ask.text)); }
    l.goals?.(world, w); l.trouble?.(world, w); if (typeof c === 'string') l.tell?.(c, r, w, world);
  } return r; };
  const done = () => l.goals(world, w).map(g => g.done);
  const trouble = () => l.trouble?.(world, w) || '';
  const text = () => (typeof l.wrap === 'function' ? l.wrap(world, w) : l.wrap);
  return { l, world, w, go, done, trouble, wrap: text };
}
const all = d => d.every(Boolean), none = d => d.every(x => !x);

module.exports = { enter, all, none, test, assert, Story, World, HOME, LEVELS, CHAPTERS };
