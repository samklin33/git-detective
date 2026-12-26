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
    return { sha: hashObject('commit', enc.encode(body)), files, parents, parent: parents[0] || null, body, name, email, time, cname, cemail, ctime, msg, subject: msg.split('\n')[0] };
  }

  // ---------- 小工具 ----------
  const short = sha => sha.slice(0, 7);
  // annotated tag 自己也是一個物件，有自己的編號
  function makeTag(name, commit, who, msg) {
    const body = `object ${commit.sha}\ntype commit\ntag ${name}\ntagger ${who.name} <${who.email}> ${who.time} +0800\n\n${msg}\n`;
    return { ...who, msg, body, sha: hashObject('tag', enc.encode(body)) };
  }
  const line1 = c => `${short(c.sha)} ${c.subject}`;
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  function fmtDate(t) {
    const d = new Date((t + TZ) * 1000);
    const two = x => String(x).padStart(2, '0');
    return `${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getUTCDay()]} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getUTCMonth()]} ${d.getUTCDate()} ${two(d.getUTCHours())}:${two(d.getUTCMinutes())}:${two(d.getUTCSeconds())} ${d.getUTCFullYear()} +0800`;
  }

  const isoDate = t => new Date((t + TZ) * 1000).toISOString().slice(0, 19).replace('T', ' ');
  // 「3 days ago」：進位的界線和 git 的 date.c 相同
  function ago(t, now = t) {
    let n = Math.max(0, now - t); const say = (k, w) => `${plural(k, w)} ago`;
    if (n < 90) return say(n, 'second');
    n = Math.floor((n + 30) / 60); if (n < 90) return say(n, 'minute');
    n = Math.floor((n + 30) / 60); if (n < 36) return say(n, 'hour');
    n = Math.floor((n + 12) / 24); if (n < 14) return say(n, 'day');
    if (n < 70) return say(Math.floor((n + 3) / 7), 'week');
    if (n < 365) return say(Math.floor((n + 15) / 30), 'month');
    if (n < 1825) { const m = Math.floor((n * 12 * 2 + 365) / 730), y = Math.floor(m / 12); return m % 12 ? `${plural(y, 'year')}, ${plural(m % 12, 'month')} ago` : say(y, 'year'); }
    return say(Math.floor((n + 183) / 365), 'year');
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

  // 照 git 的 xdiff：Myers 演算法找出差異，再用 xdl_change_compact 移動新增／刪除區塊。
  // smart：git diff 會看縮排和空行決定區塊落在哪裡，合併時則不看
  function lineOps(a, b, smart = true) {
    const A = { rec: a, chg: new Uint8Array(a.length + 1) }, B = { rec: b, chg: new Uint8Array(b.length + 1) };
    myers(A, B);
    compact(A, B, smart); compact(B, A, smart);
    const ops = [];
    for (let i = 0, j = 0; i < a.length || j < b.length;) {
      if (A.chg[i]) ops.push(['-', a[i++]]); else if (B.chg[j]) ops.push(['+', b[j++]]); else { ops.push([' ', a[i++]]); j++; }
    }
    return ops;
  }
  function myers(A, B) {
    const a = A.rec, b = B.rec, tally = l => { const m = new Map(); for (const x of l) m.set(x, (m.get(x) || 0) + 1); return m; };
    let lo = 0, tail = 0;
    while (lo < a.length && lo < b.length && a[lo] === b[lo]) lo++;
    while (tail < Math.min(a.length, b.length) - lo && a[a.length - 1 - tail] === b[b.length - 1 - tail]) tail++;
    // 另一邊沒有的行直接算有變動；夾在這種行中間、又太常見的行也一起算
    const keep = (F, seen) => {
      const end = F.rec.length - 1 - tail; let limit = 1; for (let n = F.rec.length; n > 0; n >>= 2) limit <<= 1;
      const dis = F.rec.map((l, i) => { if (i < lo || i > end) return 0; const n = seen.get(l) || 0; return !n ? 0 : n >= limit ? 2 : 1; });
      const crowded = i => {
        const scan = step => { let none = 0, many = 1; for (let r = i + step; r >= Math.max(lo, i - 100) && r <= Math.min(end, i + 100); r += step) { if (!dis[r]) none++; else if (dis[r] === 2) many++; else break; } return [none, many]; };
        const [n0, m0] = scan(-1), [n1, m1] = scan(1);
        return n0 && n1 && (m0 + m1) * 4 < m0 + m1 + n0 + n1;
      };
      const out = [];
      for (let i = lo; i <= end; i++) if (dis[i] === 1 || (dis[i] === 2 && !crowded(i))) out.push(i); else F.chg[i] = 1;
      return out;
    };
    const ia = keep(A, tally(b)), ib = keep(B, tally(a)), same = (i, j) => a[ia[i]] === b[ib[j]];
    (function go(p, P, q, Q) {
      while (p < P && q < Q && same(p, q)) { p++; q++; }
      while (p < P && q < Q && same(P - 1, Q - 1)) { P--; Q--; }
      if (p === P) { for (; q < Q; q++) B.chg[ib[q]] = 1; return; }
      if (q === Q) { for (; p < P; p++) A.chg[ia[p]] = 1; return; }
      const [i, j] = middle(p, P, q, Q, same);
      go(p, i, q, j); go(i, P, j, Q);
    })(0, ia.length, 0, ib.length);
  }
  function middle(p, P, q, Q, same) {
    const least = p - Q, most = P - q, f = p - q, r = P - Q, odd = (f - r) & 1, F = new Map([[f, p]]), R = new Map([[r, P]]);
    let f0 = f, f1 = f, r0 = r, r1 = r;
    for (;;) {
      if (f0 > least) F.set(--f0 - 1, -1); else ++f0;
      if (f1 < most) F.set(++f1 + 1, -1); else --f1;
      for (let d = f1; d >= f0; d -= 2) {
        let i = F.get(d - 1) >= F.get(d + 1) ? F.get(d - 1) + 1 : F.get(d + 1), j = i - d;
        while (i < P && j < Q && same(i, j)) { i++; j++; }
        F.set(d, i);
        if (odd && r0 <= d && d <= r1 && R.get(d) <= i) return [i, j];
      }
      if (r0 > least) R.set(--r0 - 1, Infinity); else ++r0;
      if (r1 < most) R.set(++r1 + 1, Infinity); else --r1;
      for (let d = r1; d >= r0; d -= 2) {
        let i = R.get(d - 1) < R.get(d + 1) ? R.get(d - 1) : R.get(d + 1) - 1, j = i - d;
        while (i > p && j > q && same(i - 1, j - 1)) { i--; j--; }
        R.set(d, i);
        if (!odd && f0 <= d && d <= f1 && i <= F.get(d)) return [i, j];
      }
    }
  }
  const group = f => {
    const { rec, chg } = f, g = { s: 0, e: 0 }, grow = () => { while (chg[g.e]) g.e++; }, back = () => { while (g.s && chg[g.s - 1]) g.s--; };
    grow();
    return Object.assign(g, {
      next() { if (g.e === rec.length) return false; g.s = g.e = g.e + 1; grow(); return true; },
      prev() { if (!g.s) return false; g.s = g.e = g.s - 1; back(); return true; },
      down() { if (g.e >= rec.length || rec[g.s] !== rec[g.e]) return false; chg[g.s++] = 0; chg[g.e++] = 1; grow(); return true; },
      up() { if (!g.s || rec[g.s - 1] !== rec[g.e - 1]) return false; chg[--g.s] = 1; chg[--g.e] = 0; back(); return true; },
    });
  };
  function compact(f, other, smart) {
    const g = group(f), o = group(other);
    do {
      if (g.e !== g.s) {
        let size, first, match;
        do {
          size = g.e - g.s; match = -1;
          while (g.up()) o.prev();
          first = g.e; if (o.e > o.s) match = g.e;
          while (g.down()) { o.next(); if (o.e > o.s) match = g.e; }
        } while (size !== g.e - g.s);
        if (g.e === first) { /* 不能移動 */ }
        else if (match !== -1) while (o.e === o.s) { g.up(); o.prev(); }
        else if (smart) {
          let best = null, at = -1;
          for (let k = Math.max(first, g.e - size - 1, g.e - 100); k <= g.e; k++) {
            const x = splitScore(f.rec, k), y = splitScore(f.rec, k - size), sc = { indent: x.indent + y.indent, cost: x.cost + y.cost };
            if (!best || 60 * Math.sign(sc.indent - best.indent) + sc.cost - best.cost <= 0) { best = sc; at = k; }
          }
          while (g.e > at) { g.up(); o.prev(); }
        }
      }
      if (!g.next()) break;
      o.next();
    } while (true);
  }
  const indentOf = l => { let n = 0; for (const ch of l) { if (ch === ' ') n++; else if (ch === '\t') n += 8 - n % 8; else return Math.min(n, 200); } return -1; };
  function splitScore(rec, at) {
    const look = step => { let blank = 0; for (let i = at + step; i >= 0 && i < rec.length; i += step) { const n = indentOf(rec[i]); if (n !== -1) return [blank, n]; if (++blank === 20) return [blank, 0]; } return [blank, -1]; };
    const end = at >= rec.length, here = end ? -1 : indentOf(rec[at]), [pre, before] = look(-1), [next, after] = end ? [0, -1] : look(1);
    const post = here === -1 ? 1 + next : 0, blank = pre + post, indent = here !== -1 ? here : after;
    let cost = (before === -1 && !pre ? 1 : 0) + (end ? 21 : 0) - 30 * blank + 6 * post;
    if (indent === -1 || before === -1 || indent === before) { /* 不加分 */ }
    else if (indent > before) cost += blank ? 10 : -4;
    else if (after !== -1 && after > indent) cost += blank ? 17 : 24;
    else cost += blank ? 17 : 23;
    return { indent, cost };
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
  // ---------- 改名偵測（照 git 的 diffcore-rename：內容至少一半相同） ----------
  function chunks(text) {     // 每一行一塊，太長的行每 64 個位元組切一塊
    const out = new Map(); let cur = [], n = 0;
    const cut = () => { const k = cur.join(','); out.set(k, (out.get(k) || 0) + n); cur = []; n = 0; };
    for (const b of enc.encode(text)) { cur.push(b); n++; if (b === 10 || n === 64) cut(); }
    if (n) cut();
    return out;
  }
  function similarity(x, y) {
    const [a, b] = [x, y].map(t => enc.encode(t).length), max = Math.max(a, b);
    if (!max || max * 30000 < Math.abs(a - b) * 60000) return 0;
    const A = chunks(x), B = chunks(y); let same = 0;
    for (const [k, n] of A) same += Math.min(n, B.get(k) || 0);
    return Math.floor(same * 60000 / max);
  }
  const leaf = f => f.slice(f.lastIndexOf('/') + 1);
  // 回傳 Map(新路徑 → { from, score })
  function renames(a, b, files = changed(a, b), { empty = true } = {}) {
    const out = new Map(), plain = v => v !== undefined && !isLink(v) && (empty || v !== '');
    let gone = files.filter(f => plain(a[f]) && b[f] === undefined), fresh = files.filter(f => a[f] === undefined && plain(b[f]));
    if (!gone.length || !fresh.length) return out;
    const pair = (from, to, score) => { out.set(to, { from, score: Math.floor(score * 100 / 60000) }); gone = gone.filter(f => f !== from); fresh = fresh.filter(f => f !== to); };
    for (const to of [...fresh]) { const hit = gone.filter(f => a[f] === b[to]); if (hit.length) pair(hit.find(f => leaf(f) === leaf(to)) || hit[0], to, 60000); }
    for (const to of [...fresh]) {      // 檔名相同、只是換資料夾的先配對
      const hit = gone.filter(f => leaf(f) === leaf(to));
      if (hit.length === 1 && fresh.filter(f => leaf(f) === leaf(to)).length === 1) { const n = similarity(a[hit[0]], b[to]); if (n >= 45000) pair(hit[0], to, n); }
    }
    const rows = fresh.flatMap(to => gone.map(from => ({ from, to, n: similarity(a[from], b[to]) }))).filter(r => r.n >= 30000).sort((x, y) => y.n - x.n);
    for (const r of rows) if (gone.includes(r.from) && fresh.includes(r.to)) pair(r.from, r.to, r.n);
    return out;
  }
  // 有變動的檔案：{ f 路徑, from 原路徑, x 舊內容, y 新內容, score }
  function entries(a, b, paths) {
    const files = changed(a, b, paths), R = renames(a, b, files), used = new Set([...R.values()].map(r => r.from));
    return files.filter(f => !used.has(f)).map(f => { const r = R.get(f); return { f, from: r ? r.from : f, x: a[r ? r.from : f], y: b[f], score: r && r.score }; });
  }
  // dir/{old.py => new.py}
  function arrow(x, y) {
    let pre = 0; for (let i = 0; i < x.length && x[i] === y[i]; i++) if (x[i] === '/') pre = i + 1;
    let end = 0; for (let i = 1; i <= Math.min(x.length, y.length) - (pre ? pre - 1 : 0) && x.at(-i) === y.at(-i); i++) if (x.at(-i) === '/') end = i;
    const mid = s => s.slice(pre, Math.max(pre, s.length - end));
    return pre || end ? `${x.slice(0, pre)}{${mid(x)} => ${mid(y)}}${end ? x.slice(-end) : ''}` : `${x} => ${y}`;
  }

  function patch(a, b, paths) {
    return entries(a, b, paths).flatMap(({ f, from, x, y, score }) => {
      const id = v => (v === undefined ? '0000000' : short(entrySha(v)));
      if (x !== undefined && y !== undefined && isLink(x) !== isLink(y)) throw unsupported('檔案和 submodule 互換的 diff');
      const head = [`diff --git a/${from} b/${f}`];
      if (x === undefined) head.push(`new file mode ${entryMode(y)}`);
      if (y === undefined) head.push(`deleted file mode ${entryMode(x)}`);
      if (score) head.push(`similarity index ${score}%`, `rename from ${from}`, `rename to ${f}`);
      if (score && x === y) return head;
      head.push(`index ${id(x)}..${id(y)}${x !== undefined && y !== undefined ? ` ${entryMode(y)}` : ''}`);
      if (!textOf(x) && !textOf(y)) return head;
      head.push(`--- ${x === undefined ? '/dev/null' : `a/${from}`}`, `+++ ${y === undefined ? '/dev/null' : `b/${f}`}`);
      return [...head, ...hunks(toLines(textOf(x)), toLines(textOf(y)))];
    });
  }
  const count = (a, b, paths) => entries(a, b, paths).map(e => {
    const ops = e.x === e.y ? [] : lineOps(toLines(textOf(e.x)), toLines(textOf(e.y)));
    return { ...e, name: e.score ? arrow(e.from, e.f) : e.f, add: ops.filter(o => o[0] === '+').length, del: ops.filter(o => o[0] === '-').length };
  });
  const total = rows => {
    const add = rows.reduce((s, r) => s + r.add, 0), del = rows.reduce((s, r) => s + r.del, 0);
    return ` ${rows.length} file${rows.length === 1 ? '' : 's'} changed${add || !del ? `, ${plural(add, 'insertion')}(+)` : ''}${del || !add ? `, ${plural(del, 'deletion')}(-)` : ''}`;
  };
  function stat(a, b, paths) {
    const rows = count(a, b, paths);
    if (!rows.length) return [];
    const w = Math.max(...rows.map(r => r.name.length)), nw = Math.max(...rows.map(r => String(r.add + r.del).length));
    return [...rows.map(r => ` ${r.name.padEnd(w)} | ${String(r.add + r.del).padStart(nw)} ${'+'.repeat(r.add)}${'-'.repeat(r.del)}`.trimEnd()), total(rows)];
  }
  const shortstat = (a, b, paths) => { const rows = count(a, b, paths); return rows.length ? [total(rows)] : []; };
  const numstat = (a, b, paths) => count(a, b, paths).map(r => `${r.add}\t${r.del}\t${r.name}`);
  const nameOnly = (a, b, paths) => entries(a, b, paths).map(e => e.f);
  const nameStatus = (a, b, paths) => entries(a, b, paths).map(e => (e.score ? `R${String(e.score).padStart(3, '0')}\t${e.from}\t${e.f}` : `${e.x === undefined ? 'A' : e.y === undefined ? 'D' : 'M'}\t${e.f}`));

  const modes = (a, b) => entries(a, b).flatMap(e => (e.score ? [` rename ${arrow(e.from, e.f)} (${e.score}%)`] : e.x === undefined ? [` create mode ${entryMode(e.y)} ${e.f}`] : e.y === undefined ? [` delete mode ${entryMode(e.x)} ${e.f}`] : []));

  // ---------- 三方合併（照 git 的 xdiff：相鄰或重疊的改動算衝突，再切掉兩邊相同的行） ----------
  function edits(a, b) {
    const out = []; let i = 0, j = 0, cur = null;
    for (const [k] of lineOps(a, b, false)) {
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
    const files = {}, conflicts = {}, msgs = [], moved = {};
    // 一邊改名、另一邊改內容：把沒改名的那邊也搬到新檔名，再照一般的方式合併
    const side = [ours, theirs].map(t => renames(base, t, changed(base, t), { empty: false }));
    if (side[0].size || side[1].size) {
      base = { ...base }; const trees = [{ ...ours }, { ...theirs }];
      side.forEach((R, i) => { for (const [to, { from }] of R) {
        const o = trees[1 - i], twin = [...side[1 - i]].find(([, r]) => r.from === from);
        if (twin ? twin[0] !== to : o[from] === undefined || o[to] !== undefined) throw unsupported('同一個檔案兩邊用不同方式改名或刪除的合併');
        if (from in base) { base[to] = base[from]; delete base[from]; }
        if (twin) continue;
        o[to] = o[from]; delete o[from];
        moved[to] = i ? [from, to] : [to, from];
      } });
      [ours, theirs] = trees;
    }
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
        const m = merge3(b ?? '', o, t, moved[f] ? labels.map((l, i) => `${l}:${moved[f][i]}`) : labels);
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
      this.shared = linkedTo ? linkedTo.shared : { url, server, remote: {}, branches: {}, upstream: {}, tags: {}, tagInfo: {}, objects: new Map(), inited: false, stash: [], trees: [] };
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
    describe(c, only = () => true) {
      const when = t => this.shared.tagInfo[t]?.time ?? -1, tagOf = x => Object.keys(this.tags).filter(t => only(t) && this.tags[t] === x).sort((a, b) => when(b) - when(a))[0];      // 同一個 commit 有好幾個時，用最新的那個
      if (tagOf(c)) return tagOf(c);
      const all = ancestors(c), hit = all.find(tagOf);
      if (hit) return `${tagOf(hit)}-${all.length - ancestors(hit).length}-g${short(c.sha)}`;
      for (const t of Object.keys(this.tags).filter(only)) { let n = 0; for (let x = this.tags[t]; x; x = x.parent, n++) if (x === c) return `${t}~${n}`; }
      return 'heads/main';
    }
  }

  root.Git = {
    SUB, sha1, hashBlob, hashTree, makeTag, isoDate, ago, entrySha, isLink, treeEntries, makeCommit, Repo, GitError, unsupported,
    walk, ancestors, isAncestor, mergeBase, short, line1, plural, fmtDate,
    textOf, toLines, lineOps, hunks, changed, entries, renames, patch, stat, shortstat, numstat, nameOnly, nameStatus, modes, inPath, merge3, mergeTrees, combined, ignoreRules, ignored,
  };
})(typeof window === 'undefined' ? globalThis : window);
