// 用真的 git 和 Python 建出同一份歷史，跑同樣的指令，逐字比對沙盒的輸出。
const test = require('node:test');
const assert = require('node:assert');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
for (const f of ['git', 'story', 'shell']) require(`../src/${f}.js`);
const { Story, Shell } = globalThis;

const base = fs.mkdtempSync(path.join(os.tmpdir(), 'git-detective-'));
test.after(() => fs.rmSync(base, { recursive: true, force: true }));

function real(round) {
  const root = fs.mkdtempSync(path.join(base, 'r')), home = path.join(root, 'home'), srv = path.join(root, 'srv');
  fs.mkdirSync(home, { recursive: true }); fs.mkdirSync(srv);
  const env = { PATH: process.env.PATH, HOME: home, LC_ALL: 'C.UTF-8', GIT_CONFIG_NOSYSTEM: '1', PYTHONDONTWRITEBYTECODE: '1', GIT_TERMINAL_PROMPT: '0' };
  const sh = (args, cwd, extra = {}) => {
    const r = spawnSync(args[0], args.slice(1), { cwd, env: { ...env, ...extra }, encoding: 'utf8' });
    if (r.error) throw r.error;
    return r;
  };
  const must = (...a) => { const r = sh(...a); assert.equal(r.status, 0, `${a[0].join(' ')}\n${r.stderr}`); return r.stdout; };
  fs.writeFileSync(path.join(home, '.gitconfig'), `[init]\n\tdefaultBranch = main\n[protocol "file"]\n\tallow = always\n[url "file://${srv}/"]\n\tinsteadOf = https://git.whitenoise.example/\n[core]\n\tquotePath = false\n`);
  const world = Story.build(round);
  const make = (name, commits, tags) => {
    const dir = path.join(srv, `${name}.git`);
    must(['git', 'init', '-q', dir], root);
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
  make('noisebox', world.box, { 'v1.0': world.good });
  make('dp-report', world.report, {});
  return { world, home, sh };
}

// 接管線時 stdout 會被緩衝，checkout 的「M  檔名」會跑到最後；在真的終端機它是第一行，所以移回最前面
const norm = s => {
  const l = s.replace(/\s+$/, '').split('\n').map(x => x.trimEnd());
  return [...l.filter(x => x.startsWith('M\t')), ...l.filter(x => !x.startsWith('M\t'))].join('\n');
};

// 在兩邊跑同一行指令
function pair(round) {
  const { world, home, sh } = real(round);
  const w = new Shell.World(world.remotes);
  const wrap = path.join(home, '..', 'run.sh');
  fs.writeFileSync(wrap, 'eval "$1" 2>&1\n');
  const both = (line, { deco = false } = {}) => {
    const cwd = w.cwd.replace(Shell.HOME, home);
    const mine = w.run(line);
    const cmd = deco ? line.replace(/^git (log|show)/, 'git $1 --decorate') : line;
    const r = sh(['bash', wrap, cmd], cwd);
    assert.equal(norm(mine.out.join('\n')), norm(r.stdout.replaceAll(home, Shell.HOME).replaceAll(`file://${path.join(home, '..', 'srv')}/`, 'https://git.whitenoise.example/')), `$ ${line}`);
    assert.equal(mine.code, r.status, `exit code: $ ${line}`);
    return mine;
  };
  const cd = d => { w.run(`cd ${d}`); assert.equal(w.code, 0); };
  // 兩邊放進同一份未提交的修改
  const edit = (repo, file, change) => {
    w.edit(`${Shell.HOME}/${repo}`, file, change);
    fs.writeFileSync(path.join(home, repo, file), w.repos.get(`${Shell.HOME}/${repo}`).dirty[file]);
  };
  return { world, w, both, cd, edit };
}


module.exports = { test, assert, pair, Story };
