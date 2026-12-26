// 迷你 shell：路徑、檔案、管線，並把 git 指令轉給 git.js。
(function (root) {
  'use strict';
  const { Repo, GitError, commands, unsupported, isLink } = root.Git;
  const HOME = '/home/you';

  function tokenize(line) {
    const out = []; let cur = null, quote = null;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (quote) { if (ch === quote) quote = null; else cur += ch; continue; }
      if (ch === '"' || ch === "'") { quote = ch; cur = cur ?? ''; continue; }
      if (/\s/.test(ch)) { if (cur !== null) { out.push({ t: cur }); cur = null; } continue; }
      if (ch === '|' || ch === ';' || (ch === '&' && line[i + 1] === '&')) {
        if (cur !== null) { out.push({ t: cur }); cur = null; }
        const op = ch === '&' ? '&&' : line.startsWith('||', i) ? '||' : ch;
        i += op.length - 1; out.push({ op }); continue;
      }
      if (ch === '>' || ch === '<') { out.push({ op: ch }); continue; }
      cur = (cur ?? '') + ch;
    }
    if (quote) throw new GitError('bash: 引號沒有關起來', 2);
    if (cur !== null) out.push({ t: cur });
    return out;
  }

  class World {
    constructor(remotes) { this.remotes = remotes; this.cwd = HOME; this.repos = new Map(); this.code = 0; this.noise = null; this.history = [];
      this.log = [];           // 關卡判定用：做過哪些事
    }

    clone(url, path, parentRepo = null) {
      const origin = this.remotes[url] || this.remotes[`${url}.git`];
      if (!origin) throw new GitError(`fatal: repository '${url}' not found`);
      const r = new Repo(origin, url, { path, parentRepo });
      this.repos.set(path, r);
      return r;
    }
    link(repo, path) {
      const r = new Repo(repo.origin, repo.url, { path, linkedTo: repo });
      this.repos.set(path, r);
      return r;
    }
    isTop(path) { return path.startsWith(HOME + '/') && path.lastIndexOf('/') === HOME.length; }
    // 關卡開場用：放一份還沒提交的修改
    edit(repoPath, file, change) { const r = this.repos.get(repoPath); r.dirty[file] = change(r.at.files[file]); }
    resolve(p = '~', from = this.cwd) {
      if (p === '~' || p.startsWith('~/')) p = HOME + p.slice(1);
      const parts = p.startsWith('/') ? [] : from.split('/').filter(Boolean);
      for (const s of p.split('/')) { if (s === '..') parts.pop(); else if (s && s !== '.') parts.push(s); }
      return '/' + parts.join('/');
    }
    repoAt(path) {
      let best = null;
      for (const [p, r] of this.repos) if ((path === p || path.startsWith(p + '/')) && (!best || p.length > best.path.length)) best = r;
      return best;
    }
    // { dir: [名稱] } 或 { file: 內容 } 或 null
    stat(path) {
      if (HOME.startsWith(path === '/' ? path : path + '/')) return { dir: [HOME.slice(path === '/' ? 1 : path.length + 1).split('/')[0] + '/'] };
      if (path === HOME) return { dir: [...this.repos.keys()].filter(p => p.lastIndexOf('/') === HOME.length).map(p => p.slice(HOME.length + 1) + '/') };
      const repo = this.repoAt(path);
      if (!repo) return null;
      const files = repo.work, rel = path.slice(repo.path.length + 1);
      const pointer = repo.linked || repo.parentRepo;        // 這兩種資料夾的 .git 是一個檔案，不是資料夾
      if (rel === '.git' && pointer) return { file: `gitdir: ${repo.linked ? `${repo.shared.trees[0].path}/.git/worktrees/${path.split('/').at(-2)}` : '../../.git/modules/vendor/noisebox'}\n` };
      if (typeof files[rel] === 'string') return { file: files[rel] };
      if (rel && files[rel] && isLink(files[rel])) return { dir: [] };       // submodule 還沒抓
      const pre = rel ? rel + '/' : '';
      const names = new Set(rel ? [] : [pointer ? '.git' : '.git/']);
      for (const f of Object.keys(files)) if (f.startsWith(pre)) {
        const [head, ...more] = f.slice(pre.length).split('/');
        names.add(head + (more.length || isLink(files[f]) ? '/' : ''));
      }
      if (rel && !names.size) return null;
      return { dir: [...names].sort((a, b) => (a.replace(/^\./, '') < b.replace(/^\./, '') ? -1 : 1)) };
    }

    run(line) {
      this.history.push(line);
      let out = [], stdin = null, skip = false;
      let toks;
      try { toks = tokenize(line); } catch (e) { this.code = e.code; return { out: e.message.split('\n'), code: e.code }; }
      const redir = toks.find(t => t.op === '>' || t.op === '<');
      if (redir) { this.code = 1; return { out: ['【沙盒】這裡不能寫檔案，所以不支援 > 和 <。'], code: 1 }; }
      let cur = [];
      const flush = op => {
        if (!cur.length) { if (op) { out.push(`bash: syntax error near unexpected token \`${op}'`); this.code = 2; skip = true; } return; }
        const args = cur; cur = [];
        if (!skip) {
          const r = this.exec(args, stdin, op === '|');
          this.code = r.code;
          if (r.clear) out = [];
          if (op === '|') { stdin = r.out; return; }
          out.push(...r.out);
        }
        stdin = null;
        if (op === '&&') skip = skip || this.code !== 0; else if (op === '||') skip = this.code === 0; else skip = false;
      };
      for (const t of toks) { if (t.op) flush(t.op); else cur.push(t.t); }
      flush(null);
      return { out, code: this.code };
    }

    exec(args, stdin = null, piped = false) {
      const [cmd, ...rest] = args;
      try {
        const f = SHELL[cmd];
        if (!f) return { out: [`bash: ${cmd}: command not found`, '【沙盒】輸入 help 看目前能用的指令。'], code: 127 };
        const r = f(this, rest, stdin, piped);
        return Array.isArray(r) ? { out: r, code: 0 } : r;
      } catch (e) {
        if (!(e instanceof GitError)) throw e;
        return { out: e.message.replace(/\n$/, '').split('\n'), code: e.code };
      }
    }

    complete(text) {
      const word = /\S*$/.exec(text)[0], before = text.slice(0, text.length - word.length).trim();
      let pool;
      const prev = before.split(/\s+/);
      if (!before) pool = Object.keys(SHELL);
      else if (before === 'git') pool = [...Object.keys(commands), 'clone'];
      else if (before === 'git bisect') pool = ['start', 'good', 'bad', 'reset', 'log', 'run'];
      else if (before === 'git submodule') pool = ['status', 'init', 'update'];
      else if (before === 'git worktree') pool = ['add', 'list', 'remove'];
      else {
        const cut = word.lastIndexOf('/') + 1, dir = word.slice(0, cut), st = this.stat(this.resolve(dir || '.'));
        pool = st && st.dir ? st.dir.filter(n => word.slice(cut).startsWith('.') || !n.startsWith('.')).map(n => dir + n) : [];
        if (prev[0] === 'cd') pool = pool.filter(n => n.endsWith('/'));
        const repo = this.repoAt(this.cwd);
        if (prev[0] === 'git' && repo) pool.push('HEAD', ...Object.keys(repo.branches), ...Object.keys(repo.tags));
        if (word.startsWith('-') && prev[1] === 'submodule') pool = ['--init'];
        if (word.startsWith('-') && prev[1] === 'log') pool = ['--oneline', '--stat', '--reverse'];
      }
      const hit = pool.filter(p => p.startsWith(word));
      if (!hit.length) return { text, list: [] };
      let common = hit[0];
      for (const h of hit) while (!h.startsWith(common)) common = common.slice(0, -1);
      const done = hit.length === 1 && !common.endsWith('/') ? ' ' : '';
      return { text: text.slice(0, text.length - word.length) + common + done, list: hit.length > 1 && common === word ? hit : [] };
    }
  }

  // ---------- 只夠跑本案兩支腳本的 Python ----------
  function pyEval(expr, vars) {
    const m = /^(\w+|[\d.]+|float\("inf"\))(?:\s*(\/\/|\/)\s*(\w+))?$/.exec(expr.trim());
    if (!m) throw new Error(`看不懂的運算式：${expr}`);
    const val = s => (s === 'float("inf")' ? Infinity : s in vars ? vars[s] : Number(s));
    if (!m[2]) return val(m[1]);
    const q = val(m[1]) / val(m[3]);
    return m[2] === '//' ? Math.floor(q) : q;
  }
  function noiseScale(files) {
    const vars = {};
    for (const l of files['config.py'].split('\n')) {
      const m = /^([A-Z_]+) = ([^"].*)$/.exec(l);
      if (m) vars[m[1]] = pyEval(m[2], vars);
    }
    const scale = vars.SENSITIVITY / vars.EPSILON;
    return files['noise.py'].includes('return min(0.0, scale)') ? Math.min(0, scale) : scale;
  }
  const pyFloat = x => (Number.isInteger(x) ? x.toFixed(1) : String(x));

  function python(w, args) {
    const file = args[0];
    if (!file) throw unsupported('互動式 Python');
    const path = w.resolve(file), st = w.stat(path), repo = w.repoAt(path);
    if (!st || st.file === undefined) return { out: [`python3: can't open file '${path}': [Errno 2] No such file or directory`], code: 2 };
    const name = path.slice(repo.path.length + 1);
    if (name === 'check.py') {
      const s = noiseScale(repo.work); w.noise = s;
      w.log.push({ check: repo.at, path: repo.path, linked: repo.linked, scale: s });
      return { out: [`noise scale = ${pyFloat(s)}`, s > 0 ? 'PASS: noise is added' : 'FAIL: published numbers are the raw numbers'], code: s > 0 ? 0 : 1 };
    }
    if (name === 'report.py') {
      if (!repo.sub || w.cwd !== repo.path) return { out: ['Traceback (most recent call last):', `  File "${path}", line 5, in <module>`, '    from noise import noise_scale', "ModuleNotFoundError: No module named 'noise'"], code: 1 };
      const s = noiseScale(repo.sub.work); w.noise = s;
      return { out: ['Monthly visitors', `noise scale = ${pyFloat(s)}`, s > 0 ? 'OK to publish' : 'WARNING: these are the raw numbers!'], code: 0 };
    }
    throw unsupported(`執行 ${name}（只能跑 check.py 和 report.py）`);
  }

  const NOT_YET = ['add', 'commit', 'push', 'pull', 'fetch', 'merge', 'rebase', 'stash', 'reset', 'revert', 'restore', 'blame', 'cherry-pick', 'config', 'init', 'rm', 'mv', 'clean', 'reflog', 'subtree'];

  function git(w, args) {
    let cwd = w.cwd;
    if (args[0] === '-C') { cwd = w.resolve(args[1]); args = args.slice(2); if (!w.stat(cwd)?.dir) throw new GitError(`fatal: cannot change to '${args[1]}': No such file or directory`); }
    const [sub, ...rest] = args;
    if (!sub || sub === 'help' || sub === '--help') return HELP;
    if (sub === '--version') return ['git version 2.43.0 (sandbox)'];
    if (sub === 'clone') {
      const flags = rest.filter(a => a.startsWith('-')), pos = rest.filter(a => !a.startsWith('-'));
      const deep = flags.some(f => ['--recurse-submodules', '--recursive'].includes(f));
      const bad = flags.find(f => !['--recurse-submodules', '--recursive'].includes(f));
      if (bad) throw unsupported(`git clone ${bad}`);
      if (!pos.length) throw new GitError('fatal: You must specify a repository to clone.', 129);
      const dir = pos[1] || pos[0].replace(/\/$/, '').split('/').pop().replace(/\.git$/, '');
      const path = w.resolve(dir);
      if (cwd !== HOME || !w.isTop(path)) throw new GitError('【沙盒】請回到家目錄（cd ~）再 clone。', 1);
      if (w.repos.has(path)) throw new GitError(`fatal: destination path '${dir}' already exists and is not an empty directory.`);
      const repo = w.clone(pos[0], path);
      const out = [`Cloning into '${dir}'...`];
      if (deep && repo.at.files['.gitmodules']) out.push(...commands.submodule(repo, ['update', '--init', '--recursive'], { world: w, cwd: path }));
      return out;
    }
    if (NOT_YET.includes(sub)) throw unsupported(`git ${sub}（這個案件用不到）`);
    if (!Object.hasOwn(commands, sub)) throw new GitError(`git: '${sub}' is not a git command. See 'git --help'.`, 1);
    const repo = w.repoAt(cwd);
    if (!repo) throw new GitError('fatal: not a git repository (or any of the parent directories): .git');
    return commands[sub](repo, rest, { world: w, cwd, exec: a => w.exec(a) });
  }

  const HELP = [
    '檔案　ls [-a]　cd　pwd　cat　grep　head　tail　wc　echo　clear',
    '執行　python3 <檔案>',
    'git 　clone　status　log　show　diff　branch　tag　checkout　switch',
    '　　　worktree　bisect　submodule　ls-tree　rev-parse　describe　remote',
    '操作　Tab 補完，↑ ↓ 叫出舊指令，點輸出裡的編號可以貼到輸入列',
    '交答案　submit <commit 編號>，或用案情旁邊的欄位',
  ];

  const lines = (w, files, stdin) => (files.length ? files.flatMap(f => {
    const st = w.stat(w.resolve(f));
    if (!st) throw new GitError(`cat: ${f}: No such file or directory`, 1);
    if (st.dir) throw new GitError(`cat: ${f}: Is a directory`, 1);
    return st.file.replace(/\n$/, '').split('\n');
  }) : stdin || []);
  const headTail = (pick) => (w, args, stdin) => {
    let n = 10; const files = [];
    for (let i = 0; i < args.length; i++) { const m = /^-n?(\d+)$/.exec(args[i]); if (m) n = +m[1]; else if (args[i] === '-n') n = +args[++i]; else files.push(args[i]); }
    return pick(lines(w, files, stdin), n);
  };

  const SHELL = {
    git,
    rm: () => { throw new GitError('【沙盒】這裡不能刪檔案。要收掉 worktree，請用 git worktree remove。', 1); },
    python3: python, python,
    help: () => HELP,
    pwd: w => [w.cwd],
    cd(w, [p]) {
      const path = p === '-' ? w.old || w.cwd : w.resolve(p), st = w.stat(path);
      if (!st) throw new GitError(`bash: cd: ${p}: No such file or directory`, 1);
      if (!st.dir) throw new GitError(`bash: cd: ${p}: Not a directory`, 1);
      w.old = w.cwd; w.cwd = path; return [];
    },
    ls(w, args, stdin, piped) {
      const all = args.some(a => /^-\w*[aA]/.test(a)), long = args.some(a => /^-\w*[l1]/.test(a));
      const paths = args.filter(a => !a.startsWith('-'));
      return (paths.length ? paths : ['.']).flatMap(p => {
        const st = w.stat(w.resolve(p));
        if (!st) throw new GitError(`ls: cannot access '${p}': No such file or directory`, 2);
        if (!st.dir) return [p];
        const names = st.dir.filter(n => all || !n.startsWith('.'));
        const head = paths.length > 1 ? [`${p}:`] : [];
        return [...head, ...(!names.length ? [] : piped || long ? names : [names.join('  ')])];
      });
    },
    cat: (w, args, stdin) => lines(w, args, stdin),
    echo: (w, args) => [args.map(a => a.replace(/\$\?/g, w.code)).join(' ')],
    clear: () => ({ out: [], code: 0, clear: true }),
    head: headTail((l, n) => l.slice(0, n)),
    tail: headTail((l, n) => (n ? l.slice(-n) : [])),
    wc(w, args, stdin) {
      if (args[0] !== '-l') throw unsupported('wc 除了 -l 以外的用法');
      return [String(lines(w, args.slice(1), stdin).length)];
    },
    grep(w, args, stdin) {
      const flags = args.filter(a => /^-/.test(a)).join(''), [pat, ...files] = args.filter(a => !/^-/.test(a));
      if (pat === undefined) throw new GitError('usage: grep [-i] [-v] [-n] PATTERN [FILE]...', 2);
      if (/[^-ivn]/.test(flags)) throw unsupported(`grep ${flags}`);
      let re; try { re = new RegExp(pat, flags.includes('i') ? 'i' : ''); } catch { throw new GitError(`grep: ${pat}: 樣式有誤`, 2); }
      const out = (files.length ? files : [null]).flatMap(f => lines(w, f ? [f] : [], stdin).flatMap((l, i) =>
        (re.test(l) !== flags.includes('v') ? [`${files.length > 1 ? `${f}:` : ''}${flags.includes('n') ? `${i + 1}:` : ''}${l}`] : [])));
      return { out, code: out.length ? 0 : 1 };
    },
    history: w => w.history.map((h, i) => `${String(i + 1).padStart(5)}  ${h}`),
  };

  root.Shell = { World, HOME, noiseScale };
})(typeof window === 'undefined' ? globalThis : window);
