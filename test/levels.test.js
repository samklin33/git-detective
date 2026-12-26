// 照著每一關的提示做，應該能結案；走錯路要有說明；舊存檔要能重播。
const { test, assert, Story } = require('./helper.js');
const { World, HOME } = globalThis.Shell, { LEVELS, CHAPTERS } = globalThis.Levels;

function enter(id, round = 0) {
  const l = LEVELS.find(x => x.id === id), world = l.make(round), w = new World(world.remotes);
  l.setup.forEach(c => assert.equal(w.run(c).code, 0, c));
  l.prepare?.(w, world);
  // 每一步都順便確認判定和旁白不會出錯
  const go = (...lines) => { let r; for (const c of lines) {
    if (Array.isArray(c)) { const p = w.resolve(c[0]); w.save(p, c[1](w.stat(p)?.file || '')); r = { out: [], code: 0 }; } else { r = w.run(c); if (r.ask && c.todo) r = w.answer(c.todo(r.ask.text)); }
    l.goals?.(world, w); l.trouble?.(world, w); if (typeof c === 'string') l.tell?.(c, r, w, world);
  } return r; };
  const done = () => l.goals(world, w).map(g => g.done);
  const trouble = () => l.trouble?.(world, w) || '';
  return { l, world, w, go, done, trouble };
}
const all = d => d.every(Boolean), none = d => d.every(x => !x);

test('關卡齊全，順序由淺入深，欄位完整', () => {
  assert.deepEqual(LEVELS.map(l => l.id), CHAPTERS.flatMap(c => c.levels));
  assert.equal(LEVELS.length, 15);
  for (const l of LEVELS) {
    assert.equal(l.hints.length, 3, l.id);
    for (const k of ['name', 'learn', 'task', 'wrap', 'start']) assert.ok(l[k], `${l.id} 缺 ${k}`);
    assert.ok(l.judge || l.goals, l.id);
    for (const q of l.quiz?.items || []) assert.ok(q.a[q.ok] && q.why, l.id);
    const { done, trouble } = enter(l.id);
    if (l.goals) assert.ok(!all(done()), `${l.id} 一開始不該過關`);
    assert.equal(trouble(), '', `${l.id} 一開始不該有狀況`);
  }
});

test('第一天上班', () => {
  const { go, done } = enter('first');
  go('git status', ['gates.md', t => t + '- South gate\n']); assert.deepEqual(done(), [true, false, false]);
  go('git add gates.md', 'git commit -m "Add south gate"'); assert.ok(all(done()));
  const b = enter('first'); b.go(['gates.md', t => t + '- South gate\n'], 'git add .'); assert.match(b.trouble(), /restore --staged/);
  b.go('git commit -m x'); assert.match(b.trouble(), /rm --cached/); assert.ok(!all(b.done()));
  b.go('git rm --cached todo.txt', 'git commit -m y'); assert.ok(all(b.done())); assert.equal(b.trouble(), '');
});

test('不該進來的檔案', () => {
  const { go, done } = enter('ignore');
  go('git restore --staged raw', 'echo "raw/" >> .gitignore', 'git add .gitignore summary', 'git commit -m "Add September summary"'); assert.ok(all(done()));
  const b = enter('ignore'); b.go('git commit -m oops'); assert.match(b.trouble(), /amend/);
  b.go('git rm -r --cached raw', 'echo raw/ > .gitignore', 'git add .gitignore', 'git commit --amend --no-edit'); assert.ok(all(b.done())); assert.equal(b.trouble(), '');
  const c = enter('ignore'); c.go('git commit -m oops', 'git rm -r --cached raw', 'git commit -m fix'); assert.match(c.trouble(), /比較早/); assert.ok(!all(c.done()));
  const d = enter('ignore'); d.go('git rm -rf raw'.replace('-rf', '-r -f')); assert.match(d.trouble(), /消失/);
});

