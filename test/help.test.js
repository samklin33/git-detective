// 官方用法要和真 git 一字不差，標示「這裡能用」的寫法要真的能用
const { test, assert, pair, Story, Git } = require('./helper.js');
const { USE, manual } = globalThis.GitHelp, { GIT: USAGE, ABOUT, ALL, GUIDES, TOPICS } = globalThis.Usage, { World } = globalThis.Shell;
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
  // git help -a 列出的每一個都有內容和手冊連結；不能執行的會直說
  for (const c of [...Object.keys(ABOUT), ...Object.keys(GUIDES)]) {
    const r = w.run(`git ${c in ABOUT ? `${c} --help` : `help ${c}`}`), text = r.out.join('\n');
    assert.equal(r.code, 0, c); assert.ok(r.out.at(-1).endsWith(manual(c)), c); assert.ok(text.includes(ABOUT[c] || GUIDES[c]), c);
    assert.equal(/不能執行/.test(text), !USE[c] && c in ABOUT && c !== 'help', c);
    if (!USE[c] && USAGE[c] && c !== 'help') assert.match(w.run(`git ${c}`).out[0], /不能執行/);
  }
  assert.ok(w.run('git help -a').out.join('\n').startsWith(ALL)); assert.equal(w.run('git help -g').out.join('\n'), TOPICS);
});

const refused = line => /【沙盒】還沒支援/.test(enter().run(line).out.join('\n'));
test('標示能用的寫法不會被沙盒擋下', () => {
  for (const [c, list] of Object.entries(USE)) for (const u of list) {
    const line = `git ${c} ${u}`.replace('<數量>', '3').replace('<日期>', '2020-01-01').replace('<格式>', '%h').replace('<文字> <版本>', 'x HEAD').replace(/<合併的版本>/, 'HEAD').replace('A..B', 'HEAD~1..HEAD').replace(/<檔案>/g, 'README.md').replace(/<(版本|branch|壞的|好的)>/g, 'HEAD').replace('<指令>', 'python3 check.py').replace('<網址>', Story.URLS.log).replace(/<[^>]*>/g, 'x');
    if (c === 'clone' || c === 'init') continue;
    assert.ok(!refused(line), line);
  }
});
test('官方有、沙盒沒有的選項會說不支援，不會默默忽略', () => {
  const known = { commit: ['-a', '--all', '--message'], add: ['--force', '--update', '--all'], branch: ['--all', '--delete', '--list', '--remotes', '--move', '--set-upstream-to', '--verbose'], tag: ['--list', '--delete', '--annotate', '--message', '--force'], rebase: ['--interactive'], mv: ['--verbose', '--dry-run', '--force'], clean: ['--force', '--dry-run', '--quiet'],
    'cherry-pick': ['--mainline'], revert: ['--mainline'], fetch: ['--tags'], shortlog: ['--numbered', '--summary', '--email'], blame: ['--show-email'], status: ['--short', '--branch'] };      // 有短寫法的
  for (const c of Object.keys(Git.commands)) for (const [, o] of USAGE[c].matchAll(/^ {4}(?:-\w, )?(--[a-z][\w-]*)/gm)) {
    if (USE[c].some(u => u.includes(o)) || known[c]?.includes(o)) continue;
    const out = enter().run(`git ${c} ${o}`).out.join('\n');
    assert.match(out, /【沙盒】/, `git ${c} ${o}`);
  }
});
