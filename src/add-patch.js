// git add -p：一塊一塊挑要放進暫存區的修改。文字以 git 2.43 為準。
(function (root) {
  'use strict';
  const { toLines, textOf, lineOps, entries, isLink, unsupported } = root.Git;
  const HELP = [['y', 'y - stage this hunk'], ['n', 'n - do not stage this hunk'], ['q', 'q - quit; do not stage this hunk or any of the remaining ones'], ['a', 'a - stage this hunk and all later hunks in the file'], ['d', 'd - do not stage this hunk or any of the later hunks in the file'],
    ['k', 'k - leave this hunk undecided, see previous undecided hunk'], ['K', 'K - leave this hunk undecided, see previous hunk'], ['j', 'j - leave this hunk undecided, see next undecided hunk'], ['J', 'J - leave this hunk undecided, see next hunk'],
    ['g', 'g - select a hunk to go to'], ['/', '/ - search for a hunk matching the given regex'], ['s', 's - split the current hunk into smaller hunks'], ['e', 'e - manually edit the current hunk'], ['?', '? - print help']];

  // 把 diff 切成區塊：lo、hi 是在 ops 裡的範圍（含前後 3 行），use 是使用者的決定
  function cut(ops) {
    const out = [];
    for (let i = 0; i < ops.length;) {
      while (i < ops.length && ops[i][0] === ' ') i++;
      if (i === ops.length) break;
      let end = i, same = 0;
      for (let k = i; k < ops.length && same <= 6; k++) if (ops[k][0] === ' ') same++; else { same = 0; end = k; }
      out.push({ lo: Math.max(0, i - 3), hi: Math.min(ops.length, end + 4), use: null, title: true });
      i = Math.min(ops.length, end + 4);
    }
    return out;
  }
  const runs = (ops, h) => { const r = []; for (let i = h.lo; i < h.hi; i++) if (ops[i][0] !== ' ' && (i === h.lo || ops[i - 1][0] === ' ')) { let e = i; while (e < h.hi && ops[e][0] !== ' ') e++; r.push([i, e]); } return r; };

  // files: 有未暫存修改的檔案清單。回傳第一個問題；之後每個回答都由 done 接手
  function addPatch(repo, files, store) {
    const list = files.map(e => {
      const ops = lineOps(toLines(textOf(e.x)), toLines(textOf(e.y)));
      return { ...e, ops, hunks: e.y === undefined ? [{ lo: 0, hi: ops.length, use: null, title: true }] : cut(ops), at: 0, gone: e.y === undefined, head: root.Git.patch({ [e.f]: e.x }, e.y === undefined ? {} : { [e.f]: e.y }).filter((l, i, all) => i < all.findIndex(x => x.startsWith('@@'))) };
    });
    if (!list.length) return ['No changes.'];
    let n = 0;
    const title = F => (F.gone ? F.head.slice(0, 1) : F.head);      // 刪除檔案時，git 把後面幾行標頭算在區塊裡
    const text = F => {
      const h = F.hunks[F.at], c = (a, b, skip) => F.ops.slice(a, b).filter(o => o[0] !== skip).length;
      const a = c(0, h.lo, '+'), b = c(0, h.lo, '-'), la = c(h.lo, h.hi, '+'), lb = c(h.lo, h.hi, '-'), span = (p, l) => `${l ? p + 1 : p}${l === 1 ? '' : `,${l}`}`;
      const fn = h.title && toLines(textOf(F.x)).slice(0, a).reverse().find(l => /^[A-Za-z_$]/.test(l));
      return [...(F.gone ? F.head.slice(1) : []), `@@ -${span(a, la)} +${span(b, lb)} @@${fn ? ` ${fn.trimEnd()}` : ''}`, ...F.ops.slice(h.lo, h.hi).map(([k, l]) => k + l)];
    };
    const state = F => {
      const i = F.at, L = F.hunks, prev = L.slice(0, i).some(h => h.use === null), next = L.slice(i + 1).some(h => h.use === null);
      const keys = ['y', 'n', 'q', 'a', 'd', ...(prev ? ['k'] : []), ...(i ? ['K'] : []), ...(next ? ['j'] : []), ...(i + 1 < L.length ? ['J'] : []), ...(L.length > 1 ? ['g', '/'] : []), ...(!F.gone && runs(F.ops, L[i]).length > 1 ? ['s'] : []), ...(F.gone ? [] : ['e']), '?'];
      return { keys };
    };
    const ask = out => {
      const F = list[n], { keys } = state(F);
      return { out: [...out, ...text(F)], code: 0, ask: { keys, prompt: `(${F.at + 1}/${F.hunks.length}) Stage ${F.gone ? 'deletion' : 'this hunk'} [${keys.join(',')}]? `, done: a => answer(a.trim()) } };
    };
    const save = F => {
      if (!F.hunks.some(h => h.use)) return;
      const on = i => { const h = F.hunks.find(x => runs(F.ops, x).some(([a, b]) => i >= a && i < b)); return h && h.use; };
      if (F.gone) { store(F.f, undefined); return; }
      const lines = F.ops.filter(([k], i) => (k === ' ' || (k === '-' ? !on(i) : on(i)))).map(o => o[1]);
      store(F.f, lines.length ? lines.join('\n') + '\n' : '');
    };
    function answer(a) {
      const F = list[n], L = F.hunks, h = L[F.at], { keys } = state(F), k = a[0] || '';
      const jump = (test, back) => { let i = F.at; do { i += back ? -1 : 1; } while (L[i] && !test(L[i])); if (L[i]) F.at = i; };
      const go = () => {      // 這一塊決定好了，找下一塊
        const left = L.findIndex(x => x.use === null);
        if (left >= 0) { if (L.slice(F.at + 1).some(x => x.use === null)) jump(x => x.use === null); else F.at = left; return ask([]); }
        save(F); n++;
        return n < list.length ? ask(['', ...title(list[n])]) : [''];
      };
      if (k === 'e' && keys.includes('e')) { const r = ask([]); r.out = ['【沙盒】這裡不能手動改區塊（e）。可以用 s 切小，或先用 edit 改檔案。', ...r.out]; return r; }
      if (['g', '/'].includes(k) && keys.includes(k)) { const r = ask([]); r.out = [`【沙盒】這裡沒有 ${k}，用 J 和 K 在區塊之間移動。`, ...r.out]; return r; }
      if (k === '') return ask([]);
      if (/^y$/i.test(k)) { h.use = true; return go(); }
      if (/^n$/i.test(k)) { h.use = false; return go(); }
      if (/^[ad]$/i.test(k)) { for (const x of L.slice(F.at)) if (x.use === null) x.use = /a/i.test(k); return go(); }
      if (/^q$/i.test(k)) { save(F); return ['']; }
      if (k === 'K') { if (keys.includes('K')) { F.at--; return ask([]); } return ask(['No previous hunk']); }
      if (k === 'J') { if (keys.includes('J')) { F.at++; return ask([]); } return ask(['No next hunk']); }
      if (k === 'k') { if (keys.includes('k')) { jump(x => x.use === null, true); return ask([]); } return ask(['No previous hunk']); }
      if (k === 'j') { if (keys.includes('j')) { jump(x => x.use === null); return ask([]); } return ask(['No next hunk']); }
      if (k === 's') {
        if (!keys.includes('s')) return ask(['Sorry, cannot split this hunk']);
        const r = runs(F.ops, h), parts = r.map((_, i) => ({ lo: i ? r[i - 1][1] : h.lo, hi: i + 1 < r.length ? r[i + 1][0] : h.hi, use: null, title: i ? false : h.title }));
        L.splice(F.at, 1, ...parts);
        return ask([`Split into ${parts.length} hunks.`]);
      }
      return ask(HELP.filter(([x]) => keys.includes(x)).map(([, t]) => t));
    }
    return ask(title(list[0]));
  }
  root.Git.addPatch = (repo, paths, work, store) => {
    const mine = entries(repo.index, Object.fromEntries(Object.entries(work).filter(([f]) => f in repo.index)), paths).filter(e => !isLink(e.x ?? '') && !repo.conflicts[e.f]);
    if (mine.some(e => e.x === '' || e.y === '')) throw unsupported('空檔案的 git add -p');
    return addPatch(repo, mine, store);
  };
})(typeof window === 'undefined' ? globalThis : window);