test('東門幾點關', () => {
  const { l, world, go } = enter('history');
  const out = go('git log --oneline -- hours.md').out; assert.equal(out.length, 3);
  assert.ok(l.judge(out[1].slice(0, 7), world).ok);
  for (const i of [0, 2]) assert.ok(l.judge(out[i].slice(0, 7), world).msg);
  assert.match(l.judge(world.log[0].sha, world).msg, /沒有動到/);
  assert.match(go('git show ' + out[1].slice(0, 7)).out.join('\n'), /-East gate   09:00-18:00[^]*\+East gate    09:00-13:00/);
});

test('三種反悔', () => {
  const { world, go, done, trouble } = enter('undo');
  go('git restore rules.md'); assert.deepEqual(done(), [true, false, false]);
  go('git commit --amend -m "Link hours from README"'); assert.deepEqual(done(), [true, true, false]);
  assert.equal(go(`git revert --no-edit ${world.slip.sha}`).code, 0); assert.ok(all(done())); assert.equal(trouble(), '');
  const b = enter('undo'); b.go(`git revert --no-edit ${b.world.slip.sha}`); assert.match(b.trouble(), /不是最後一個/);
  const c = enter('undo'); c.go('git reset --hard HEAD~3'); assert.match(c.trouble(), /reflog/);
});

test('西門蓋不蓋', () => {
  const { go, done } = enter('fork');
  go('git switch -c west-gate', ['gates.md', t => t + '- West gate\n'], 'git commit -am "Add west gate"'); assert.deepEqual(done(), [true, false, false]);
  go('git switch main', ['README.md', t => t.replace('5501', '5507')], 'git commit -am "Fix phone"'); assert.deepEqual(done(), [true, true, false]);
  assert.equal(go('git merge west-gate --no-edit').code, 0); assert.ok(all(done()));
  go('git branch -d west-gate'); assert.ok(all(done()));
  const b = enter('fork'); b.go(['gates.md', t => t + '- West gate\n'], 'git commit -am x'); assert.match(b.trouble(), /主任/);
});

test('兩個版本的規則', () => {
  const fix = ['rules.md', t => t.replace(/<<<<<<<[^]*>>>>>>> wen-rules\n/, 'Count each person at most 2 times a day, staff excluded.\n')];
  const { go, done, trouble } = enter('clash');
  assert.equal(go('git merge wen-rules').code, 1); assert.deepEqual(done(), [true, false, false]);
  go(fix, 'git add rules.md', 'git commit --no-edit'); assert.ok(all(done())); assert.equal(trouble(), '');
  const b = enter('clash'); b.go('git merge wen-rules', 'git add .', 'git commit --no-edit'); assert.match(b.trouble(), /標記/); assert.ok(!all(b.done()));
  b.go(fix, 'git commit -am fix'); assert.ok(all(b.done()));
  const c = enter('clash'); c.go('git rebase wen-rules'); c.go('git rebase --abort'); assert.ok(none(c.done()));
});

test('推不上去：rebase、merge 都行，強制推送不行', () => {
  const a = enter('sync'); assert.match(a.go('git push').out.join(), /fetch first/); a.go('git pull --rebase', 'git push'); assert.ok(all(a.done()));
  const b = enter('sync'); b.go('git fetch'); assert.deepEqual(b.done(), [true, false, false]); b.go('git merge origin/main', 'git push'); assert.ok(all(b.done()));
  const c = enter('sync'); c.go('git push --force'); assert.match(c.trouble(), /Mina/); assert.ok(!c.done()[2]);
});

test('做到一半被叫走', () => {
  const { go, done, trouble } = enter('shelve');
  assert.equal(go('git switch main').code, 1);
  go('git stash', 'git switch main'); assert.equal(trouble(), '');
  go(['hours.md', t => t.replace(/(East gate\s+09:00-)18:00/, '$116:00')], 'git commit -am "Close east gate at 16:00"'); assert.deepEqual(done(), [true, false, false]);
  go('git switch autumn-rules', 'git stash apply'); assert.deepEqual(done(), [true, true, false]);
  go('git stash drop'); assert.ok(all(done()));
  const b = enter('shelve'); b.go('git commit -am wip'); assert.match(b.trouble(), /reset/); b.go('git reset HEAD~1'); assert.equal(b.trouble(), '');
  const c = enter('shelve'); c.go('git restore rules.md'); assert.match(c.trouble(), /不見/);
});

