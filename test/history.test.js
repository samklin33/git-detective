const { test, assert, pair, Story } = require('./helper.js');

test('看歷史的指令：每個 commit 的 show、log 選項、checkout', () => {
  const { world, both, cd, w } = pair(2);
  w.run(`git clone ${Story.URLS.noisebox}`); both(`git clone ${Story.URLS.noisebox} other`);
  w.run('cd other');
  for (const c of world.box) { both(`git show ${c.sha.slice(0, 7)}`, { deco: true }); both(`git show --stat ${c.sha.slice(0, 7)}`, { deco: true }); }
  for (const c of ['git log -S DEBUG --oneline', 'git log -S"SENSITIVITY" -p', 'git log -S inf --stat', 'git log --oneline -- noise.py', 'git log --oneline stats.py', 'git log --oneline v1.0..HEAD', 'git log --oneline --reverse -n 4', 'git log --oneline --graph -5', 'git log --author=Ray --oneline', 'git log --grep=README --oneline', 'git show v1.0', 'git show --oneline HEAD~3', 'git show nope', 'git log -p -2', 'git log --oneline --stat -3']) both(c, { deco: true });
  for (const c of ['git diff v1.0 HEAD', 'git diff v1.0..HEAD --stat', 'git diff v1.0 HEAD -- noise.py', 'git show HEAD:config.py', 'git log --oneline | wc -l | cat', 'git log --oneline | tail -n 2', 'git log --oneline --no-decorate-x | head -0']) if (!c.includes('no-decorate')) both(c.replace('git log --oneline |', 'git log --oneline --decorate |'));
  for (const c of ['git checkout v1.0', 'git status', 'git branch', 'git log --oneline', 'git checkout HEAD~2', 'git status', 'git describe --tags', 'git switch main', 'git switch v1.0', 'git switch nope', 'git checkout nope', 'git switch --detach v1.0', 'git switch -', 'git checkout -', 'git checkout main']) both(c, { deco: true });
});

test('答案判定', () => {
  const w = Story.build(0);
  const box = globalThis.Levels.LEVELS.find(l => l.id === 'box'), lineup = globalThis.Levels.LEVELS.find(l => l.id === 'lineup');
  assert.ok(box.judge(w.pinned.sha, w).ok); assert.ok(box.judge(w.pinned.sha.slice(0, 7), w).ok);
  assert.ok(lineup.judge(w.target.sha, w).ok);
  for (const c of [w.good, w.box.at(-1), w.report[0]]) { assert.ok(box.judge(c.sha, w).msg); assert.ok(lineup.judge(c.sha, w).msg); }
  assert.equal(w.suspects.length, 40);
});
