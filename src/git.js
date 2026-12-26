// 迷你 git：資料模型與 porcelain 指令。
// commit / tree / blob 的 SHA-1 算法與真 git 相同，test/parity.test.js 會逐字比對輸出。
// 沙盒沒有編輯檔案的指令；工作目錄 = HEAD 的內容，加上關卡預先放好的未提交修改（repo.dirty）。
(function (root) {
  'use strict';

  const enc = new TextEncoder();

  // ---------- SHA-1 與 git 物件 ----------
  function sha1(bytes) {
    const n = bytes.length;
    const buf = new Uint8Array(((n + 8) >> 6 << 6) + 64);
    buf.set(bytes);
    buf[n] = 0x80;
    const dv = new DataView(buf.buffer);
    dv.setUint32(buf.length - 8, Math.floor(n / 0x20000000));
    dv.setUint32(buf.length - 4, (n << 3) >>> 0);
    const h = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476, 0xc3d2e1f0];
    const w = new Int32Array(80);
    for (let o = 0; o < buf.length; o += 64) {
      for (let i = 0; i < 16; i++) w[i] = dv.getInt32(o + i * 4);
      for (let i = 16; i < 80; i++) {
        const x = w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16];
        w[i] = (x << 1) | (x >>> 31);
      }
      let [a, b, c, d, e] = h;
      for (let i = 0; i < 80; i++) {
        const f = i < 20 ? ((b & c) | (~b & d)) + 0x5a827999
          : i < 40 ? (b ^ c ^ d) + 0x6ed9eba1
          : i < 60 ? ((b & c) | (b & d) | (c & d)) + 0x8f1bbcdc
          : (b ^ c ^ d) + 0xca62c1d6;
        const t = (((a << 5) | (a >>> 27)) + f + e + w[i]) | 0;
        e = d; d = c; c = (b << 30) | (b >>> 2); b = a; a = t;
      }
      h[0] = (h[0] + a) | 0; h[1] = (h[1] + b) | 0; h[2] = (h[2] + c) | 0;
      h[3] = (h[3] + d) | 0; h[4] = (h[4] + e) | 0;
    }
    return h.map(x => (x >>> 0).toString(16).padStart(8, '0')).join('');
  }

  function concat(parts) {
    const out = new Uint8Array(parts.reduce((s, p) => s + p.length, 0));
    let o = 0;
    for (const p of parts) { out.set(p, o); o += p.length; }
    return out;
  }
  const hashObject = (type, body) => sha1(concat([enc.encode(`${type} ${body.length}\0`), body]));
  const hashBlob = text => hashObject('blob', enc.encode(text));
  const isLink = v => typeof v === 'object';           // submodule：{ gitlink: sha }
  const entrySha = v => (isLink(v) ? v.gitlink : hashBlob(v));
  const entryMode = v => (isLink(v) ? '160000' : '100644');

  // files: { 'a/b.txt': '內容' }，回傳某一層的項目
  function treeEntries(files, prefix = '') {
    const seen = new Map();
    for (const path of Object.keys(files)) {
      if (!path.startsWith(prefix)) continue;
      const rest = path.slice(prefix.length);
      const cut = rest.indexOf('/');
      if (cut < 0) seen.set(rest, { name: rest, mode: entryMode(files[path]), type: isLink(files[path]) ? 'commit' : 'blob', sha: () => entrySha(files[path]) });
      else {
        const dir = rest.slice(0, cut);
        if (!seen.has(dir)) seen.set(dir, { name: dir, mode: '40000', type: 'tree', sha: () => hashTree(files, `${prefix}${dir}/`) });
      }
    }
    const key = e => e.name + (e.type === 'tree' ? '/' : '');
    return [...seen.values()].sort((a, b) => (key(a) < key(b) ? -1 : 1));
  }
  function hashTree(files, prefix = '') {
    return hashObject('tree', concat(treeEntries(files, prefix).flatMap(e =>
      [enc.encode(`${e.mode} ${e.name}\0`), Uint8Array.from(e.sha().match(/../g), x => parseInt(x, 16))])));
  }

  const TZ = 8 * 3600;
  function makeCommit({ files, parent, name, email, time, msg }) {
    const who = `${name} <${email}> ${time} +0800`;
    const body = `tree ${hashTree(files)}\n${parent ? `parent ${parent.sha}\n` : ''}author ${who}\ncommitter ${who}\n\n${msg}\n`;
    return { sha: hashObject('commit', enc.encode(body)), files, parent: parent || null, name, email, time, msg, n: parent ? parent.n + 1 : 1 };
  }

  // ---------- 小工具 ----------
  const short = sha => sha.slice(0, 7);
  const line1 = c => `${short(c.sha)} ${c.msg}`;
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  function fmtDate(t) {
    const d = new Date((t + TZ) * 1000);
    const two = x => String(x).padStart(2, '0');
    return `${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getUTCDay()]} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getUTCMonth()]} ${d.getUTCDate()} ${two(d.getUTCHours())}:${two(d.getUTCMinutes())}:${two(d.getUTCSeconds())} ${d.getUTCFullYear()} +0800`;
  }
  const ancestors = c => { const out = []; for (; c; c = c.parent) out.push(c); return out; };
  const isAncestor = (a, b) => ancestors(b).includes(a);

  class GitError extends Error { constructor(msg, code = 128) { super(msg); this.code = code; } }
  const unsupported = what => new GitError(`【沙盒】還沒支援 ${what}。輸入 help 看目前能用的指令。`, 1);

  // ---------- diff ----------
  const textOf = v => (v === undefined ? '' : isLink(v) ? `Subproject commit ${v.gitlink}\n` : v);
  const toLines = s => (s === '' ? [] : s.replace(/\n$/, '').split('\n'));

  function lineOps(a, b) {
    const L = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1));
    for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--)
      L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    const ops = [];
    let i = 0, j = 0;
    while (i < a.length || j < b.length) {
      if (i < a.length && j < b.length && a[i] === b[j]) { ops.push([' ', a[i]]); i++; j++; }
      else if (i < a.length && (j === b.length || L[i + 1][j] >= L[i][j + 1])) ops.push(['-', a[i++]]);
      else ops.push(['+', b[j++]]);
    }
    // git 會把可滑動的新增／刪除區塊往下移到底
    for (let s = 0; s < ops.length; s++) {
      if (ops[s][0] === ' ' || (s && ops[s - 1][0] !== ' ')) continue;
      let e = s;
      while (e + 1 < ops.length && ops[e + 1][0] === ops[s][0]) e++;
      if (e + 1 < ops.length && ops[e + 1][0] !== ' ') { s = e; continue; }
      while (e + 1 < ops.length && ops[e + 1][0] === ' ' && ops[e + 1][1] === ops[s][1]) {
        const kind = ops[s][0];
        ops[e + 1][0] = kind; ops[s][0] = ' ';
        s++; e++;
      }
      s = e;
    }
    return ops;
  }

  function hunks(a, b) {
    const ops = lineOps(a, b);
    const out = [];
    let i = 0;
    while (i < ops.length) {
      while (i < ops.length && ops[i][0] === ' ') i++;
      if (i === ops.length) break;
      const start = Math.max(0, i - 3);
      let end = i, same = 0;
      for (let k = i; k < ops.length && same <= 6; k++) {
        if (ops[k][0] === ' ') same++; else { same = 0; end = k; }
      }
      const stop = Math.min(ops.length, end + 4);
      const cnt = (from, to, skip) => ops.slice(from, to).filter(o => o[0] !== skip).length;
      const aPos = cnt(0, start, '+'), bPos = cnt(0, start, '-');
      const aLen = cnt(start, stop, '+'), bLen = cnt(start, stop, '-');
      const span = (pos, len) => `${len ? pos + 1 : pos}${len === 1 ? '' : `,${len}`}`;
      const fn = a.slice(0, aPos).reverse().find(l => /^[A-Za-z_$]/.test(l));
      out.push(`@@ -${span(aPos, aLen)} +${span(bPos, bLen)} @@${fn ? ` ${fn.trimEnd()}` : ''}`);
      for (const [k, l] of ops.slice(start, stop)) out.push(k + l);
      i = stop;
    }
    return out;
  }

  const inPath = (file, paths) => !paths.length || paths.some(p => p === '' || file === p || file.startsWith(p + '/'));
  function changed(a, b, paths = []) {
    return [...new Set([...Object.keys(a), ...Object.keys(b)])].sort()
      .filter(f => textOf(a[f]) !== textOf(b[f]) && inPath(f, paths));
  }
  function patch(a, b, paths) {
    return changed(a, b, paths).flatMap(f => {
      const x = a[f], y = b[f], id = v => (v === undefined ? '0000000' : short(entrySha(v)));
      const head = [`diff --git a/${f} b/${f}`];
      if (x === undefined) head.push(`new file mode ${entryMode(y)}`);
      if (y === undefined) head.push(`deleted file mode ${entryMode(x)}`);
      head.push(`index ${id(x)}..${id(y)}${x !== undefined && y !== undefined ? ` ${entryMode(y)}` : ''}`);
      head.push(`--- ${x === undefined ? '/dev/null' : `a/${f}`}`, `+++ ${y === undefined ? '/dev/null' : `b/${f}`}`);
      return [...head, ...hunks(toLines(textOf(x)), toLines(textOf(y)))];
    });
  }
  function stat(a, b, paths) {
    const files = changed(a, b, paths);
    if (!files.length) return [];
    const rows = files.map(f => {
      const ops = lineOps(toLines(textOf(a[f])), toLines(textOf(b[f])));
      return { f, add: ops.filter(o => o[0] === '+').length, del: ops.filter(o => o[0] === '-').length };
    });
    const w = Math.max(...files.map(f => f.length)), nw = Math.max(...rows.map(r => String(r.add + r.del).length));
    const add = rows.reduce((s, r) => s + r.add, 0), del = rows.reduce((s, r) => s + r.del, 0);
    return [
      ...rows.map(r => ` ${r.f.padEnd(w)} | ${String(r.add + r.del).padStart(nw)} ${'+'.repeat(r.add)}${'-'.repeat(r.del)}`),
      ` ${files.length} file${files.length === 1 ? '' : 's'} changed${add || !del ? `, ${plural(add, 'insertion')}(+)` : ''}${del ? `, ${plural(del, 'deletion')}(-)` : ''}`,
    ];
  }

  // ---------- repo ----------
  class Repo {
    // origin: { tip, tags: { name: commit } }
    // linkedTo: 用 git worktree add 開出來的資料夾，和原 repo 共用 branch 與設定
    constructor(origin, url, { path, parentRepo = null, linkedTo = null }) {
      this.origin = origin; this.url = url; this.path = path; this.parentRepo = parentRepo;
      this.tip = origin.tip; this.tags = origin.tags;
      this.linked = !!linkedTo;
      this.shared = linkedTo ? linkedTo.shared : { branches: { main: origin.tip }, inited: false, trees: [] };
      this.shared.trees.push(this);
      this.head = { branch: 'main' };
      this.dirty = {};          // 還沒提交的修改 { 路徑: 內容 }
      this.bisect = null;
      this.sub = null;          // vendor/noisebox 的 clone
    }
    get branches() { return this.shared.branches; }
    get at() { return this.head.branch ? this.branches[this.head.branch] : this.head.commit; }
    get all() { return ancestors(this.tip); }              // 歷史是一直線，origin/main 永遠最新
    get work() { return { ...this.at.files, ...this.dirty }; }
    get edited() { return Object.keys(this.dirty).filter(f => this.dirty[f] !== this.at.files[f]).sort(); }
    usedBy(branch) { return this.shared.trees.find(t => t.head.branch === branch); }

    find(name) {
      const m = /^(.*?)((?:~\d*|\^)*)$/.exec(name);
      let c = null; const base = m[1];
      if (base === 'HEAD' || base === '@') c = this.at;
      else if (this.tags[base]) c = this.tags[base];
      else if (Object.hasOwn(this.branches, base.replace(/^refs\/heads\//, ''))) c = this.branches[base.replace(/^refs\/heads\//, '')];
      else if (['origin/main', 'origin/HEAD', 'origin'].includes(base)) c = this.tip;
      else if (/^[0-9a-f]{4,40}$/.test(base)) {
        const hit = this.all.filter(x => x.sha.startsWith(base));
        if (hit.length === 1) c = hit[0];
      }
      for (const s of m[2].match(/~\d*|\^/g) || []) {
        for (let k = s === '^' || s === '~' ? 1 : +s.slice(1); k-- && c;) c = c.parent;
      }
      return c;
    }
    rev(name) {
      const c = this.find(name);
      if (!c) throw new GitError(`fatal: ambiguous argument '${name}': unknown revision or path not in the working tree.\nUse '--' to separate paths from revisions, like this:\n'git <command> [<revision>...] -- [<file>...]'`);
      return c;
    }
    deco(c) {
      const d = [];
      if (c === this.at) d.push(this.head.branch ? `HEAD -> ${this.head.branch}` : 'HEAD');
      for (const t of Object.keys(this.tags)) if (this.tags[t] === c) d.push(`tag: ${t}`);
      if (c === this.tip) d.push('origin/main', 'origin/HEAD');
      for (const b of Object.keys(this.branches).sort().reverse()) if (this.branches[b] === c && b !== this.head.branch) d.push(b);
      return d.length ? ` (${d.join(', ')})` : '';
    }
    describe(c) {
      const tagOf = x => Object.keys(this.tags).find(t => this.tags[t] === x);
      for (let x = c, n = 0; x; x = x.parent, n++) if (tagOf(x)) return n ? `${tagOf(x)}-${n}-g${short(c.sha)}` : tagOf(x);
      for (const x of this.all.slice().reverse()) if (tagOf(x) && isAncestor(c, x)) return `${tagOf(x)}~${x.n - c.n}`;
      return 'heads/main';
    }
    get pin() { const v = this.at.files['vendor/noisebox']; return v ? v.gitlink : null; }
    get subMoved() { return !!(this.sub && this.pin && this.sub.at.sha !== this.pin); }
  }

  const header = (repo, c, deco = true) => [`commit ${c.sha}${deco ? repo.deco(c) : ''}`, `Author: ${c.name} <${c.email}>`, `Date:   ${fmtDate(c.time)}`, '', `    ${c.msg}`];
  const parentFiles = c => (c.parent ? c.parent.files : {});

  // 目前目錄相對於 repo 根目錄
  const relative = (repo, cwd) => cwd.slice(repo.path.length).replace(/^\//, '');
  function repoPath(repo, cwd, p) {
    const parts = relative(repo, cwd).split('/').filter(Boolean);
    for (const s of p.split('/')) { if (s === '..') parts.pop(); else if (s && s !== '.') parts.push(s); }
    return parts.join('/');
  }
  function splitPaths(repo, cwd, args) {
    const cut = args.indexOf('--');
    const known = p => { const r = repoPath(repo, cwd, p); return r === '' || Object.keys(repo.at.files).some(f => f === r || f.startsWith(r + '/')); };
    let revs = cut < 0 ? args : args.slice(0, cut), paths = cut < 0 ? [] : args.slice(cut + 1);
    if (cut < 0) {
      const i = revs.findIndex(a => !a.includes('..') && !repo.find(a) && known(a));
      if (i >= 0) { paths = revs.slice(i); revs = revs.slice(0, i); }
    }
    return { revs, paths: paths.map(p => repoPath(repo, cwd, p)) };
  }

  // ---------- 指令 ----------
  const commands = {
    log(repo, args, ctx) {
      const o = { rest: [] };
      for (let i = 0; i < args.length; i++) {
        const a = args[i]; let m;
        if (a === '--') { o.rest.push(...args.slice(i)); break; }
        if (a === '--oneline') o.oneline = true;
        else if (a === '--stat') o.stat = true;
        else if (a === '-p' || a === '--patch') o.patch = true;
        else if (a === '--reverse') o.reverse = true;
        else if (a === '--graph') o.graph = true;
        else if (a === '--all') o.all = true;
        else if (a === '--decorate') continue;
        else if (a === '-n' || a === '--max-count') o.max = +args[++i];
        else if ((m = /^(?:-n|-|--max-count=)(\d+)$/.exec(a))) o.max = +m[1];
        else if (a === '-S') o.pick = args[++i];
        else if (a.startsWith('-S')) o.pick = a.slice(2);
        else if ((m = /^--author=(.+)$/.exec(a))) o.author = m[1];
        else if ((m = /^--grep=(.+)$/.exec(a))) o.grep = m[1];
        else if (a.startsWith('-')) throw unsupported(`git log ${a}`);
        else o.rest.push(a);
      }
      if (o.graph && !o.oneline) throw unsupported('不加 --oneline 的 --graph');
      const { revs, paths } = splitPaths(repo, ctx.cwd, o.rest);
      let list, skip = [];
      if (o.all) list = repo.all;
      else if (revs[0] && revs[0].includes('..')) {
        const [x, y] = revs[0].split('..');
        skip = ancestors(repo.rev(x || 'HEAD')); list = ancestors(repo.rev(y || 'HEAD'));
      } else list = ancestors(repo.rev(revs[0] || 'HEAD'));
      const count = (files, s) => Object.keys(files).filter(f => inPath(f, paths)).map(f => [f, textOf(files[f]).split(s).length - 1]);
      list = list.filter(c => !skip.includes(c)
        && (!paths.length || changed(parentFiles(c), c.files, paths).length)
        && (!o.author || `${c.name} <${c.email}>`.includes(o.author))
        && (!o.grep || c.msg.includes(o.grep))
        && (o.pick === undefined || (() => {
          const a = Object.fromEntries(count(parentFiles(c), o.pick)), b = Object.fromEntries(count(c.files, o.pick));
          return [...new Set([...Object.keys(a), ...Object.keys(b)])].some(f => (a[f] || 0) !== (b[f] || 0));
        })()));
      if (o.max !== undefined) list = list.slice(0, o.max);
      if (o.reverse) list.reverse();
      const out = [];
      list.forEach((c, i) => {
        const pre = o.graph ? '* ' : '';
        if (o.oneline) out.push(`${pre}${short(c.sha)}${repo.deco(c)} ${c.msg}`);
        else { if (i) out.push(''); out.push(...header(repo, c)); }
        const gap = o.oneline ? [] : [''];
        const limit = o.pick !== undefined ? changed(parentFiles(c), c.files, paths).filter(f => textOf(parentFiles(c)[f]).split(o.pick).length !== textOf(c.files[f]).split(o.pick).length) : paths;
        if (o.stat) out.push(...gap, ...stat(parentFiles(c), c.files, limit));
        if (o.patch) out.push(...(o.stat ? [''] : gap), ...patch(parentFiles(c), c.files, limit));
      });
      return out;
    },

    show(repo, args, ctx) {
      const flags = args.filter(a => a.startsWith('-') && a !== '--');
      const bad = flags.find(f => !['--stat', '--oneline', '-p', '--patch', '-s', '--no-patch', '--decorate'].includes(f));
      if (bad) throw unsupported(`git show ${bad}`);
      const rest = args.filter(a => !flags.includes(a));
      const target = rest[0] || 'HEAD';
      if (target.includes(':')) {
        const [r, p] = target.split(':'), c = repo.rev(r || 'HEAD'), v = c.files[p];
        if (v === undefined) throw new GitError(`fatal: path '${p}' does not exist in '${r}'`);
        if (isLink(v)) throw new GitError(`fatal: bad object ${target}`);
        return toLines(v);
      }
      const { revs, paths } = splitPaths(repo, ctx.cwd, rest);
      const c = repo.rev(revs[0] || 'HEAD');
      const one = flags.includes('--oneline');
      const out = one ? [`${short(c.sha)}${repo.deco(c)} ${c.msg}`] : header(repo, c);
      if (flags.includes('-s') || flags.includes('--no-patch')) return out;
      const body = (flags.includes('--stat') ? stat : patch)(parentFiles(c), c.files, paths);
      return body.length ? [...out, ...(one ? [] : ['']), ...body] : out;
    },

    diff(repo, args, ctx) {
      const flags = args.filter(a => a.startsWith('-') && a !== '--');
      const bad = flags.find(f => f !== '--stat');
      if (bad) throw unsupported(`git diff ${bad}`);
      let { revs, paths } = splitPaths(repo, ctx.cwd, args.filter(a => !flags.includes(a)));
      if (revs[0] && revs[0].includes('..')) revs = revs[0].split(/\.{2,3}/).map(r => r || 'HEAD');
      const work = repo.work;
      if (repo.sub && repo.pin) work['vendor/noisebox'] = { gitlink: repo.sub.at.sha };
      const a = revs[0] ? repo.rev(revs[0]).files : repo.at.files;
      const b = revs[1] ? repo.rev(revs[1]).files : work;
      return (flags.length ? stat : patch)(a, b, paths);
    },

    status(repo, args) {
      if (args.length) throw unsupported(`git status ${args[0]}`);
      const out = repo.head.branch ? [`On branch ${repo.head.branch}`, ...upstream(repo), ...(repo.head.branch === 'main' ? [''] : [])] : [repo.head.label ? `HEAD detached at ${repo.head.label}` : 'Not currently on any branch.'];
      if (repo.bisect) {
        out.push(`You are currently bisecting, started from branch '${repo.bisect.from.branch || short(repo.bisect.from.commit.sha)}'.`, '  (use "git bisect reset" to get back to the original branch)', '');
      }
      if (repo.subMoved || repo.edited.length) {
        out.push('Changes not staged for commit:', '  (use "git add <file>..." to update what will be committed)', '  (use "git restore <file>..." to discard changes in working directory)',
          ...repo.edited.map(f => `\tmodified:   ${f}`), ...(repo.subMoved ? ['\tmodified:   vendor/noisebox (new commits)'] : []), '', 'no changes added to commit (use "git add" and/or "git commit -a")');
      } else out.push('nothing to commit, working tree clean');
      return out;
    },

    checkout(repo, args) { return move(repo, args, 'checkout'); },
    switch(repo, args) { return move(repo, args, 'switch'); },

    branch(repo, args) {
      const flags = args.filter(a => a.startsWith('-')), names = args.filter(a => !a.startsWith('-'));
      const bad = flags.find(a => !['-a', '--all', '-r', '--list', '--show-current', '-d', '-D', '--delete'].includes(a));
      if (bad) throw unsupported(`git branch ${bad}`);
      if (flags.includes('--show-current')) return repo.head.branch ? [repo.head.branch] : [];
      if (flags.some(f => ['-d', '-D', '--delete'].includes(f))) {
        if (!names.length) throw new GitError('fatal: branch name required');
        return names.map(n => {
          if (!Object.hasOwn(repo.branches, n)) throw new GitError(`error: branch '${n}' not found`, 1);
          const used = repo.usedBy(n);
          if (used) throw new GitError(`error: cannot delete branch '${n}' used by worktree at '${used.path}'`, 1);
          const c = repo.branches[n];
          if (!flags.includes('-D') && !isAncestor(c, repo.at)) throw new GitError(`error: the branch '${n}' is not fully merged.\nIf you are sure you want to delete it, run 'git branch -D ${n}'`, 1);
          delete repo.branches[n];
          return `Deleted branch ${n} (was ${short(c.sha)}).`;
        });
      }
      if (names.length && !flags.includes('--list')) { newBranch(repo, names[0], names[1]); return []; }
      const out = [];
      if (!args.includes('-r')) {
        if (!repo.head.branch) out.push(repo.bisect ? `* (no branch, bisect started on ${repo.bisect.from.branch || short(repo.bisect.from.commit.sha)})` : repo.head.label ? `* (HEAD detached at ${repo.head.label})` : '* (no branch)');
        for (const b of Object.keys(repo.branches).sort()) out.push(`${b === repo.head.branch ? '*' : repo.usedBy(b) ? '+' : ' '} ${b}`);
      }
      const p = args.includes('-r') ? '' : 'remotes/';
      if (args.some(a => ['-a', '--all', '-r'].includes(a))) out.push(`  ${p}origin/HEAD -> origin/main`, `  ${p}origin/main`);
      return out;
    },
    tag(repo, args) { if (args.length && args[0] !== '-l' && args[0] !== '--list') throw unsupported('建立或刪除 tag'); return Object.keys(repo.tags).sort(); },
    remote(repo, args) { return args[0] === '-v' ? [`origin\t${repo.url} (fetch)`, `origin\t${repo.url} (push)`] : ['origin']; },
    describe(repo, args) {
      const c = repo.rev(args.find(a => !a.startsWith('-')) || 'HEAD');
      if (!args.includes('--tags')) throw new GitError(Object.keys(repo.tags).length ? `fatal: No annotated tags can describe '${c.sha}'.\nHowever, there were unannotated tags: try --tags.` : 'fatal: No names found, cannot describe anything.');
      const d = repo.describe(c);
      if (/~|heads/.test(d)) throw new GitError(`fatal: No tags can describe '${c.sha}'.\nTry --always, or create some tags.`);
      return [d];
    },

    'rev-parse'(repo, args) {
      const s = args.includes('--short');
      if (args.includes('--show-toplevel')) return [repo.path];
      return args.filter(a => !a.startsWith('-')).map(a => {
        let sha;
        if (a.includes(':')) {
          const [r, p] = a.split(':'), v = repo.rev(r || 'HEAD').files[p];
          if (v === undefined) throw new GitError(`fatal: path '${p}' does not exist in '${r}'`);
          sha = entrySha(v);
        } else sha = repo.rev(a).sha;
        return s ? short(sha) : sha;
      });
    },
    'ls-tree'(repo, args, ctx) {
      const flags = args.filter(a => a.startsWith('-')), rest = args.filter(a => !a.startsWith('-'));
      if (flags.some(f => f !== '-r')) throw unsupported(`git ls-tree ${flags[0]}`);
      if (!rest.length) throw new GitError('usage: git ls-tree [-r] <tree-ish> [<path>...]', 129);
      const files = repo.rev(rest[0]).files;
      const row = (e, path) => `${e.mode.padStart(6, '0')} ${e.type} ${e.sha()}\t${path}`;
      const walk = prefix => treeEntries(files, prefix).flatMap(e => (flags.length && e.type === 'tree' ? walk(`${prefix}${e.name}/`) : [row(e, prefix + e.name)]));
      if (rest.length === 1) return walk('');
      return rest.slice(1).flatMap(p => {
        const deep = p.endsWith('/'), path = repoPath(repo, ctx.cwd, p), cut = path.lastIndexOf('/') + 1;
        const hit = treeEntries(files, path.slice(0, cut)).find(e => e.name === path.slice(cut));
        if (!hit) return [];
        return hit.type === 'tree' && (deep || flags.length) ? walk(`${path}/`) : [row(hit, path)];
      });
    },

    submodule(repo, args, ctx) {
      const P = 'vendor/noisebox';
      const sub = args[0] && !args[0].startsWith('-') ? args[0] : 'status';
      const flags = args.filter(a => a.startsWith('-'));
      if (!repo.at.files[P]) return [];
      const url = /url = (.*)/.exec(repo.at.files['.gitmodules'])[1];
      const register = () => { if (repo.shared.inited) return []; repo.shared.inited = true; return [`Submodule '${P}' (${url}) registered for path '${P}'`]; };
      if (sub === 'status') {
        if (!repo.sub) return [`-${repo.pin} ${P}`];
        const c = repo.sub.at;
        return [`${repo.subMoved ? '+' : ' '}${c.sha} ${P} (${repo.sub.describe(c)})`];
      }
      if (sub === 'init') return register();
      if (sub === 'update') {
        const bad = flags.find(f => !['--init', '--recursive', '--remote'].includes(f));
        if (bad) throw unsupported(`git submodule update ${bad}`);
        const named = args.slice(1).some(a => !a.startsWith('-'));
        const out = flags.includes('--init') ? register() : [];
        if (!repo.shared.inited) return named ? [`Submodule path '${P}' not initialized`, "Maybe you want to use 'update --init'?"] : [];
        const fresh = !repo.sub;
        if (fresh) {
          out.push(`Cloning into '${repo.path}/${P}'...`);
          repo.sub = ctx.world.clone(url, `${repo.path}/${P}`, repo);
        }
        const target = flags.includes('--remote') ? repo.sub.tip : repo.sub.find(repo.pin);
        if (fresh || repo.sub.at !== target) {
          repo.sub.head = { commit: target, label: short(target.sha) };
          out.push(`Submodule path '${P}': checked out '${target.sha}'`);
        }
        return out;
      }
      throw unsupported(`git submodule ${sub}`);
    },

    bisect(repo, args, ctx) {
      const [sub, ...rest] = args;
      const b = repo.bisect;
      if (!sub) throw new GitError("usage: git bisect [help|start|bad|good|new|old|terms|skip|next|reset|visualize|view|replay|log|run]", 1);
      if (sub === 'start') {
        const revs = rest.filter(r => r !== '--').map(r => repo.rev(r));
        const from = b ? b.from : repo.head;
        if (b) repo.head = b.from;
        repo.bisect = { from, bad: null, good: [], log: [], found: null, tests: 0 };
        // 逐一登記起訖，最後才選中點；log 的寫法跟著真 git
        const nb = repo.bisect;
        const names = rest.filter(r => r !== '--');
        revs.forEach((c, i) => { if (i) nb.good.push(c); else nb.bad = c; nb.log.push(`# ${i ? 'good' : 'bad'}: [${c.sha}] ${c.msg}`); });
        nb.log.push(`git bisect start${names.map(n => ` '${n}'`).join('')}`);
        return bisectNext(repo, ctx);
      }
      if (sub === 'reset') {
        if (!b) return ['We are not bisecting.'];
        const prev = repo.at, detached = !repo.head.branch;
        repo.bisect = null;
        if (rest[0]) { const c = repo.rev(rest[0]); repo.head = { commit: c, label: rest[0] }; } else repo.head = b.from;
        const out = detached && prev !== repo.at ? [`Previous HEAD position was ${line1(prev)}`] : [];
        if (repo.head.branch) out.push(`${detached ? 'Switched to branch' : 'Already on'} '${repo.head.branch}'`, ...upstream(repo));
        else out.push(`HEAD is now at ${line1(repo.at)}`);
        return out;
      }
      if (sub === 'log') {
        if (!b) throw new GitError('error: We are not bisecting.', 1);
        return b.log.slice();
      }
      if (sub === 'good' || sub === 'bad') {
        if (!b) throw new GitError('You need to start by "git bisect start"\n', 1);
        const list = rest.length ? rest.map(r => repo.rev(r)) : [repo.at];
        if (sub === 'bad' && list.length > 1) throw new GitError("error: 'git bisect bad' can take only one argument.", 1);
        for (const c of list) {
          if (sub === 'bad') b.bad = c; else b.good.push(c);
          b.log.push(`# ${sub}: [${c.sha}] ${c.msg}`, `git bisect ${sub} ${c.sha}`);
        }
        b.tests++;
        return bisectNext(repo, ctx);
      }
      if (sub === 'run') {
        if (!b || !b.bad || !b.good.length) throw new GitError('error: bisect run failed: no command provided or good/bad not set'.replace(/no command.*/, "please mark at least one good and one bad commit first"), 1);
        if (!rest.length) throw new GitError('error: bisect run failed: no command provided.', 1);
        const out = [];
        for (let guard = 0; guard < 99 && !b.found; guard++) {
          out.push(`running ${rest.map(r => `'${r}'`).join(' ')}`);
          const r = ctx.exec(rest);
          out.push(...r.out);
          if (r.code >= 126) throw new GitError([...out, `error: bisect run failed: exit code ${r.code} from ${rest.map(x => ` '${x}'`).join('')} is < 0 or >= 128`].join('\n'), 1);
          out.push(...commands.bisect(repo, [r.code ? 'bad' : 'good'], ctx));
        }
        out.push('bisect found first bad commit');
        return out;
      }
      throw unsupported(`git bisect ${sub}`);
    },
  };

  function bisectNext(repo) {
    const b = repo.bisect;
    if (!b.bad && !b.good.length) { b.log.push('# status: waiting for both good and bad commits'); return ['status: waiting for both good and bad commits']; }
    if (!b.bad) { const s = `waiting for bad commit, ${plural(b.good.length, 'good commit')} known`; b.log.push(`# status: ${s}`); return [`status: ${s}`]; }
    if (!b.good.length) { b.log.push('# status: waiting for good commit(s), bad commit known'); return ['status: waiting for good commit(s), bad commit known']; }
    if (b.good.some(g => !isAncestor(g, b.bad))) {
      throw new GitError('Some good revs are not ancestors of the bad rev.\ngit bisect cannot work properly in this case.\nMaybe you mistook good and bad revs?', 3);
    }
    const cleared = new Set(b.good.flatMap(ancestors));
    const left = ancestors(b.bad).filter(c => !cleared.has(c)).reverse();     // 舊 → 新，最後一個是 bad
    if (!left.length) throw new GitError(`${b.bad.sha} was both good and bad`, 1);
    const go = c => { keepEdits(repo, c); repo.head = { commit: c, label: c.sha.slice(0, 7) }; };
    if (left.length === 1) {
      const c = left[0];
      if (!b.found) b.log.push(`# first bad commit: [${c.sha}] ${c.msg}`);
      b.found = c;
      return [`${c.sha} is the first bad commit`, ...header(repo, c, false), '', ...stat(parentFiles(c), c.files)];
    }
    b.found = null;
    // 真 git 在剩 3 個時會挑第 2 個，其餘取中點
    const n = left.length, w = n === 3 ? 2 : Math.floor(n / 2), pick = left[w - 1];
    const lg = Math.floor(Math.log2(n)), e = 1 << lg, steps = n < 3 ? 0 : e < 3 * (n - e) ? lg : lg - 1;
    go(pick);
    return [`Bisecting: ${plural(n - w - 1, 'revision')} left to test after this (roughly ${plural(steps, 'step')})`, `[${pick.sha}] ${pick.msg}`];
  }

  const DETACHED = name => ["Note: switching to '" + name + "'.", '',
    "You are in 'detached HEAD' state. You can look around, make experimental", 'changes and commit them, and you can discard any commits you make in this', 'state without impacting any branches by switching back to a branch.', '',
    'If you want to create a new branch to retain commits you create, you may', 'do so (now or later) by using -c with the switch command. Example:', '',
    '  git switch -c <new-branch-name>', '', 'Or undo this operation with:', '', '  git switch -', '',
    'Turn off this advice by setting config variable advice.detachedHead to false', ''];

  const upstream = repo => (repo.head.branch === 'main' ? ["Your branch is up to date with 'origin/main'."] : []);

  // 切換版本前，確認不會蓋掉還沒提交的修改
  function keepEdits(repo, target) {
    const hit = repo.edited.filter(f => target.files[f] !== repo.at.files[f]);
    if (hit.length) throw new GitError(['error: Your local changes to the following files would be overwritten by checkout:', ...hit.map(f => `\t${f}`), 'Please commit your changes or stash them before you switch branches.', 'Aborting'].join('\n'), 1);
  }

  function newBranch(repo, name, start = 'HEAD') {
    if (/^-|\.\.|[\s~^:?*[\\]|\/$|\.lock$/.test(name)) throw new GitError(`fatal: '${name}' is not a valid branch name`);
    if (Object.hasOwn(repo.branches, name)) throw new GitError(`fatal: a branch named '${name}' already exists`);
    if (start.startsWith('origin')) throw unsupported('從 origin 的 branch 開新 branch');
    const c = repo.find(start);
    if (!c) throw new GitError(`fatal: not a valid object name: '${start}'`);
    repo.branches[name] = c;
    return c;
  }

  commands.worktree = function (repo, args, ctx) {
    const [sub, ...rest] = args, flags = rest.filter(a => a.startsWith('-'));
    const trees = repo.shared.trees, world = ctx.world;
    if (sub === 'list') {
      if (flags.length) throw unsupported(`git worktree list ${flags[0]}`);
      const w = Math.max(...trees.map(t => t.path.length));
      return trees.slice(0, 1).concat(trees.slice(1).sort((a, b) => (a.path < b.path ? -1 : 1)))
        .map(t => `${t.path.padEnd(w + 1)} ${short(t.at.sha)} ${t.head.branch ? `[${t.head.branch}]` : '(detached HEAD)'}`);
    }
    if (sub === 'add') {
      let name = null; const pos = [];
      for (let i = 0; i < rest.length; i++) {
        if (rest[i] === '-b') name = rest[++i];
        else if (rest[i] === '--detach' || rest[i] === '-d') continue;
        else if (rest[i].startsWith('-')) throw unsupported(`git worktree add ${rest[i]}`);
        else pos.push(rest[i]);
      }
      const detach = flags.includes('--detach') || flags.includes('-d'), [dir, from] = pos;
      if (!dir) throw unsupported('沒有寫資料夾的 git worktree add。寫法是 git worktree add <資料夾> <版本>');
      const path = world.resolve(dir, ctx.cwd), base = path.split('/').pop();
      const exists = world.repos.has(path) || world.stat(path);
      if (!exists && !world.isTop(path)) throw new GitError(`【沙盒】請把資料夾開在 repo 外面，例如 ../${base}。放進 repo 裡，git status 會把它當成一堆沒追蹤的檔案。`, 1);
      const has = n => Object.hasOwn(repo.branches, n);
      const c = repo.find(from || 'HEAD');
      if (!c) throw new GitError(`fatal: invalid reference: ${from}`);
      let head, says;
      const taken = n => { const u = repo.usedBy(n); if (u) throw new GitError(`fatal: '${n}' is already used by worktree at '${u.path}'`); };
      if (name || (!from && !detach && !has(base))) {
        const n = name || base;
        says = `Preparing worktree (new branch '${n}')`;
        try { newBranch(repo, n, from); } catch (e) { throw new GitError(`${says}\n${e.message}`, 255); }
        head = { branch: n };
      } else if (!detach && (from ? has(from) : true)) {
        const n = from || base;
        says = `Preparing worktree (checking out '${n}')`;
        try { taken(n); } catch (e) { throw new GitError(`${says}\n${e.message}`, e.code); }
        head = { branch: n };
      } else { says = `Preparing worktree (detached HEAD ${short(c.sha)})`; head = { commit: c, label: null }; }      // 真 git 在這裡也不記來源
      if (exists) throw new GitError(`${says}\nfatal: '${dir}' already exists`);
      const t = world.link(repo, path); t.head = head;
      world.log.push({ add: t.at, path });
      return [says, `HEAD is now at ${line1(t.at)}`];
    }
    if (sub === 'remove') {
      const force = flags.some(f => f === '--force' || f === '-f');
      const bad = flags.find(f => !['--force', '-f'].includes(f));
      if (bad) throw unsupported(`git worktree remove ${bad}`);
      const dir = rest.find(a => !a.startsWith('-'));
      if (!dir) throw unsupported('沒有寫資料夾的 git worktree remove');
      const path = world.resolve(dir, ctx.cwd), t = trees.find(x => x.path === path);
      if (!t) throw new GitError(`fatal: '${dir}' is not a working tree`);
      if (!t.linked) throw new GitError(`fatal: '${dir}' is a main working tree`);
      if (!force && t.sub) throw new GitError('fatal: working trees containing submodules cannot be moved or removed');
      if (world.cwd === path || world.cwd.startsWith(path + '/')) throw new GitError('【沙盒】你正站在這個資料夾裡。先 cd 回原本的資料夾，再把它收掉。', 1);
      trees.splice(trees.indexOf(t), 1);
      for (const p of [...world.repos.keys()]) if (p === path || p.startsWith(path + '/')) world.repos.delete(p);
      world.log.push({ remove: path });
      return [];
    }
    if (sub === 'prune') return [];
    throw unsupported(sub ? `git worktree ${sub}` : '沒有寫動作的 git worktree。可以用 add、list、remove');
  };

  function move(repo, args, verb) {
    const make = args.findIndex(a => ['-b', '-c', '--create'].includes(a) && a !== (verb === 'switch' ? '-b' : '-c'));
    if (make >= 0) {
      const [name, start, ...more] = args.slice(make + 1);
      if (!name) throw new GitError(`error: switch \`${verb === 'switch' ? 'c' : 'b'}' requires a value`, 129);
      if (make > 0 || more.length || (start || '').startsWith('-')) throw unsupported(`這種 git ${verb} 寫法`);
      const c = repo.find(start || 'HEAD');
      if (!c) throw new GitError(verb === 'switch' ? `fatal: invalid reference: ${start}` : `fatal: '${start}' is not a commit and a branch '${name}' cannot be created from it`);
      if (Object.hasOwn(repo.branches, name)) throw new GitError(`fatal: a branch named '${name}' already exists`);
      keepEdits(repo, c);
      const was = repo.head, wasAt = repo.at;
      newBranch(repo, name, start);
      repo.head = { branch: name }; repo.prev = was;
      return [...(start ? carried(repo) : []), ...(!was.branch && wasAt !== c ? [`Previous HEAD position was ${line1(wasAt)}`] : []), `Switched to a new branch '${name}'`];
    }
    const flags = args.filter(a => a.startsWith('-') && a !== '-'), rest = args.filter(a => !flags.includes(a));
    const detach = flags.includes('--detach') || flags.includes('-d');
    const bad = flags.find(f => !['--detach', '-d'].includes(f));
    if (bad) throw unsupported(`git ${verb} ${bad}`);
    let name = rest[0] || 'HEAD';
    if (rest.length > 1) throw unsupported(`git ${verb} 還原檔案`);
    let next;
    if (name === '-') { if (!repo.prev) throw new GitError(verb === 'switch' ? 'fatal: invalid reference: @{-1}' : "error: pathspec '-' did not match any file(s) known to git", 1); next = repo.prev; if (next.commit) name = next.commit.sha; }
    else if (Object.hasOwn(repo.branches, name) && !detach) {
      const u = repo.usedBy(name);
      if (u && u !== repo) throw new GitError(`fatal: '${name}' is already used by worktree at '${u.path}'`);
      next = { branch: name };
    }
    else {
      const c = repo.find(name);
      if (!c) throw new GitError(verb === 'switch' ? `fatal: invalid reference: ${name}` : `error: pathspec '${name}' did not match any file(s) known to git`, verb === 'switch' ? 128 : 1);
      if (verb === 'switch' && !detach) {
        const kind = repo.tags[name] ? 'tag' : name.startsWith('origin') ? 'remote branch' : 'commit';
        throw new GitError(`fatal: a branch is expected, got ${kind} '${name}'\nhint: If you want to detach HEAD at the commit, try again with the --detach option.`);
      }
      next = { commit: c, label: repo.tags[name] || name.startsWith('origin') ? name : short(c.sha) };
    }
    const was = repo.head, wasAt = repo.at;
    keepEdits(repo, next.branch ? repo.branches[next.branch] : next.commit);
    repo.head = next; repo.prev = was;
    const out = carried(repo);
    if (!was.branch && wasAt !== repo.at) out.push(`Previous HEAD position was ${line1(wasAt)}`);
    if (next.branch) out.push(`${was.branch === next.branch ? 'Already on' : 'Switched to branch'} '${next.branch}'`, ...upstream(repo));
    else { if (was.branch && !detach) out.push(...DETACHED(name)); out.push(`HEAD is now at ${line1(next.commit)}`); }
    return out;
  }

  const carried = repo => [...repo.edited, ...(repo.subMoved ? ['vendor/noisebox'] : [])].map(f => `M\t${f}`);

  root.Git = { sha1, hashBlob, makeCommit, Repo, GitError, commands, unsupported, ancestors, isAncestor, isLink, short, treeEntries };
})(typeof window === 'undefined' ? globalThis : window);