test('消失的那一行：訊息看不出來，-S 找得到', () => {
  const { l, world, w } = enter('trace');
  assert.ok(!w.run('git log').out.some(x => /debug/i.test(x)));
  assert.equal(w.run('grep DEBUG noise.py').code, 1);
  const out = w.run('git log -S DEBUG --oneline').out;
  assert.equal(out.length, 2);
  assert.ok(l.judge(out[0].slice(0, 7), world).ok);
  assert.match(l.judge(out[1].slice(0, 7), world).msg, /加上開關/);
  assert.ok(l.judge(world.target.sha, world).msg);
});

test('兩個現場：做到三件事才算，手上的修改不會丟', () => {
  const { w, done } = enter('desk');
  assert.ok(none(done()));
  assert.equal(w.run('git checkout v1.0').code, 1);
  w.run('python3 check.py'); assert.ok(none(done()));
  w.run('git worktree add ../old v1.0'); assert.deepEqual(done(), [true, false, false]);
  w.run('cd ../old'); assert.equal(w.run('python3 check.py').code, 0); assert.deepEqual(done(), [true, true, false]);
  assert.equal(w.run('git worktree remove ../old').code, 1);
  w.run('cd ../noisebox'); w.run('git worktree remove ../old'); assert.ok(all(done()));
  assert.match(w.run('git diff').out.join('\n'), /\+EPSILON = 0\.5/);
  const b = enter('desk');
  for (const c of [`git clone ${Story.URLS.noisebox} ../copy`, 'cd ~', `git clone ${Story.URLS.noisebox} copy`, 'cd copy', 'git checkout v1.0', 'python3 check.py']) b.w.run(c);
  assert.equal(b.w.noise, 0.5); assert.ok(none(b.done()), '重新 clone 一份不算');
});

test('四十個嫌疑人：剛好 40 個，bisect run 找得到', () => {
  const { l, world, w } = enter('lineup');
  assert.equal(w.run('git log --oneline v1.0..HEAD').out.length, 40);
  w.run('git bisect start HEAD v1.0'); w.run('git bisect run python3 check.py');
  assert.ok(l.judge(w.repoAt(w.cwd).bisect.found.sha, world).ok);
});

test('消失的報告', () => {
  const { world, w, go, done, trouble } = enter('rescue');
  assert.equal(w.run('cat incident.md').code, 1);
  const line = go('git reflog').out.find(l => /commit: List next steps/.test(l)); assert.ok(line);
  go(`git reset --hard ${line.slice(0, 7)}`); assert.ok(all(done()));
  const b = enter('rescue'); b.go('git reset --hard HEAD@{1}'); assert.match(b.trouble(), /亂試/); b.go('git reset --hard HEAD~1'); assert.ok(all(b.done()));
  const c = enter('rescue'); c.go('git branch keep HEAD@{2}'); assert.deepEqual(c.done(), [true, false]); c.go('git merge keep'); assert.ok(all(c.done()));
  assert.ok(world.report3 && trouble() === '');
});

test('交出去之前', () => {
  const fold = t => t.replace(/pick (\w+ (?:wip|oops))/g, 'fixup $1');
  for (const pickFirst of [true, false]) {
    const { l, world, w, go, done, trouble } = enter('tidy');
    const pick = () => assert.equal(go(`git cherry-pick ${world.pick.sha.slice(0, 7)}`).code, 0);
    if (pickFirst) pick();
    const r = w.run('git rebase -i main'); assert.ok(r.ask); assert.equal(w.answer(fold(r.ask.text)).code, 0);
    if (!pickFirst) pick();
    assert.ok(all(done())); assert.equal(trouble(), '');
    assert.equal(w.run('git log --oneline main..guard').out.length, 3);
    l.tell('git rebase -i main', { code: 0, out: [] }, w, world);
  }
  const b = enter('tidy'), r = b.w.run('git rebase -i main'); b.w.answer(r.ask.text.replace(/pick \w+ (wip|oops)\n/g, ''));
  assert.match(b.trouble(), /fixup/); b.go('git reset --hard ORIG_HEAD'); assert.equal(b.trouble(), '');
  const c = enter('tidy'); c.go('git merge wen-draft --no-edit'); assert.match(c.trouble(), /dashboard/); c.go('git reset --hard ORIG_HEAD'); assert.equal(c.trouble(), '');
});

