// visitor-count：每一版的每個月都用真的 git 和 Python 對過數字。
const { test, assert, pair, Story } = require('./helper.js');
test('每一版算出來的數字和真 Python 相同', () => {
  const { world, both, cd, edit } = pair(Story.counter(7)), n = Story.NUMBERS;
  both(`git clone ${Story.URLS.count}`); cd('visitor-count'); both('git log --stat', { deco: true }); both('python3 count.py data/2026-10.csv');
  const want = { 2: [n.octoberThen], 5: [n.octoberNow, n.novemberBug], 6: [n.octoberNow, n.november] };
  for (const [i, c] of world.count.entries()) {
    both(`git checkout ${c.sha}`); if (!i) continue; assert.equal(both('python3 test.py').code, 0);
    if (want[i]) want[i].forEach((x, k) => assert.deepEqual(both(`python3 count.py data/2026-1${k}.csv`).out, [String(x)], `${c.subject} ${k}`));
  }
  both(`git checkout -b old ${world.count[2].sha}`); both(`git cherry-pick -x ${world.count[5].sha}`); assert.deepEqual(both('python3 count.py data/2026-10.csv').out, [String(n.octoberFixed)]); both('python3 test.py');
  both('git switch main'); edit('visitor-count', 'data/2026-12.csv', Story.DECEMBER); assert.equal(world.count.length, 7);
  edit('visitor-count', 'count.py', t => t.replace('        day, gate,', '        if not line.strip():\n            continue\n        day, gate,')); assert.deepEqual(both('python3 count.py data/2026-12.csv').out, [String(n.december)]);
});
