// 跳過不能測的 commit：和真 git 挑到同一個，記錄也一樣。
const { test, assert, pair, Story } = require('./helper.js');
for (const [round, broken] of [[0, [20, 21, 22]], [1, [18, 20, 21, 23]], [2, [10, 11, 12, 13, 19, 20, 21, 22, 23]]]) test(`bisect skip，第 ${round + 1} 組`, () => {
  const { world, w, both, cd } = pair(round), list = world.box, bad = list.indexOf(world.target);
  both(`git clone ${Story.URLS.noisebox}`); cd('noisebox'); both('git bisect skip'); both('git bisect start HEAD v1.0');
  for (let i = 0; i < 25 && !w.repoAt(w.cwd).bisect.found; i++) {
    const at = list.indexOf(w.repoAt(w.cwd).at), r = both(`git bisect ${broken.includes(at) ? 'skip' : at >= bad ? 'bad' : 'good'}`); both('git status');
    if (r.code) break;
  }
  both('git bisect log'); both('git bisect reset');
});
test('只剩跳過的，就停下來列出可能的 commit', () => {
  const { world, w, both, cd } = pair(0), bad = world.box.indexOf(world.target);
  both(`git clone ${Story.URLS.noisebox}`); cd('noisebox'); both(`git bisect start ${world.box[bad].sha} ${world.box[bad - 4].sha}`);
  for (const i of [1, 2, 3]) both(`git bisect skip ${world.box[bad - i].sha}`);
  assert.equal(w.code, 2); both('git bisect log'); both('git bisect reset');
});
