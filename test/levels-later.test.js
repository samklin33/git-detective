// 第五章：照提示做會結案；兩種選擇都走得完，結局不同。
const { enter, all, test, assert } = require('./enter.js');
const reply = (c, todo) => Object.assign(new String(c), { todo });      // 會打開編輯器的指令，以及要存進去的內容

test('一次只做一件事：分開記，一個 revert 就好；混在一起，要補回來', () => {
  const { go, done, world, wrap, w } = enter('split');
  go('git add -p rules.md'); w.answer('y'); w.answer('n'); go('git commit -m "Count at most 2 times a day"', 'git commit -am "Publish on Monday"'); assert.ok(!world.later); go('git push');
  assert.ok(world.later && world.apart); assert.ok(!all(done())); assert.equal(w.news.length, 1);
  go('git pull'); const sha = go('git log --oneline -- rules.md').out[0].slice(0, 7); assert.equal(go(`git revert --no-edit ${sha}`, 'git push').code, 0); assert.ok(all(done())); assert.match(wrap(), /一個 git revert/);
  const b = enter('split'); b.go('git commit -am both', 'git push'); assert.equal(b.world.apart, false); b.go('git pull', `git revert --no-edit ${b.world.days[0].sha}`); assert.match(b.trouble(), /一起被撤掉/);
  b.go(['rules.md', t => t.replace('3 times', '2 times')], 'git commit -am "Keep the limit at 2"', 'git push'); assert.ok(all(b.done())); assert.equal(b.trouble(), ''); assert.match(b.wrap(), /重來/);
});

test('為什麼有這一行', () => {
  const add = ['rules.md', t => t + '\nDo not count anyone before 07:30.\n'], cut = ['rules.md', t => t.replace('Count the east gate at 90%.\n\n', '')];
  const { go, done, world, wrap, trouble } = enter('why');
  go(add, reply('git commit -a', t => `Skip visits before 07:30\n\nThe cleaners share one card; counting them leaks the shift plan.\n${t}`), 'git push'); assert.ok(world.later && world.told);
  const out = go('git pull', 'git blame rules.md').out; assert.match(out.find(l => /90%/.test(l)), /Ray/); assert.match(out.find(l => /07:30/.test(l)), /You/);
  go(cut, 'git commit -am "Remove a line"'); assert.match(trouble(), /amend/); assert.ok(!all(done()));
  go('git commit --amend -m "Stop discounting the east gate" -m "Its counter was replaced in October."', 'git push'); assert.equal(trouble(), ''); assert.ok(all(done())); assert.match(wrap(), /一查就知道/);
  const b = enter('why'); b.go(add, 'git commit -am "Update rules"', 'git push', 'git pull', ['rules.md', t => t.replace('\nDo not count anyone before 07:30.\n', '')], 'git commit -am "Remove old rule"'); assert.equal(b.world.told, false); assert.match(b.trouble(), /07:30 那行不能刪/);
  b.go('git revert --no-edit HEAD', cut, 'git commit -am "Drop the discount, the counter was replaced"', 'git push'); assert.ok(all(b.done()), String(b.done())); assert.match(b.wrap(), /沒寫原因/);
});

test('每一步都能跑：沒整理要 skip，整理過可以直接 bisect run', () => {
  const { go, done, world, trouble, wrap, w } = enter('steps');
  go('git push', 'git pull', 'git bisect start HEAD v1.0'); assert.equal(world.broken, 2);
  let skips = 0; for (let i = 0; i < 9 && !world.found; i++) { const r = go('python3 check.py'), bad = /ImportError/.test(r.out.join()); if (bad) skips++; go(`git bisect ${bad ? 'skip' : r.code ? 'bad' : 'good'}`); }
  assert.ok(skips > 0 && world.found); assert.equal(trouble(), '');
  go('git bisect reset', `git revert --no-edit ${world.culprit.sha}`, 'git push'); assert.ok(all(done())); assert.match(wrap(), /2 個跑不動/);
  const c = enter('steps'); c.go('git push', 'git pull', 'git bisect start HEAD v1.0', 'git bisect bad'); if (/ImportError/.test(c.go('python3 check.py').out.join())) { c.go('git bisect bad'); assert.match(c.trouble(), /跑不動的版本標成 bad/); }
  const b = enter('steps'); b.go(reply('git rebase -i origin/main', t => { const l = t.split('\n'); return [l[0], l[2].replace('pick', 'fixup'), l[1], ...l.slice(3)].join('\n'); }), 'git push'); assert.equal(b.world.broken, 0);
  b.go('git pull', 'git bisect start HEAD v1.0', 'git bisect run python3 check.py'); assert.ok(b.world.found); b.go('git bisect reset', `git revert --no-edit ${b.world.culprit.sha}`, 'git push'); assert.ok(all(b.done())); assert.match(b.wrap(), /bisect run/);
});

