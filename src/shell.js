// 迷你 shell：路徑、檔案、管線，並把 git 指令轉給 git.js。
(function (root) {
  'use strict';
  const { Repo, GitError, commands, unsupported, isLink, hard } = root.Git;
  const { gh, sync, USE: GH_USE } = root.Gh, { python: runPython } = root.Python;
  const { USE, NOTE, manual, docName } = root.GitHelp, { GIT: USAGE, CODE, ABOUT, ALL, GUIDES, TOPICS } = root.Usage;
  const HOME = '/home/you';

  function tokenize(line) {
    const out = []; let cur = null, quote = null, glob = false;
    const end = () => { if (cur !== null) out.push({ t: cur, glob }); cur = null; glob = false; };
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (quote) {
        if (ch === '\\' && quote === '"' && /["\\$`]/.test(line[i + 1] || '')) cur += line[++i];
        else if (ch === quote) quote = null; else cur += ch;
        continue;
      }
      if (ch === '\\' && i + 1 < line.length) { cur = (cur ?? '') + line[++i]; continue; }
      if (ch === '"' || ch === "'") { quote = ch; cur = cur ?? ''; continue; }
      if (/\s/.test(ch)) { end(); continue; }
      const op = ['&&', '||', '>>', '|', ';', '>', '<'].find(o => line.startsWith(o, i));
      if (op) { end(); i += op.length - 1; out.push({ op }); continue; }
      if (ch === '*' || ch === '?') glob = true;
      cur = (cur ?? '') + ch;
    }
    if (quote) throw new GitError('bash: 引號沒有關起來', 2);
    end();
    return out;
  }

  const TICK = 60;
  class World {
    // 時鐘固定從最後一個 commit 之後開始，每個指令走一分鐘，所以重播同一串指令會得到同樣的 commit 編號
    constructor(remotes, { clock } = {}) {
      this.remotes = remotes; this.cwd = HOME; this.repos = new Map(); this.code = 0; this.noise = null; this.history = [];
      this.config = {};        // git config 設過的其他值
      this.user = { name: 'You', email: 'you@whitenoise.example' };
      this.clock = clock || Math.max(0, ...Object.values(remotes).flatMap(r => [...Object.values(r.branches).map(c => c.ctime), ...(r.hub?.items || []).flatMap(x => [x.at, ...x.comments.map(m => m.at)])])) + 3600;
      this.log = [];           // 關卡判定用：做過哪些事
      this.pending = null;     // 等使用者回答的東西（commit 訊息、rebase -i 的清單、add -p 的問題）
      this.step = null; this.news = [];       // 關卡的後續發展，以及要告訴玩家的事
    }

    clone(url, path, parentRepo = null) {
      const server = this.remotes[url] || this.remotes[`${url}.git`];
      if (!server) throw new GitError(`fatal: repository '${url}' not found`);
      const r = new Repo({ path, url, server, parentRepo }), main = server.branches.main;
      Object.assign(r.remote, server.branches); r.learn(...Object.values(server.branches));
      for (const [t, c] of Object.entries(server.tags)) if (r.shared.objects.has(c.sha)) { r.tags[t] = c; if (server.tagInfo?.[t]) r.shared.tagInfo[t] = server.tagInfo[t]; }
      r.branches.main = main; r.shared.upstream.main = 'main';
      hard(r, main.files);
      r.reflog.push({ c: main, msg: `clone: from ${url}` });
      this.repos.set(path, r);
      return r;
    }
    init(path) { const r = new Repo({ path }); this.repos.set(path, r); return r; }
    link(repo, path) {
      const r = new Repo({ path, linkedTo: repo });
      this.repos.set(path, r);
      return r;
    }
    // 存檔。shown 是使用者打的路徑，只用在錯誤訊息
    write(path, text, shown = path) {
      const repo = this.repoAt(path), st = this.stat(path), rel = repo && path.slice(repo.path.length + 1);
      if (!repo || !rel) throw new GitError('【沙盒】只能在 repo 的資料夾裡建立或修改檔案。', 1);
      if (rel === '.git' || rel.startsWith('.git/')) throw new GitError('【沙盒】.git 裡面的東西請交給 git 指令處理。', 1);
      if (st?.dir) throw new GitError(`bash: ${shown}: Is a directory`, 1);
      const up = rel.split('/').slice(0, -1).map((_, i, l) => l.slice(0, i + 1).join('/')).find(d => typeof repo.files[d] === 'string');
      if (up) throw new GitError(`bash: ${shown}: Not a directory`, 1);
      repo.files[rel] = text && !text.endsWith('\n') ? text + '\n' : text;      // 和一般編輯器一樣，結尾補上換行
    }
    // 關卡開場用：不顯示在畫面上的準備動作
    script(steps) {
      const was = this.cwd;
      for (const s of steps) {
        const r = typeof s === 'string' ? this.run(s) : (this.write(this.resolve(s.file), typeof s.text === 'function' ? s.text(this.stat(this.resolve(s.file))?.file) : s.text), { code: 0 });
        if (r.code && !s.fails) throw new Error(`劇本錯誤：${s}\n${r.out.join('\n')}`);
      }
      this.cwd = was; this.history = []; this.log = []; this.code = 0;
    }
    isTop(path) { return path.startsWith(HOME + '/') && path.lastIndexOf('/') === HOME.length; }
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

    expand(tok) {
      if (!tok.glob) return [tok.t];
      const cut = tok.t.lastIndexOf('/') + 1, dir = tok.t.slice(0, cut), pat = tok.t.slice(cut), st = this.stat(this.resolve(dir || '.'));
      const re = new RegExp(`^${pat.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.')}$`);
      const hit = (st?.dir || []).map(n => n.replace(/\/$/, '')).filter(n => re.test(n) && (pat.startsWith('.') || !n.startsWith('.')));
      return hit.length ? hit.map(n => dir + n) : [tok.t];
    }

    run(line) {
      this.history.push(line); this.pending = null; this.clock += TICK;
      let out = [], stdin = null, skip = false, ask = null, open = null, break_ = false;
      const fail = (msg, code) => { this.code = code; return { out: msg.split('\n'), code }; };
      let toks;
      try { toks = tokenize(line); } catch (e) { return fail(e.message, e.code); }
      if (toks.some(t => t.op === '<')) return fail('【沙盒】這裡不支援 <。', 1);
      let cur = [], file = null;
      const flush = op => {
        if (break_) return;      // 還在等回答，後面的指令先不做
        if (!cur.length) { if (op || file) { out.push(`bash: syntax error near unexpected token \`${op || 'newline'}'`); this.code = 2; skip = true; } return; }
        const args = cur, to = file; cur = []; file = null;
        if (!skip) {
          const r = this.exec(args, stdin, op === '|' || !!to);
          this.code = r.code;
          if (r.clear) out = [];
          if (r.ask) { ask = r.ask; out.push(...r.out); break_ = true; return; }
          if (r.open) open = r.open;
          if (to && !r.code) {
            try {
              const path = this.resolve(to.name), old = to.op === '>>' ? this.stat(path)?.file || '' : '';
              this.write(path, old + r.out.map(l => l + '\n').join(''), to.name);
            } catch (e) { out.push(...e.message.split('\n')); this.code = 1; }
          } else if (op === '|') { stdin = r.out; return; } else out.push(...r.out);
        }
        stdin = null;
        if (op === '&&') skip = skip || this.code !== 0; else if (op === '||') skip = this.code === 0; else skip = false;
      };
      for (let i = 0; i < toks.length; i++) {
        const t = toks[i];
        if (t.op === '>' || t.op === '>>') {
          if (!toks[i + 1]?.t) return fail("bash: syntax error near unexpected token `newline'", 2);
          file = { op: t.op, name: toks[++i].t };
        } else if (t.op) flush(t.op); else cur.push(...this.expand(t));
      }
      flush(null);
      this.pending = ask;
      this.settle();
      return { out, code: this.code, ask, open };
    }
    // 每做完一步：遠端跑檢查，關卡裡的其他人也可以有動作
    settle() { const all = () => { for (const s of Object.values(this.remotes)) sync(s, this.clock); }; all(); if (!this.pending && this.step) { this.step(); all(); } }
    // 使用者在編輯器裡按了儲存
    answer(text) {
      const ask = this.pending; this.pending = null; this.clock += TICK;
      if (!ask) return { out: [], code: 0 };
      const r = this.guard(() => ask.done(text));
      if (r.ask) this.pending = r.ask;
      this.code = r.code; this.settle(); return r;
    }
    save(path, text) { this.clock += TICK; this.write(path, text); this.log.push({ save: path }); this.settle(); }

    guard(fn) {
      try {
        const r = fn();
        return Array.isArray(r) ? { out: r, code: 0 } : { out: [], code: 0, ...r };
      } catch (e) {
        if (!(e instanceof GitError)) throw e;
        return { out: e.message.replace(/\n$/, '').split('\n'), code: e.code };
      }
    }
    exec(args, stdin = null, piped = false) {
      const [cmd, ...rest] = args;
      if (!Object.hasOwn(SHELL, cmd)) return { out: [`bash: ${cmd}: command not found`, '【沙盒】輸入 help 看目前能用的指令。'], code: 127 };
      return this.guard(() => SHELL[cmd](this, rest, stdin, piped));
    }

    complete(text) {
      const word = /\S*$/.exec(text)[0], before = text.slice(0, text.length - word.length).trim();
      let pool;
      const prev = before.split(/\s+/);
      if (!before) pool = Object.keys(SHELL);
      else if (before === 'git' || before === 'git help') pool = [...Object.keys(commands), 'clone', 'init', ...(before === 'git' ? ['help', '--help'] : [])];
      else if (before === 'git bisect') pool = ['start', 'good', 'bad', 'skip', 'reset', 'log', 'run'];
      else if (prev[0] === 'gh' && prev.length < 3) pool = [...new Set(Object.keys(GH_USE).filter(k => prev.length === 1 || k.startsWith(`${prev[1]} `)).map(k => k.split(' ')[prev.length - 1])), ...(word.startsWith('-') ? ['--help'] : [])];
      else if (prev[0] === 'gh' && word.startsWith('-')) pool = [...(GH_USE[`${prev[1]} ${prev[2]}`]?.flags || []).map(f => `--${f}`), '--help'];
      else if (before === 'git submodule') pool = ['status', 'init', 'update'];
      else if (before === 'git stash') pool = ['push', 'pop', 'list', 'show', 'apply', 'drop'];
      else if (before === 'git worktree') pool = ['add', 'list', 'remove'];
      else {
        const cut = word.lastIndexOf('/') + 1, dir = word.slice(0, cut), st = this.stat(this.resolve(dir || '.'));
        pool = st && st.dir ? st.dir.filter(n => word.slice(cut).startsWith('.') || !n.startsWith('.')).map(n => dir + n) : [];
        if (prev[0] === 'cd') pool = pool.filter(n => n.endsWith('/'));
        const repo = this.repoAt(this.cwd);
        if (prev[0] === 'git' && repo) pool.push('HEAD', ...Object.keys(repo.branches), ...Object.keys(repo.tags), ...Object.keys(repo.remote).map(b => `origin/${b}`));
        const opts = { submodule: ['--init'], log: ['--oneline', '--stat', '--reverse', '--graph', '--all'], commit: ['--amend', '--no-edit', '--message'], restore: ['--staged', '--source'], reset: ['--soft', '--mixed', '--hard'], diff: ['--staged', '--stat'],
          pull: ['--rebase', '--no-rebase', '--ff-only'], rebase: ['--interactive', '--continue', '--abort', '--skip'], merge: ['--abort', '--continue', '--no-ff'], push: ['--set-upstream', '--force-with-lease'], rm: ['--cached'], add: ['--patch', '--all'], branch: ['--merged', '--contains', '--set-upstream-to'], fetch: ['--prune', '--tags'], tag: ['--annotate', '--list'], blame: ['--date=short'], 'cherry-pick': ['--continue', '--abort'], revert: ['--continue', '--abort', '--no-edit'] };
        if (prev[0] === 'git' && word.startsWith('-')) pool = [...(opts[prev[1]] || []), ...(prev.length === 2 ? ['--help'] : [])];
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
  class PyError extends Error {}
  function pyEval(expr, vars) {
    const toks = expr.match(/\d+\.?\d*(?:e-?\d+)?|\w+|"[^"]*"|'[^']*'|\/\/|\*\*|[-+*/(),]|\S/g) || []; let i = 0;
    const eat = t => { if (toks[i] !== t) throw new PyError('SyntaxError: invalid syntax'); i++; };
    const atom = () => {
      const t = toks[i++];
      if (t === '(') { const v = sum(); eat(')'); return v; }
      if (t === '-') return -atom();
      if (/^\d/.test(t || '')) return Number(t);
      if (/^["']/.test(t || '')) return t.slice(1, -1);
      if (toks[i] === '(' && ['float', 'min', 'max', 'abs', 'int'].includes(t)) {
        i++; const args = []; while (toks[i] !== ')') { args.push(sum()); if (toks[i] === ',') i++; else break; } eat(')');
        if (t === 'float') return /inf/i.test(args[0]) ? Infinity : Number(args[0]);
        return t === 'min' ? Math.min(...args) : t === 'max' ? Math.max(...args) : t === 'abs' ? Math.abs(args[0]) : Math.trunc(args[0]);
      }
      if (t === 'True' || t === 'False') return t === 'True';
      if (/^[A-Za-z_]\w*$/.test(t || '')) { if (!Object.hasOwn(vars, t)) throw new PyError(`NameError: name '${t}' is not defined`); return vars[t]; }
      throw new PyError('SyntaxError: invalid syntax');
    };
    const product = () => {
      let v = atom();
      while (['*', '/', '//'].includes(toks[i])) {
        const op = toks[i++], b = atom();
        if (op !== '*' && b === 0) throw new PyError(op === '/' ? 'ZeroDivisionError: division by zero' : 'ZeroDivisionError: integer division or modulo by zero');
        v = op === '*' ? v * b : op === '/' ? v / b : Math.floor(v / b);
      }
      return v;
    };
    const sum = () => { let v = product(); while (toks[i] === '+' || toks[i] === '-') v = toks[i++] === '+' ? v + product() : v - product(); return v; };
    const v = sum();
    if (i < toks.length) throw new PyError('SyntaxError: invalid syntax');
    return v;
  }
  const code = l => l.replace(/\s+#.*$|^#.*$/, '').trimEnd();
  // 讀 config.py 的設定，再照 noise.py 的 noise_scale() 算出雜訊大小
  function noiseScale(files) {
    if (files['config.py'] === undefined) throw new PyError("ModuleNotFoundError: No module named 'config'");
    if (files['noise.py'] === undefined) throw new PyError("ModuleNotFoundError: No module named 'noise'");
    if (/^(<{7}|={7}|>{7})/m.test(files['config.py'] + files['noise.py'])) throw new PyError('SyntaxError: invalid syntax（檔案裡還有合併衝突的標記）');
    const config = {}, all = files['noise.py'].split('\n').map(code);
    for (const l of files['config.py'].split('\n').map(code)) { const m = /^(\w+)\s*=\s*(.+)$/.exec(l); if (m) config[m[1]] = pyEval(m[2], config); else if (l) throw new PyError('SyntaxError: invalid syntax'); }
    const vars = {}, imports = /^from config import (.+)$/m.exec(files['noise.py']);
    for (const n of imports ? imports[1].split(',').map(x => x.trim()) : []) { if (!(n in config)) throw new PyError(`ImportError: cannot import name '${n}' from 'config'`); vars[n] = config[n]; }
    for (const l of all) { const m = /^(\w+)\s*=\s*(.+)$/.exec(l); if (m) vars[m[1]] = pyEval(m[2], vars); }
    const at = all.findIndex(l => /^def noise_scale\(\):$/.test(l));
    if (at < 0) throw new PyError("ImportError: cannot import name 'noise_scale' from 'noise'");
    let skipTo = null;
    for (const l of all.slice(at + 1)) {
      if (!l || /^\s*("{3}|'{3}).*\1$/.test(l)) continue;
      const pad = /^ */.exec(l)[0].length, t = l.trim(); let m;
      if (!pad) break;
      if (skipTo !== null) { if (pad > skipTo) continue; skipTo = null; }
      if ((m = /^if (.+?)(?:\s*(<=|>=|<|>|==)\s*(.+))?:$/.exec(t))) {
        const a = pyEval(m[1], vars), b = m[2] && pyEval(m[3], vars);
        if (!(m[2] ? { '<': a < b, '>': a > b, '<=': a <= b, '>=': a >= b, '==': a === b }[m[2]] : a)) skipTo = pad;
      } else if ((m = /^return (.+)$/.exec(t))) return pyEval(m[1], vars);
      else if ((m = /^(\w+)\s*=\s*(.+)$/.exec(t))) vars[m[1]] = pyEval(m[2], vars);
      else throw new PyError('SyntaxError: invalid syntax');
    }
    throw new PyError("TypeError: '>' not supported between instances of 'NoneType' and 'int'");
  }
  const pyFloat = x => (x === Infinity ? 'inf' : Number.isInteger(x) ? x.toFixed(1) : String(x));

  function python(w, args) {
    const file = args[0];
    if (!file) throw unsupported('互動式 Python');
    const path = w.resolve(file), st = w.stat(path), repo = w.repoAt(path);
    if (!st || st.file === undefined) return { out: [`python3: can't open file '${path}': [Errno 2] No such file or directory`], code: 2 };
    const name = path.slice(repo.path.length + 1);
    const crash = e => { if (!(e instanceof PyError)) throw e; return { out: ['Traceback (most recent call last):', `  File "${path}", line 5, in <module>`, e.message], code: 1 }; };
    if (name === 'check.py') {
      try {
        const s = noiseScale(repo.files); w.noise = s;
        w.log.push({ check: repo.at, path: repo.path, linked: repo.linked, scale: s });
        return { out: [`noise scale = ${pyFloat(s)}`, s > 0 ? 'PASS: noise is added' : 'FAIL: published numbers are the raw numbers'], code: s > 0 ? 0 : 1 };
      } catch (e) { return crash(e); }
    }
    if (name === 'report.py') {
      if (!repo.sub || w.cwd !== repo.path) return { out: ['Traceback (most recent call last):', `  File "${path}", line 5, in <module>`, '    from noise import noise_scale', "ModuleNotFoundError: No module named 'noise'"], code: 1 };
      try {
        const s = noiseScale(repo.sub.files); w.noise = s;
        return { out: ['Monthly visitors', `noise scale = ${pyFloat(s)}`, s > 0 ? 'OK to publish' : 'WARNING: these are the raw numbers!'], code: 0 };
      } catch (e) { return crash(e); }
    }
    if (path.slice(0, path.lastIndexOf('/')) !== repo.path) throw unsupported('執行子資料夾裡的程式');
    const r = runPython(repo.files, name, args.slice(1), { dir: repo.path, path: file, read: f => w.stat(w.resolve(f))?.file ?? null });
    w.log.push({ ran: name, args: args.slice(1), at: repo.at, clean: repo.clean, path: repo.path, out: r.out, code: r.code });
    return r;
  }

  // git <指令> --help：真 git 會打開整本手冊，這裡印官方的用法摘要，再附上手冊連結
  function manualPage(name) {
    if (name === 'git') name = '';
    const link = `官方手冊：${manual(name)}`;
    if (Object.hasOwn(GUIDES, name)) return [`${docName(name)} - ${GUIDES[name]}`, '', `【沙盒】這是一篇說明文章，不是指令。`, link];
    if (name && !Object.hasOwn(ABOUT, name)) throw new GitError(`No manual entry for git${name ? `-${name}` : ''}`, 16);
    const can = !name ? ['【沙盒】全部指令：git help -a。看單一指令：git <指令> --help。這裡能執行的：help'] : name === 'help' ? ['【沙盒】這裡能用：git help <指令>　git help -a　git help -g'] : !USE[name] ? ['【沙盒】這裡不能執行這個指令，只能查用法。'] : [`【沙盒】這裡能用：${USE[name].length ? USE[name].join('　') : `git ${name}（不加選項）`}`, ...(NOTE[name] ? [`【沙盒】${NOTE[name]}`] : [])];
    return [...(name ? [`${docName(name)} - ${ABOUT[name]}`, ''] : []), ...(USAGE[name] ? [...USAGE[name].split('\n'), ''] : []), ...can, link];
  }

  function git(w, args) {
    let cwd = w.cwd;
    if (args[0] === '-C') { cwd = w.resolve(args[1]); args = args.slice(2); if (!w.stat(cwd)?.dir) throw new GitError(`fatal: cannot change to '${args[1]}': No such file or directory`); }
    const [sub, ...rest] = args;
    if (!sub) return { out: USAGE[''].split('\n'), code: 1 };
    if (['help', '--help', '-h'].includes(sub)) {
      if (rest.some(a => ['-a', '--all'].includes(a))) return [...ALL.split('\n'), '', '【沙盒】每一個都可以用 git <指令> --help 查用法。這裡能執行的：help'];
      if (rest.some(a => ['-g', '--guides'].includes(a))) return TOPICS.split('\n');
      if (rest[0] === '-h') return { out: USAGE.help.split('\n'), code: 129 };
      return manualPage(rest.find(a => !a.startsWith('-')) || (rest[0] === '--help' ? 'help' : ''));
    }
    if (rest[0] === '--help') return manualPage(sub);
    if (rest.length === 1 && rest[0] === '-h' && Object.hasOwn(USAGE, sub)) return { out: USAGE[sub].split('\n'), code: CODE[sub] ?? 129 };
    const alias = w.config[`alias.${sub}`];
    if (alias && !Object.hasOwn(ABOUT, sub)) { if (alias.startsWith('!')) throw unsupported('用 ! 開頭的 alias'); return git(w, [...tokenize(alias).map(t => t.t), ...rest]); }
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
      if (deep && repo.pin) out.push(...commands.submodule(repo, ['update', '--init', '--recursive'], { world: w, cwd: path }));
      return out;
    }
    if (sub === 'init') {
      const bad = rest.find(a => a.startsWith('-')); if (bad) throw unsupported(`git init ${bad}`);
      const path = w.resolve(rest[0] || '.', cwd);
      if (w.repos.has(path)) return [`Reinitialized existing Git repository in ${path}/.git/`];
      if (!w.isTop(path)) throw new GitError('【沙盒】請在家目錄（cd ~）用 git init <資料夾名> 開新的 repo。', 1);
      w.init(path); return [`Initialized empty Git repository in ${path}/.git/`];
    }
    if (!Object.hasOwn(commands, sub) && Object.hasOwn(ABOUT, sub)) throw new GitError(`【沙盒】這裡不能執行 git ${sub}。輸入 git ${sub} --help 看它的用法，或輸入 help 看能執行的指令。`, 1);
    if (!Object.hasOwn(commands, sub)) throw new GitError(`git: '${sub}' is not a git command. See 'git --help'.`, 1);
    const repo = w.repoAt(cwd);
    if (!repo) throw new GitError('fatal: not a git repository (or any of the parent directories): .git');
    return commands[sub](repo, rest, { world: w, cwd, exec: a => w.exec(a) });
  }

  const HELP = [
    '看檔案　　ls [-a]　cd　pwd　cat　grep　head　tail　wc',
    '改檔案　　edit <檔案> 打開編輯器　echo 文字 >> 檔案　rm　touch',
    '記錄　　　git status　add [-p]　commit　restore　rm　mv　clean　diff　log　show　revert',
    '分頭行動　git branch　switch　merge　stash　fetch　pull　push　tag',
    '查案　　　git log -S　blame　grep　shortlog　worktree　bisect',
    '進階　　　git reset　reflog　cherry-pick　rebase　submodule',
    '第六章　　gh issue　gh pr　gh run　（輸入 gh 看全部）',
    '執行　　　python3 <檔案>',
    '查用法　　git <指令> --help　gh <指令> --help　官方說明，以及這裡支援哪些寫法',
    '操作　　　Tab 補完，↑ ↓ 叫出舊指令，點輸出裡的編號可以貼到輸入列',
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
    git, gh,
    rm(w, args) {
      const flags = args.filter(a => a.startsWith('-')).join(''), pos = args.filter(a => !a.startsWith('-')), rec = /r/i.test(flags), force = flags.includes('f');
      if (!pos.length) throw new GitError('rm: missing operand', 1);
      for (const p of pos) {
        const path = w.resolve(p), repo = w.repoAt(path), st = w.stat(path);
        if (!repo || path === repo.path || /^\/\.git(\/|$)/.test(path.slice(repo.path.length))) throw new GitError('【沙盒】這裡不能刪掉整個 repo。要收掉 worktree，請用 git worktree remove；要重來，按「重來這一關」。', 1);
        if (!st) { if (force) continue; throw new GitError(`rm: cannot remove '${p}': No such file or directory`, 1); }
        if (st.dir && !rec) throw new GitError(`rm: cannot remove '${p}': Is a directory`, 1);
        const rel = path.slice(repo.path.length + 1);
        for (const f of Object.keys(repo.files)) if (f === rel || f.startsWith(rel + '/')) delete repo.files[f];
      }
      return [];
    },
    touch(w, args) { for (const p of args) { const path = w.resolve(p); if (!w.stat(path)) w.write(path, '', p); } return []; },
    mkdir: () => ['【沙盒】git 不記空資料夾，這裡也不用先建。直接 edit 資料夾/檔名 就會自動出現。'],
    edit(w, args) {
      const p = args.find(a => !a.startsWith('-'));
      if (!p) throw new GitError('【沙盒】要打開哪個檔案？寫法是 edit <檔案>。', 1);
      const path = w.resolve(p), st = w.stat(path);
      if (st?.dir) throw new GitError(`【沙盒】${p} 是資料夾，編輯器只能打開檔案。`, 1);
      if (!st) { w.write(path, '', p); delete w.repoAt(path).files[path.slice(w.repoAt(path).path.length + 1)]; }       // 先確認能寫
      return { out: [], code: 0, open: { path, title: p, text: st ? st.file : '' } };
    },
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

  for (const alias of ['nano', 'vim', 'vi', 'code', 'emacs']) SHELL[alias] = SHELL.edit;

  root.Shell = { World, HOME, noiseScale };
})(typeof window === 'undefined' ? globalThis : window);
