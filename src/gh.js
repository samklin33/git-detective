// 模擬的 GitHub 和 gh：issue、PR、審查、檢查都記在遠端 repo 的 hub 上，不會連到真的 GitHub。
// 輸出的格式照 gh 2.89.0 的原始碼寫；--help 是官方原文，在 usage.js。
(function (root) {
  'use strict';
  const { GitError, commands, makeCommit, ancestors, isAncestor, mergeBase, mergeTrees, patch, numstat, nameOnly, plural, unsupported, changed } = root.Git;
  const { python } = root.Python, PAGES = root.Usage.GH;
  const YOU = 'you', HOST = 'git.whitenoise.example';

  // ---------- 遠端這一邊 ----------
  // name：OWNER/REPO；ci：每次推送要跑的檔案；protect：main 只能透過 PR 改；need：合併前需要核准
  const makeHub = ({ name, about = '', ci = null, protect = false, need = false, next = 1 }) => ({ name, about, url: `https://${HOST}/${name}`, ci, protect, need, next, items: [], runs: [] });
  function openItem(server, kind, by, at, { title, body = '', labels = [], head, base = 'main', draft = false, comments = [], reviews = [] }) {
    const hub = server.hub, it = { n: hub.next++, kind, by, at, upd: at, title, body, labels, state: 'OPEN', comments: [], draft };
    if (kind === 'pr') Object.assign(it, { head, base, asked: [] });
    hub.items.push(it);
    for (const c of comments) say(it, c.by, c.text, c.at || at);
    for (const c of reviews) say(it, c.by, c.text, c.at || at, c.state);
    return it;
  }
  const url = (hub, it) => `${hub.url}/${it.kind === 'pr' ? 'pull' : 'issues'}/${it.n}`;
  function say(it, by, text, at, state = null) { it.comments.push({ by, text, at, state }); it.upd = at; }
  // PR 現在的樣子：合併或關閉之後就定住
  function look(server, pr) {
    if (pr.frozen) return pr.frozen;
    const base = server.branches[pr.base], head = server.branches[pr.head] || pr.last;
    pr.last = head;
    const from = mergeBase(base, head), mine = new Set(ancestors(base)), commits = ancestors(head).filter(c => !mine.has(c)).reverse();
    const m = mergeTrees(from.files, base.files, head.files, [pr.base, pr.head]);
    return { base, head, from, commits, before: from.files, after: head.files, merged: m.files, clash: Object.keys(m.conflicts) };
  }
  // 檢查跑的是「合併之後的樣子」，和 GitHub 的 pull_request 事件一樣
  function closePr(server, pr, at) { pr.frozen = { ...look(server, pr), run: lastRun(server, pr) }; pr.state = 'CLOSED'; pr.upd = at; }
  function sync(server, clock) {
    const hub = server.hub; if (!hub) return;
    for (const pr of hub.items) if (pr.kind === 'pr' && pr.state === 'OPEN') {
      if (!server.branches[pr.head]) { pr.frozen = { ...look(server, pr), run: lastRun(server, pr) }; pr.state = 'CLOSED'; pr.upd = clock; continue; }      // 來源 branch 被刪掉，PR 也會跟著關閉
      const v = look(server, pr);
      if (!hub.ci || v.clash.length || pr.ran === v.head) continue;
      pr.ran = v.head;
      const id = 16e9 + parseInt(v.head.sha.slice(0, 7), 16), job = 46e9 + parseInt(v.head.sha.slice(7, 14), 16), r = python(v.merged, hub.ci);
      hub.runs.push({ id, job, pr, sha: v.head.sha, title: pr.title, branch: pr.head, at: clock, secs: 8 + v.commits.length, ok: !r.code, code: r.code, out: r.out });
    }
  }
  const lastRun = (server, pr) => server.hub.runs.filter(r => r.pr === pr && r.sha === look(server, pr).head.sha).at(-1);
  // 每個人最後一次的審查結論。留言不會蓋掉核准或要求修改
  function verdicts(pr) {
    const who = new Map();
    for (const c of pr.comments) if (c.state && c.by !== pr.by && !(c.state === 'COMMENTED' && who.has(c.by))) who.set(c.by, c.state);
    for (const a of pr.asked || []) if (!who.has(a) || a in (pr.again || {})) who.set(a, 'REQUESTED');
    return who;
  }
  function blocked(server, pr) {
    const v = look(server, pr), hub = server.hub, run = lastRun(server, pr), says = [...verdicts(pr).values()];
    if (v.clash.length) return 'DIRTY';
    if (hub.protect && hub.ci && !run?.ok || says.includes('CHANGES_REQUESTED') || hub.need && !says.includes('APPROVED')) return 'BLOCKED';
    return '';
  }
  const CLOSES = /\b(?:close[sd]?|fix(?:e[sd])?|resolve[sd]?):?\s+#(\d+)/gi;
  const closes = pr => [...`${pr.body}`.matchAll(CLOSES)].map(m => +m[1]);
  const NAMES = { you: ['You', 'you@whitenoise.example'], zhe: ['Zhe', 'zhe@whitenoise.example'], wen: ['Wen', 'wen@whitenoise.example'], ray: ['Ray', 'ray@whitenoise.example'], mina: ['Mina', 'mina@whitenoise.example'] };
  function mergePr(server, pr, how, by, at) {
    const v = look(server, pr), hub = server.hub, [name, email] = NAMES[by], hubbot = { cname: 'GitHub', cemail: `noreply@${HOST}`, ctime: at };
    let tip;
    if (how === 'merge') tip = makeCommit({ files: v.merged, parents: [v.base, v.head], name, email, time: at, ...hubbot, msg: `Merge pull request #${pr.n} from ${hub.name.split('/')[0]}/${pr.head}\n\n${pr.title}` });
    else if (how === 'squash') {
      const [an, ae] = NAMES[pr.by], one = v.commits.length === 1, body = one ? v.commits[0].msg.split('\n').slice(2).join('\n').trim() : v.commits.map(c => `* ${c.msg}`).join('\n\n');
      tip = makeCommit({ files: v.merged, parents: [v.base], name: an, email: ae, time: at, ...hubbot, msg: `${pr.title} (#${pr.n})${body ? `\n\n${body}` : ''}` });
    } else {
      tip = v.base;
      for (const c of v.commits.filter(x => x.parents.length < 2)) tip = makeCommit({ files: mergeTrees(c.parent.files, tip.files, c.files, ['', '']).files, parents: [tip], name: c.name, email: c.email, time: c.time, ...hubbot, msg: c.msg });
    }
    pr.frozen = { ...v, run: lastRun(server, pr) }; pr.state = 'MERGED'; pr.how = how; pr.done = tip; pr.upd = at; pr.mergedBy = by;
    server.branches[pr.base] = tip;
    for (const n of new Set([...closes(pr), ...v.commits.flatMap(c => [...c.msg.matchAll(CLOSES)].map(m => +m[1]))])) { const i = hub.items.find(x => x.n === n && x.kind === 'issue'); if (i && i.state === 'OPEN') { i.state = 'CLOSED'; i.by_ = pr.n; i.upd = at; } }
    return tip;
  }

  // ---------- 排版 ----------
  const fuzzy = (now, t) => { const s = now - t, n = (k, w) => `about ${plural(k, w)} ago`; return s < 60 ? 'less than a minute ago' : s < 3600 ? n(Math.floor(s / 60), 'minute') : s < 86400 ? n(Math.floor(s / 3600), 'hour') : s < 30 * 86400 ? n(Math.floor(s / 86400), 'day') : s < 365 * 86400 ? n(Math.floor(s / 86400 / 30), 'month') : n(Math.floor(s / 86400 / 365), 'year'); };
  const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
  const abbr = (now, t) => { const s = now - t, d = new Date((t + 28800) * 1000); return s < 3600 ? `${Math.floor(s / 60)}m` : s < 86400 ? `${Math.floor(s / 3600)}h` : s < 30 * 86400 ? `${Math.floor(s / 86400)}d` : `${MONTHS[d.getUTCMonth()]} ${String(d.getUTCDate()).padStart(2)}, ${d.getUTCFullYear()}`; };
  function table(heads, rows) {
    const all = [heads, ...rows], w = heads.map((_, i) => Math.max(...all.map(r => r[i].length)));
    return all.map(r => r.map((c, i) => (i === r.length - 1 ? c : c.padEnd(w[i]))).join('  ').trimEnd());
  }
  const para = t => (t.trim() ? t.trim().split('\n').map(l => (l ? `  ${l.replace(/^[-*] /, '• ')}` : '')) : ['  No description provided']);
  const title1 = s => s[0] + s.slice(1).toLowerCase();
  function talk(hub, it, now, full) {
    const all = it.comments; if (!all.length) return [];
    const list = full ? all : all.slice(-1), out = [], hidden = all.length - list.length;
    if (hidden) out.push(`———————— Not showing ${plural(hidden, 'comment')} ————————`, '', '');
    list.forEach((c, i) => out.push(`${c.by}${c.state ? ` ${{ APPROVED: 'approved', CHANGES_REQUESTED: 'requested changes', COMMENTED: 'commented' }[c.state]}` : ''} (Member) • ${abbr(now, c.at)}${i === list.length - 1 ? ' • Newest comment' : ''}`, '', ...(c.text.trim() ? para(c.text) : ['  No body provided']), ''));
    if (hidden) out.push('Use --comments to view the full conversation');
    return out;
  }

  // ---------- 指令 ----------
  const fail = (msg, code = 1) => new GitError(msg, code);
  const bad = (name, msg) => { const u = /USAGE\n([^]*?)\n\n/.exec(PAGES[name]); return fail(`${msg}\n\nUsage:${u ? u[1].slice(1) : `  gh ${name}`}\n`); };
  // 選項直接從官方說明讀出來：哪些存在、要不要接值
  const flagTable = {};
  function flagsFor(name) {
    if (flagTable[name]) return flagTable[name];
    const t = {};
    for (const m of PAGES[name].matchAll(/^ {2,6}(?:-(\w), )?--([\w-]+)(?: (\S+))?(?: {2,}|$)/gm)) { const f = { name: m[2], value: !!m[3] }; t[`--${m[2]}`] = f; if (m[1]) t[`-${m[1]}`] = f; }
    return (flagTable[name] = t);
  }
  function parse(name, args) {
    const T = flagsFor(name), o = {}, pos = [], can = USE[name].flags;
    const set = (f, v) => { if (!can.includes(f.name)) throw unsupported(`gh ${name} --${f.name}`); if (f.name === 'label' || f.name === 'reviewer' || /^add-|^remove-/.test(f.name)) (o[f.name] ||= []).push(...v.split(',').map(x => x.trim())); else o[f.name] = v; };
    for (let i = 0; i < args.length; i++) {
      const a = args[i]; let m;
      if (a === '--') { pos.push(...args.slice(i + 1)); break; }
      if (!/^-./.test(a)) { pos.push(a); continue; }
      if ((m = /^(--[\w-]+)=([^]*)$/.exec(a)) && T[m[1]]) { set(T[m[1]], m[2]); continue; }
      if (T[a]) { const f = T[a]; if (f.value && args[i + 1] === undefined) throw bad(name, a[1] === '-' ? `flag needs an argument: ${a}` : `flag needs an argument: '${a[1]}' in ${a}`); set(f, f.value ? args[++i] : true); continue; }
      if (/^-\w./.test(a) && T[a.slice(0, 2)]) { const f = T[a.slice(0, 2)]; if (f.value) set(f, a.slice(2)); else { set(f, true); args = [...args.slice(0, i + 1), `-${a.slice(2)}`, ...args.slice(i + 1)]; } continue; }
      throw bad(name, a.startsWith('--') ? `unknown flag: ${a.split('=')[0]}` : `unknown shorthand flag: '${a[1]}' in ${a}`);
    }
    return { o, pos };
  }

  function find(c, kind, sel) {
    const { hub, repo } = c, what = { issue: 'an issue or pull request', pr: 'a PullRequest' }[kind];
    if (sel === undefined && kind === 'pr') {
      const b = repo.head.branch;
      if (!b) throw fail('could not determine current branch: failed to run git: not on any branch');
      const all = hub.items.filter(x => x.kind === 'pr' && x.head === b), pr = all.find(x => x.state === 'OPEN') || all.at(-1);
      if (!pr) throw fail(`no pull requests found for branch "${b}"`);
      return pr;
    }
    const m = /^#?(\d+)$/.exec(sel) || new RegExp(`^${hub.url}/(?:pull|issues)/(\\d+)`).exec(sel);
    if (!m) {
      if (kind === 'issue') throw fail(`invalid issue format: "${sel}"`);
      const all = hub.items.filter(x => x.kind === 'pr' && x.head === sel), pr = all.find(x => x.state === 'OPEN') || all.at(-1);
      if (!pr) throw fail(`no pull requests found for branch "${sel}"`);
      return pr;
    }
    const it = hub.items.find(x => x.n === +m[1]);
    if (!it || kind === 'pr' && it.kind !== 'pr') throw fail(`GraphQL: Could not resolve to ${what} with the number of ${m[1]}. (repository.${kind === 'pr' ? 'pullRequest' : 'issue'})`);
    return it;
  }
  const single = (c, name, pos) => { if (pos.length !== 1) throw bad(name, `accepts 1 arg(s), received ${pos.length}`); return pos[0]; };
  const upTo1 = (name, pos) => { if (pos.length > 1) throw bad(name, `accepts at most 1 arg(s), received ${pos.length}`); return pos[0]; };
  // 沒有把標題和內容寫在指令裡，就打開編輯器：第一行標題，其餘是內容
  const write = (title, note, text, done) => ({ out: [], code: 0, ask: { title, note, text, done } });
  const split = t => { const l = t.replace(/^\s+/, '').split('\n'); return { title: l[0].trim(), body: l.slice(1).join('\n').trim() }; };
  const labels = it => (it.labels.length ? [`Labels: ${it.labels.join(', ')}`] : []);
  const page = (it, hub) => [`${it.title} ${hub.name}#${it.n}`];

  function listOf(c, name, kind, heads, row) {
    const { hub, now } = c, { o, pos } = parse(name, c.args); if (pos.length) throw bad(name, `unknown argument "${pos[0]}"`.replace('unknown argument', `unknown command`) + ` for "gh ${name}"`);
    const state = (o.state || 'open').toLowerCase(), okay = kind === 'pr' ? ['open', 'closed', 'merged', 'all'] : ['open', 'closed', 'all'];
    if (!okay.includes(state)) throw bad(name, `invalid argument "${o.state}" for "-s, --state" flag: valid values are {${okay.join('|')}}`);
    const who = o.author === '@me' ? YOU : o.author, picky = state !== 'open' || o.label || o.author || o.search;
    const all = hub.items.filter(x => x.kind === kind && (state === 'all' || x.state === state.toUpperCase() || state === 'closed' && kind === 'pr' && x.state === 'MERGED') && (!who || x.by === who) && (o.label || []).every(l => x.labels.includes(l)) && (!o.search || `${x.title} ${x.body}`.toLowerCase().includes(o.search.toLowerCase()))).reverse();
    const word = kind === 'pr' ? 'pull request' : 'issue';
    if (!all.length) throw fail(picky ? `no ${word}s match your search in ${hub.name}` : `no open ${word}s in ${hub.name}`, 0);
    const list = all.slice(0, o.limit ? +o.limit : 30);
    return ['', picky ? `Showing ${list.length} of ${plural(all.length, word)} in ${hub.name} that ${all.length === 1 ? 'matches' : 'match'} your search` : `Showing ${list.length} of ${plural(all.length, `open ${word}`)} in ${hub.name}`, '', ...table(heads, list.map(x => row(x, now)))];
  }
  function edit(c, name, kind) {
    const { o, pos } = parse(name, c.args), it = find(c, kind, kind === 'issue' ? single(c, name, pos) : upTo1(name, pos)), done = () => { it.upd = c.now; return [url(c.hub, it)]; };
    if (o.title !== undefined) { if (!o.title.trim()) throw fail("title can't be blank"); it.title = o.title; }
    if (o.body !== undefined) it.body = o.body;
    if (o['add-label']) it.labels = [...new Set([...it.labels, ...o['add-label']])];
    if (o['remove-label']) it.labels = it.labels.filter(l => !o['remove-label'].includes(l));
    if (o['add-reviewer']) ask(it, o['add-reviewer']);
    if (Object.keys(o).length) return done();
    return write(`修改 #${it.n}`, '第一行是標題，空一行之後是內容。', `${it.title}\n\n${it.body}\n`, t => { const { title, body } = split(t); if (!title) throw fail("title can't be blank"); it.title = title; it.body = body; return done(); });
  }
  const ask = (pr, list) => { for (const r of list) { if (!NAMES[r] || r === YOU) throw fail(`could not request reviewer: '${r}' not found`); if (!pr.asked.includes(r)) pr.asked.push(r); (pr.again ||= {})[r] = true; } };
  function comment(c, name, kind) {
    const { o, pos } = parse(name, c.args), it = find(c, kind, kind === 'issue' ? single(c, name, pos) : upTo1(name, pos));
    const put = t => { if (!t.trim()) throw fail('Discarding...'); say(it, YOU, t.trim(), c.now); return [`${url(c.hub, it)}#issuecomment-${3e9 + parseInt(String(it.n) + it.comments.length, 10)}`]; };
    return o.body !== undefined ? put(o.body) : write(`在 #${it.n} 留言`, '', '', put);
  }
  const both = (c, it) => (it.kind === 'pr' ? 'pull request' : 'issue');

  const CMD = {
    'issue create'(c) {
      const { o, pos } = parse('issue create', c.args); if (pos.length) throw bad('issue create', `unknown argument "${pos[0]}"; please quote all values that have spaces`);
      const make = ({ title, body }) => { if (!title.trim()) throw fail("title can't be blank"); const it = openItem(c.server, 'issue', YOU, c.now, { title: title.trim(), body, labels: o.label || [] }); return ['', `Creating issue in ${c.hub.name}`, '', url(c.hub, it)]; };
      if (o.title !== undefined && o.body !== undefined) return make({ title: o.title, body: o.body });
      return write('新的 issue', '第一行是標題，空一行之後是內容。儲存就會送出。', `${o.title || ''}\n\n${o.body || ''}`, t => make(split(t)));
    },
    'issue list': c => listOf(c, 'issue list', 'issue', ['ID', 'TITLE', 'LABELS', 'UPDATED'], (x, now) => [`#${x.n}`, x.title, x.labels.join(', '), fuzzy(now, x.upd)]),
    'issue view'(c) {
      const { o, pos } = parse('issue view', c.args), it = find(c, 'issue', single(c, 'issue view', pos)), { hub, now } = c;
      if (it.kind === 'pr') return CMD['pr view'](c);
      return [...page(it, hub), `${title1(it.state)} • ${it.by} opened ${fuzzy(now, it.at)} • ${plural(it.comments.length, 'comment')}`, ...labels(it), '', ...para(it.body), '', ...talk(hub, it, now, o.comments), `View this issue on GitHub: ${url(hub, it)}`];
    },
    'issue comment': c => comment(c, 'issue comment', 'issue'),
    'issue edit': c => edit(c, 'issue edit', 'issue'),
    'issue close'(c) {
      const { o, pos } = parse('issue close', c.args), it = find(c, 'issue', single(c, 'issue close', pos)), k = `${c.hub.name}#${it.n} (${it.title})`;
      if (it.state !== 'OPEN') return [`! Issue ${k} is already closed`];
      if (o.comment) say(it, YOU, o.comment, c.now);
      it.state = 'CLOSED'; it.upd = c.now; return [`✓ Closed issue ${k}`];
    },
    'issue reopen'(c) {
      const { o, pos } = parse('issue reopen', c.args), it = find(c, 'issue', single(c, 'issue reopen', pos)), k = `${c.hub.name}#${it.n} (${it.title})`;
      if (it.state === 'OPEN') return [`! Issue ${k} is already open`];
      if (o.comment) say(it, YOU, o.comment, c.now);
      it.state = 'OPEN'; it.upd = c.now; return [`✓ Reopened issue ${k}`];
    },

    'pr create'(c) {
      const { o, pos } = parse('pr create', c.args), { repo, server, hub } = c, base = o.base || 'main', head = o.head || repo.head.branch;
      if (pos.length) throw bad('pr create', `unknown argument "${pos[0]}"; please quote all values that have spaces`);
      if (!head) throw fail('could not determine the current branch: failed to run git: not on any branch');
      if (!server.branches[base]) throw fail(`pull request create failed: GraphQL: Base ref must be a branch (createPullRequest)`);
      if (head === base) throw fail(`head branch "${head}" is the same as base branch "${base}", cannot create a pull request`);
      const far = server.branches[head], local = repo.branches[head], dirty = changed(repo.tree, repo.work).filter(f => f in repo.index || repo.staged.includes(f)).length + repo.untracked.length;
      const warn = dirty ? [`Warning: ${plural(dirty, 'uncommitted change')}`] : [];
      if (!far || !o.head && local && far !== local) throw fail([...warn, 'aborted: you must first push the current branch to a remote, or use the --head flag'].join('\n'));
      const old = hub.items.find(x => x.kind === 'pr' && x.state === 'OPEN' && x.head === head && x.base === base);
      if (old) throw fail([...warn, `a pull request for branch "${head}" into branch "${base}" already exists:`, url(hub, old)].join('\n'));
      const mine = new Set(ancestors(server.branches[base])), list = ancestors(far).filter(x => !mine.has(x)).reverse();
      const top = [...warn, '', `Creating ${o.draft ? 'draft ' : ''}pull request for ${head} into ${base} in ${hub.name}`, ''];
      if (!list.length) throw fail([...top, `pull request create failed: GraphQL: No commits between ${base} and ${head} (createPullRequest)`].join('\n'));
      const fill = list.length === 1 || o['fill-first'] ? { title: list[0].subject, body: list[0].msg.split('\n').slice(1).join('\n').trim() } : { title: head.replace(/[_-]/g, ' '), body: list.map(x => `- **${x.subject}**`).join('\n') };
      const make = ({ title, body }) => {
        if (!title.trim()) throw fail("title can't be blank");
        const it = openItem(server, 'pr', YOU, c.now, { title: title.trim(), body, head, base, draft: !!o.draft, labels: o.label || [] });
        if (o.reviewer) ask(it, o.reviewer);
        return [url(hub, it)];
      };
      const auto = o.fill || o['fill-first'];
      if (auto || o.title !== undefined && o.body !== undefined) return [...top, ...make({ title: o.title ?? fill.title, body: o.body ?? fill.body })];
      return { ...write('新的 pull request', '第一行是標題，空一行之後是內容。儲存就會送出。', `${o.title ?? fill.title}\n\n${o.body ?? ''}`, t => make(split(t))), out: top };
    },
    'pr list': c => listOf(c, 'pr list', 'pr', ['ID', 'TITLE', 'BRANCH', 'CREATED AT'], (x, now) => [`#${x.n}`, x.title, x.head, fuzzy(now, x.at)]),
    'pr view'(c) {
      const { o, pos } = parse('pr view', c.args), it = find(c, 'pr', upTo1('pr view', pos)), { hub, now, server } = c, v = look(server, it), n = numstat(v.before, v.after).map(l => l.split('\t')), run = lastRun(server, it) || it.frozen?.run;
      const sum = k => n.reduce((a, r) => a + (+r[k] || 0), 0), who = [...verdicts(it)].map(([w, s]) => `${w} (${{ APPROVED: 'Approved', CHANGES_REQUESTED: 'Changes requested', COMMENTED: 'Commented', REQUESTED: 'Requested' }[s]})`);
      return [...page(it, hub), `${it.state === 'OPEN' && it.draft ? 'Draft' : title1(it.state)} • ${it.by} wants to merge ${plural(v.commits.length, 'commit')} into ${it.base} from ${it.head} • ${fuzzy(now, it.at)}`, `+${sum(0)} -${sum(1)} • ${!run ? 'No checks' : run.ok ? '✓ Checks passing' : '× All checks failing'}`,
        ...(who.length ? [`Reviewers: ${who.join(', ')}`] : []), ...labels(it), '', ...para(it.body), '', ...talk(hub, it, now, o.comments), `View this pull request on GitHub: ${url(hub, it)}`];
    },
    'pr diff'(c) {
      const { o, pos } = parse('pr diff', c.args), v = look(c.server, find(c, 'pr', upTo1('pr diff', pos)));
      return o['name-only'] ? nameOnly(v.before, v.after) : patch(v.before, v.after);
    },
    'pr checkout'(c) {
      const { o, pos } = parse('pr checkout', c.args), { repo, server, ctx } = c;
      if (!pos.length) throw fail('pull request number, url or branch required when not running interactively');
      const pr = find(c, 'pr', pos[0]), b = pr.head, name = o.branch || b;
      if (!server.branches[b]) throw fail(`fatal: couldn't find remote ref refs/heads/${b}\nfailed to run git: exit status 128`);
      const out = commands.fetch(repo, ['origin', b], ctx).filter(l => !/FETCH_HEAD/.test(l)); if (out.length === 1) out.pop();
      const add = f => { const r = f(); out.push(...(Array.isArray(r) ? r : r.out)); };
      try {
        if (o.detach) add(() => commands.checkout(repo, ['--detach', `origin/${b}`], ctx));
        else if (repo.branches[name]) { add(() => commands.checkout(repo, [name], ctx)); add(() => (o.force ? commands.reset(repo, ['--hard', `origin/${b}`], ctx) : commands.merge(repo, ['--ff-only', `origin/${b}`], ctx))); } else add(() => commands.checkout(repo, ['-b', name, '--track', `origin/${b}`], ctx));
      } catch (e) { if (e instanceof GitError) throw fail([...out, e.message, 'failed to run git: exit status 1'].join('\n')); throw e; }
      ctx.world.log.push({ checkout: pr, at: repo.at }); return out;
    },
    'pr checks'(c) {
      const { pos } = parse('pr checks', c.args), pr = find(c, 'pr', upTo1('pr checks', pos)), run = lastRun(c.server, pr) || pr.frozen?.run;
      if (!run) throw fail(`no checks reported on the '${pr.head}' branch`);
      return { out: [run.ok ? 'All checks were successful' : 'Some checks were not successful', `0 cancelled, ${run.ok ? 0 : 1} failing, ${run.ok ? 1 : 0} successful, 0 skipped, and 0 pending checks`, '', ...table(['', 'NAME', 'DESCRIPTION', 'ELAPSED', 'URL'], [[run.ok ? '✓' : 'X', 'checks/test (pull_request)', '', `${run.secs}s`, `${c.hub.url}/actions/runs/${run.id}/job/${run.job}`]])], code: run.ok ? 0 : 1 };
    },
    'pr review'(c) {
      const { o, pos } = parse('pr review', c.args), kinds = ['approve', 'request-changes', 'comment'].filter(k => o[k]);
      if (kinds.length > 1) throw bad('pr review', 'need exactly one of --approve, --request-changes, or --comment');
      if (!kinds.length) throw bad('pr review', o.body !== undefined ? '--body unsupported without --approve, --request-changes, or --comment' : '--approve, --request-changes, or --comment required when not running interactively');
      const pr = find(c, 'pr', upTo1('pr review', pos)), k = kinds[0], id = `${c.hub.name}#${pr.n}`;
      const send = text => {
        text = (text || '').trim();
        if (!text && k !== 'approve') throw bad('pr review', `body cannot be blank for ${k} review`);
        if (pr.by === YOU && k !== 'comment') throw fail(`failed to create review: GraphQL: Review Can not ${k === 'approve' ? 'approve' : 'request changes on'} your own pull request (addPullRequestReview)`);
        say(pr, YOU, text, c.now, { approve: 'APPROVED', 'request-changes': 'CHANGES_REQUESTED', comment: 'COMMENTED' }[k]); pr.comments.at(-1).sha = look(c.server, pr).head.sha;
        return [{ approve: `✓ Approved pull request ${id}`, 'request-changes': `+ Requested changes to pull request ${id}`, comment: `- Reviewed pull request ${id}` }[k]];
      };
      return o.body === undefined && k !== 'approve' ? write(`審查 #${pr.n}`, '寫下哪裡有問題、怎麼看出來的。', '', send) : send(o.body);
    },
    'pr comment': c => comment(c, 'pr comment', 'pr'),
    'pr edit': c => edit(c, 'pr edit', 'pr'),
    'pr merge'(c) {
      const { o, pos } = parse('pr merge', c.args), { server, hub, repo, ctx } = c, kinds = ['merge', 'squash', 'rebase'].filter(k => o[k]);
      if (kinds.length > 1) throw bad('pr merge', 'only one of --merge, --rebase, or --squash can be enabled');
      const pr = find(c, 'pr', upTo1('pr merge', pos)), how = kinds[0], id = `${hub.name}#${pr.n}`, out = [];
      if (pr.state === 'CLOSED') throw fail(`X Pull request ${id} is not mergeable: the pull request is closed.`);
      if (pr.state === 'MERGED') { if (!o['delete-branch']) return [`! Pull request ${id} was already merged`]; } else {
        const why = blocked(server, pr);
        if (pr.draft) throw fail('GraphQL: Pull Request is still a draft (mergePullRequest)');
        if (why && !(o.admin && why === 'BLOCKED')) throw fail([`X Pull request ${id} is not mergeable: ${why === 'DIRTY' ? 'the merge commit cannot be cleanly created' : 'the base branch policy prohibits the merge'}.`, 'To have the pull request merged after all the requirements have been met, add the `--auto` flag.',
          ...(why === 'DIRTY' ? ['Run the following to resolve the merge conflicts locally:', `  gh pr checkout ${pr.n} && git fetch origin ${pr.base} && git ${how === 'rebase' ? 'rebase' : 'merge'} origin/${pr.base}`] : ['To use administrator privileges to immediately merge the pull request, add the `--admin` flag.'])].join('\n'));
        if (!how) throw bad('pr merge', '--merge, --rebase, or --squash required when not running interactively');
        mergePr(server, pr, how, YOU, c.now); if (o.admin && why) pr.forced = true;
        out.push(`✓ ${{ merge: 'Merged', squash: 'Squashed and merged', rebase: 'Rebased and merged' }[how]} pull request ${id} (${pr.title})`);
      }
      if (o['delete-branch']) out.push(...drop(c, pr));
      return out;
    },
    'pr ready'(c) {
      const { o, pos } = parse('pr ready', c.args), pr = find(c, 'pr', upTo1('pr ready', pos)), id = `${c.hub.name}#${pr.n}`;
      if (pr.state !== 'OPEN') throw fail(`X Pull request ${id} is closed. Only draft pull requests can be marked as "ready for review"`);
      if (o.undo) { if (pr.draft) return [`! Pull request ${id} is already "in draft"`]; pr.draft = true; return [`✓ Pull request ${id} is converted to "draft"`]; }
      if (!pr.draft) return [`! Pull request ${id} is already "ready for review"`];
      pr.draft = false; return [`✓ Pull request ${id} is marked as "ready for review"`];
    },
    'pr close'(c) {
      const { o, pos } = parse('pr close', c.args), pr = find(c, 'pr', single(c, 'pr close', pos)), id = `${c.hub.name}#${pr.n} (${pr.title})`;
      if (pr.state === 'MERGED') throw fail(`X Pull request ${id} can't be closed because it was already merged`);
      if (pr.state === 'CLOSED') return [`! Pull request ${id} is already closed`];
      if (o.comment) say(pr, YOU, o.comment, c.now);
      closePr(c.server, pr, c.now);
      return [`✓ Closed pull request ${id}`, ...(o['delete-branch'] ? drop(c, pr, true) : [])];
    },
    'pr reopen'(c) {
      const { o, pos } = parse('pr reopen', c.args), pr = find(c, 'pr', single(c, 'pr reopen', pos)), id = `${c.hub.name}#${pr.n} (${pr.title})`;
      if (pr.state === 'MERGED') throw fail(`X Pull request ${id} can't be reopened because it was already merged`);
      if (pr.state === 'OPEN') return [`! Pull request ${id} is already open`];
      if (!c.server.branches[pr.head]) throw fail('API call failed: GraphQL: Could not open the pull request. (reopenPullRequest)');
      if (o.comment) say(pr, YOU, o.comment, c.now);
      pr.frozen = null; pr.state = 'OPEN'; pr.upd = c.now; return [`✓ Reopened pull request ${id}`];
    },

    'run list'(c) {
      parse('run list', c.args); const list = c.hub.runs.slice().reverse();
      if (!list.length) throw fail('no runs found', 0);
      return table(['STATUS', 'TITLE', 'WORKFLOW', 'BRANCH', 'EVENT', 'ID', 'ELAPSED', 'AGE'], list.map(r => [r.ok ? '✓' : 'X', r.title, 'checks', r.branch, 'pull_request', String(r.id), `${r.secs}s`, fuzzy(c.now, r.at)]));
    },
    'run view'(c) {
      const { o, pos } = parse('run view', c.args), id = upTo1('run view', pos);
      if (id === undefined && !o.job) throw bad('run view', 'run or job ID required when not running interactively');
      const r = c.hub.runs.find(x => String(x.id) === id || String(x.job) === o.job);
      if (!r) throw fail(`failed to get run: HTTP 404: Not Found (https://${HOST}/api/v3/repos/${c.hub.name}/actions/runs/${id || o.job}?exclude_pull_requests=true)`);
      const step = `Run python3 ${c.hub.ci}`, d = new Date(r.at * 1000), stamp = i => new Date(d.getTime() + 4000 + i * 37).toISOString().replace('Z', '0000Z');
      const main = [`##[group]${step}`, `python3 ${c.hub.ci}`, 'shell: /usr/bin/bash -e {0}', '##[endgroup]', ...r.out, ...(r.ok ? [] : [`##[error]Process completed with exit code ${r.code}.`])];
      if (o['log-failed']) return r.ok ? [] : main.map((l, i) => `test\t${step}\t${stamp(i)} ${l}`);
      if (o.log) return [['Set up job', 'Prepare all required actions'], ['Run actions/checkout@v4', `Checking out the ref`], ...main.map(l => [step, l]), ['Complete job', 'Cleaning up orphan processes']].map(([s, l], i) => `test\t${s}\t${stamp(i)} ${l}`);
      const mark = r.ok ? '✓' : 'X', steps = r.ok && !o.verbose ? [] : ['  ✓ Set up job', '  ✓ Run actions/checkout@v4', `  ${mark} ${step}`, '  ✓ Post Run actions/checkout@v4', '  ✓ Complete job'];
      const out = ['', `${mark} ${r.branch} checks ${c.hub.name}#${r.pr.n} · ${r.id}`, `Triggered via pull_request ${fuzzy(c.now, r.at)}`, '', 'JOBS', `${mark} test in ${r.secs - 3}s (ID ${r.job})`, ...steps, '', ...(r.ok ? [`For more information about the job, try: gh run view --job=${r.job}`] : ['ANNOTATIONS', `X Process completed with exit code ${r.code}.`, 'test: .github#6', '', '', `To see what failed, try: gh run view ${r.id} --log-failed`]), `View this run on GitHub: ${c.hub.url}/actions/runs/${r.id}`];
      return { out, code: o['exit-status'] && !r.ok ? 1 : 0 };
    },

    'repo view'(c) { parse('repo view', c.args); const { hub, server } = c; return [hub.name, hub.about || 'No description provided', '', ...para((server.branches.main.files['README.md'] || '').replace(/^#+ /gm, '')), '', `View this repository on GitHub: ${hub.url}`]; },
    'auth status'(c) { parse('auth status', c.args); return [HOST, `  ✓ Logged in to ${HOST} account ${YOU} (keyring)`, '  - Active account: true', '  - Git operations protocol: https', '  - Token: gho_************************************', '【沙盒】這是假的登入，和你真正的 GitHub 帳號無關。']; },
  };
  // 刪掉合併完的 branch：遠端一份，自己這邊一份
  function drop(c, pr, closed = false) {
    const { repo, server, ctx } = c, b = pr.head, out = []; let moved = '';
    if (repo.branches[b]) {
      if (repo.head.branch === b) { try { commands.checkout(repo, [pr.base], ctx); moved = ` and switched to branch ${pr.base}`; if (!closed) out.push(...commands.pull(repo, ['--ff-only', 'origin', pr.base], ctx)); } catch (e) { if (e instanceof GitError) throw fail(`${out.join('\n')}${out.length ? '\n' : ''}${e.message}\nfailed to run git: exit status 1`); throw e; } }
      commands.branch(repo, ['-D', b], ctx);
      if (!closed) out.push(`✓ Deleted local branch ${b}${moved}`);
    }
    if (server.branches[b]) { delete server.branches[b]; delete repo.remote[b]; if (!closed) out.push(`✓ Deleted remote branch ${b}`); }
    return closed ? [`✓ Deleted branch ${b}${moved}`] : out;
  }

  // 每個指令這裡能用的選項，順便拿來寫 --help 的最後一行
  const USE = {
    'issue create': { flags: ['title', 'body', 'label'], say: ['', '-t 標題 -b 內容', '-l 標籤'] },
    'issue list': { flags: ['state', 'label', 'author', 'search', 'limit'], say: ['', '-s closed', '-s all', '-l 標籤', '-A @me', '-S 關鍵字'] },
    'issue view': { flags: ['comments'], say: ['<編號>', '<編號> --comments'] },
    'issue comment': { flags: ['body'], say: ['<編號>', '<編號> -b 內容'] },
    'issue edit': { flags: ['title', 'body', 'add-label', 'remove-label'], say: ['<編號>', '<編號> --add-label 標籤'] },
    'issue close': { flags: ['comment', 'reason'], say: ['<編號>', '<編號> -c 內容'] },
    'issue reopen': { flags: ['comment'], say: ['<編號>'] },
    'pr create': { flags: ['title', 'body', 'fill', 'fill-first', 'base', 'head', 'draft', 'label', 'reviewer'], say: ['', '-t 標題 -b 內容', '--fill', '--draft', '-r wen'] },
    'pr list': { flags: ['state', 'label', 'author', 'search', 'limit'], say: ['', '-s merged', '-s all', '-A @me', '-S 關鍵字'] },
    'pr view': { flags: ['comments'], say: ['', '<編號>', '<編號> --comments'] },
    'pr diff': { flags: ['name-only', 'patch'], say: ['', '<編號>', '<編號> --name-only'] },
    'pr checkout': { flags: ['branch', 'force', 'detach'], say: ['<編號>'] },
    'pr checks': { flags: ['watch'], say: ['', '<編號>'] },
    'pr review': { flags: ['approve', 'request-changes', 'comment', 'body'], say: ['<編號> --approve', '<編號> --request-changes -b 內容', '<編號> --comment -b 內容'] },
    'pr comment': { flags: ['body'], say: ['<編號>', '<編號> -b 內容'] },
    'pr edit': { flags: ['title', 'body', 'add-label', 'remove-label', 'add-reviewer'], say: ['<編號>', '<編號> -b 內容'] },
    'pr merge': { flags: ['merge', 'squash', 'rebase', 'delete-branch', 'admin'], say: ['<編號> --merge', '<編號> --squash', '<編號> --rebase', '-d 順便刪掉 branch'] },
    'pr ready': { flags: ['undo'], say: ['', '<編號>', '--undo'] },
    'pr close': { flags: ['comment', 'delete-branch'], say: ['<編號>', '<編號> -c 內容 -d'] },
    'pr reopen': { flags: ['comment'], say: ['<編號>'] },
    'run list': { flags: [], say: [''] },
    'run view': { flags: ['log', 'log-failed', 'verbose', 'job', 'exit-status'], say: ['<編號>', '<編號> --log-failed', '<編號> --log'] },
    'repo view': { flags: [], say: [''] }, 'auth status': { flags: [], say: [''] },
  };
  const SHORT = { 'issue ls': 'issue list', 'issue new': 'issue create', 'pr ls': 'pr list', 'pr new': 'pr create', 'run ls': 'run list', co: 'pr checkout' };

  function helpPage(name) {
    const can = !name ? `【沙盒】這裡能執行：${Object.keys(USE).map(k => `gh ${k}`).join('　')}` : USE[name] ? `【沙盒】這裡能用：${USE[name].say.map(s => `gh ${name}${s ? ` ${s}` : ''}`).join('　')}` : Object.keys(USE).some(k => k.startsWith(`${name} `)) ? `【沙盒】這裡能執行：${Object.keys(USE).filter(k => k.startsWith(`${name} `)).map(k => `gh ${k}`).join('　')}` : '【沙盒】這裡不能執行這個指令，只能查用法。';
    return [...PAGES[name].split('\n'), '', can, `官方手冊：https://cli.github.com/manual/${name ? `gh_${name.replace(/ /g, '_')}` : ''}`];
  }
  function gh(w, args) {
    if (args[0] === 'co') args = ['pr', 'checkout', ...args.slice(1)];
    if (args[0] === '--version' || args[0] === 'version') return ['gh version 2.89.0 (sandbox)'];
    // 最長的一段字對得上哪個指令
    const words = args[0] === 'help' ? args.slice(1) : args; let k = 0, name = '';
    for (let i = 1; i <= Math.min(3, words.length); i++) { const n = words.slice(0, i).join(' '), real = SHORT[n] || n; if (real in PAGES) { k = i; name = real; } }
    const rest = words.slice(k), asks = args[0] === 'help' || rest.includes('--help') || rest.includes('-h');
    if (asks || !words.length) { if (rest[0] && !rest[0].startsWith('-')) throw fail(`unknown command "${rest[0]}" for "gh${name ? ` ${name}` : ''}"`); return helpPage(name); }
    if (!name) throw fail(`unknown command "${words[0]}" for "gh"\n\nUsage:  gh <command> <subcommand> [flags]`);
    if (!USE[name]) {
      if (Object.keys(PAGES).some(p => p.startsWith(`${name} `))) { if (rest[0] && !rest[0].startsWith('-')) throw fail(`unknown command "${rest[0]}" for "gh ${name}"\n\nUsage:  gh ${name} <command> [flags]`); return helpPage(name); }
      throw fail(`【沙盒】這裡不能執行 gh ${name}。輸入 gh ${name} --help 看它的用法，或輸入 gh 看能執行的指令。`);
    }
    const repo = w.repoAt(w.cwd), ctx = { world: w, cwd: w.cwd, exec: a => w.exec(a) };
    if (name === 'auth status') return CMD[name]({ args: rest });
    if (!repo) throw fail('failed to run git: fatal: not a git repository (or any of the parent directories): .git');
    const server = repo.server, hub = server?.hub;
    if (!hub) throw fail('none of the git remotes configured for this repository point to a known GitHub host. To tell gh about a new GitHub host, please use `gh auth login`\n【沙盒】這個專案沒有放在模擬的 GitHub 上，第六章的關卡才有。');
    sync(server, w.clock);
    const c = { w, repo, server, hub, ctx, args: rest, now: w.clock }, r = CMD[name](c), wrap = f => t => { const x = f(t); sync(server, w.clock); return x; };
    if (r.ask) { const f = r.ask.done; r.ask.done = wrap(t => { c.now = w.clock; return f(t); }); }
    sync(server, w.clock);
    return r;
  }

  root.Gh = { gh, makeHub, openItem, say, look, sync, lastRun, verdicts, blocked, mergePr, closePr, closes, url, USE, YOU };
})(typeof window === 'undefined' ? globalThis : window);
