// 三個 bisect-*.test.js 各跑幾種兇手，讓 node 平行執行。
const { test, assert, pair, Story } = require('./helper.js');

module.exports = rounds => rounds.forEach(round => test(`第二關第 ${round + 1} 種兇手：每一步 bisect 和真 git 相同，真 Python 也同意`, () => {
  const { world, w, both, cd } = pair(round);
  w.run(`git clone ${Story.URLS.report} x`);
  both(`git clone --recurse-submodules ${Story.URLS.report}`);
  cd('dp-report/vendor/noisebox');
  both('git bisect log'); both('git bisect reset');
  both('git bisect start'); both('git bisect bad'); both('git status'); both('git bisect good v1.0');
  let n = 0;
  while (!w.repoAt(w.cwd).bisect.found) {
    const r = both('python3 check.py'); n++;
    both('git status'); both('git branch'); both('git log -1', { deco: true });
    both(`git bisect ${r.code ? 'bad' : 'good'}`);
  }
  assert.ok(n <= 6, `用了 ${n} 次`);
  assert.equal(w.repoAt(w.cwd).bisect.found, world.target);
  both('git bisect log'); both('git bisect reset'); both('git status');
  both('git bisect start HEAD v1.0'); both('git bisect run python3 check.py'); both('git bisect log');
  cd('../..'); both('git status'); both('git submodule status'); cd('vendor/noisebox'); both('git bisect reset');
  both('git checkout main'); both('git bisect start'); both('git bisect good v1.0'); both('git bisect bad'); both('git bisect reset');
  // 每個 commit 都用真的 Python 驗證
  const at = world.box.indexOf(world.target);
  for (const [i, c] of world.box.entries()) {
    if (i < 2) continue;
    both(`git checkout ${c.sha}`);
    assert.equal(both('python3 check.py').code, i >= at ? 1 : 0, c.msg);
  }
}));