const FIX = [['hours.md', t => t.replace(/<{7}[^]*?>{7}.*\n/, 'East gate   08:00-17:00\n')], ['rules.md', t => t.replace(/<{7}[^]*?>{7}.*\n/, 'Count each person at most 2 times a day in each wing.\n')], ['gates.md', t => t.replace(/<{7}[^]*?>{7}.*\n/, '- North gate, floor 1\n- East gate, floor 1 (new wing)\n')]];
test('放了三週的 branch：每週合併，或最後一次解決', () => {
  const a = enter('weekly');
  for (const f of FIX) { a.go('git commit -am "Weekly work"', 'git fetch'); assert.equal(a.go('git merge origin/main').code, 1); a.go(f, `git add ${f[0]}`, 'git commit --no-edit', 'git push'); }
  assert.equal(a.world.week, 4); a.go('git switch main', 'git pull', 'git merge new-wing'); assert.equal(a.w.code, 0); a.go('git push'); assert.ok(all(a.done()), String(a.done())); assert.equal(a.trouble(), ''); assert.deepEqual(a.world.clash, [1, 1, 1]);
  const b = enter('weekly'); for (let i = 0; i < 3; i++) b.go('git commit -am "Weekly work"', 'git push'); b.go('git switch main', 'git pull'); assert.equal(b.go('git merge new-wing').code, 1); assert.deepEqual(b.world.clash, [3]);
  b.go(...FIX, 'git add .', 'git commit --no-edit', 'git push'); assert.ok(all(b.done())); assert.match(b.wrap(), /3 個檔案/);
  const c = enter('weekly'); c.go('git commit -am x', 'git merge origin/main'); c.go('git fetch', 'git merge origin/main', ['hours.md', t => t.replace(/<{7}.*\n([^]*?)={7}[^]*?>{7}.*\n/, '$1')], 'git add .', 'git commit --no-edit'); assert.match(c.trouble(), /08:00-17:00/);
});

test('這個數字是哪一版算的', () => {
  const sum = n => ['../visitor-log/summary/2026-10.md', () => `# October 2026\n\nVisitors: ${n}\n`];
  const push = ['cd ../visitor-log', 'git add .', 'git commit -m "Add October summary"', 'git push', 'cd ../visitor-count'];
  const { go, done, world, wrap, trouble } = enter('which'); assert.deepEqual(go('python3 count.py data/2026-10.csv').out, ['12']);
  go('git tag 2026-10', 'git push origin 2026-10', sum(12), ...push); assert.match(world.mark, /tag/); go('git pull'); assert.deepEqual(go('python3 count.py data/2026-10.csv').out, ['9']); assert.ok(!all(done()));
  go('git switch -c october 2026-10', 'python3 count.py data/2026-10.csv'); assert.equal(done()[0], true); assert.equal(go(`git cherry-pick -x ${world.repair.sha}`).code, 0); assert.deepEqual(go('python3 count.py data/2026-10.csv').out, ['11']); go('git push -u origin october'); assert.ok(all(done()), String(done())); assert.match(wrap(), /tag 2026-10/); assert.equal(trouble(), '');
  const b = enter('which'); b.go(sum(12), ...push); assert.equal(b.world.mark, ''); b.go('git pull', ['config.py', t => t.replace('LIMIT = 2', 'LIMIT = 3')], 'python3 count.py data/2026-10.csv'); assert.match(b.trouble(), /湊出/); assert.ok(b.done().every(x => !x));
  const old = b.go('git restore .', 'git log --oneline --before=2026-11-01').out[0].slice(0, 7); b.go(`git switch -c october ${old}`, 'python3 count.py data/2026-10.csv'); assert.equal(b.done()[0], true);
});
