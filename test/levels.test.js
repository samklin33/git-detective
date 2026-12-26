// 照著每一關的提示做，應該能破案；第一版的存檔也要能重播。
const { test, assert, Story } = require('./helper.js');
const { World } = globalThis.Shell;

function enter(id) {
  const l = Story.LEVELS.find(x => x.id === id), world = Story.build(0, { early: l.early }), w = new World(world.remotes);
  l.setup.forEach(c => assert.equal(w.run(c).code, 0, c));
  l.prepare?.(w);
  return { l, world, w };
}

test('關卡順序跟著學 git 的進度', () => assert.deepEqual(Story.LEVELS.map(l => l.id), ['trace', 'desk', 'lineup', 'box']));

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
  const { l, world, w } = enter('desk');
  const done = () => l.goals(world, w).map(g => g.done);
  assert.deepEqual(done(), [false, false, false]);
  assert.equal(w.run('git checkout v1.0').code, 1);
  w.run('python3 check.py'); assert.deepEqual(done(), [false, false, false]);
  w.run('git worktree add ../old v1.0'); assert.deepEqual(done(), [true, false, false]);
  w.run('cd ../old'); assert.equal(w.run('python3 check.py').code, 0); assert.deepEqual(done(), [true, true, false]);
  assert.equal(w.run('git worktree remove ../old').code, 1);
  w.run('cd ../noisebox'); w.run('git worktree remove ../old'); assert.deepEqual(done(), [true, true, true]);
  assert.match(w.run('git diff').out.join('\n'), /\+EPSILON = 0\.5/);
});

test('兩個現場：重新 clone 一份不算', () => {
  const { l, world, w } = enter('desk');
  for (const c of [`git clone ${Story.URLS.noisebox} ../copy`, 'cd ~', `git clone ${Story.URLS.noisebox} copy`, 'cd copy', 'git checkout v1.0', 'python3 check.py']) w.run(c);
  assert.equal(w.noise, 0.5);
  assert.ok(l.goals(world, w).every(g => !g.done));
});

test('四十個嫌疑人：剛好 40 個，bisect run 找得到', () => {
  const { l, world, w } = enter('lineup');
  assert.equal(w.run('git log --oneline v1.0..HEAD').out.length, 40);
  w.run('git bisect start HEAD v1.0'); w.run('git bisect run python3 check.py');
  assert.ok(l.judge(w.repoAt(w.cwd).bisect.found.sha, world).ok);
});

test('空的證物箱：報表記的版本在兇手之後，也不是最新版', () => {
  const { l, world, w } = enter('box');
  for (const c of [l.start, 'cd dp-report', 'git submodule update --init']) assert.equal(w.run(c).code, 0);
  const sha = w.run('git submodule status').out[0].trim().split(' ')[0];
  assert.ok(l.judge(sha, world).ok);
  assert.ok(world.box.indexOf(world.pinned) > world.box.indexOf(world.target));
  assert.notEqual(world.pinned, world.box.at(-1));
});

test('第一版存檔的 commit 編號不變', () => {
  const w = Story.build(0, { firstVersion: true });
  assert.equal(w.pinned.sha.slice(0, 7), '0671cb0');
  assert.equal(w.target.sha.slice(0, 7), '270a533');
});
