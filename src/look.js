// 只看不改的 git 指令：log、show、diff、blame、grep、shortlog……輸出文字以 git 2.43 為準。
(function (root) {
  'use strict';
  const G = root.Git;
  const { commands, GitError, unsupported, isLink, entrySha, treeEntries, walk, ancestors, isAncestor, mergeBase, short, fmtDate, textOf, toLines, lineOps, changed, entries, renames, inPath, combined,
    patch, stat, shortstat, numstat, nameOnly, nameStatus, modes, hashBlob, isoDate, ago, splitPaths, repoPath, matches, header, parentFiles, flagsOf, only, eq, has } = G;

  // ---------- 日期 ----------
  const DATE = { default: fmtDate, short: t => isoDate(t).slice(0, 10), iso: t => `${isoDate(t)} +0800`, iso8601: t => `${isoDate(t)} +0800`, relative: ago, unix: t => String(t), raw: t => `${t} +0800` };
  const dateOf = name => { if (!has(DATE, name)) throw unsupported(`--date=${name}。可以用 short、iso、relative`); return DATE[name]; };
  // --since 的寫法：2026-03-01、2026-03-01 10:00、3 days ago、yesterday
  function when(text, now) {
    const t = text.trim().replace(/\./g, ' '); let m;
    if ((m = /^(\d{4})-(\d\d?)-(\d\d?)(?:[ T](\d\d?):(\d\d)(?::(\d\d))?)?$/.exec(t))) {
      const day = Date.UTC(+m[1], m[2] - 1, +m[3]) / 1000 - 8 * 3600;
      return day + (m[4] === undefined ? (now + 8 * 3600) % 86400 : m[4] * 3600 + m[5] * 60 + +(m[6] || 0));      // 沒寫時間時，git 用現在的時刻
    }
    if (t === 'yesterday') return now - 86400;
    if ((m = /^(\d+) (second|minute|hour|day|week)s?(?: ago)?$/.exec(t))) return now - m[1] * { second: 1, minute: 60, hour: 3600, day: 86400, week: 604800 }[m[2]];
    throw unsupported(`日期「${text}」。可以寫 2026-03-01 或 "3 days ago"`);
  }

  // ---------- 自訂格式 ----------
  function format(repo, c, spec, date, now) {
    const body = c.msg.split('\n').slice(1).join('\n').replace(/^\n+/, ''), deco = repo.deco(c);
    return spec.replace(/%([HhTPp]|a[nedriIst]|c[nedriIst]|[sbBdDn%]|x[0-9a-f]{2})/g, (_, k) => {
      const d = (who, t) => ({ n: who === 'a' ? c.name : c.cname, e: who === 'a' ? c.email : c.cemail, d: date(t), r: ago(t, now), i: `${isoDate(t)} +0800`, I: `${isoDate(t).replace(' ', 'T')}+08:00`, s: isoDate(t).slice(0, 10), t: String(t) });
      if (k[0] === 'a') return d('a', c.time)[k[1]];
      if (k[0] === 'c') return d('c', c.ctime)[k[1]];
      if (k[0] === 'x') return String.fromCharCode(parseInt(k.slice(1), 16));
      return { H: c.sha, h: short(c.sha), T: G.hashTree(c.files), P: c.parents.map(p => p.sha).join(' '), p: c.parents.map(p => short(p.sha)).join(' '), s: c.subject, b: body && `${body}\n`, B: `${c.msg}\n`, d: deco, D: deco.slice(2, -1), n: '\n', '%': '%' }[k];
    });
  }
  // --oneline、--format= 這些選項，log 和 show 共用
  function styleFlag(o, a) {
    let m;
    if (a === '--oneline') o.oneline = true;
    else if (a === '--no-decorate') o.plain = true;
    else if (a === '--decorate' || a === '--abbrev-commit') return a === '--decorate' ? true : (o.abbrev = true);
    else if ((m = /^--date=(.+)$/.exec(a))) o.date = m[1];
    else if ((m = /^--(?:pretty|format)(?:=(.*))?$/s.exec(a))) {
      const f = (m[1] ?? '').replace(/^t?format:/, '');
      if (m[1] === '') o.format = '';
      else if (f === 'oneline' && m[1] === f) { o.oneline = true; o.full = true; } else if (m[1] === f && ['medium', ''].includes(f)) { /* 預設格式 */ }
      else if (m[1] === f && !f.includes('%')) { if (!['short', 'full', 'fuller'].includes(f)) throw new GitError(`fatal: invalid --pretty format: ${f}`); o.pretty = f; } else o.format = f;
    } else if (a === '--name-only') o.names = nameOnly;
    else if (a === '--name-status') o.names = nameStatus;
    else if (a === '--numstat') o.names = numstat;
    else if (a === '--shortstat') o.names = shortstat;
    else if (a === '--stat') o.stat = true;
    else if (a === '-p' || a === '-u' || a === '--patch') o.patch = true;
    else return false;
    return true;
  }
  function top(repo, c, o, now) {
    const date = dateOf(o.date || 'default'), deco = o.plain ? '' : repo.deco(c);
    if (o.format !== undefined) return format(repo, c, o.format, o.date === 'relative' ? t => ago(t, now) : date, now).split('\n');
    if (o.oneline) return [`${o.full ? c.sha : short(c.sha)}${deco} ${c.subject}`];
    const h = header(repo, c, !o.plain), show = o.date === 'relative' ? t => ago(t, now) : date;
    if (o.abbrev) h[0] = h[0].replace(c.sha, short(c.sha));
    const at = h.findIndex(l => l.startsWith('Author: '));
    if (!o.pretty) h[at + 1] = `Date:   ${show(c.time)}`;
    else if (o.pretty === 'short') h.splice(at + 1, h.length, '', `    ${c.subject}`);
    else if (o.pretty === 'full') h.splice(at + 1, 1, `Commit: ${c.cname} <${c.cemail}>`);
    else h.splice(at, 2, `Author:     ${c.name} <${c.email}>`, `AuthorDate: ${show(c.time)}`, `Commit:     ${c.cname} <${c.cemail}>`, `CommitDate: ${show(c.ctime)}`);
    return h;
  }
  const gap = o => (o.stat && o.patch ? '---' : '');      // 同時有統計和內容時，git 用 --- 隔開
  const picked = (o, x, y, limit) => {
    if (o.names) return o.names(x, y, limit);
    const s = o.stat ? stat(x, y, limit) : [], p = o.patch ? patch(x, y, limit) : [];
    return s.length && p.length ? [...s, '', ...p] : [...s, ...p];
  };

  function log(repo, args, ctx) {
    const o = { rest: [] }, now = ctx.world.clock;
    const need = (a, i) => { if (args[i + 1] === undefined) throw new GitError(`error: switch \`${a.slice(1)}' requires a value`, 129); return args[i + 1]; };
    for (let i = 0; i < args.length; i++) {
      const a = args[i]; let m;
      if (a === '--') { o.rest.push(...args.slice(i)); break; }
      if (styleFlag(o, a)) continue;
      if (a === '--reverse') o.reverse = true;
      else if (a === '--graph') o.graph = true;
      else if (a === '--all') o.all = true;
      else if (a === '--merges') o.merges = true;
      else if (a === '--no-merges') o.merges = false;
      else if (a === '--first-parent') o.first = true;
      else if (a === '--follow') o.follow = true;
      else if (a === '-i' || a === '--regexp-ignore-case') o.loose = true;
      else if (a === '-n' || a === '--max-count') o.max = +args[++i];
      else if ((m = /^(?:-n|-|--max-count=)(\d+)$/.exec(a))) o.max = +m[1];
      else if (a === '-S') o.pick = need(a, i++);
      else if (a.startsWith('-S')) o.pick = a.slice(2);
      else if (a === '-G') o.lines = need(a, i++);
      else if (a.startsWith('-G')) o.lines = a.slice(2);
      else if ((m = /^--(since|after|until|before)(?:=(.+))?$/.exec(a))) { const t = when(m[2] ?? args[++i] ?? '', now); if (['since', 'after'].includes(m[1])) o.since = t; else o.until = t; }
      else if ((m = /^--author=(.+)$/.exec(a))) o.author = m[1];
      else if ((m = /^--grep=(.+)$/.exec(a))) o.grep = m[1];
      else if (a.startsWith('-')) throw unsupported(`git log ${a}`);
      else o.rest.push(a);
    }
    if (o.graph && (!o.oneline || o.stat || o.patch || o.names)) throw unsupported('--graph 搭配 --oneline 以外的格式。試試 git log --oneline --graph --all');
    const { revs, paths } = splitPaths(repo, ctx.cwd, o.rest);
    if (!repo.at && !revs.length && !o.all) throw new GitError(`fatal: your current branch '${repo.head.branch}' does not have any commits yet`);
    const { tips, stop } = range(repo, revs, o.all, 'log');
    if (o.follow && paths.length !== 1) throw new GitError('fatal: --follow requires exactly one pathspec');
    const same = (c, p) => !changed(p ? p.files : {}, c.files, paths).length;
    const simplify = paths.length && !o.follow ? c => { const twin = c.parents.length > 1 && c.parents.find(p => same(c, p)); return twin ? [twin] : c.parents; } : undefined;
    let list = walk(tips.filter(Boolean), { stop, follow: o.first ? c => c.parents.slice(0, 1) : simplify });
    const limits = new Map(), re = (s, i) => { try { return new RegExp(basic(s), i ? 'i' : ''); } catch { throw new GitError(`fatal: command line, '${s}': 樣式有誤`); } };
    if (o.follow) {      // 從新到舊，遇到改名就換成舊檔名繼續找
      let name = paths[0];
      list = list.filter(c => {
        if (c.parents.length > 1) return false;
        const p = parentFiles(c); if (eq(p[name], c.files[name])) return false;
        const r = p[name] === undefined && renames(p, c.files).get(name);
        limits.set(c, r ? [r.from, name] : [name]); if (r) name = r.from;
        return true;
      });
    } else if (paths.length) list = list.filter(c => (c.parents.length > 1 ? (o.first ? !same(c, c.parent) : c.parents.every(p => !same(c, p))) : !same(c, c.parent)));
    const tally = (files, s) => Object.fromEntries(Object.keys(files).filter(f => inPath(f, paths)).map(f => [f, textOf(files[f]).split(s).length - 1]));
    const moved = c => { const a = tally(parentFiles(c), o.pick), b = tally(c.files, o.pick); return [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(f => (a[f] || 0) !== (b[f] || 0)); };
    const edited = c => { let r; try { r = new RegExp(o.lines); } catch { throw new GitError(`fatal: invalid regex: ${o.lines}`); } const p = parentFiles(c); return changed(p, c.files, paths).filter(f => lineOps(toLines(textOf(p[f])), toLines(textOf(c.files[f]))).some(([k, l]) => k !== ' ' && r.test(l))); };
    const who = o.author && re(o.author, o.loose), said = o.grep && re(o.grep, o.loose);
    list = list.filter(c => (o.merges === undefined || (c.parents.length > 1) === o.merges)
      && (o.since === undefined || c.ctime >= o.since) && (o.until === undefined || c.ctime <= o.until)
      && (!who || who.test(`${c.name} <${c.email}>`)) && (!said || c.msg.split('\n').some(l => said.test(l))));
    if (o.pick !== undefined || o.lines !== undefined) list = list.filter(c => { if (c.parents.length > 1) return false; const f = o.pick !== undefined ? moved(c) : edited(c); limits.set(c, f); return f.length; });
    if (o.graph) {
      if (paths.length || who || said || limits.size || o.merges !== undefined || o.reverse || o.first || o.since !== undefined || o.until !== undefined) throw unsupported('--graph 搭配篩選條件');
      list = root.gitTopo(list); if (o.max !== undefined) list = list.slice(0, o.max);
      return root.gitGraph(list, c => `${short(c.sha)}${o.plain ? '' : repo.deco(c)} ${c.subject}`);
    }
    if (o.max !== undefined) list = list.slice(0, o.max);
    if (o.reverse) list.reverse();
    const out = [], tight = o.oneline || o.format !== undefined;
    list.forEach((c, i) => {
      if (i && !tight) out.push('');
      const h = top(repo, c, o, now), quiet = o.format === '';
      if (!quiet) out.push(...h);
      if (c.parents.length > 1 && !o.first) return;
      const d = picked(o, parentFiles(c), c.files, limits.get(c) || paths);
      if (d.length) out.push(...(o.oneline || quiet ? [] : [gap(o)]), ...d);
    });
    return out;
  }
  function range(repo, revs, all, cmd) {
    const stop = new Set(), tips = [];
    if (all) tips.push(...Object.keys(repo.branches).sort().map(b => repo.branches[b]), ...Object.values(repo.remote), repo.stash[0]?.c, ...Object.values(repo.tags), repo.at);
    for (const r of revs) {
      if (r.includes('...')) throw unsupported(`git ${cmd} A...B`);
      if (r.includes('..')) { const [x, y] = r.split('..'); ancestors(repo.rev(x || 'HEAD')).forEach(c => stop.add(c)); tips.push(repo.rev(y || 'HEAD')); }
      else if (r.startsWith('^')) ancestors(repo.rev(r.slice(1))).forEach(c => stop.add(c)); else tips.push(repo.rev(r));
    }
    if (!tips.length) tips.push(repo.rev('HEAD'));
    return { tips, stop };
  }
  // grep 的基本樣式：+ ? | ( ) { } 是普通字元，加了反斜線才有特殊意思
  const basic = s => s.replace(/\\([+?|(){}])|([+?|(){}])/g, (_, on, off) => on || `\\${off}`);

  function show(repo, args, ctx) {
    const o = {}, rest = []; let quiet = false;
    for (const a of args) { if (a === '--' || !a.startsWith('-')) rest.push(a); else if (a === '-s' || a === '--no-patch') quiet = true; else if (!styleFlag(o, a)) throw unsupported(`git show ${a}`); }
    const target = rest[0] || 'HEAD';
    if (target.includes(':')) {
      const [r, p] = target.split(':'), files = r ? repo.rev(r).files : repo.index, v = files[p];
      if (v === undefined && r && Object.keys(files).some(f => f.startsWith(p.replace(/\/?$/, '/')))) return [`tree ${target}`, '', ...treeEntries(files, p.replace(/\/?$/, '/')).map(e => e.name + (e.type === 'tree' ? '/' : ''))];
      if (v === undefined) throw new GitError(p in repo.files ? `fatal: path '${p}' exists on disk, but not in '${r}'` : `fatal: path '${p}' does not exist in '${r}'`);
      if (isLink(v)) throw new GitError(`fatal: bad object ${target}`);
      return toLines(v);
    }
    const { revs, paths } = splitPaths(repo, ctx.cwd, rest), name = revs[0] || 'HEAD';
    const c = repo.rev(name), now = ctx.world.clock, t = repo.shared.tagInfo[name];
    const out = [...(t ? [`tag ${name}`, `Tagger: ${t.name} <${t.email}>`, `Date:   ${fmtDate(t.time)}`, '', ...t.msg.split('\n'), ''] : []), ...(o.format === '' ? [] : top(repo, c, o, now))];
    if (quiet) return out;
    if (!o.stat && !o.names) o.patch = true;
    const tight = o.oneline || o.format === '';
    if (c.parents.length > 1 && o.patch && !o.stat) {
      const [a, b] = c.parents;
      const body = Object.keys(c.files).sort().filter(f => inPath(f, paths) && !isLink(c.files[f]) && !eq(a.files[f], c.files[f]) && !eq(b.files[f], c.files[f])).flatMap(f => combined(f, a.files[f], b.files[f], c.files[f], short(entrySha(c.files[f]))));
      return body.length ? [...out, '', ...body] : tight ? out : [...out, ''];
    }
    const twice = c.parents.length > 1 && o.names && o.names !== shortstat && o.names !== numstat;      // 合併 commit 只列兩邊都不同的檔案
    const body = twice ? nameOnly(parentFiles(c), c.files, paths).filter(f => !eq(c.parents[1].files[f], c.files[f])).map(f => (o.names === nameStatus ? `MM\t${f}` : f)) : picked(o, parentFiles(c), c.files, paths);
    return body.length ? [...out, ...(tight ? [] : [gap(o)]), ...body] : out;
  }

  function diff(repo, args, ctx) {
    const flags = flagsOf(args), staged = flags.some(f => ['--staged', '--cached'].includes(f)), quiet = flags.includes('--quiet');
    only('diff', flags, ['--stat', '--staged', '--cached', '--name-only', '--name-status', '--numstat', '--shortstat', '--quiet', '--exit-code', '-p', '--patch']);
    let { revs, paths } = splitPaths(repo, ctx.cwd, args.filter(a => !flags.includes(a)));
    if (revs[0]?.includes('...')) { const [x, y] = revs[0].split('...').map(r => repo.rev(r || 'HEAD')); revs = [mergeBase(x, y).sha, y.sha]; }
    else if (revs[0]?.includes('..')) revs = revs[0].split('..').map(r => r || 'HEAD');
    const known = new Set([...Object.keys(repo.index), ...(revs[0] ? Object.keys(repo.rev(revs[0]).files) : [])]);
    const work = Object.fromEntries(Object.entries(repo.work).filter(([f]) => known.has(f) && (f in repo.index || repo.conflicts[f])));
    const a = revs[0] ? repo.rev(revs[0]).files : staged ? repo.tree : repo.index, b = revs[1] ? repo.rev(revs[1]).files : staged ? repo.index : work;
    const style = { '--name-only': nameOnly, '--name-status': nameStatus, '--numstat': numstat, '--shortstat': shortstat, '--stat': stat }, pick = Object.keys(style).find(f => flags.includes(f));
    const done = out => (quiet || flags.includes('--exit-code') ? { out: quiet ? [] : out, code: changed(a, b, paths).length ? 1 : 0 } : out);
    const U = !revs.length ? Object.keys(repo.conflicts).filter(f => inPath(f, paths)).sort() : [];
    if (pick === '--name-only' && U.length) return done([...U.flatMap(f => [f]), ...changed(a, b, paths)].sort());
    if (!U.length) return done((style[pick] || patch)(a, b, paths));
    if (pick === '--stat' && staged) {
      const rows = stat(a, b, changed(a, b, paths).filter(f => !U.includes(f)).concat('\0')), w = Math.max(...U.map(f => f.length), ...rows.slice(0, -1).map(r => r.indexOf(' | ') - 1));
      return done([...[...U.map(f => ` ${f.padEnd(w)} | Unmerged`), ...rows.slice(0, -1).map(r => ` ${r.slice(1, r.indexOf(' | ')).padEnd(w)}${r.slice(r.indexOf(' | '))}`)].sort(), ...(rows.length ? rows.slice(-1) : [' 0 files changed'])]);
    }
    if (pick) throw unsupported(`衝突時的 git diff ${pick}`);
    const both = f => !staged && repo.conflicts[f].ours !== undefined && repo.conflicts[f].theirs !== undefined;
    return done([...U.filter(both).flatMap(f => combined(f, repo.conflicts[f].ours, repo.conflicts[f].theirs, repo.files[f] ?? '', '0000000')),
      ...[...new Set([...U.filter(f => !both(f)), ...changed(a, b, paths).filter(f => !repo.conflicts[f])])].sort().flatMap(f => (repo.conflicts[f] ? [`* Unmerged path ${f}`] : patch(a, b, [f])))]);
  }

  // ---------- blame ----------
  // 每一行往回追：這一行和上一版相同，就算上一版的；不同，就是這個 commit 寫的
  function origin(start, file) {
    const lines = toLines(start.files[file]), who = lines.map(() => null), jobs = [{ c: start, f: file, rows: lines.map((_, i) => [i, i]) }];
    while (jobs.length) {
      jobs.sort((a, b) => b.c.ctime - a.c.ctime);
      const { c, f } = jobs[0]; let { rows } = jobs.shift();
      for (let i = jobs.length; i--;) if (jobs[i].c === c && jobs[i].f === f) rows = rows.concat(jobs.splice(i, 1)[0].rows);
      const here = c.files[f], olds = c.parents.map(p => ({ p, f: p.files[f] !== undefined ? f : renames(p.files, c.files).get(f)?.from })).filter(x => x.f);
      const twin = olds.find(x => x.p.files[x.f] === here);
      for (const x of twin ? [twin] : olds) {
        const map = new Map(); let i = 0, j = 0;
        for (const [k] of lineOps(toLines(x.p.files[x.f]), toLines(here))) { if (k === ' ') map.set(j++, i++); else if (k === '-') i++; else j++; }
        const back = rows.filter(([, at]) => map.has(at)); rows = rows.filter(([, at]) => !map.has(at));
        if (back.length) jobs.push({ c: x.p, f: x.f, rows: back.map(([n, at]) => [n, map.get(at)]) });
      }
      for (const [n] of rows) who[n] = { c, f };
    }
    return { lines, who };
  }
  function blame(repo, args, ctx) {
    const o = {}, pos = []; let limit = null, m;
    for (let i = 0; i < args.length; i++) {
      const a = args[i];
      if (a === '-L') limit = args[++i] ?? ''; else if ((m = /^-L(.+)$/.exec(a))) limit = m[1];
      else if (a === '-s') o.brief = true; else if (a === '-e' || a === '--show-email') o.mail = true;
      else if ((m = /^--date=(.+)$/.exec(a))) o.date = m[1];
      else if (a.startsWith('-') && a !== '--') throw unsupported(`git blame ${a}`); else pos.push(a);
    }
    const names = pos.filter(a => a !== '--');
    if (!names.length) return { out: root.Usage.GIT.blame.split('\n'), code: 129 };
    const p = names.length > 1 && !(names.length === 2 && repo.find(names[1])) ? names[1] : names[names.length > 1 ? 0 : 0], rev = names.length > 1 ? (p === names[1] ? names[0] : names[1]) : null, f = repoPath(repo, ctx.cwd, p);
    let c = rev ? repo.find(rev) : repo.rev('HEAD');
    if (!c) { repo.tooOld(rev); throw new GitError(`fatal: bad revision '${rev}'`); }
    if (c.files[f] === undefined && (rev || !(f in repo.index))) throw new GitError(rev ? `fatal: no such path ${f} in ${rev}` : `fatal: no such path '${f}' in HEAD`);
    if (!rev) {
      const now = repo.files[f];
      if (now === undefined) throw new GitError(`fatal: Cannot lstat '${f}': No such file or directory`);
      if (now !== c.files[f]) c = { sha: '0'.repeat(40), files: { ...repo.index, [f]: now }, parents: [c], name: 'Not Committed Yet', email: 'not.committed.yet', time: ctx.world.clock, ctime: Infinity };
    }
    const { lines, who } = origin(c, f); let from = 1, to = lines.length;
    if (limit !== null) {
      const [x, y] = limit.split(/,(.*)/s), spot = (s, base) => { if (/^\d+$/.test(s)) return +s; const r = /^\/(.+)\/$/.exec(s); if (!r) throw unsupported(`git blame -L ${limit}。寫法是 -L 3,8 或 -L 3,+5`); const at = lines.findIndex((l, i) => i >= base && new RegExp(basic(r[1])).test(l)); if (at < 0) throw new GitError(`fatal: -L parameter '${r[1]}' starting at line ${base + 1}: No match`); return at + 1; };
      if (x) from = spot(x, 0);
      if (y) to = /^\+\d+$/.test(y) ? from + +y.slice(1) - 1 : /^-\d+$/.test(y) ? (([from, to] = [Math.max(1, from + +y + 1), from]), to) : spot(y, from);
      if (from > to) [from, to] = [to, from];
      if (from > lines.length) throw new GitError(`fatal: file ${f} has only ${lines.length} line${lines.length === 1 ? '' : 's'}`);
      to = Math.min(to, lines.length); from = Math.max(from, 1);
    }
    const all = who.slice(from - 1, to), author = w => (o.mail ? `<${w.c.email}>` : w.c.name), wide = Math.max(...all.map(w => author(w).length)), nw = String(to).length;
    const names2 = new Set(all.map(w => w.f)), long = names2.size > 1 || !names2.has(f) ? Math.max(...all.map(w => w.f.length)) : 0;
    const date = o.date === 'relative' ? t => ago(t, ctx.world.clock) : dateOf(o.date || 'iso'), dw = Math.max(...all.map(w => date(w.c.time).length));
    return all.map((w, i) => {
      const id = w.c.parents.length ? w.c.sha.slice(0, 8) : `^${w.c.sha.slice(0, 7)}`, no = String(from + i).padStart(nw), at = long ? ` ${w.f.padEnd(long)}` : '';
      return o.brief ? `${id}${at} ${no}) ${lines[from - 1 + i]}` : `${id}${at} (${author(w).padEnd(wide)} ${date(w.c.time).padEnd(dw)} ${no}) ${lines[from - 1 + i]}`;
    });
  }

  function grep(repo, args, ctx) {
    const o = { pats: [] }, pos = []; let after = null;
    for (let i = 0; i < args.length; i++) {
      const a = args[i];
      if (after) after.push(a); else if (a === '--') after = [];
      else if (a === '-e') o.pats.push(args[++i] ?? ''); else if (a === '--cached') o.cached = true;
      else if (/^-[inlcvwEF]+$/.test(a)) for (const k of a.slice(1)) o[k] = true;
      else if (a.startsWith('-')) throw unsupported(`git grep ${a}`); else pos.push(a);
    }
    if (!o.pats.length) { if (!pos.length) throw new GitError('fatal: no pattern given'); o.pats.push(pos.shift()); }
    let files = o.cached ? repo.index : Object.fromEntries(Object.keys(repo.index).map(f => [f, repo.files[f]])), rev = '';
    if (pos.length && repo.find(pos[0]) && !after || pos.length && after) { rev = `${pos[0]}:`; files = repo.rev(pos.shift()).files; }
    const cwd = ctx.cwd.slice(repo.path.length + 1), paths = [...pos, ...(after || [])].map(p => repoPath(repo, ctx.cwd, p));
    for (const p of pos) if (!after && !matches([...Object.keys(repo.index), ...Object.keys(repo.files)], repoPath(repo, ctx.cwd, p)).length) throw new GitError(`fatal: ambiguous argument '${p}': unknown revision or path not in the working tree.\nUse '--' to separate paths from revisions, like this:\n'git <command> [<revision>...] -- [<file>...]'`);
    const src = o.pats.map(p => { const s = o.F ? p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') : o.E ? p : basic(p); return o.w ? `\\b(?:${s})\\b` : `(?:${s})`; }).join('|');
    let re; try { re = new RegExp(src, o.i ? 'i' : ''); } catch { throw new GitError(`fatal: command line, '${o.pats[0]}': 樣式有誤`); }
    const out = [];
    for (const f of Object.keys(files).sort()) {
      if (files[f] === undefined || isLink(files[f]) || !inPath(f, paths.length ? paths : cwd ? [cwd] : [])) continue;
      const hit = toLines(files[f]).map((l, i) => [i + 1, l]).filter(([, l]) => re.test(l) !== !!o.v);
      if (!hit.length) continue;
      const up = cwd ? cwd.split('/') : [], down = f.split('/'); while (up.length && up[0] === down[0]) { up.shift(); down.shift(); }
      const name = rev + [...up.map(() => '..'), ...down].join('/');
      if (o.l) out.push(name); else if (o.c) out.push(`${name}:${hit.length}`); else out.push(...hit.map(([n, l]) => `${name}:${o.n ? `${n}:` : ''}${l}`));
    }
    return { out, code: out.length ? 0 : 1 };
  }

  function shortlog(repo, args) {
    const o = {}, revs = [];
    for (const a of args) if (/^-[sne]+$/.test(a)) for (const k of a.slice(1)) o[k] = true; else if (a === '--summary') o.s = true; else if (a === '--numbered') o.n = true; else if (a === '--email') o.e = true; else if (a === '--no-merges') o.plain = true; else if (a.startsWith('-') && a !== '--all') throw unsupported(`git shortlog ${a}`); else if (a !== '--all') revs.push(a);
    const { tips, stop } = range(repo, revs, args.includes('--all'), 'shortlog'), by = new Map();
    for (const c of walk(tips.filter(Boolean), { stop })) { if (o.plain && c.parents.length > 1) continue; const k = c.name + (o.e ? ` <${c.email}>` : ''); if (!by.has(k)) by.set(k, []); by.get(k).unshift(c.subject); }
    const rows = [...by].sort((a, b) => (o.n && b[1].length - a[1].length) || (a[0] < b[0] ? -1 : 1));
    return rows.flatMap(([k, l]) => (o.s ? [`${String(l.length).padStart(6)}\t${k}`] : [`${k} (${l.length}):`, ...l.map(s => `      ${s}`), '']));
  }

  Object.assign(commands, { log, show, diff, blame, grep, shortlog,
    'merge-base'(repo, args) {
      const flags = flagsOf(args), pos = args.filter(a => !flags.includes(a));
      only('merge-base', flags, ['--is-ancestor']);
      if (pos.length !== 2) { if (pos.length > 2) throw unsupported('一次給超過兩個版本的 git merge-base'); return { out: root.Usage.GIT['merge-base'].split('\n'), code: 129 }; }
      const [a, b] = pos.map(p => { const c = repo.find(p); if (!c) throw new GitError(`fatal: Not a valid object name ${p}`); return c; });
      if (flags.length) return { out: [], code: isAncestor(a, b) ? 0 : 1 };
      const c = mergeBase(a, b); return { out: c ? [c.sha] : [], code: c ? 0 : 1 };
    },
    'rev-list'(repo, args, ctx) {
      const flags = flagsOf(args), max = flags.find(f => /^-n?\d+$/.test(f));
      only('rev-list', flags.filter(f => f !== max), ['--count', '--all', '--reverse', '--merges', '--no-merges', '--first-parent']);
      if (!args.some(a => !a.startsWith('-')) && !flags.includes('--all')) return { out: root.Usage.GIT['rev-list'].split('\n'), code: 129 };
      const l = log(repo, [...args.filter(a => a !== '--count'), '--format=%H'], ctx);
      return flags.includes('--count') ? [String(l.length)] : l;
    },
    'cat-file'(repo, args) {
      const [flag, name, ...more] = args;
      if (!['-t', '-p', '-s'].includes(flag) || name === undefined || more.length) { if (flag && !['-t', '-p', '-s'].includes(flag)) throw unsupported(`git cat-file ${flag}。可以用 -t 和 -p`); return { out: root.Usage.GIT['cat-file'].split('\n'), code: 129 }; }
      if (flag === '-s') throw unsupported('git cat-file -s');
      const [rev, path] = name.includes(':') ? name.split(/:(.*)/s) : [name.replace(/\^\{tree\}$/, ''), name.endsWith('^{tree}') ? '' : null], t = repo.shared.tagInfo[name];
      if (/^[0-9a-f]{4,40}$/.test(name) && !repo.find(name)) {      // 直接給 tree 或 blob 的編號
        for (const c of repo.shared.objects.values()) {
          const dirs = new Set(['']); for (const f of Object.keys(c.files)) { if (!isLink(c.files[f]) && hashBlob(c.files[f]).startsWith(name)) return flag === '-t' ? ['blob'] : toLines(c.files[f]); f.split('/').slice(0, -1).forEach((_, i, l) => dirs.add(`${l.slice(0, i + 1).join('/')}/`)); }
          for (const d of dirs) if (G.hashTree(c.files, d).startsWith(name)) return flag === '-t' ? ['tree'] : tree(c.files, d);
        }
      }
      const c = repo.find(rev || 'HEAD');
      if (!c) throw new GitError(`fatal: Not a valid object name ${name}`);
      if (t) return flag === '-t' ? ['tag'] : t.body.split('\n').slice(0, -1);
      if (path === null) return flag === '-t' ? ['commit'] : c.body.replace(/\n$/, '').split('\n');
      const files = rev || path === '' ? c.files : repo.index, v = files[path], dir = path ? path.replace(/\/?$/, '/') : '';
      if (v !== undefined) return flag === '-t' ? [isLink(v) ? 'commit' : 'blob'] : toLines(textOf(v));
      if (!treeEntries(files, dir).length) throw new GitError(`fatal: path '${path}' does not exist in '${rev}'`);
      return flag === '-t' ? ['tree'] : tree(files, dir);
    },
  });
  const tree = (files, dir) => treeEntries(files, dir).map(e => `${e.mode.padStart(6, '0')} ${e.type} ${e.sha()}\t${e.name}`);
})(typeof window === 'undefined' ? globalThis : window);