test('空的證物箱：報表記的版本在兇手之後，也不是最新版', () => {
  const { l, world, w } = enter('box');
  for (const c of [l.start, 'cd dp-report', 'git submodule update --init']) assert.equal(w.run(c).code, 0);
  const sha = w.run('git submodule status').out[0].trim().split(' ')[0];
  assert.ok(l.judge(sha, world).ok);
  assert.ok(world.box.indexOf(world.pinned) > world.box.indexOf(world.target));
  assert.notEqual(world.pinned, world.box.at(-1));
});

test('真正的修好', () => {
  const fix = ['config.py', t => t.replace('1 // CLIP', '1 / CLIP')];
  const { go, done, trouble } = enter('ship');
  assert.match(go('python3 report.py').out.join(), /raw numbers/);
  go('cd vendor/noisebox', 'git switch main', fix, 'git commit -am "Bring noise back"'); assert.deepEqual(done(), [true, false, false]);
  go('git push'); assert.deepEqual(done(), [true, true, false]);
  go('cd ../..', 'git add vendor/noisebox', 'git commit -m "Use fixed noisebox"'); assert.ok(!all(done()));
  go('git push'); assert.ok(all(done())); assert.equal(trouble(), ''); assert.equal(go('python3 report.py').code, 0);
  const b = enter('ship'); b.go('cd vendor/noisebox', 'git switch main', fix, 'git commit -am x', 'cd ../..', 'git commit -am y', 'git push'); assert.match(b.trouble(), /Mina/); assert.ok(!b.done()[2]);
  b.go('cd vendor/noisebox', 'git push'); assert.ok(all(b.done())); assert.equal(b.trouble(), '');
  const c = enter('ship'); c.go('cd vendor/noisebox', fix, 'git commit -am x'); assert.match(c.trouble(), /git switch -c fix/);
  c.go('git switch -c fix'); assert.equal(c.trouble(), ''); c.go('git switch main', 'git merge fix --no-edit', 'git push', 'cd ../..', 'git commit -am y', 'git push'); assert.ok(all(c.done()));
});

test('重播同一串指令，commit 編號一樣', () => {
  const run = () => { const { w, go } = enter('fork'); go('git switch -c a', ['gates.md', t => t + 'x\n'], 'git commit -am a', 'git stash', 'git revert --no-edit HEAD'); return w.run('git rev-parse HEAD').out[0]; };
  assert.equal(run(), run());
});

test('編輯器開不了的地方會說明，不會當掉', () => {
  const { w } = enter('first');
  for (const c of ['edit', 'edit summary', 'edit ~/x.txt', 'edit .git/config', 'echo hi > summary', 'echo hi >', 'git rebase -i', 'git commit', 'rm -rf .git', 'rm -r ../visitor-log', 'cat < x', 'git stash pop 9', 'git commit -m', 'git log -S']) assert.notEqual(w.run(c).code, 0, c);
  assert.equal(w.run('edit new/a.txt').open.text, ''); assert.equal(w.stat(`${HOME}/visitor-log/new/a.txt`), null);
});

test('第一版存檔的 commit 編號不變', () => {
  const w = Story.build(0, { firstVersion: true });
  assert.equal(w.pinned.sha.slice(0, 7), '0671cb0');
  assert.equal(w.target.sha.slice(0, 7), '270a533');
});
