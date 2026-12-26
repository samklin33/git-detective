// 模擬的 gh：說明頁、issue、PR、審查、檢查、合併。真的 gh 要連網登入，這裡只能照它的原始碼確認行為。
const { enter, test, assert } = require('./enter.js');
const Usage = globalThis.Usage;
const hub = w => Object.values(w.remotes)[0].hub, item = (w, n) => hub(w).items.find(x => x.n === n), text = r => r.out.join('\n');

test('每一頁 --help 都讀得到，三種問法相同', () => {
  const { w } = enter('report');
  for (const name of Object.keys(Usage.GH)) {
    const a = w.run(`gh ${name} --help`.replace('  ', ' ')), b = w.run(`gh help ${name}`.trim());
    assert.equal(a.code, 0, name); assert.deepEqual(a.out, b.out, name); assert.ok(text(a).startsWith(Usage.GH[name].split('\n')[0]), name); assert.match(a.out.at(-1), /^官方手冊：https:\/\/cli\.github\.com\/manual\//);
  }
  assert.match(text(w.run('gh pr')), /Work with GitHub pull requests/); assert.match(text(w.run('gh --version')), /2\.89\.0/);
  for (const c of ['gh nope', 'gh pr nope', 'gh pr list --nope']) assert.equal(w.run(c).code, 1, c);
  const real = w.run('gh codespace list'); assert.equal(real.code, 1); assert.match(text(real), /沙盒/);
});

test('說明頁【沙盒】那一行列出的寫法都真的能用', () => {
  const sub = { '<編號>': { issue: '7', pr: '9', run: null }, 內容: '"some text"', 標題: '"a title"' };
  for (const [name, use] of Object.entries(globalThis.Gh.USE)) for (const say of use.say) {
    const { w } = enter(name.startsWith('issue') ? 'pr' : 'small'), run = String(hub(w).runs[0]?.id || '');
    const line = `gh ${name} ${say}`.replaceAll('<編號>', sub['<編號>'][name.split(' ')[0]] ?? run).replaceAll('內容', sub.內容).replaceAll('標題', sub.標題).split('順便')[0].trim();
    let r; assert.doesNotThrow(() => { r = w.run(line); }, line); assert.doesNotMatch(text(r), /unknown flag|unknown command|還沒支援/, line);
  }
});

test('issue：建立、列表、留言、修改、關閉、重開', () => {
  const { w } = enter('report'), go = c => w.run(c);
  let r = go('gh issue create'); assert.ok(r.ask && r.ask.note); r = w.answer('Wrong total\n\nSteps here\nsecond line\n'); assert.equal(r.code, 0); assert.match(text(r), /issues\/7/); assert.equal(item(w, 7).title, 'Wrong total'); assert.equal(item(w, 7).body, 'Steps here\nsecond line');
  go('gh issue create'); assert.equal(w.answer('\n\n').code, 1); assert.equal(hub(w).items.length, 4);
  assert.ok(go('gh issue create -t only').ask); w.cancel?.(); assert.match(text(go('gh issue list')), /#7 +Wrong total/);
  assert.match(text(go('gh issue list -S wrong')) + text(go('gh issue list --label docs')), /#6/);
  go('gh issue comment 7 -b "more"'); assert.match(text(go('gh issue view 7 --comments')), /more/); go('gh issue edit 7 -t "Better title"'); assert.match(text(go('gh issue view 7')), /Better title/);
  assert.match(text(go('gh issue close 7 -c "done"')), /Closed issue/); assert.doesNotMatch(text(go('gh issue list')), /#7/); assert.match(text(go('gh issue list -s closed')), /#7/); assert.match(text(go('gh issue reopen 7')), /Reopened issue/);
  assert.equal(go('gh issue view 99').code, 1); assert.equal(go('gh issue view 7').code, 0);
});

test('PR：不能從 main 開、branch 要先推、不能重複開、合併之後 branch 跟著刪', () => {
  const { w } = enter('checks'), go = c => w.run(c), edit = (f, t) => w.save(w.resolve(f), t(w.stat(w.resolve(f)).file));
  go('git switch main'); go('git pull'); assert.equal(go('gh pr create -t x -b y').code, 1); go('git switch -c docs'); assert.equal(go('gh pr create -t x -b y').code, 1);
  edit('README.md', t => `${t}\nMore.\n`); go('git commit -am "Explain more"'); assert.equal(go('gh pr create -t x -b y').code, 1); assert.match(text(go('git push -u origin docs')), /pull request/i);
  assert.equal(go('gh pr create --fill --draft').code, 0); assert.equal(item(w, 15).title, 'Explain more'); assert.equal(go('gh pr create --fill').code, 1); assert.equal(go('gh pr checks').code, 0);
  assert.equal(go('gh pr merge 15 --merge').code, 1); go('gh pr ready 15'); assert.equal(item(w, 15).draft, false); assert.equal(go('gh pr review 15 --approve').code, 1);
  assert.equal(go('gh pr merge 15 --squash --admin -d').code, 0); assert.equal(item(w, 15).state, 'MERGED'); assert.ok(!Object.values(w.remotes)[0].branches.docs); assert.equal(w.repos.get(w.cwd).head.branch, 'main');
  assert.match(text(go('git log --oneline -1')), /\(#15\)/); assert.equal(go('gh pr reopen 15').code, 1); assert.match(text(go('gh pr list -s merged')), /#15/); assert.match(text(go('gh pr diff 15')), /\+More\./);
});

test('不在 repo 裡、或 repo 不在 GitHub 上', () => {
  const { w } = enter('report'); w.run('cd ..'); const r = w.run('gh issue list'); assert.equal(r.code, 1); assert.match(text(r), /not a git repository/);
  const b = enter('sync'); assert.notEqual(b.w.run('gh pr list').code, 0);
});
