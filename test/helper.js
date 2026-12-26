// 用真的 git 和 Python 建出同一份歷史，跑同樣的指令，逐字比對沙盒的輸出。
const test = require('node:test');
const assert = require('node:assert');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
for (const f of ['git', 'graph', 'commands', 'look', 'add-patch', 'story', 'story-later', 'usage', 'python', 'gh', 'help', 'shell', 'levels', 'levels-later', 'levels-github']) require(`../src/${f}.js`);
const { Story, Shell } = globalThis;

const base = fs.mkdtempSync(path.join(os.tmpdir(), 'git-detective-'));
test.after(() => fs.rmSync(base, { recursive: true, force: true }));

function real(world) {
  const root = fs.mkdtempSync(path.join(base, 'r')), home = path.join(root, 'home'), srv = path.join(root, 'srv');
  fs.mkdirSync(home, { recursive: true }); fs.mkdirSync(srv);
  const env = { PATH: process.env.PATH, HOME: home, LC_ALL: 'C.UTF-8', GIT_CONFIG_NOSYSTEM: '1', PYTHONDONTWRITEBYTECODE: '1', GIT_TERMINAL_PROMPT: '0' };
  const sh = (args, cwd, extra = {}) => {
    const r = spawnSync(args[0], args.slice(1), { cwd, env: { ...env, ...extra }, encoding: 'utf8' });
    if (r.error) throw r.error;
    return r;
  };
  const must = (...a) => { const r = sh(...a); assert.equal(r.status, 0, `${a[0].join(' ')}\n${r.stderr}`); return r.stdout; };
  fs.writeFileSync(path.join(home, '.gitconfig'), `[init]\n\tdefaultBranch = main\n[protocol "file"]\n\tallow = always\n[url "file://${srv}/"]\n\tinsteadOf = https://git.whitenoise.example/\n[core]\n\tquotePath = false\n[user]\n\tname = You\n\temail = you@whitenoise.example\n`);
  const make = (name, commits, tags) => {
    const dir = path.join(srv, `${name}.git`);
    fs.mkdirSync(path.dirname(dir), { recursive: true });
    must(['git', 'init', '-q', dir], root);
    must(['git', 'config', 'receive.denyCurrentBranch', 'ignore'], dir);
    for (const c of commits) {
      for (const f of Object.keys(c.parent ? c.parent.files : {})) if (!(f in c.files)) fs.rmSync(path.join(dir, f));
      for (const [f, v] of Object.entries(c.files)) {
        if (typeof v === 'object') { must(['git', 'update-index', '--add', '--cacheinfo', `160000,${v.gitlink},${f}`], dir); continue; }
        fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true });
        fs.writeFileSync(path.join(dir, f), v);
        must(['git', 'add', f], dir);
      }
      const date = `${c.time} +0800`;
      must(['git', 'commit', '-q', '-m', c.msg], dir, { GIT_AUTHOR_NAME: c.name, GIT_AUTHOR_EMAIL: c.email, GIT_COMMITTER_NAME: c.name, GIT_COMMITTER_EMAIL: c.email, GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date });
      assert.equal(must(['git', 'rev-parse', 'HEAD'], dir).trim(), c.sha, `SHA 不同：${c.msg}`);
    }
    for (const [t, c] of Object.entries(tags)) must(['git', 'tag', t, c.sha], dir);
  };
  for (const [url, s] of Object.entries(world.remotes)) make(url.slice('https://git.whitenoise.example/'.length).replace(/\.git$/, ''), globalThis.Git.ancestors(s.branches.main).reverse(), s.tags);
  return { world, home, sh, srv };
}

// 接管線時 stdout 會被緩衝，checkout 的「M  檔名」會跑到最後；在真的終端機它是第一行，所以移回最前面
const norm = s => {
  const l = s.replace(/Rebasing \(\d+\/\d+\)\r?|\r {80}\r| {80}\r/g, '').replace(/\s+$/, '').split('\n').map(x => x.trimEnd());
  const up = l.findIndex(x => /^branch '.*' set up to track/.test(x));
  if (up > 0 && l[up - 1].startsWith('Switched to a new')) l.splice(up - 1, 0, ...l.splice(up, 1));
  return [...l.filter(x => /^[MADU]\t/.test(x)), ...l.filter(x => !/^[MADU]\t/.test(x))].join('\n');
};

// 在兩邊跑同一行指令
function pair(source) {
  const world = typeof source === 'number' ? Story.build(source) : source;
  const { home, sh, srv } = real(world);
  const w = new Shell.World(world.remotes);
  const wrap = path.join(home, '..', 'run.sh');
  fs.writeFileSync(wrap, 'eval "$1" 2>&1\n');
  const both = (line, { deco = false, todo } = {}) => {
    const cwd = w.cwd.replace(Shell.HOME, home);
    let mine = w.run(line);
    const cmd = deco ? line.replace(/^git (log|show|reflog)/, 'git $1 --decorate') : line;
    // 提交時間固定成沙盒的時鐘，commit 編號才能逐字比對；rebase -i 的清單由 todo 函式決定
    const date = `${w.clock} +0800`, extra = { GIT_COMMITTER_DATE: date, GIT_AUTHOR_DATE: date, GIT_EDITOR: 'true' };
    if (todo) {
      const text = todo(mine.ask.text), f = path.join(home, '..', 'todo');
      fs.writeFileSync(f, text); extra[/^git commit/.test(line) ? 'GIT_EDITOR' : 'GIT_SEQUENCE_EDITOR'] = `cp ${f}`;
      const clock = w.clock - 0; w.clock -= 60; const r2 = w.answer(text); assert.equal(w.clock, clock); mine = r2;
    }
    const r = sh(['bash', wrap, cmd], cwd, extra);
    // 還沒提交的行，blame 用的是現在時間
    const same = t => t.replace(/(Not Committed Yet|not\.committed\.yet>?) +[-\d]+ [:\d]+ [+-]\d+/g, '$1 now');
    const got = same(norm(mine.out.join('\n'))), want = same(norm(r.stdout.replaceAll(home, Shell.HOME).replaceAll(`file://${srv}/`, 'https://git.whitenoise.example/')));
    if (process.env.COLLECT) {      // 除錯用：列出全部差異，不停在第一個
      if (got !== want || mine.code !== r.status) { fs.writeFileSync(path.join(home, '..', 'x'), got); fs.writeFileSync(path.join(home, '..', 'y'), want); console.log(`$$ ${line}   [${mine.code} / ${r.status}]\n${spawnSync('diff', [path.join(home, '..', 'x'), path.join(home, '..', 'y')], { encoding: 'utf8' }).stdout}`); }
      return mine;
    }
    assert.equal(got, want, `$ ${line}`);
    assert.equal(mine.code, r.status, `exit code: $ ${line}`);
    return mine;
  };
  const cd = d => { w.run(`cd ${d}`); assert.equal(w.code, 0); };
  // 兩邊寫進同一份內容
  const edit = (repo, file, change) => {
    const p = `${Shell.HOME}/${repo}/${file}`, text = typeof change === 'function' ? change(w.stat(p)?.file) : change;
    w.save(p, text);
    fs.mkdirSync(path.dirname(path.join(home, repo, file)), { recursive: true });
    fs.writeFileSync(path.join(home, repo, file), w.stat(p).file);
  };
  return { world, w, both, cd, edit, sh, home, srv };
}


module.exports = { test, assert, pair, Story, Git: globalThis.Git };
