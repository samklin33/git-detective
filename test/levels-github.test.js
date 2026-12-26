// 第六章：照提示做會結案；漏寫、寫錯、硬合併，都有人說話。
const { enter, all, none, test, assert } = require('./enter.js');
const hub = w => Object.values(w.remotes)[0].hub, item = (w, n) => hub(w).items.find(x => x.n === n), said = (it, by) => it.comments.filter(c => c.by === by).map(c => c.text);

test('把問題說清楚：漏掉的 Wen 會問，補在留言裡也算', () => {
  const { go, done, w, world, wrap } = enter('report'), sha = world.count.at(-1).sha.slice(0, 7);
  assert.ok(none(done())); assert.match(go('gh issue view 5 --comments').out.join('\n'), /哪個月/);
  assert.equal(go('python3 count.py data/2026-11.csv').out[0], '10');
  assert.equal(go('gh issue create -t "November is wrong" -b "The number is not right."').code, 0); assert.deepEqual(done(), [true, false]);
  assert.match(said(item(w, 7), 'wen')[0], /哪一版.*什麼指令.*資料檔.*多少.*應該/);
  go(`gh issue comment 7 -b "${sha}, python3 count.py data/2026-11.csv prints 10"`); assert.match(said(item(w, 7), 'wen')[1], /應該是多少/); assert.doesNotMatch(said(item(w, 7), 'wen')[1], /哪一版/);
  go('gh issue comment 7 -b "Mina counted 8 on paper"'); assert.ok(all(done())); assert.match(wrap(), /追問了 2 次/);
  const b = enter('report'), n = b.world.count.at(-1).sha.slice(0, 7);
  b.go(`gh issue create -t "November counts 10, not 8" -b "At ${n}, python3 count.py data/2026-11.csv prints 10. Paper says 8."`); assert.ok(all(b.done())); assert.match(b.wrap(), /一次就重現/);
});

const upper = ['count.py', t => t.replace('key = (day, card)', 'key = (day, card.upper())')];
test('第一個 PR：main 有保護；理由和 issue 都要寫；合併時 issue 自動關閉', () => {
  const { go, done, w, wrap } = enter('pr');
  go(upper, 'git commit -am "Ignore case"'); const no = go('git push'); assert.equal(no.code, 1); assert.match(no.out.join('\n'), /GH006/);
  go('git switch -c same-card', 'git push -u origin same-card'); go('gh pr create -t "Ignore case" -b ""'); assert.deepEqual(done(), [true, false, false]); assert.match(said(item(w, 8), 'wen')[0], /哪一個 issue/);
  go('gh pr edit 8 -b "Closes #7"'); assert.match(said(item(w, 8), 'wen')[1], /為什麼要改/); assert.equal(item(w, 7).state, 'OPEN');
  go('gh pr edit 8 -b "The east gate writes lower case card numbers. Closes #7"'); assert.ok(all(done()), String(done())); assert.equal(item(w, 7).state, 'CLOSED'); assert.match(wrap(), /來回了 2 次/);
  const b = enter('pr'); b.go('git switch -c fix', ['data/2026-11.csv', t => t.replaceAll(',a1,', ',A1,').replaceAll(',b2,', ',B2,')], 'git commit -am "Fix data"', 'git push -u origin fix', 'gh pr create -t "Fix data" -b "Wrong case in the file. Closes #7"'); assert.match(said(item(b.w, 8), 'wen')[0], /原始記錄/); assert.ok(!all(b.done()));
  const c = enter('pr'); c.go('git switch -c same-card', upper, 'git commit -am "Treat a1 and A1 as the same card"', 'git push -u origin same-card', 'gh pr create -t "Treat a1 and A1 as the same card" -b "The east gate writes card numbers in lower case. Closes #7"'); assert.ok(all(c.done())); assert.match(c.wrap(), /一次就合併/);
});

