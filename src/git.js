// 迷你 git 的底層：物件、diff、三方合併、repo 狀態。指令在 commands.js。
// commit / tree / blob 的 SHA-1 算法與真 git 相同，test/parity.test.js 會逐字比對輸出。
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
  // name/email/time 是作者，cname/cemail/ctime 是提交者（rebase、cherry-pick 之後兩者會不同）
  function makeCommit({ files, parents = [], name, email, time, cname = name, cemail = email, ctime = time, msg, end = '\n' }) {
    const body = `tree ${hashTree(files)}\n${parents.map(p => `parent ${p.sha}\n`).join('')}author ${name} <${email}> ${time} +0800\ncommitter ${cname} <${cemail}> ${ctime} +0800\n\n${msg}${end}`;
    return { sha: hashObject('commit', enc.encode(body)), files, parents, parent: parents[0] || null, name, email, time, cname, cemail, ctime, msg, subject: msg.split('\n')[0] };
  }

  // ---------- 小工具 ----------
  const short = sha => sha.slice(0, 7);
  const line1 = c => `${short(c.sha)} ${c.subject}`;
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  function fmtDate(t) {
    const d = new Date((t + TZ) * 1000);
    const two = x => String(x).padStart(2, '0');
    return `${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getUTCDay()]} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getUTCMonth()]} ${d.getUTCDate()} ${two(d.getUTCHours())}:${two(d.getUTCMinutes())}:${two(d.getUTCSeconds())} ${d.getUTCFullYear()} +0800`;
  }

  // 依提交時間由新到舊走訪，和 git log 的預設順序相同
  function walk(tips, { stop = new Set(), follow = c => c.parents } = {}) {
    const queue = [], seen = new Set(), out = [];
    const push = c => {
      if (!c || seen.has(c) || stop.has(c)) return;
      seen.add(c);
      const i = queue.findIndex(q => q.ctime < c.ctime);
      if (i < 0) queue.push(c); else queue.splice(i, 0, c);
    };
    tips.forEach(push);
    while (queue.length) { const c = queue.shift(); out.push(c); follow(c).forEach(push); }
    return out;
  }
  const ancestors = c => (c ? walk([c]) : []);
  const isAncestor = (a, b) => ancestors(b).includes(a);
  function mergeBase(a, b) {
    const A = new Set(ancestors(a));
    const both = ancestors(b).filter(c => A.has(c));
    return both.find(c => !both.some(d => d !== c && isAncestor(c, d))) || null;
  }

  class GitError extends Error { constructor(msg, code = 128) { super(msg); this.code = code; } }
  const unsupported = what => new GitError(`【沙盒】還沒支援 ${what}。輸入 help 看目前能用的指令。`, 1);

  // ---------- diff ----------
  const textOf = v => (v === undefined ? '' : isLink(v) ? `Subproject commit ${v.gitlink}${v.dirty ? '-dirty' : ''}\n` : v);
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
      if (x !== undefined && y !== undefined && isLink(x) !== isLink(y)) throw unsupported('檔案和 submodule 互換的 diff');
      const head = [`diff --git a/${f} b/${f}`];
      if (x === undefined) head.push(`new file mode ${entryMode(y)}`);
      if (y === undefined) head.push(`deleted file mode ${entryMode(x)}`);
      head.push(`index ${id(x)}..${id(y)}${x !== undefined && y !== undefined ? ` ${entryMode(y)}` : ''}`);
      if (!textOf(x) && !textOf(y)) return head;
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
      ` ${files.length} file${files.length === 1 ? '' : 's'} changed${add || !del ? `, ${plural(add, 'insertion')}(+)` : ''}${del || !add ? `, ${plural(del, 'deletion')}(-)` : ''}`,
    ];
  }

  const modes = (a, b) => changed(a, b).flatMap(f => (a[f] === undefined ? [` create mode ${entryMode(b[f])} ${f}`] : b[f] === undefined ? [` delete mode ${entryMode(a[f])} ${f}`] : []));

  // ---------- 三方合併（照 git 的 xdiff：相鄰或重疊的改動算衝突，再切掉兩邊相同的行） ----------
  function edits(a, b) {
    const out = []; let i = 0, j = 0, cur = null;
    for (const [k] of lineOps(a, b)) {
      if (k === ' ') { cur = null; i++; j++; continue; }
      if (!cur) out.push(cur = { i1: i, n1: 0, i2: j, n2: 0 });
      if (k === '-') { cur.n1++; i++; } else { cur.n2++; j++; }
    }
    return out;
  }
  function merge3(base, ours, theirs, [la, lb]) {
    const O = toLines(base), A = toLines(ours), B = toLines(theirs), same = (x, y) => x.length === y.length && x.every((l, i) => l === y[i]);
    const c1 = edits(O, A), c2 = edits(O, B), list = [];
    const add = (mode, i0, n0, i1, n1, i2, n2) => {
      const m = list.at(-1);
      if (m && (i1 <= m.i1 + m.n1 || i2 <= m.i2 + m.n2)) {
        if (mode !== m.mode) m.mode = 0;
        m.n0 = i0 + n0 - m.i0; m.n1 = i1 + n1 - m.i1; m.n2 = i2 + n2 - m.i2;
      } else list.push({ mode, i0, n0, i1, n1, i2, n2 });
    };
    while (c1.length && c2.length) {
      const x = c1[0], y = c2[0];
      if (x.i1 + x.n1 < y.i1) { add(1, x.i1, x.n1, x.i2, x.n2, y.i2 - y.i1 + x.i1, x.n1); c1.shift(); continue; }
      if (y.i1 + y.n1 < x.i1) { add(2, y.i1, y.n1, x.i2 - x.i1 + y.i1, y.n1, y.i2, y.n2); c2.shift(); continue; }
      if (!(x.i1 === y.i1 && x.n1 === y.n1 && same(A.slice(x.i2, x.i2 + x.n2), B.slice(y.i2, y.i2 + y.n2)))) {
        const off = x.i1 - y.i1, end = off + x.n1 - y.n1;
        let i0 = x.i1, i1 = x.i2, i2 = y.i2;
        if (off > 0) { i0 -= off; i1 -= off; } else i2 += off;
        let n0 = x.i1 + x.n1 - i0, n1 = x.i2 + x.n2 - i1, n2 = y.i2 + y.n2 - i2;
        if (end < 0) { n0 -= end; n1 -= end; } else n2 += end;
        add(0, i0, n0, i1, n1, i2, n2);
      }
      const e1 = x.i1 + x.n1, e2 = y.i1 + y.n1;
      if (e1 >= e2) c2.shift();
      if (e2 >= e1) c1.shift();
    }
    for (const x of c1) add(1, x.i1, x.n1, x.i2, x.n2, x.i1 + B.length - O.length, x.n1);
    for (const y of c2) add(2, y.i1, y.n1, y.i1 + A.length - O.length, y.n1, y.i2, y.n2);
    // 衝突區裡兩邊相同的行移出去，但間隔 3 行以內的衝突再併回來
    const fine = [];
    for (const m of list) {
      if (m.mode || !m.n1 || !m.n2) { fine.push(m); continue; }
      const parts = edits(A.slice(m.i1, m.i1 + m.n1), B.slice(m.i2, m.i2 + m.n2));
      for (const p of parts) {
        const q = { mode: 0, i1: m.i1 + p.i1, n1: p.n1, i2: m.i2 + p.i2, n2: p.n2 }, last = fine.at(-1);
        if (last && last.mode === 0 && q.i1 - (last.i1 + last.n1) <= 3) { last.n1 = q.i1 + q.n1 - last.i1; last.n2 = q.i2 + q.n2 - last.i2; } else fine.push(q);
      }
    }
    const out = []; let at = 0, conflict = false;
    for (const m of fine) {
      out.push(...A.slice(at, m.i1)); at = m.i1 + m.n1;
      const a = A.slice(m.i1, at), b = B.slice(m.i2, m.i2 + m.n2);
      if (m.mode === 1) out.push(...a); else if (m.mode === 2) out.push(...b);
      else { conflict = true; out.push(`<<<<<<< ${la}`, ...a, '=======', ...b, `>>>>>>> ${lb}`); }
    }
    out.push(...A.slice(at));
    return { text: out.length ? out.join('\n') + '\n' : '', conflict };
  }

  // 合併整棵樹。side: 給「刪除／修改」訊息用的名稱
  function mergeTrees(base, ours, theirs, labels) {
    const files = {}, conflicts = {}, msgs = [];
    for (const f of [...new Set([...Object.keys(base), ...Object.keys(ours), ...Object.keys(theirs)])].sort()) {
      const b = base[f], o = ours[f], t = theirs[f], eq = (x, y) => (x === undefined) === (y === undefined) && textOf(x) === textOf(y);
      let v;
      if (eq(o, t) || eq(t, b)) v = o;
      else if (eq(o, b)) v = t;
      else if (isLinkish(o) || isLinkish(t)) throw unsupported('submodule 指標的衝突');
      else if (o === undefined || t === undefined) {
        const [gone, kept] = o === undefined ? labels : [labels[1], labels[0]];
        msgs.push(`CONFLICT (modify/delete): ${f} deleted in ${gone} and modified in ${kept}.  Version ${kept} of ${f} left in tree.`);
        v = o ?? t; conflicts[f] = { base: b, ours: o, theirs: t };
      } else {
        const m = merge3(b ?? '', o, t, labels);
        msgs.push(`Auto-merging ${f}`);
        if (m.conflict) { msgs.push(`CONFLICT (${b === undefined ? 'add/add' : 'content'}): Merge conflict in ${f}`); conflicts[f] = { base: b, ours: o, theirs: t }; }
        v = m.text;
      }
      if (v !== undefined) files[f] = v;
    }
    return { files, conflicts, msgs };
  }
  const isLinkish = v => v !== undefined && isLink(v);

  // git diff 在衝突時、git show 合併 commit 時用的雙欄格式
  function combined(f, a, b, result, resultId) {
    const R = toLines(result), P = [toLines(a ?? ''), toLines(b ?? '')];
    const rows = R.concat([null]).map(text => ({ text, plus: 0, lost: [] }));
    P.forEach((p, k) => {
      let j = 0;
      for (const [op, l] of lineOps(p, R)) {
        if (op === '-') {
          const same = rows[j].lost.find(x => x.text === l && !(x.map & (1 << k)));
          if (same) same.map |= 1 << k; else rows[j].lost.push({ text: l, map: 1 << k });
        } else { if (op === '+') rows[j].plus |= 1 << k; j++; }
      }
    });
    // 照 combine-diff.c：先標出有變動的行，去掉只跟著其中一邊走的區塊，再補前後 3 行
    const CTX = 3, n = R.length, mark = rows.map(r => r.plus > 0 || r.lost.length > 0), quiet = rows.map(() => false);
    const tail = (from, i) => (from + 1 <= i && !rows[i - 1].plus ? i - 1 : i);
    const next = (i, want) => { while (i <= n && mark[i] !== want) i++; return i; };
    for (let i = next(0, true); i <= n; i = next(i, true)) {
      let end = i + 1;
      for (; end <= n; end++) {
        if (mark[end]) continue;
        let la = Math.min(tail(i, end) + CTX, n + 1), more = false;
        while (la && end <= --la) if (mark[la]) { more = true; break; }
        if (!more) break;
        end = la;
      }
      const kinds = new Set(rows.slice(i, end).flatMap(r => [r.plus, ...r.lost.map(l => l.map)]).filter(Boolean));
      if (kinds.size < 2 && !kinds.has(3)) for (let k = i; k < end; k++) mark[k] = false;
      i = end;
    }
    let at = next(0, true);
    if (at > n) return [];
    while (at <= n) {
      for (let k = Math.max(0, at - CTX); k < at; k++) { if (!mark[k]) quiet[k] = true; mark[k] = true; }
      for (;;) {
        let e = next(at, false);
        if (e > n) { at = n + 1; break; }
        const k = next(e, true); e = tail(at, e);
        if (k < e + CTX) { while (e < k) mark[e++] = true; at = k; continue; }
        for (let x = e; x < Math.min(e + CTX, n + 1); x++) mark[x] = true;
        at = k; break;
      }
    }
    const lno = [0, 1].map(k => { let p = 1; const l = rows.map((r, i) => { const v = p; p += r.lost.filter(x => x.map & (1 << k)).length + (i < n && !(r.plus & (1 << k)) ? 1 : 0); return v; }); return [...l, p]; });
    const out = [`diff --cc ${f}`, `index ${short(a === undefined ? '0'.repeat(40) : hashBlob(a))},${short(b === undefined ? '0'.repeat(40) : hashBlob(b))}..${resultId}`, `--- a/${f}`, `+++ b/${f}`];
    for (let s = next(0, true); s <= n;) {
      const e = next(s, false), fn = R.slice(0, s).reverse().find(l => /^[A-Za-z_$]/.test(l));
      out.push(`@@@ ${[0, 1].map(k => `-${lno[k][s]},${lno[k][e] - lno[k][s]}`).join(' ')} +${s + 1},${e - s - (e > n ? 1 : 0)} @@@${fn ? ` ${fn.slice(0, 40).trimEnd().slice(0, -1)}` : ''}`);      // git 自己就會少印最後一個字
      rows.slice(s, e).forEach((r, i) => {
        if (!quiet[s + i]) r.lost.forEach(l => out.push(`${l.map & 1 ? '-' : ' '}${l.map & 2 ? '-' : ' '}${l.text}`));
        if (r.text !== null) out.push(`${r.plus & 1 ? '+' : ' '}${r.plus & 2 ? '+' : ' '}${r.text}`);
      });
      s = next(e, true);
    }
    return out;
  }

  // ---------- .gitignore ----------
  function ignoreRules(text = '') {
    return text.split('\n').map(l => l.trimEnd()).filter(l => l && !l.startsWith('#')).map(l => {
      const not = l.startsWith('!'); if (not) l = l.slice(1);
      const dir = l.endsWith('/'); if (dir) l = l.slice(0, -1);
      const rooted = l.includes('/'); l = l.replace(/^\//, '');
      const body = l.replace(/[.+^${}()|\\]/g, '\\$&').replace(/\*\*\/?/g, '\u0001').replace(/\*/g, '[^/]*').replace(/\?/g, '[^/]').replace(/\u0001/g, '(?:.*/)?');
      return { not, dir, re: new RegExp(`^${rooted ? '' : '(?:.*/)?'}${body}$`) };
    });
  }
  // 回傳被忽略的那一層（可能是上層資料夾），沒被忽略就是 null
  function ignored(rules, path, isDir = false) {
    const parts = path.split('/');
    for (let i = 1; i <= parts.length; i++) {
      const p = parts.slice(0, i).join('/'); let hit = false;
      for (const r of rules) if ((!r.dir || i < parts.length || isDir) && r.re.test(p)) hit = !r.not;
      if (hit) return p;
    }
    return null;
  }

  // ---------- repo ----------
  // server: 遠端 { branches: { main: commit }, tags: {} }，push 會改到它
  const SUB = 'vendor/noisebox';
  class Repo {
    constructor({ path, url = null, server = null, linkedTo = null, parentRepo = null }) {
      this.path = path; this.parentRepo = parentRepo; this.linked = !!linkedTo;
      this.shared = linkedTo ? linkedTo.shared : { url, server, remote: {}, branches: {}, upstream: {}, tags: {}, objects: new Map(), inited: false, stash: [], trees: [] };
      this.shared.trees.push(this);
      this.head = { branch: 'main' };
      this.index = {}; this.files = {};        // 暫存區、工作區：{ 路徑: 內容 }
      this.conflicts = {};                      // { 路徑: { base, ours, theirs } }
      this.op = null;                           // 進行中的 merge / cherry-pick / revert / rebase
      this.bisect = null; this.reflog = []; this.orig = null; this.prev = null;
      this.sub = null;                          // submodule 的 clone
    }
    get url() { return this.shared.url; }
    get server() { return this.shared.server; }
    get branches() { return this.shared.branches; }
    get remote() { return this.shared.remote; }
    get tags() { return this.shared.tags; }
    get stash() { return this.shared.stash; }
    get at() { return this.head.branch ? this.branches[this.head.branch] || null : this.head.commit; }
    get tree() { return this.at ? this.at.files : {}; }
    get hasRemote() { return !!this.shared.url; }
    // 工作區，submodule 以它實際停的 commit 表示
    get work() {
      const w = { ...this.files };
      if (this.index[SUB]) w[SUB] = this.sub ? { gitlink: this.sub.at.sha, ...(this.sub.clean ? {} : { dirty: true }) } : this.index[SUB];
      return w;
    }
    get pin() { return this.index[SUB] ? this.index[SUB].gitlink : null; }
    get subMoved() { return !!(this.sub && this.pin && this.sub.at.sha !== this.pin); }
    learn(...tips) { for (const c of walk(tips.filter(Boolean))) this.shared.objects.set(c.sha, c); }
    usedBy(branch) { return this.shared.trees.find(t => t.head.branch === branch || (t.op?.type === 'rebase' && t.op.branch === branch)); }

    // 三區的差異
    get staged() { return changed(this.tree, this.index).filter(f => !this.conflicts[f]); }
    get unstaged() { return changed(this.index, this.work).filter(f => f in this.index && !this.conflicts[f]); }
    get rules() { return ignoreRules(this.files['.gitignore']); }
    get untrackedFiles() { const r = this.rules; return Object.keys(this.files).filter(f => !(f in this.index) && !this.conflicts[f] && !ignored(r, f)).sort(); }
    // 整個資料夾都沒追蹤時，只列資料夾
    get untracked() {
      const tracked = Object.keys(this.index);
      return [...new Set(this.untrackedFiles.map(f => {
        const parts = f.split('/');
        for (let i = 1; i < parts.length; i++) { const d = parts.slice(0, i).join('/') + '/'; if (!tracked.some(t => t.startsWith(d))) return d; }
        return f;
      }))];
    }
    get clean() { return !this.staged.length && !this.unstaged.length && !Object.keys(this.conflicts).length; }

    moveHead(next, why) {       // next: { branch } 或 { commit, label }
      this.head = next;
      if (this.at) { this.learn(this.at); this.reflog.unshift({ c: this.at, msg: why }); }
    }
    setTip(commit, why) {       // HEAD 指的東西往前或往後移
      if (!this.head.branch && this.at === commit) return;      // detached 又沒有移動，git 不記
      if (this.head.branch) this.branches[this.head.branch] = commit; else this.head = { ...this.head, commit };
      this.learn(commit);
      this.reflog.unshift({ c: commit, msg: why });
    }

    find(name) {
      const m = /^(.*?)((?:~\d*|\^\d*)*)$/.exec(name); const base = m[1]; let c = null, k;
      const local = base.replace(/^refs\/heads\//, ''), far = base.replace(/^(refs\/remotes\/)?origin\//, '');
      if (base === 'HEAD' || base === '@') c = this.at;
      else if (base === 'ORIG_HEAD') c = this.orig;
      else if (base === 'MERGE_HEAD' && this.op?.type === 'merge') c = this.op.head;
      else if ((k = /^(?:HEAD)?@\{(\d+)\}$/.exec(base))) c = this.reflog[+k[1]]?.c;
      else if ((k = /^(.*)@\{(?:u|upstream)\}$/.exec(base))) c = this.remote[this.shared.upstream[k[1] || this.head.branch]];
      else if ((k = /^stash(?:@\{(\d+)\})?$/.exec(base))) c = this.stash[+(k[1] || 0)]?.c;
      else if (Object.hasOwn(this.tags, base)) c = this.tags[base];
      else if (Object.hasOwn(this.branches, local)) c = this.branches[local];
      else if (base === 'origin') c = this.remote.main;
      else if (far !== base) c = this.remote[far === 'HEAD' ? 'main' : far];
      else if (/^[0-9a-f]{4,40}$/.test(base)) {
        const hit = [...this.shared.objects.values()].filter(x => x.sha.startsWith(base));
        if (hit.length === 1) c = hit[0];
      }
      for (const s of m[2].match(/~\d*|\^\d*/g) || []) {
        if (!c) break;
        const n = s.length > 1 ? +s.slice(1) : 1;
        if (s[0] === '^') c = n ? c.parents[n - 1] : c; else for (let i = n; i-- && c;) c = c.parent;
      }
      return c || null;
    }
    tooOld(name) {              // HEAD@{n} 超出 reflog 的長度
      const n = /^(HEAD)?@\{(\d+)\}/.exec(name);
      if (n && +n[2] >= this.reflog.length) throw new GitError(`fatal: log for '${n[1] || this.head.branch || 'HEAD'}' only has ${this.reflog.length} entries`);
    }
    rev(name) {
      const c = this.find(name);
      if (!c) this.tooOld(name);
      if (!c && name === 'HEAD') throw new GitError("fatal: ambiguous argument 'HEAD': unknown revision or path not in the working tree.\nUse '--' to separate paths from revisions, like this:\n'git <command> [<revision>...] -- [<file>...]'");
      if (!c) throw new GitError(`fatal: ambiguous argument '${name}': unknown revision or path not in the working tree.\nUse '--' to separate paths from revisions, like this:\n'git <command> [<revision>...] -- [<file>...]'`);
      return c;
    }
    deco(c) {
      const d = [], desc = o => Object.keys(o).sort().reverse();
      if (c === this.at) d.push(this.head.branch ? `HEAD -> ${this.head.branch}` : 'HEAD');
      for (const t of desc(this.tags)) if (this.tags[t] === c) d.push(`tag: ${t}`);
      if (this.stash[0]?.c === c) d.push('refs/stash');
      for (const b of desc(this.remote.main ? { ...this.remote, HEAD: this.remote.main } : this.remote)) if ((b === 'HEAD' ? this.remote.main : this.remote[b]) === c) d.push(`origin/${b}`);
      for (const b of desc(this.branches)) if (this.branches[b] === c && b !== this.head.branch) d.push(b);
      return d.length ? ` (${d.join(', ')})` : '';
    }
    describe(c) {
      const tagOf = x => Object.keys(this.tags).find(t => this.tags[t] === x);
      if (tagOf(c)) return tagOf(c);
      const all = ancestors(c), hit = all.find(tagOf);
      if (hit) return `${tagOf(hit)}-${all.length - ancestors(hit).length}-g${short(c.sha)}`;
      for (const t of Object.keys(this.tags)) { let n = 0; for (let x = this.tags[t]; x; x = x.parent, n++) if (x === c) return `${t}~${n}`; }
      return 'heads/main';
    }
  }

  root.Git = {
    SUB, sha1, hashBlob, entrySha, isLink, treeEntries, makeCommit, Repo, GitError, unsupported,
    walk, ancestors, isAncestor, mergeBase, short, line1, plural, fmtDate,
    textOf, toLines, lineOps, changed, patch, stat, modes, inPath, merge3, mergeTrees, combined, ignoreRules, ignored,
  };
})(typeof window === 'undefined' ? globalThis : window);
