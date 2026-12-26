// 官方用法要和真 git 一字不差，標示「這裡能用」的寫法要真的能用
const { test, assert, pair, Story, Git } = require('./helper.js');
const { USAGE, USE, manual } = globalThis.GitHelp, { World } = globalThis.Shell;
const enter = () => { const w = new World(Story.build(0).remotes); w.run(`git clone ${Story.URLS.report}`); w.run('cd dp-report'); return w; };

test('-h 和 git --help 的內容與真 git 相同', () => {
  const p = pair(0); p.both(`git clone ${Story.URLS.report}`); p.cd('dp-report');      // git diff -h 在 repo 外面會印另一種用法
  for (const c of Object.keys(USAGE)) if (c) p.both(`git ${c} -h`);
  p.both('git');
  assert.equal(enter().run('git --help').out.join('\n').split('\n\n【沙盒】')[0], USAGE['']);
});

test('每個指令都查得到，三種問法結果相同', () => {
  const w = enter();
  assert.deepEqual([...Object.keys(Git.commands), 'clone', 'init'].filter(c => !USAGE[c] || !USE[c]), []);
  for (const c of Object.keys(USE)) {
    const r = w.run(`git ${c} --help`);
    assert.equal(r.code, 0); assert.ok(r.out.at(-1).endsWith(manual(c)));
    assert.deepEqual(w.run(`git help ${c}`).out, r.out);
  }
  assert.equal(new World({}).run('git add --help').code, 0);      // 不在 repo 裡也能查
  assert.equal(w.run('git nope --help').code, 16);
  assert.match(w.run('git blame --help').out[0], /還不能用/);
});

const refused = line => /【沙盒】還沒支援/.test(enter().run(line).out.join('\n'));
test('標示能用的寫法不會被沙盒擋下', () => {
  for (const [c, list] of Object.entries(USE)) for (const u of list) {
    const line = `git ${c} ${u}`.replace('<數量>', '3').replace('A..B', 'HEAD~1..HEAD').replace(/<檔案>/g, 'README.md').replace(/<(版本|branch|壞的|好的)>/g, 'HEAD').replace('<指令>', 'python3 check.py').replace('<網址>', Story.URLS.log).replace(/<[^>]*>/g, 'x');
    if (c === 'clone' || c === 'init') continue;
    assert.ok(!refused(line), line);
  }
});
test('官方有、沙盒沒有的選項會說不支援，不會默默忽略', () => {
  const known = { commit: ['-a', '--all', '--message'], add: ['--force', '--update', '--all'], branch: ['--all', '--delete', '--list'], tag: ['--list', '--delete'], rebase: ['--interactive'] };      // 有短寫法的
  for (const c of Object.keys(Git.commands)) for (const [, o] of USAGE[c].matchAll(/^ {4}(?:-\w, )?(--[a-z][\w-]*)/gm)) {
    if (USE[c].some(u => u.includes(o)) || known[c]?.includes(o)) continue;
    const out = enter().run(`git ${c} ${o}`).out.join('\n');
    assert.match(out, /【沙盒】/, `git ${c} ${o}`);
  }
});