test('太大的 PR：拆成兩個，各自核准', () => {
  const { go, done, w, trouble } = enter('small');
  const log = go('git log --oneline main..november').out.map(l => l.split(' ')[0]).reverse(); assert.equal(log.length, 4); assert.ok(none(done()));
  go('git switch -c docs main', `git cherry-pick ${log[0]} ${log[2]}`, 'git push -u origin docs', 'gh pr create --fill'); assert.equal(w.code, 0); assert.match(said(item(w, 10), 'wen')[0], /兩分鐘/);
  go('git switch -c per-gate main', `git cherry-pick ${log[1]} ${log[3]}`, 'git push -u origin per-gate', 'gh pr create --fill'); assert.match(trouble(), /#9 還開著/); assert.ok(!all(done()));
  go('gh pr close 9 -c "Split in two"'); assert.ok(all(done()), String(done())); assert.equal(trouble(), '');
  // 只搬測試、不搬函式，檢查不會過
  const b = enter('small'), l = b.go('git log --oneline main..november').out.map(x => x.split(' ')[0]).reverse();
  b.go('git switch -c only-test main', `git cherry-pick ${l[3]}`, 'git push -u origin only-test', 'gh pr create --fill'); assert.match(said(item(b.w, 10), 'wen')[0], /檢查沒過/);
  b.go('gh pr close 9', 'gh pr close 10'); assert.ok(!b.done()[0]);
});

test('換你審查：要真的跑過，說得出哪裡錯', () => {
  const { go, done, w, trouble } = enter('review');
  assert.equal(go('gh pr checks 12').code, 0); go('gh pr checkout 12'); assert.equal(go('python3 count.py data/2026-11.csv').out[0], '7'); assert.deepEqual(done(), [true, false, false]);
  go('gh pr review 12 --request-changes -b "This is wrong"'); assert.match(said(item(w, 12), 'ray')[0], /例子/); assert.equal(done()[1], false);
  go('gh pr review 12 --request-changes -b "November gives 7, main gives 8. The key lost the day."'); assert.equal(done()[1], true);
  assert.equal(go('gh pr checkout 12').code, 0); assert.equal(go('python3 count.py data/2026-11.csv').out[0], '8'); assert.equal(go('python3 test.py').code, 0); go('gh pr review 12 --approve'); assert.ok(all(done()), String(done())); assert.equal(trouble(), '');
  const b = enter('review'); b.go('gh pr review 12 --approve'); assert.match(b.trouble(), /從 8 變成 7/); assert.ok(none(b.done()));
  b.go('gh pr review 12 --request-changes -b "Limit must be per day"', 'gh pr review 12 --approve'); assert.match(b.trouble(), /還沒有在那一版上跑過/); b.go('gh pr checkout 12', 'python3 count.py data/2026-11.csv'); assert.ok(b.done()[2]);
});

test('檢查沒過：測的是合併後的樣子；三種合併方式', () => {
  for (const [how, re] of [['squash', /用 squash/], ['merge', /用 merge/], ['rebase', /用 rebase/]]) {
    const { go, done, wrap, w, world } = enter('checks');
    assert.equal(go('python3 test.py').code, 0); assert.equal(go('gh pr checks 14').code, 1); assert.equal(go(`gh pr merge 14 --${how}`).code, 1);
    const id = go('gh run list').out.join('\n').match(/\b\d{8,}\b/)[0]; assert.match(go(`gh run view ${id} --log-failed`).out.join('\n'), /NameError: name 'SKIP' is not defined/);
    go('git fetch'); assert.equal(go('git merge origin/main').code, 0); assert.equal(go('python3 test.py').code, 1);
    go(['count.py', t => t.replaceAll('SKIP', 'IGNORE')], 'git commit -am "Use IGNORE in busiest"', 'git push'); assert.equal(go('gh pr checks 14').code, 0); assert.deepEqual(done(), [true, true, false]);
    assert.equal(go(`gh pr merge 14 --${how} -d`).code, 0, how); assert.ok(all(done()), String(done())); assert.match(wrap(), re); assert.equal(item(w, 14).state, 'MERGED'); assert.equal(world.pr.how, how);
  }
  const b = enter('checks'); assert.equal(b.go('gh pr merge 14 --squash --admin').code, 0); assert.match(b.trouble(), /跳過了檢查/); assert.ok(!all(b.done()));
  b.go('git switch main', 'git pull', 'git switch -c repair', ['count.py', t => t.replaceAll('SKIP', 'IGNORE')], 'git commit -am "Use IGNORE"', 'git push -u origin repair', 'gh pr create --fill'); assert.equal(b.w.code, 0);
});

const blank = ['count.py', t => t.replace('        day, gate,', '        if not line.strip():\n            continue\n        day, gate,')];
const extra = ['test.py', t => t.replace('from count import total', 'from count import read, total').replace('    check("delivery", ', '    check("blank line", total(read("data/2026-12.csv")), 5),\n    check("delivery", ')];
test('專案交給你：有沒有補測試，三個月後不一樣', () => {
  const steps = ['gh issue create -t "December crashes" -b "python3 count.py data/2026-12.csv stops with ValueError"', 'git switch -c blank-line', blank];
  const { go, done, w, world, wrap, trouble } = enter('owner'); go(...steps, 'git commit -am "Skip blank lines"', 'git push -u origin blank-line', 'gh pr create -t "Skip blank lines" -b "The gate system leaves one after a restart."'); assert.match(said(item(w, 21), 'wen')[0], /哪個 issue/);
  assert.equal(go('gh pr merge 21 --squash').code, 1); go('gh pr edit 21 -b "The gate system leaves one after a restart. Closes #20"', 'gh pr merge 21 --squash -d'); assert.ok(world.later); assert.equal(world.caught, false); assert.equal(item(w, 20).state, 'CLOSED');
  assert.match(go('gh pr list').out.join('\n'), /Simplify count\.py/); assert.match(go(`gh pr diff ${world.ray.n}`).out.join('\n'), /-\s+if not line\.strip/);
  go('git switch main', 'git pull'); assert.match(go('git blame count.py').out.find(l => /line\.strip\(\):/.test(l)), /You/); assert.match(go('gh pr list -s all').out.join('\n'), /#21/);
  go(`gh pr review ${world.ray.n} --request-changes -b "Please keep it"`); assert.deepEqual(done(), [true, false]); go(`gh pr comment ${world.ray.n} -b "See #20 and #21"`); assert.ok(all(done())); assert.match(wrap(), /沒有擋下來/);
  const b = enter('owner'); b.go(...steps, extra, 'python3 test.py'); assert.equal(b.w.code, 0); b.go('git add count.py test.py', 'git commit -m "Skip blank lines"', 'git push -u origin blank-line', 'gh pr create -t "Skip blank lines" -b "Left after a restart. Fixes #20"', 'gh pr merge 21 --merge -d'); assert.equal(b.world.caught, true); assert.equal(b.go(`gh pr checks ${b.world.ray.n}`).code, 1);
  b.go(`gh pr close ${b.world.ray.n} -c "The reason is in #20"`); assert.ok(all(b.done())); assert.match(b.wrap(), /變紅/);
  const c = enter('owner'); c.go(...steps, 'git commit -am x', 'git push -u origin blank-line', 'gh pr create -t x -b "Fixes #20"', 'gh pr merge 21 --squash', `gh pr review ${22} --approve`, 'gh pr merge 22 --squash'); assert.match(c.trouble(), /又跑不出來/); assert.ok(!all(c.done()));
});
