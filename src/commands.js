// git 指令。輸出文字以 git 2.43 為準，測試會逐字比對。
(function (root) {
  'use strict';
  const {
    SUB, entrySha, isLink, treeEntries, makeCommit, GitError, unsupported, walk, ancestors, isAncestor, mergeBase,
    short, line1, plural, fmtDate, textOf, toLines, changed, patch, stat, modes, inPath, mergeTrees, combined, ignored,
  } = root.Git;
  const eq = (a, b) => (a === undefined) === (b === undefined) && textOf(a) === textOf(b);
  const has = (o, k) => Object.hasOwn(o, k);
  const indent = l => `\t${l}`;
  const parentFiles = c => (c.parent ? c.parent.files : {});
  const flagsOf = args => args.filter(a => a.startsWith('-') && a !== '-' && a !== '--');
  const only = (cmd, flags, ok) => { const bad = flags.find(f => !ok.includes(f)); if (bad) throw unsupported(`git ${cmd} ${bad}`); };

  // ---------- 路徑 ----------
  function repoPath(repo, cwd, p) {
    const parts = cwd.slice(repo.path.length).split('/').filter(Boolean);
    if (p.startsWith(repo.path)) { parts.length = 0; p = p.slice(repo.path.length); }
    for (const s of p.split('/')) { if (s === '..') parts.pop(); else if (s && s !== '.') parts.push(s); }
    return parts.join('/');
  }
  const matches = (pool, p) => pool.filter(f => p === '' || f === p || f.startsWith(p + '/'));
  function splitPaths(repo, cwd, args) {
    const cut = args.indexOf('--');
    let revs = cut < 0 ? args : args.slice(0, cut), paths = cut < 0 ? [] : args.slice(cut + 1);
    if (cut < 0) {
      const pool = [...Object.keys(repo.index), ...Object.keys(repo.files)];
      const i = revs.findIndex(a => !a.includes('..') && !repo.find(a) && matches(pool, repoPath(repo, cwd, a)).length);
      if (i >= 0) { paths = revs.slice(i); revs = revs.slice(0, i); }
    }
    return { revs, paths: paths.map(p => repoPath(repo, cwd, p)) };
  }

  const stage = (repo, f, work) => {
    if (work[f] === undefined) delete repo.index[f]; else repo.index[f] = isLink(work[f]) ? { gitlink: work[f].gitlink } : work[f];
    delete repo.conflicts[f];
  };

  // ---------- 顯示 commit ----------
  const header = (repo, c, deco = true) => [`commit ${c.sha}${deco ? repo.deco(c) : ''}`,
    ...(c.parents.length > 1 ? [`Merge: ${c.parents.map(p => short(p.sha)).join(' ')}`] : []),
    `Author: ${c.name} <${c.email}>`, `Date:   ${fmtDate(c.time)}`, '', ...c.msg.split('\n').map(l => (l ? `    ${l.replace(/^([^\t]*)\t/, (_, a) => a.padEnd((a.length >> 3) * 8 + 8))}` : ''))];

  function report(repo, c, { date = false, me } = {}) {
    const where = repo.head.branch || 'detached HEAD';
    const out = [`[${where}${c.parents.length ? '' : ' (root-commit)'} ${short(c.sha)}] ${c.subject}`];
    if (c.name !== c.cname || c.email !== c.cemail) out.push(` Author: ${c.name} <${c.email}>`);
    if (date) out.push(` Date: ${fmtDate(c.time)}`);
    if (c.parents.length < 2) { const s = stat(parentFiles(c), c.files); if (s.length) out.push(s.at(-1), ...modes(parentFiles(c), c.files)); }
    return out;
  }
  const me = ctx => ({ cname: ctx.world.user.name, cemail: ctx.world.user.email, ctime: ctx.world.clock });
  const mine = ctx => ({ name: ctx.world.user.name, email: ctx.world.user.email, time: ctx.world.clock });

  function record(repo, ctx, { msg, parents, author, why, files = repo.index }) {
    const c = makeCommit({ files: { ...files }, parents, ...(author || mine(ctx)), ...me(ctx), msg });
    repo.setTip(c, why);
    ctx.world.log.push({ commit: c, path: repo.path, branch: repo.head.branch || null });
    return c;
  }

  // ---------- 換版本 ----------
  // 不會蓋掉使用者修改時，回傳新的 { index, files }，否則丟出 git 的錯誤
  function plan(repo, target, verb, conflicts = {}) {
    const from = repo.tree, index = { ...repo.index }, files = { ...repo.files }, dirty = [], loose = [], lose = [], rules = repo.rules;
    for (const p of [...new Set([...Object.keys(from), ...Object.keys(repo.index), ...Object.keys(target)])].sort()) {
      const h = from[p], i = repo.index[p], w = files[p], t = target[p];
      if (eq(h, t)) continue;
      if (t !== undefined && isLink(t) || i !== undefined && isLink(i)) { if (t === undefined) delete index[p]; else index[p] = t; continue; }
      if (i === undefined && h === undefined) { if (w !== undefined && !ignored(rules, p)) { loose.push(p); continue; } }
      else if (i === undefined && t === undefined && w !== undefined && !ignored(rules, p)) { lose.push(p); continue; }
      else if (eq(i, t) && !conflicts[p]) continue;
      else if (!eq(i, h) || w !== undefined && !eq(w, i)) { dirty.push(p); continue; }
      if (t === undefined) { delete index[p]; delete files[p]; } else { index[p] = t; files[p] = t; }
    }
    const last = verb === 'merge' ? ['merge', 'merge'] : ['checkout', 'switch branches'];
    if (dirty.length || loose.length || lose.length) throw new GitError([
      ...(dirty.length ? [`error: Your local changes to the following files would be overwritten by ${last[0]}:`, ...dirty.map(indent), `Please commit your changes or stash them before you ${last[1]}.`] : []),
      ...(loose.length ? [`error: The following untracked working tree files would be overwritten by ${last[0]}:`, ...loose.map(indent), `Please move or remove them before you ${last[1]}.`] : []),
      ...(lose.length ? [`error: The following untracked working tree files would be removed by ${last[0]}:`, ...lose.map(indent), `Please move or remove them before you ${last[1]}.`] : []), 'Aborting'].join('\n'), 1);
    return { index, files };
  }
  function goTo(repo, commit, verb = 'checkout') { Object.assign(repo, plan(repo, commit.files, verb)); }
  function hard(repo, files) {
    for (const p of [...Object.keys(repo.index), ...Object.keys(repo.tree), ...Object.keys(repo.conflicts)]) delete repo.files[p];
    repo.index = { ...files };
    for (const [p, v] of Object.entries(files)) if (!isLink(v)) repo.files[p] = v;
    repo.conflicts = {};
  }
  // 放棄合併：回到 HEAD，但保留和合併無關的未提交修改
  function backOut(repo, files) {
    const keep = Object.keys(repo.index).filter(f => !repo.conflicts[f] && !isLink(repo.index[f]) && eq(repo.index[f], files[f]) && !eq(repo.files[f], repo.index[f])).map(f => [f, repo.files[f]]);
    hard(repo, files);
    for (const [f, t] of keep) if (t === undefined) delete repo.files[f]; else repo.files[f] = t;
  }
  const carried = repo => { const w = Object.fromEntries(Object.entries(repo.work).filter(([f]) => f in repo.index)); return changed(repo.tree, w).map(f => `${!(f in repo.tree) ? 'A' : !(f in w) ? 'D' : 'M'}\t${f}`); };
  const noMerge = repo => { const u = Object.keys(repo.conflicts); if (u.length) throw new GitError(['error: you need to resolve your current index first', ...u.map(f => `${f}: needs merge`)].join('\n'), 1); };

  // ---------- 和上游的關係 ----------
  function tracking(repo, advice = true) {
    const name = repo.shared.upstream[repo.head.branch], up = repo.remote[name];
    if (!repo.head.branch || !name || !repo.at) return [];
    if (!up) return [`Your branch is based on 'origin/${name}', but the upstream is gone.`, '  (use "git branch --unset-upstream" to fixup)'];
    const A = new Set(ancestors(repo.at)), B = new Set(ancestors(up));
    const ahead = [...A].filter(c => !B.has(c)).length, behind = [...B].filter(c => !A.has(c)).length;
    if (!ahead && !behind) return [`Your branch is up to date with 'origin/${name}'.`];
    if (!behind) return [`Your branch is ahead of 'origin/${name}' by ${plural(ahead, 'commit')}.`, '  (use "git push" to publish your local commits)'];
    if (!ahead) return [`Your branch is behind 'origin/${name}' by ${plural(behind, 'commit')}, and can be fast-forwarded.`, '  (use "git pull" to update your local branch)'];
    return [`Your branch and 'origin/${name}' have diverged,`, `and have ${ahead} and ${behind} different commits each, respectively.`, ...(advice ? ['  (use "git pull" if you want to integrate the remote branch with yours)'] : [])];
  }

  // ---------- 操作進行到一半 ----------
  const markDone = repo => { repo.op = null; };
  function stopped(repo, m, labels) {
    // 衝突：工作區放標記，其餘照合併結果
    repo.conflicts = m.conflicts;
    repo.index = { ...m.files };
    for (const f of Object.keys(m.conflicts)) if (m.conflicts[f].ours !== undefined) repo.index[f] = m.conflicts[f].ours; else delete repo.index[f];
  }
  function applyMerge(repo, m, verb = 'merge') {
    const p = plan(repo, m.files, verb, m.conflicts);
    Object.assign(repo, p);
    if (Object.keys(m.conflicts).length) stopped(repo, m);
  }

  const DETACHED = name => [`Note: switching to '${name}'.`, '',
    "You are in 'detached HEAD' state. You can look around, make experimental", 'changes and commit them, and you can discard any commits you make in this', 'state without impacting any branches by switching back to a branch.', '',
    'If you want to create a new branch to retain commits you create, you may', 'do so (now or later) by using -c with the switch command. Example:', '',
    '  git switch -c <new-branch-name>', '', 'Or undo this operation with:', '', '  git switch -', '',
    'Turn off this advice by setting config variable advice.detachedHead to false', ''];

  function branchStart(repo, name, start = 'HEAD') {
    if (/^-|\.\.|[\s~^:?*[\\]|\/$|\.lock$/.test(name)) throw new GitError(`fatal: '${name}' is not a valid branch name`);
    if (has(repo.branches, name)) throw new GitError(`fatal: a branch named '${name}' already exists`);
    const c = repo.find(start);
    if (!c) throw new GitError(`fatal: not a valid object name: '${start}'`);
    const far = /^origin\/(.+)$/.exec(start);
    return { c, far: far && has(repo.remote, far[1]) ? far[1] : null };
  }
  function busy(repo, verb) {
    if (repo.op && verb === 'switch') throw new GitError(`fatal: cannot switch branch while ${{ merge: 'merging', rebase: 'rebasing', 'cherry-pick': 'cherry-picking', revert: 'reverting' }[repo.op.type]}\nConsider "git ${repo.op.type} --quit" or "git worktree add".`);
  }
  function newBranch(repo, name, start) {
    const { c, far } = branchStart(repo, name, start);
    repo.branches[name] = c;
    if (far) { repo.shared.upstream[name] = far; return [`branch '${name}' set up to track 'origin/${far}'.`]; }
    return [];
  }
  const headName = repo => repo.head.branch || repo.at.sha;

  function move(repo, args, verb, ctx) {
    const cut = args.indexOf('--');
    // git checkout [<版本>] -- <檔案>
    if (verb === 'checkout') {
      if (cut < 0 && args[0] && !repo.find(args[0])) repo.tooOld(args[0]);
      const paths = cut >= 0 ? args.slice(cut + 1) : args.length && !args[0].startsWith('-') && !repo.find(args[0]) && !has(repo.remote, args[0]) ? args : args.length > 1 && !flagsOf(args).length && repo.find(args[0]) ? args.slice(1) : [];
      if (paths.length) {
        const from = cut > 0 ? args[0] : cut < 0 && paths.length < args.length ? args[0] : null;
        const src = from ? repo.rev(from).files : repo.index, list = [];
        for (const p of paths) {
          const hit = matches(Object.keys(src), repoPath(repo, ctx.cwd, p));
          if (!hit.length) throw new GitError(`error: pathspec '${p}' did not match any file(s) known to git`, 1);
          list.push(...hit);
        }
        for (const f of list) if (repo.conflicts[f] && !from) throw new GitError(`error: path '${f}' is unmerged`, 1);
        const n = list.filter(f => !isLink(src[f]) && (from ? true : !eq(repo.files[f], src[f]))).length;
        for (const f of list) if (!isLink(src[f])) { repo.files[f] = src[f]; if (from) { repo.index[f] = src[f]; delete repo.conflicts[f]; } }
        return cut >= 0 ? [] : [`Updated ${plural(n, 'path')} from ${from ? short(repo.rev(from).sha) : 'the index'}`];
      }
      if (cut >= 0) args = args.slice(0, cut);
    }
    const make = args.findIndex(a => ['-b', '-c', '--create'].includes(a) && a !== (verb === 'switch' ? '-b' : '-c'));
    if (make >= 0) {
      const [name, start, ...more] = args.slice(make + 1);
      if (!name) throw new GitError(`error: switch \`${verb === 'switch' ? 'c' : 'b'}' requires a value`, 129);
      if (make > 0 || more.length || (start || '').startsWith('-')) throw unsupported(`這種 git ${verb} 寫法`);
      if (start && !repo.find(start)) throw new GitError(verb === 'switch' ? `fatal: invalid reference: ${start}` : `fatal: '${start}' is not a commit and a branch '${name}' cannot be created from it`);
      if (!has(repo.branches, name)) busy(repo, verb);
      if (start || repo.at) branchStart(repo, name, start);
      const was = repo.head, wasAt = repo.at, from = wasAt && headName(repo);
      if (!wasAt) { repo.head = { branch: name }; return [`Switched to a new branch '${name}'`]; }
      const c = repo.find(start || 'HEAD');
      if (start) { noMerge(repo); goTo(repo, c); }
      const says = newBranch(repo, name, start);
      repo.moveHead({ branch: name }, `checkout: moving from ${from} to ${name}`); repo.prev = was;
      return [...(start ? carried(repo) : []), ...(!was.branch && wasAt !== c ? leaving(repo, wasAt) : []), ...says, `Switched to a new branch '${name}'`];
    }
    const flags = flagsOf(args), rest = args.filter(a => !flags.includes(a));
    const detach = flags.includes('--detach') || flags.includes('-d');
    only(verb, flags, ['--detach', '-d']);
    if (verb === 'switch' && !rest.length && !detach) throw new GitError('fatal: missing branch or commit argument');
    let name = rest[0] || 'HEAD', next, says = [];
    if (name === '-') {
      if (!repo.prev) throw new GitError(verb === 'switch' ? 'fatal: invalid reference: @{-1}' : "error: pathspec '-' did not match any file(s) known to git", verb === 'switch' ? 128 : 1);
      next = repo.prev; if (next.commit) name = next.commit.sha;
    } else if (has(repo.branches, name) && !detach) {
      const u = repo.usedBy(name);
      if (u && u !== repo) throw new GitError(`fatal: '${name}' is already used by worktree at '${u.path}'`);
      next = { branch: name };
    } else {
      const c = repo.find(name);
      if (!c && has(repo.remote, name) && !detach) {        // 本地沒有、遠端有：建立追蹤 branch
        noMerge(repo); goTo(repo, repo.remote[name]);
        says = newBranch(repo, name, `origin/${name}`); next = { branch: name, fresh: true };
      } else {
        if (!c) repo.tooOld(name);
        if (!c) throw new GitError(verb === 'switch' ? `fatal: invalid reference: ${name}` : `error: pathspec '${name}' did not match any file(s) known to git`, verb === 'switch' ? 128 : 1);
        if (verb === 'switch' && !detach) {
          const kind = repo.tags[name] ? 'tag' : name.startsWith('origin') ? 'remote branch' : 'commit';
          throw new GitError(`fatal: a branch is expected, got ${kind} '${name}'\nhint: If you want to detach HEAD at the commit, try again with the --detach option.`);
        }
        next = { commit: c, label: repo.tags[name] || (name.startsWith('origin/') && repo.find(name)) || has(repo.branches, name) ? name : short(c.sha) };
        if (rest.length === 0 && detach) next.label = short(c.sha);
      }
    }
    busy(repo, verb);
    noMerge(repo);
    const quit = ['cherry-pick', 'revert'].includes(repo.op?.type), stop = quit ? [`warning: cancelling a ${repo.op.type === 'revert' ? 'revert' : 'cherry picking'} in progress`] : [];
    const was = repo.head, wasAt = repo.at, from = headName(repo), target = next.branch ? repo.branches[next.branch] : next.commit;
    if (!next.fresh) goTo(repo, target); else delete next.fresh;
    const same = was.branch && was.branch === next.branch;
    if (next.commit) next.from = next.commit;
    if (same) repo.reflog.unshift({ c: target, msg: `checkout: moving from ${from} to ${name}` }); else if (!was.branch && !next.branch && wasAt === target) repo.head = next; else repo.moveHead(next, `checkout: moving from ${from} to ${name}`);
    if (!same) repo.prev = was;
    const out = carried(repo);
    if (!was.branch && wasAt !== repo.at) out.push(...leaving(repo, wasAt));
    if (next.branch) out.push(...says, says.length ? `Switched to a new branch '${name}'` : `${same ? 'Already on' : 'Switched to branch'} '${next.branch}'`, ...stop, ...(says.length ? [] : tracking(repo)));
    else { if (was.branch && !detach) out.push(...DETACHED(name)); out.push(`HEAD is now at ${line1(next.commit)}`, ...stop); }
    if (quit) repo.op = null;
    return out;
  }
  // 離開 detached HEAD：如果有 commit 沒被任何 branch 指到，git 會提醒
  function leaving(repo, c) {
    const kept = new Set(walk([...Object.values(repo.branches), ...Object.values(repo.remote), ...Object.values(repo.tags), repo.at]));
    const lost = ancestors(c).filter(x => !kept.has(x));
    if (!lost.length) return [`Previous HEAD position was ${line1(c)}`];
    const n = lost.length;
    return [`Warning: you are leaving ${plural(n, 'commit')} behind, not connected to`, 'any of your branches:', '', ...lost.slice(0, 4).map(x => `  ${line1(x)}`), ...(n > 4 ? [` ... and ${n - 4} more.`] : []), '',
      `If you want to keep ${n === 1 ? 'it' : 'them'} by creating a new branch, this may be a good time`, 'to do so with:', '', ` git branch <new-branch-name> ${short(c.sha)}`, ''];
  }

  // ---------- status ----------
  const EMPTY_PICK = ['The previous cherry-pick is now empty, possibly due to conflict resolution.', 'If you wish to commit it anyway, use:', '', '    git commit --allow-empty', '', "Otherwise, please use 'git cherry-pick --skip'"];
  function statusLines(repo, { committing = false, amend = false } = {}) {
    const out = [], op = repo.op, U = Object.keys(repo.conflicts).sort();
    if (op?.type === 'rebase') {
      out.push(`interactive rebase in progress; onto ${short(op.onto.sha)}`);
      const done = op.done, todo = op.todo, show = t => `   ${t.act} ${short(t.c.sha)} ${t.c.subject}`;
      if (done.length) out.push(`Last command${done.length === 1 ? '' : 's'} done (${plural(done.length, 'command')} done):`, ...done.slice(-2).map(show), ...(done.length > 2 ? ['  (see more in file .git/rebase-merge/done)'] : []));
      if (todo.length) out.push(`Next command${todo.length === 1 ? '' : 's'} to do (${plural(todo.length, 'remaining command')}):`, ...todo.slice(0, 2).map(show), '  (use "git rebase --edit-todo" to view and edit)');
      else out.push('No commands remaining.');
      out.push(`You are currently rebasing branch '${op.branch}' on '${short(op.onto.sha)}'.`);
      out.push(...(U.length ? ['  (fix conflicts and then run "git rebase --continue")', '  (use "git rebase --skip" to skip this patch)', '  (use "git rebase --abort" to check out the original branch)'] : ['  (all conflicts fixed: run "git rebase --continue")']), '');
    } else {
      out.push(repo.head.branch ? `On branch ${repo.head.branch}` : repo.head.label ? `HEAD detached ${repo.head.from === repo.at ? 'at' : 'from'} ${repo.head.label}` : 'Not currently on any branch.');
      const t = tracking(repo, !committing); if (t.length) out.push(...t, '');
      if (op?.type === 'merge') out.push(...(U.length ? ['You have unmerged paths.', '  (fix conflicts and run "git commit")', '  (use "git merge --abort" to abort the merge)'] : ['All conflicts fixed but you are still merging.', '  (use "git commit" to conclude merge)']), '');
      if (op?.type === 'cherry-pick' || op?.type === 'revert') {
        const w = op.type, v = w === 'revert' ? 'reverting' : 'cherry-picking';
        out.push(`You are currently ${v} commit ${short(op.commit.sha)}.`, U.length ? `  (fix conflicts and run "git ${w} --continue")` : `  (all conflicts fixed: run "git ${w} --continue")`, `  (use "git ${w} --skip" to skip this patch)`, `  (use "git ${w} --abort" to cancel the ${w} operation)`, '');
      }
      if (repo.bisect) out.push(`You are currently bisecting, started from branch '${repo.bisect.from.branch || short(repo.bisect.from.commit.sha)}'.`, '  (use "git bisect reset" to get back to the original branch)', '');
      if (!repo.at) out.push('', 'No commits yet', '');
    }
    const kind = (a, b, f) => (a[f] === undefined ? 'new file:   ' : b[f] === undefined ? 'deleted:    ' : 'modified:   ');
    const hintStaged = !op || op.type === 'rebase';
    const loose = repo.pin && repo.sub?.untracked.length;
    const S = amend ? [] : repo.staged, W = repo.unstaged, N = repo.untracked, sub = repo.sub;
    if (loose && !W.includes(SUB)) W.push(SUB);
    const unstage = repo.at ? '  (use "git restore --staged <file>..." to unstage)' : '  (use "git rm --cached <file>..." to unstage)';
    if (S.length) out.push('Changes to be committed:', ...(hintStaged ? [unstage] : []), ...S.map(f => indent(kind(repo.tree, repo.index, f) + f)), '');
    if (U.length) {
      const gone = U.some(f => repo.conflicts[f].ours === undefined || repo.conflicts[f].theirs === undefined);
      const say = c => (c.base === undefined ? 'both added:      ' : c.ours === undefined ? 'deleted by us:   ' : c.theirs === undefined ? 'deleted by them: ' : 'both modified:   ');
      out.push('Unmerged paths:', ...(hintStaged ? [unstage] : []), gone ? '  (use "git add/rm <file>..." as appropriate to mark resolution)' : '  (use "git add <file>..." to mark resolution)', ...U.map(f => indent(say(repo.conflicts[f]) + f)), '');
    }
    const work = repo.work;
    if (W.length) out.push('Changes not staged for commit:', W.some(f => work[f] === undefined) ? '  (use "git add/rm <file>..." to update what will be committed)' : '  (use "git add <file>..." to update what will be committed)', '  (use "git restore <file>..." to discard changes in working directory)',
      ...(W.includes(SUB) && (!sub.clean || sub.untracked.length) ? ['  (commit or discard the untracked or modified content in submodules)'] : []), ...W.map(f => indent(kind(repo.index, work, f) + f + (f === SUB ? ` (${[repo.subMoved && 'new commits', !sub.clean && 'modified content', sub.untracked.length && 'untracked content'].filter(Boolean).join(', ')})` : ''))), '');
    if (N.length) out.push('Untracked files:', '  (use "git add <file>..." to include in what will be committed)', ...N.map(indent), '');
    if (amend) out.push('No changes');
    else if (!S.length) {
      if (W.length || U.length) out.push('no changes added to commit (use "git add" and/or "git commit -a")');
      else if (N.length) out.push('nothing added to commit but untracked files present (use "git add" to track)');
      else if (!repo.at) out.push('nothing to commit (create/copy files and use "git add" to track)');
      else if (!(op?.type === 'merge' || op?.type === 'x')) out.push('nothing to commit, working tree clean');
    }
    return out;
  }

  // ---------- 套用一個 commit 的改動（cherry-pick / revert / rebase 共用） ----------
  function pickTree(repo, c, label, reverse = false) {
    if (c.parents.length > 1) throw unsupported('搬移或還原合併 commit');
    const m = reverse ? mergeTrees(c.files, repo.tree, parentFiles(c), ['HEAD', `parent of ${label}`]) : mergeTrees(parentFiles(c), repo.tree, c.files, ['HEAD', label]);
    applyMerge(repo, m);
    return m;
  }
  const pickLabel = c => `${short(c.sha)} (${c.subject})`;
  const authorOf = c => ({ name: c.name, email: c.email, time: c.time });

  function sequence(repo, type, list, ctx) {       // cherry-pick 與 revert
    const out = [];
    while (list.length) {
      const c = list.shift();
      const msg = type === 'revert' ? `${/^Revert "(?!Revert ")/.test(c.subject) ? c.subject.replace('Revert', 'Reapply') : `Revert "${c.subject}"`}\n\nThis reverts commit ${c.sha}.` : c.msg;
      repo.op = { type, commit: c, msg, rest: list, back: repo.op?.back || repo.at };
      let m;
      try { m = pickTree(repo, c, pickLabel(c), type === 'revert'); } catch (e) {
        repo.op = null;
        throw e instanceof GitError && e.code === 1 ? new GitError([...out, e.message.replace(/\nAborting$/, ''), 'Aborting', `fatal: ${type} failed`].join('\n').replace(/Please commit[^\n]*merge\./, 'Please commit your changes or stash them before you merge.'), 128) : e;
      }
      out.push(...m.msgs);
      if (Object.keys(m.conflicts).length) {
        throw new GitError([...out, `error: could not ${type === 'revert' ? 'revert' : 'apply'} ${short(c.sha)}... ${c.subject}`, 'hint: After resolving the conflicts, mark them with', 'hint: "git add/rm <pathspec>", then run', `hint: "git ${type} --continue".`, `hint: You can instead skip this commit with "git ${type} --skip".`, `hint: To abort and get back to the state before "git ${type}",`, `hint: run "git ${type} --abort".`].join('\n'), 1);
      }
      if (!changed(repo.tree, repo.index).length) {
        if (type === 'revert') { repo.op = null; return { out: [...out, ...statusLines(repo, { committing: true })], code: 1 }; }
        throw new GitError([...out, ...EMPTY_PICK, ...statusLines(repo, { committing: true })].join('\n'), 1);
      }
      out.push(...finishPick(repo, ctx));
    }
    markDone(repo);
    return out;
  }
  function finishPick(repo, ctx) {
    const { type, commit, msg } = repo.op;
    const c = record(repo, ctx, { msg, parents: [repo.at], author: type === 'cherry-pick' ? authorOf(commit) : undefined, why: `${type}: ${msg.split('\n')[0]}` });
    ctx.world.log.push({ [type]: commit, as: c });
    return report(repo, c, { date: true });
  }
  function sequencer(type) {
    return (repo, args, ctx) => {
      const flags = flagsOf(args), revs = args.filter(a => !flags.includes(a)), op = repo.op?.type === type || args.includes('--abort') && ['cherry-pick', 'revert'].includes(repo.op?.type) ? repo.op : null;
      only(type, flags, ['--continue', '--abort', '--skip', '--no-edit']);
      const verb = flags.find(f => ['--continue', '--abort', '--skip'].includes(f));
      if (verb) {
        if (!op) throw new GitError(verb === '--skip' ? `error: no ${type} in progress\nfatal: ${type} failed` : `error: no cherry-pick or revert in progress\nfatal: ${type} failed`);
        if (verb === '--abort') { const back = op.back; backOut(repo, back.files); repo.setTip(back, `reset: moving to ${back.sha}`); markDone(repo); return []; }
        let out = [];
        if (verb === '--skip') { hard(repo, repo.tree); } else {
          if (Object.keys(repo.conflicts).length) throw new GitError([...Object.keys(repo.conflicts).map(f => `U\t${f}`), ...stillUnmerged(repo)].join('\n'));
          if (!changed(repo.tree, repo.index).length) return { out: [...(type === 'cherry-pick' ? EMPTY_PICK : []), ...statusLines(repo, { committing: true })], code: 1 };
          out = finishPick(repo, ctx);
        }
        const next = sequence(repo, type, op.rest, ctx);
        return Array.isArray(next) ? [...out, ...next] : next;
      }
      if (!revs.length) throw new GitError(`usage: git ${type} [--edit] [-n] [-m <parent-number>] [-s] [-x] [--ff]`, 129);
      if (Object.keys(repo.conflicts).length) throw new GitError(`error: ${type === 'revert' ? 'Reverting' : 'Cherry-picking'} is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use 'git add/rm <file>'\nhint: as appropriate to mark resolution and make a commit.\nfatal: ${type} failed`);
      if (repo.op && (repo.op.rest?.length || !['cherry-pick', 'revert'].includes(repo.op.type))) throw new GitError(`error: ${type} is already in progress\nfatal: ${type} failed`);
      const list = revs.flatMap(r => {
        if (r.includes('..')) { const [a, b] = r.split('..'); return walk([repo.rev(b || 'HEAD')], { stop: new Set(ancestors(repo.rev(a || 'HEAD'))) }).reverse(); }
        const c = repo.find(r); if (!c) throw new GitError(`fatal: bad revision '${r}'`); return [c];
      });
      if (!repo.clean && repo.staged.length) throw new GitError(`error: your local changes would be overwritten by ${type}.\nhint: commit your changes or stash them to proceed.\nfatal: ${type} failed`);
      return sequence(repo, type, list, ctx);
    };
  }
  const stillUnmerged = repo => ['error: Committing is not possible because you have unmerged files.', "hint: Fix them up in the work tree, and then use 'git add/rm <file>'", 'hint: as appropriate to mark resolution and make a commit.', 'fatal: Exiting because of an unresolved conflict.'];

  // ---------- merge ----------
  function mergeInto(repo, c, name, ctx, { noFf = false, ffOnly = false, msg = null, pull = null } = {}) {
    const why = pull || `merge ${name}`;
    if (repo.op || Object.keys(repo.conflicts).length) {
      if (Object.keys(repo.conflicts).length) throw new GitError("error: Merging is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use 'git add/rm <file>'\nhint: as appropriate to mark resolution and make a commit.\nfatal: Exiting because of an unresolved conflict.");
      throw new GitError('fatal: You have not concluded your merge (MERGE_HEAD exists).\nPlease, commit your changes before you merge.');
    }
    if (isAncestor(c, repo.at)) return ['Already up to date.'];
    if (isAncestor(repo.at, c) && !noFf) {
      const from = repo.at, out = [`Updating ${short(from.sha)}..${short(c.sha)}`];
      try { goTo(repo, c, 'merge'); } catch (e) { throw new GitError([...out, e.message].join('\n'), e.code); }
      repo.orig = from; repo.setTip(c, `${why}: Fast-forward`);
      return [...out, 'Fast-forward', ...stat(from.files, c.files), ...modes(from.files, c.files)];
    }
    if (ffOnly) throw new GitError("hint: Diverging branches can't be fast-forwarded, you need to either:\nhint: \nhint: \tgit merge --no-ff\nhint: \nhint: or:\nhint: \nhint: \tgit rebase\nhint: \nhint: Disable this message with \"git config advice.diverging false\"\nfatal: Not possible to fast-forward, aborting.");
    if (repo.staged.length) throw new GitError(['error: Your local changes to the following files would be overwritten by merge:', `  ${repo.staged.join(' ')}`, 'Merge with strategy ort failed.'].join('\n'), 2);
    const base = mergeBase(repo.at, c), m = mergeTrees(base ? base.files : {}, repo.tree, c.files, ['HEAD', pull ? c.sha : name]);
    try { applyMerge(repo, m); } catch (e) { throw e.code === 1 ? new GitError(`${e.message}\nMerge with strategy ort failed.`, 2) : e; }
    const kind = pull ? `branch 'main' of ${repo.url.replace(/\.git$/, '')}` : has(repo.branches, name) ? `branch '${name}'` : name.startsWith('origin/') ? `remote-tracking branch '${name}'` : repo.tags[name] ? `tag '${name}'` : `commit '${name}'`;
    const text = msg || `Merge ${kind}${repo.head.branch === 'main' ? '' : ` into ${repo.head.branch || 'HEAD'}`}`;
    repo.orig = repo.at;
    if (Object.keys(m.conflicts).length) {
      repo.op = { type: 'merge', head: c, msg: text, clash: Object.keys(m.conflicts) };
      throw new GitError([...m.msgs, 'Automatic merge failed; fix conflicts and then commit the result.'].join('\n'), 1);
    }
    const from = repo.at;
    const made = record(repo, ctx, { msg: text, parents: [from, c], why: `${why}: Merge made by the 'ort' strategy.` });
    return [...m.msgs, "Merge made by the 'ort' strategy.", ...stat(from.files, made.files), ...modes(from.files, made.files)];
  }

  // ---------- rebase ----------
  const TODO_HELP = ['', '# 一行一個 commit，最上面最舊，會由上往下重做。', '# p, pick    保留這個 commit', '# s, squash  併進上一個 commit，兩段訊息都留', '# f, fixup   併進上一個 commit，丟掉這段訊息', '# d, drop    拿掉這個 commit（刪掉整行也一樣）', '# 也可以搬動整行來調整順序。'];
  function startRebase(repo, upstreamName, onto, ctx, { interactive = false, why = 'rebase' } = {}) {
    if (repo.op) throw unsupported('在另一個操作進行到一半時開始 rebase');
    const verb = why === 'rebase' ? 'rebase' : 'pull with rebase';
    if (repo.unstaged.some(f => f !== SUB)) throw new GitError([`error: cannot ${verb}: You have unstaged changes.`, ...(repo.staged.length ? ['error: additionally, your index contains uncommitted changes.'] : []), 'error: Please commit or stash them.'].join('\n'), 1);
    if (repo.staged.length) throw new GitError(`error: cannot ${verb}: Your index contains uncommitted changes.\nerror: Please commit or stash them.`, why === 'rebase' ? 1 : 128);
    if (!repo.head.branch) throw unsupported('在 detached HEAD 上 rebase');
    const list = walk([repo.at], { stop: new Set(ancestors(onto)) }).filter(c => c.parents.length < 2).reverse();
    if (!interactive && isAncestor(onto, repo.at)) return [`Current branch ${repo.head.branch} is up to date.`];
    if (!list.length && interactive) throw new GitError('error: nothing to do', 1);
    const go = todo => {
      const branch = repo.head.branch, orig = repo.at;
      repo.orig = orig;
      const op = { type: 'rebase', branch, orig, onto, todo, done: [], total: todo.length, why };
      if (interactive) { // 開頭沒有變的 pick 不用重做
        let at = onto;
        while (op.todo[0]?.act === 'pick' && op.todo[0].c.parent === at) { at = op.todo[0].c; op.done.push(op.todo.shift()); }
        op.start = at;
      }
      goTo(repo, op.start || onto);
      repo.moveHead({ commit: op.start || onto, label: short(onto.sha), from: onto }, `${why} (start): checkout ${upstreamName}`);
      repo.op = op;
      return runRebase(repo, ctx);
    };
    const todo = list.map(c => ({ act: 'pick', c }));
    if (!interactive) return go(todo);
    const text = [...todo.map(t => `pick ${short(t.c.sha)} ${t.c.subject}`), '', `# Rebase ${short(onto.sha)}..${short(repo.at.sha)} onto ${short(onto.sha)} (${plural(todo.length, 'command')})`, ...TODO_HELP].join('\n') + '\n';
    return { ask: { title: 'git-rebase-todo', text, done: answer => {
      const rows = answer.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#')), next = [];
      for (const l of rows) {
        const [, a, sha] = /^(\S+)\s*(\S*)/.exec(l), act = { p: 'pick', s: 'squash', f: 'fixup', d: 'drop' }[a] || a;
        if (['reword', 'r', 'edit', 'e', 'exec', 'x', 'break', 'b'].includes(act)) throw unsupported(`rebase -i 的 ${act}。要改最後一個 commit 的訊息，可以用 git commit --amend -m`);
        const c = repo.find(sha || '-');
        if (!['pick', 'squash', 'fixup', 'drop'].includes(act) || !c) throw new GitError(`error: invalid command '${a}'\nerror: invalid line: ${l}\n【沙盒】清單有錯，這次 rebase 沒有開始。`, 1);
        next.push({ act, c });
      }
      if (!next.length) throw new GitError('error: nothing to do', 1);
      if (['squash', 'fixup'].includes(next[0].act)) throw new GitError(`error: cannot '${next[0].act}' without a previous commit\n【沙盒】清單有錯，這次 rebase 沒有開始。`, 1);
      return go(next);
    } } };
  }
  function runRebase(repo, ctx) {
    const op = repo.op, out = [];
    while (op.todo.length) {
      const t = op.todo.shift(); op.done.push(t);
      if (t.act === 'drop') continue;
      if (t.act === 'pick' && t.c.parent === repo.at) { goTo(repo, t.c); repo.setTip(t.c, `${op.why} (pick): ${t.c.subject}`); continue; }
      const m = pickTree(repo, t.c, pickLabel(t.c));
      out.push(...m.msgs);
      op.current = t;
      if (Object.keys(m.conflicts).length) {
        throw new GitError([...out, `error: could not apply ${short(t.c.sha)}... ${t.c.subject}`, 'hint: Resolve all conflicts manually, mark them as resolved with', 'hint: "git add/rm <conflicted_files>", then run "git rebase --continue".', 'hint: You can instead skip this commit: run "git rebase --skip".', 'hint: To abort and get back to the state before "git rebase", run "git rebase --abort".', `Could not apply ${short(t.c.sha)}... ${t.c.subject}`].join('\n'), 1);
      }
      out.push(...finishStep(repo, ctx));
    }
    const { branch, orig } = op, tip = repo.at;
    repo.branches[branch] = tip;
    repo.op = null;
    repo.moveHead({ branch }, `${op.why} (finish): returning to refs/heads/${branch}`);
    ctx.world.log.push({ rebase: branch, from: orig, to: tip });
    return [...out, `Successfully rebased and updated refs/heads/${branch}.`];
  }
  function finishStep(repo, ctx, continued = false) {
    const op = repo.op, t = op.current; op.current = null;
    if (!t) return [];
    if (t.act === 'pick') {
      if (!changed(repo.tree, repo.index).length) return continued ? [] : [`dropping ${t.c.sha} ${t.c.subject} -- patch contents already upstream`];
      const c = record(repo, ctx, { msg: t.c.msg, parents: [repo.at], author: authorOf(t.c), why: `${op.why} (${continued ? 'continue' : 'pick'}): ${t.c.subject}` });
      return continued ? report(repo, c, { date: false }) : [];
    }
    const prev = repo.at, msg = t.act === 'squash' ? `${prev.msg}\n\n${t.c.msg}` : prev.msg;
    const c = record(repo, ctx, { msg, parents: prev.parents, author: authorOf(prev), why: `${op.why} (${t.act}): ${msg.split('\n')[0]}` });
    const more = ['squash', 'fixup'].includes(op.todo[0]?.act);
    return t.act === 'squash' && !more ? report(repo, c, { date: true }) : [];
  }

  // ---------- 遠端 ----------
  function fetchAll(repo, ctx) {
    const s = repo.server, rows = [];
    if (!s) throw new GitError("fatal: No remote repository specified.  Please, specify either a URL or a\nremote name from which new revisions should be fetched.");
    for (const b of Object.keys(s.branches).sort()) {
      const now = s.branches[b], old = repo.remote[b];
      if (old === now) continue;
      repo.learn(now);
      rows.push(!old ? [' * [new branch]     ', b, ''] : isAncestor(old, now) ? [`   ${short(old.sha)}..${short(now.sha)} `, b, ''] : [` + ${short(old.sha)}...${short(now.sha)}`, b, '  (forced update)']);
      repo.remote[b] = now;
    }
    for (const t of Object.keys(s.tags)) if (!repo.tags[t] && repo.shared.objects.has(s.tags[t].sha)) { repo.tags[t] = s.tags[t]; rows.push([' * [new tag]        ', t, '', t]); }
    if (!rows.length) return [];
    const w = Math.max(10, ...rows.map(r => r[1].length));
    ctx.world.log.push({ fetch: repo.path });
    return [`From ${repo.url.replace(/\.git$/, '')}`, ...rows.map(([a, b, tail, tag]) => `${a} ${b.padEnd(w)} -> ${tag || `origin/${b}`}${tail}`)];
  }
  function pushTo(repo, args, ctx) {
    const flags = flagsOf(args), pos = args.filter(a => !flags.includes(a));
    only('push', flags, ['-u', '--set-upstream', '-f', '--force', '--force-with-lease', '--delete', '-d', '--tags']);
    const s = repo.server, force = flags.some(f => ['-f', '--force', '--force-with-lease'].includes(f)), setUp = flags.some(f => ['-u', '--set-upstream'].includes(f));
    if (!s) throw new GitError("fatal: No configured push destination.\nEither specify the URL from the command-line or configure a remote repository using\n\n    git remote add <name> <url>\n\nand then push using the remote name\n\n    git push <name>\n");
    if (pos[0] && pos[0] !== 'origin') throw new GitError(`fatal: '${pos[0]}' does not appear to be a git repository\nfatal: Could not read from remote repository.\n\nPlease make sure you have the correct access rights\nand the repository exists.`);
    const b = repo.head.branch, to = `To ${repo.url}`;
    if (flags.includes('--tags')) {
      const fresh = Object.keys(repo.tags).filter(t => s.tags[t] !== repo.tags[t]);
      fresh.forEach(t => { s.tags[t] = repo.tags[t]; });
      return fresh.length ? [to, ...fresh.sort().map(t => ` * [new tag]         ${t} -> ${t}`)] : ['Everything up-to-date'];
    }
    if (flags.includes('--delete') || flags.includes('-d')) {
      const n = pos[1];
      if (!has(s.branches, n || '')) throw new GitError(`error: unable to delete '${n}': remote ref does not exist\nerror: failed to push some refs to '${repo.url}'`, 1);
      if (n === 'main') throw new GitError('【沙盒】不能刪掉遠端的 main。', 1);
      delete s.branches[n]; delete repo.remote[n];
      return [to, ` - [deleted]         ${n}`];
    }
    let src = pos[1], dst;
    if (!src) {
      if (!b) throw new GitError("fatal: You are not currently on a branch.\nTo push the history leading to the current (detached HEAD)\nstate now, use\n\n    git push origin HEAD:<name-of-remote-branch>\n");
      const up = repo.shared.upstream[b];
      if (!up && !setUp) throw new GitError(`fatal: The current branch ${b} has no upstream branch.\nTo push the current branch and set the remote as upstream, use\n\n    git push --set-upstream origin ${b}\n\nTo have this happen automatically for branches without a tracking\nupstream, see 'push.autoSetupRemote' in 'git help config'.\n`);
      if (up && up !== b) throw unsupported('推到名字不同的遠端 branch');
      src = b; dst = b;
    } else if (src.includes(':')) [src, dst] = src.split(':');
    else { dst = src === 'HEAD' ? b : src; if (!dst) throw new GitError("fatal: You are not currently on a branch.\nTo push the history leading to the current (detached HEAD)\nstate now, use\n\n    git push origin HEAD:<name-of-remote-branch>\n"); if (src === 'HEAD') src = 'HEAD'; }
    dst = dst.replace(/^refs\/heads\//, '');
    const c = repo.find(src || '-');
    if (!c) throw new GitError(`error: src refspec ${src} does not match any\nerror: failed to push some refs to '${repo.url}'`, 1);
    if (repo.tags[src] && !has(repo.branches, src)) { const isNew = s.tags[src] !== c; s.tags[src] = c; return isNew ? [to, ` * [new tag]         ${src} -> ${src}`] : ['Everything up-to-date']; }
    const old = s.branches[dst], tail = setUp ? [`branch '${b}' set up to track 'origin/${dst}'.`] : [];
    if (setUp && b) repo.shared.upstream[b] = dst;
    if (old === c) { repo.remote[dst] = c; return [...tail, 'Everything up-to-date']; }
    const ff = !old || isAncestor(old, c), stale = old && repo.remote[dst] !== old;
    const fail = (why, hint) => { if (setUp && b) delete repo.shared.upstream[b]; throw new GitError([to, ` ! [rejected]        ${src} -> ${dst} (${why})`, `error: failed to push some refs to '${repo.url}'`, ...hint].join('\n'), 1); };
    if (flags.includes('--force-with-lease') && stale) fail('stale info', []);
    if (!ff && !force) {
      ctx.world.log.push({ rejected: repo.path });
      if (!repo.shared.objects.has(old.sha)) fail('fetch first', ['hint: Updates were rejected because the remote contains work that you do not', 'hint: have locally. This is usually caused by another repository pushing to', 'hint: the same ref. If you want to integrate the remote changes, use', "hint: 'git pull' before pushing again.", "hint: See the 'Note about fast-forwards' in 'git push --help' for details."]);
      const behind = src === b || src === 'HEAD';
      fail('non-fast-forward', [behind ? 'hint: Updates were rejected because the tip of your current branch is behind' : 'hint: Updates were rejected because a pushed branch tip is behind its remote', ...(behind ? ['hint: its remote counterpart. If you want to integrate the remote changes,', "hint: use 'git pull' before pushing again."] : ['hint: counterpart. If you want to integrate the remote changes, use \'git pull\'', 'hint: before pushing again.']), "hint: See the 'Note about fast-forwards' in 'git push --help' for details."]);
    }
    s.branches[dst] = c; repo.remote[dst] = c;
    ctx.world.log.push({ push: c, path: repo.path, dst, lost: ff ? [] : ancestors(old).filter(x => !isAncestor(x, c)) });
    return [to, !old ? ` * [new branch]      ${src} -> ${dst}` : ff ? `   ${short(old.sha)}..${short(c.sha)}  ${src} -> ${dst}` : ` + ${short(old.sha)}...${short(c.sha)} ${src} -> ${dst} (forced update)`, ...tail];
  }

  // ---------- 指令表 ----------
  const commands = {
    status(repo, args) {
      if (args.length && ['-s', '--short'].includes(args[0])) {
        const work = repo.work, l = (a, b, f) => (a[f] === undefined ? 'A' : b[f] === undefined ? 'D' : 'M'), rows = {};
        for (const f of repo.staged) rows[f] = l(repo.tree, repo.index, f) + ' ';
        for (const f of repo.unstaged) rows[f] = (rows[f]?.[0] || ' ') + l(repo.index, work, f);
        for (const [f, c] of Object.entries(repo.conflicts)) rows[f] = c.base === undefined ? 'AA' : c.ours === undefined ? 'DU' : c.theirs === undefined ? 'UD' : 'UU';
        return [...Object.keys(rows).sort().map(f => `${rows[f]} ${f}`), ...repo.untracked.map(f => `?? ${f}`)];
      }
      if (args.length) throw unsupported(`git status ${args[0]}`);
      return statusLines(repo);
    },

    add(repo, args, ctx) {
      const flags = flagsOf(args), pos = args.filter(a => a !== '--' && !flags.includes(a));
      only('add', flags, ['-A', '--all', '-u', '--update', '-f', '--force']);
      const all = flags.some(f => ['-A', '--all'].includes(f)), upd = flags.some(f => ['-u', '--update'].includes(f)), force = flags.some(f => ['-f', '--force'].includes(f));
      if (!pos.length && !all && !upd) return ['Nothing specified, nothing added.', "hint: Maybe you wanted to say 'git add .'?", 'hint: Turn this message off by running', 'hint: "git config advice.addEmptyPathspec false"'];
      const rules = repo.rules, work = repo.work, pool = [...new Set([...Object.keys(repo.index), ...Object.keys(work), ...Object.keys(repo.conflicts)])];
      const list = new Set(), blocked = [];
      for (const p of pos.length ? pos : ['.']) {
        const r = pos.length ? repoPath(repo, ctx.cwd, p) : '', hit = matches(pool, r);
        if (!hit.length && r !== '') throw new GitError(`fatal: pathspec '${p}' did not match any files`);
        const tracked = f => f in repo.index || repo.conflicts[f];
        const shut = r && !force && !upd && !hit.some(tracked) && ignored(rules, r, !hit.includes(r));
        if (shut) { blocked.push(shut); continue; }
        for (const f of hit) if (tracked(f) || (!upd && (force || !ignored(rules, f)))) list.add(f);
      }
      if (blocked.length) throw new GitError(['The following paths are ignored by one of your .gitignore files:', ...blocked, 'hint: Use -f if you really want to add them.', 'hint: Turn this message off by running', 'hint: "git config advice.addIgnoredFile false"'].join('\n'), 1);
      for (const f of list) stage(repo, f, work);
      return [];
    },

    commit(repo, args, ctx) {
      let msgs = [], all = false, amend = false, noEdit = false, empty = false; const paths = [];
      for (let i = 0; i < args.length; i++) {
        const a = args[i]; let m;
        if (a === '-m' || a === '--message') { if (args[i + 1] === undefined) throw new GitError("error: switch `m' requires a value", 129); msgs.push(args[++i]); }
        else if (a === '-am' || a === '-a' || a === '--all') { all = true; if (a === '-am') { if (args[i + 1] === undefined) throw new GitError("error: switch `m' requires a value", 129); msgs.push(args[++i]); } }
        else if ((m = /^(?:-m|--message=)(.+)$/.exec(a))) msgs.push(m[1]);
        else if (a === '--amend') amend = true;
        else if (a === '--no-edit') noEdit = true;
        else if (a === '--allow-empty') empty = true;
        else if (a.startsWith('-')) throw unsupported(`git commit ${a}`);
        else paths.push(a);
      }
      if (paths.length) throw unsupported('在 git commit 後面直接寫檔名。先用 git add 選檔案');
      const op = repo.op;
      if (all) { const w = repo.work; for (const f of [...Object.keys(repo.index), ...Object.keys(repo.conflicts)]) stage(repo, f, w); }
      if (Object.keys(repo.conflicts).length) throw new GitError([...Object.keys(repo.conflicts).sort().map(f => `U\t${f}`), ...stillUnmerged(repo)].join('\n'));
      let msg = msgs.join('\n\n').trim();
      if (msgs.length && !msg) throw new GitError('Aborting commit due to empty commit message.', 1);
      if (amend) {
        if (!repo.at) throw new GitError('fatal: You have nothing to amend.');
        if (op) throw new GitError(`fatal: You are in the middle of a ${op.type} -- cannot amend.`);
        if (!msg && !noEdit) throw new GitError('【沙盒】這裡沒有文字編輯器可以改訊息。用 git commit --amend -m "新訊息"，或加 --no-edit 沿用原訊息。', 1);
        if (!empty && repo.at.parents.length === 1 && !changed(parentFiles(repo.at), repo.index).length) return { out: ['You asked to amend the most recent commit, but doing so would make', 'it empty. You can repeat your command with --allow-empty, or you can', 'remove the commit entirely with "git reset HEAD^".', ...statusLines(repo, { committing: true, amend: true })], code: 1 };
        const old = repo.at, c = record(repo, ctx, { msg: msg || old.msg, parents: old.parents, author: authorOf(old), why: `commit (amend): ${(msg || old.msg).split('\n')[0]}` });
        ctx.world.log.push({ amend: old, as: c });
        return report(repo, c, { date: true });
      }
      const nothing = !changed(repo.tree, repo.index).length;
      if (nothing && !empty && op?.type !== 'merge') return { out: [...(op?.type === 'cherry-pick' ? EMPTY_PICK : []), ...statusLines(repo, { committing: true })], code: 1 };
      if (op && !msg) {
        msg = op.type === 'rebase' ? op.current?.c.msg : op.msg;
        if (noEdit && op.clash) msg += `\n\n# Conflicts:\n${op.clash.map(f => `#\t${f}`).join('\n')}`;      // 有開編輯器時 git 才會拿掉 # 開頭的行
      }
      if (!msg) throw new GitError('【沙盒】這裡沒有文字編輯器可以寫訊息。用 git commit -m "訊息"。', 1);
      const first = msg.split('\n')[0];
      const parents = op?.type === 'merge' ? [repo.at, op.head] : repo.at ? [repo.at] : [];
      const src = op?.type === 'cherry-pick' ? op.commit : op?.type === 'rebase' ? op.current?.c : null;
      const c = record(repo, ctx, { msg, parents, author: src ? authorOf(src) : undefined, why: `commit${!repo.at ? ' (initial)' : op?.type === 'merge' ? ' (merge)' : op?.type === 'cherry-pick' ? ' (cherry-pick)' : ''}: ${first}` });
      if (op?.type === 'rebase') op.current = null; else if (op) { const rest = op.rest; markDone(repo); if (rest?.length) repo.op = { ...op, rest }; }
      return report(repo, c, { date: !!src });
    },

    rm(repo, args, ctx) {
      const flags = flagsOf(args), pos = args.filter(a => a !== '--' && !flags.includes(a));
      only('rm', flags, ['--cached', '-f', '--force', '-r']);
      if (!pos.length) throw new GitError('fatal: No pathspec was given. Which files should I remove?');
      const cached = flags.includes('--cached'), list = [];
      for (const p of pos) {
        const r = repoPath(repo, ctx.cwd, p), hit = matches([...Object.keys(repo.index), ...Object.keys(repo.conflicts)], r);
        if (!hit.length) throw new GitError(`fatal: pathspec '${p}' did not match any files`);
        if (hit[0] !== r && !flags.includes('-r')) throw new GitError(`fatal: not removing '${p}' recursively without -r`);
        list.push(...hit);
      }
      if (!flags.some(f => ['-f', '--force'].includes(f))) for (const f of list) {
        const st = !eq(repo.index[f], repo.tree[f]), wt = repo.files[f] !== undefined && !eq(repo.files[f], repo.index[f]);
        if (st && !cached) throw new GitError(`error: the following file has changes staged in the index:\n    ${f}\n(use --cached to keep the file, or -f to force removal)`, 1);
        if (wt && !cached) throw new GitError(`error: the following file has local modifications:\n    ${f}\n(use --cached to keep the file, or -f to force removal)`, 1);
      }
      for (const f of list) { delete repo.index[f]; delete repo.conflicts[f]; if (!cached) delete repo.files[f]; }
      return [...new Set(list)].map(f => `rm '${f}'`);
    },

    restore(repo, args, ctx) {
      let source = null, staged = false, work = false; const pos = [];
      for (let i = 0; i < args.length; i++) {
        const a = args[i]; let m;
        if (a === '--staged' || a === '-S') staged = true; else if (a === '--worktree' || a === '-W') work = true;
        else if (a === '-s' || a === '--source') source = args[++i]; else if ((m = /^--source=(.+)$/.exec(a))) source = m[1];
        else if (a === '--') continue; else if (a.startsWith('-')) throw unsupported(`git restore ${a}`); else pos.push(a);
      }
      if (!pos.length) throw new GitError('fatal: you must specify path(s) to restore');
      if (!staged) work = true;
      const src = source ? repo.rev(source).files : staged ? repo.tree : repo.index;
      const pool = [...new Set([...Object.keys(src), ...Object.keys(repo.index)])], list = [];
      for (const p of pos) {
        const hit = matches(pool, repoPath(repo, ctx.cwd, p));
        if (!hit.length) throw new GitError(`error: pathspec '${p}' did not match any file(s) known to git`, 1);
        list.push(...hit);
      }
      for (const f of list) if (repo.conflicts[f] && !staged && !source) throw new GitError(`error: path '${f}' is unmerged`, 1);
      for (const f of list) {
        if (staged) { if (src[f] === undefined) delete repo.index[f]; else repo.index[f] = src[f]; delete repo.conflicts[f]; }
        if (work && !(src[f] !== undefined && isLink(src[f]))) { if (src[f] === undefined) delete repo.files[f]; else repo.files[f] = src[f]; }
      }
      return [];
    },

    reset(repo, args, ctx) {
      const flags = flagsOf(args), mode = flags.find(f => ['--soft', '--mixed', '--hard'].includes(f)) || '--mixed';
      only('reset', flags, ['--soft', '--mixed', '--hard']);
      const { revs, paths } = splitPaths(repo, ctx.cwd, args.filter(a => !flags.includes(a)));
      const loose = () => [...repo.unstaged.map(f => `${repo.work[f] === undefined ? 'D' : 'M'}\t${f}`)];
      const say = l => (l.length ? ['Unstaged changes after reset:', ...l] : []);
      if (paths.length) {
        if (mode !== '--mixed') throw new GitError(`fatal: Cannot do ${mode.slice(2)} reset with paths.`);
        const src = revs[0] ? repo.rev(revs[0]).files : repo.tree;
        for (const f of new Set([...Object.keys(repo.index), ...Object.keys(src), ...Object.keys(repo.conflicts)])) if (inPath(f, paths)) { if (src[f] === undefined) delete repo.index[f]; else repo.index[f] = src[f]; delete repo.conflicts[f]; }
        return say(loose());
      }
      if (!repo.at) { repo.index = {}; return []; }
      const name = revs[0] || 'HEAD', c = repo.rev(name);
      if (mode === '--soft' && repo.op?.type === 'merge') throw new GitError('fatal: Cannot do a soft reset in the middle of a merge.');
      const old = repo.at;
      if (mode === '--hard') hard(repo, c.files); else if (mode === '--mixed') { repo.index = { ...c.files }; repo.conflicts = {}; }
      repo.orig = old;
      repo.setTip(c, `reset: moving to ${name}`);
      if (mode !== '--soft' && repo.op && repo.op.type !== 'rebase') markDone(repo);
      ctx.world.log.push({ reset: c, from: old, mode });
      return mode === '--hard' ? [`HEAD is now at ${line1(c)}`] : mode === '--mixed' ? say(loose()) : [];
    },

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
        else if (a === '--merges') o.merges = true;
        else if (a === '--no-merges') o.merges = false;
        else if (a === '--decorate') continue;
        else if (a === '-n' || a === '--max-count') o.max = +args[++i];
        else if ((m = /^(?:-n|-|--max-count=)(\d+)$/.exec(a))) o.max = +m[1];
        else if (a === '-S') { if (args[i + 1] === undefined) throw new GitError("error: switch `S' requires a value", 129); o.pick = args[++i]; }
        else if (a.startsWith('-S')) o.pick = a.slice(2);
        else if ((m = /^--author=(.+)$/.exec(a))) o.author = m[1];
        else if ((m = /^--grep=(.+)$/.exec(a))) o.grep = m[1];
        else if (a.startsWith('-')) throw unsupported(`git log ${a}`);
        else o.rest.push(a);
      }
      if (o.graph && (!o.oneline || o.stat || o.patch)) throw unsupported('--graph 搭配 --oneline 以外的格式。試試 git log --oneline --graph --all');
      const { revs, paths } = splitPaths(repo, ctx.cwd, o.rest);
      if (!repo.at && !revs.length && !o.all) throw new GitError(`fatal: your current branch '${repo.head.branch}' does not have any commits yet`);
      const stop = new Set(), tips = [];
      if (o.all) tips.push(...Object.keys(repo.branches).sort().map(b => repo.branches[b]), ...Object.values(repo.remote), repo.stash[0]?.c, ...Object.values(repo.tags), repo.at);
      for (const r of revs) {
        if (r.includes('...')) throw unsupported('git log A...B');
        if (r.includes('..')) { const [x, y] = r.split('..'); ancestors(repo.rev(x || 'HEAD')).forEach(c => stop.add(c)); tips.push(repo.rev(y || 'HEAD')); }
        else if (r.startsWith('^')) ancestors(repo.rev(r.slice(1))).forEach(c => stop.add(c)); else tips.push(repo.rev(r));
      }
      if (!tips.length) tips.push(repo.rev('HEAD'));
      const same = (c, p) => !changed(p ? p.files : {}, c.files, paths).length;
      const follow = paths.length ? c => { const twin = c.parents.length > 1 && c.parents.find(p => same(c, p)); return twin ? [twin] : c.parents; } : undefined;
      let list = walk(tips.filter(Boolean), { stop, follow });
      const count = (files, s) => Object.fromEntries(Object.keys(files).filter(f => inPath(f, paths)).map(f => [f, textOf(files[f]).split(s).length - 1]));
      const moved = c => { const a = count(parentFiles(c), o.pick), b = count(c.files, o.pick); return [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(f => (a[f] || 0) !== (b[f] || 0)); };
      list = list.filter(c => (!paths.length || (c.parents.length > 1 ? c.parents.every(p => !same(c, p)) : !same(c, c.parent)))
        && (o.merges === undefined || (c.parents.length > 1) === o.merges)
        && (!o.author || `${c.name} <${c.email}>`.includes(o.author)) && (!o.grep || c.msg.includes(o.grep))
        && (o.pick === undefined || (c.parents.length < 2 && moved(c).length)));
      if (o.graph) {
        if (paths.length || o.author || o.grep || o.pick !== undefined || o.merges !== undefined || o.reverse) throw unsupported('--graph 搭配篩選條件');
        list = root.gitTopo(list); if (o.max !== undefined) list = list.slice(0, o.max);
        return root.gitGraph(list, c => `${short(c.sha)}${repo.deco(c)} ${c.subject}`);
      }
      if (o.max !== undefined) list = list.slice(0, o.max);
      if (o.reverse) list.reverse();
      const out = [];
      list.forEach((c, i) => {
        if (o.oneline) out.push(`${short(c.sha)}${repo.deco(c)} ${c.subject}`);
        else { if (i) out.push(''); out.push(...header(repo, c)); }
        if (c.parents.length > 1) return;
        const gap = o.oneline ? [] : [''], limit = o.pick !== undefined ? moved(c) : paths, s = stat(parentFiles(c), c.files, limit);
        if (o.stat && s.length) out.push(...gap, ...s);
        if (o.patch && s.length) out.push(...(o.stat ? [''] : gap), ...patch(parentFiles(c), c.files, limit));
      });
      return out;
    },

    show(repo, args, ctx) {
      const flags = flagsOf(args);
      only('show', flags, ['--stat', '--oneline', '-p', '--patch', '-s', '--no-patch', '--decorate']);
      const rest = args.filter(a => !flags.includes(a)), target = rest[0] || 'HEAD';
      if (target.includes(':')) {
        const [r, p] = target.split(':'), files = r ? repo.rev(r).files : repo.index, v = files[p];
        if (v === undefined) throw new GitError(p in repo.files ? `fatal: path '${p}' exists on disk, but not in '${r}'` : `fatal: path '${p}' does not exist in '${r}'`);
        if (isLink(v)) throw new GitError(`fatal: bad object ${target}`);
        return toLines(v);
      }
      const { revs, paths } = splitPaths(repo, ctx.cwd, rest);
      const c = repo.rev(revs[0] || 'HEAD'), one = flags.includes('--oneline');
      const out = one ? [`${short(c.sha)}${repo.deco(c)} ${c.subject}`] : header(repo, c);
      if (flags.includes('-s') || flags.includes('--no-patch')) return out;
      let body;
      if (c.parents.length > 1 && !flags.includes('--stat')) {
        const [a, b] = c.parents;
        body = Object.keys(c.files).sort().filter(f => inPath(f, paths) && !isLink(c.files[f]) && !eq(a.files[f], c.files[f]) && !eq(b.files[f], c.files[f])).flatMap(f => combined(f, a.files[f], b.files[f], c.files[f], short(entrySha(c.files[f]))));
        return body.length ? [...out, '', ...body] : one ? out : [...out, ''];
      }
      body = (flags.includes('--stat') ? stat : patch)(parentFiles(c), c.files, paths);
      return body.length ? [...out, ...(one ? [] : ['']), ...body] : out;
    },

    diff(repo, args, ctx) {
      const flags = flagsOf(args), staged = flags.some(f => ['--staged', '--cached'].includes(f));
      only('diff', flags, ['--stat', '--staged', '--cached', '--name-only']);
      let { revs, paths } = splitPaths(repo, ctx.cwd, args.filter(a => !flags.includes(a)));
      if (revs[0]?.includes('...')) { const [x, y] = revs[0].split('...').map(r => repo.rev(r || 'HEAD')); revs = [mergeBase(x, y).sha, y.sha]; }
      else if (revs[0]?.includes('..')) revs = revs[0].split('..').map(r => r || 'HEAD');
      const known = new Set([...Object.keys(repo.index), ...(revs[0] ? Object.keys(repo.rev(revs[0]).files) : [])]);
      const work = Object.fromEntries(Object.entries(repo.work).filter(([f]) => known.has(f)));
      const a = revs[0] ? repo.rev(revs[0]).files : staged ? repo.tree : repo.index, b = revs[1] ? repo.rev(revs[1]).files : staged ? repo.index : work;
      if (flags.includes('--name-only')) return changed(a, b, paths);
      const U = !revs.length ? Object.keys(repo.conflicts).filter(f => inPath(f, paths)).sort() : [];
      if (!U.length) return (flags.includes('--stat') ? stat : patch)(a, b, paths);
      if (flags.includes('--stat')) throw unsupported('衝突時的 git diff --stat');
      const both = f => !staged && repo.conflicts[f] && repo.conflicts[f].ours !== undefined && repo.conflicts[f].theirs !== undefined;
      return [...U.filter(both).flatMap(f => combined(f, repo.conflicts[f].ours, repo.conflicts[f].theirs, repo.files[f] ?? '', '0000000')),
        ...[...new Set([...U.filter(f => !both(f)), ...changed(a, b, paths).filter(f => !repo.conflicts[f])])].sort().flatMap(f => (repo.conflicts[f] ? [`* Unmerged path ${f}`] : patch(a, b, [f])))];
    },

    checkout(repo, args, ctx) { return move(repo, args, 'checkout', ctx); },
    switch(repo, args, ctx) { return move(repo, args, 'switch', ctx); },

    branch(repo, args) {
      const flags = flagsOf(args), names = args.filter(a => !flags.includes(a));
      only('branch', flags, ['-a', '--all', '-r', '--list', '--show-current', '-d', '-D', '--delete', '-m', '-v', '-vv']);
      if (flags.includes('--show-current')) return repo.head.branch ? [repo.head.branch] : [];
      if (flags.some(f => ['-d', '-D', '--delete'].includes(f))) {
        if (!names.length) throw new GitError('fatal: branch name required');
        return names.flatMap(n => {
          if (!has(repo.branches, n)) throw new GitError(`error: branch '${n}' not found`, 1);
          const used = repo.usedBy(n);
          if (used) throw new GitError(`error: cannot delete branch '${n}' used by worktree at '${used.path}'`, 1);
          const c = repo.branches[n], up = repo.remote[repo.shared.upstream[n]], warn = [];
          if (!flags.includes('-D')) {
            if (!isAncestor(c, up || repo.at)) throw new GitError(`${up && isAncestor(c, repo.at) ? `warning: not deleting branch '${n}' that is not yet merged to\n         'refs/remotes/origin/${repo.shared.upstream[n]}', even though it is merged to HEAD\n` : ''}error: the branch '${n}' is not fully merged.\nIf you are sure you want to delete it, run 'git branch -D ${n}'`, 1);
            if (up && !isAncestor(c, repo.at)) warn.push(`warning: deleting branch '${n}' that has been merged to`, `         'refs/remotes/origin/${repo.shared.upstream[n]}', but not yet merged to HEAD`);
          }
          delete repo.branches[n]; delete repo.shared.upstream[n];
          return [...warn, `Deleted branch ${n} (was ${short(c.sha)}).`];
        });
      }
      if (flags.includes('-m')) {
        const [a, b] = names.length > 1 ? names : [repo.head.branch, names[0]];
        if (!has(repo.branches, a || '')) throw new GitError(`error: refname refs/heads/${a} not found\nfatal: Branch rename failed`);
        branchStart(repo, b, a); repo.branches[b] = repo.branches[a]; delete repo.branches[a];
        if (repo.shared.upstream[a]) { repo.shared.upstream[b] = repo.shared.upstream[a]; delete repo.shared.upstream[a]; }
        repo.shared.trees.forEach(t => { if (t.head.branch === a) t.head = { branch: b }; });
        return [];
      }
      if (names.length && !flags.includes('--list')) return newBranch(repo, names[0], names[1]);
      if (flags.some(f => ['-v', '-vv'].includes(f))) throw unsupported('git branch -v。可以用 git log --oneline --graph --all 看全部 branch');
      const out = [];
      if (!args.includes('-r')) {
        if (!repo.head.branch) out.push(repo.op?.type === 'rebase' ? `* (no branch, rebasing ${repo.op.branch})` : repo.bisect ? `* (no branch, bisect started on ${repo.bisect.from.branch || short(repo.bisect.from.commit.sha)})` : repo.head.label ? `* (HEAD detached ${repo.head.from === repo.at ? 'at' : 'from'} ${repo.head.label})` : '* (no branch)');
        for (const b of Object.keys(repo.branches).sort()) out.push(`${b === repo.head.branch ? '*' : repo.usedBy(b) && repo.usedBy(b) !== repo ? '+' : ' '} ${b}`);
      }
      const p = args.includes('-r') ? '' : 'remotes/';
      if (args.some(a => ['-a', '--all', '-r'].includes(a)) && repo.remote.main) out.push(...['HEAD -> origin/main', ...Object.keys(repo.remote)].sort().map(b => `  ${p}origin/${b}`));
      return out;
    },

    tag(repo, args) {
      const flags = flagsOf(args), pos = args.filter(a => !flags.includes(a));
      only('tag', flags, ['-l', '--list', '-d', '--delete']);
      if (flags.some(f => f === '-d' || f === '--delete')) return pos.map(t => { if (!has(repo.tags, t)) throw new GitError(`error: tag '${t}' not found.`, 1); const c = repo.tags[t]; delete repo.tags[t]; return `Deleted tag '${t}' (was ${short(c.sha)})`; });
      if (!pos.length || flags.length) return Object.keys(repo.tags).sort();
      if (has(repo.tags, pos[0])) throw new GitError(`fatal: tag '${pos[0]}' already exists`);
      const c = repo.find(pos[1] || 'HEAD'); if (!c) throw new GitError(`fatal: Failed to resolve '${pos[1] || 'HEAD'}' as a valid ref.`);
      repo.tags[pos[0]] = c; return [];
    },

    merge(repo, args, ctx) {
      const o = {}, pos = [];
      for (let i = 0; i < args.length; i++) {
        const a = args[i];
        if (a === '--no-ff') o.noFf = true; else if (a === '--ff-only') o.ffOnly = true; else if (a === '-m') o.msg = args[++i];
        else if (a === '--abort' || a === '--continue') o.verb = a; else if (a === '--no-edit') continue;
        else if (a.startsWith('-')) throw unsupported(`git merge ${a}`); else pos.push(a);
      }
      if (o.verb === '--abort') {
        if (repo.op?.type !== 'merge') throw new GitError('fatal: There is no merge to abort (MERGE_HEAD missing).');
        backOut(repo, repo.tree); markDone(repo); repo.reflog.unshift({ c: repo.at, msg: 'reset: moving to HEAD' }); return [];
      }
      if (o.verb === '--continue') { if (repo.op?.type !== 'merge') throw new GitError('fatal: There is no merge in progress (MERGE_HEAD missing).'); return commands.commit(repo, [], ctx); }
      if (pos.length !== 1) throw unsupported('一次合併多個 branch，或沒有寫 branch 的 git merge');
      if (Object.keys(repo.conflicts).length) return mergeInto(repo, repo.at, pos[0], ctx, o);
      if (repo.op && ['merge', 'cherry-pick'].includes(repo.op.type) && !Object.keys(repo.conflicts).length) throw new GitError(`fatal: You have not concluded your ${repo.op.type} (${repo.op.type === 'merge' ? 'MERGE_HEAD' : 'CHERRY_PICK_HEAD'} exists).\nPlease, commit your changes before you merge.`);
      const c = repo.find(pos[0]);
      if (!c) throw new GitError(`merge: ${pos[0]} - not something we can merge${has(repo.remote, pos[0]) ? `\n\nDid you mean this?\n\torigin/${pos[0]}` : ''}`, 1);
      return mergeInto(repo, c, pos[0], ctx, o);
    },

    stash(repo, args, ctx) {
      const sub = args[0] && !args[0].startsWith('-') ? args[0] : 'push', rest = args[0] === sub ? args.slice(1) : args, S = repo.stash;
      const pickOne = () => {
        const a = rest.find(x => !x.startsWith('-')), n = a === undefined ? 0 : +(/^(?:stash@\{)?(\d+)\}?$/.exec(a) || [])[1];
        if (!S.length) throw new GitError('No stash entries found.', 1);
        if (!S[n]) throw new GitError(`error: ${Number.isNaN(n) ? a : `stash@{${n}}`} is not a valid reference`, 1);
        return n;
      };
      if (sub === 'list') return S.map((s, i) => `stash@{${i}}: ${s.c.msg}`);
      if (sub === 'clear') { S.length = 0; return []; }
      if (sub === 'show') { const s = S[pickOne()].c; return (rest.includes('-p') ? patch : stat)(s.parents[0].files, s.files); }
      if (sub === 'drop') { const n = pickOne(), [s] = S.splice(n, 1); return [`Dropped refs/stash@{${n}} (${s.c.sha})`]; }
      if (sub === 'push' || sub === 'save') {
        let note = null, u = false;
        for (let i = 0; i < rest.length; i++) { if (rest[i] === '-m') note = rest[++i]; else if (['-u', '--include-untracked'].includes(rest[i])) u = true; else if (sub === 'save' && !rest[i].startsWith('-')) note = rest[i]; else throw unsupported(`git stash push ${rest[i]}`); }
        if (!repo.at) throw new GitError('You do not have the initial commit yet', 1);
        const U = Object.keys(repo.conflicts);
        if (U.length) throw new GitError([...U.map(f => `${f}: needs merge`), 'error: could not write index'].join('\n'), 1);
        const extra = u ? repo.untrackedFiles : [];
        if (repo.clean && !extra.length) return ['No local changes to save'];
        const on = `${repo.head.branch || '(no branch)'}: ${line1(repo.at)}`, who = { ...mine(ctx), ...me(ctx) }, w = repo.work;
        const ix = makeCommit({ files: { ...repo.index }, parents: [repo.at], ...who, msg: `index on ${on}` });
        const un = u ? [makeCommit({ files: Object.fromEntries(extra.map(f => [f, repo.files[f]])), ...who, msg: `untracked files on ${on}` })] : [];
        const c = makeCommit({ files: Object.fromEntries(Object.keys({ ...repo.tree, ...repo.index }).sort().map(f => [f, isLink(repo.index[f]) ? repo.index[f] : f in repo.index ? w[f] : repo.files[f]]).filter(([, t]) => t !== undefined)), parents: [repo.at, ix, ...un], ...who, msg: note ? `On ${repo.head.branch || '(no branch)'}: ${note}` : `WIP on ${on}`, end: '' });      // 真 git 的 stash commit 結尾沒有換行
        S.unshift({ c }); repo.learn(c);
        extra.forEach(f => delete repo.files[f]);
        hard(repo, repo.tree); if (repo.op?.type !== 'rebase') repo.op = null;
        repo.setTip(repo.at, 'reset: moving to HEAD');
        ctx.world.log.push({ stash: c });
        return [`Saved working directory and index state ${c.msg}`];
      }
      if (sub === 'pop' || sub === 'apply') {
        const n = pickOne(), s = S[n].c, base = s.parents[0].files, before = { ...repo.index }, keep = 'The stash entry is kept in case you need it again.';
        if (Object.keys(repo.conflicts).length) throw new GitError([...Object.keys(repo.conflicts).map(f => `${f}: needs merge`), 'error: could not write index', ...(sub === 'pop' ? [keep] : [])].join('\n'), 1);
        const none = changed(base, s.files).length ? [] : ['Already up to date.'];
        const m = mergeTrees(base, repo.index, s.files, ['Updated upstream', 'Stashed changes']);
        const hit = changed(repo.index, m.files).filter(f => repo.files[f] !== undefined && !eq(repo.files[f], repo.index[f]));
        if (hit.length) throw new GitError(['error: Your local changes to the following files would be overwritten by merge:', ...hit.map(indent), 'Please commit your changes or stash them before you merge.', 'Aborting', ...statusLines(repo), ...(sub === 'pop' ? [keep] : [])].join('\n'), 1);
        for (const f of new Set([...Object.keys(before), ...Object.keys(m.files)])) if (!eq(before[f], m.files[f])) { if (m.files[f] === undefined) delete repo.files[f]; else if (!isLink(m.files[f])) repo.files[f] = m.files[f]; }
        const bad = Object.keys(m.conflicts).length;
        for (const f of Object.keys(m.files)) if (!(f in before) || (bad && !m.conflicts[f])) repo.index[f] = m.files[f];
        repo.conflicts = m.conflicts;
        const there = Object.keys(s.parents[2]?.files || {}).filter(f => repo.files[f] !== undefined);
        for (const [f, t] of Object.entries(s.parents[2]?.files || {})) if (!there.includes(f)) repo.files[f] = t;
        if (there.length) throw new GitError([...none, ...m.msgs, ...there.map(f => `${f} already exists, no checkout`), 'error: could not restore untracked files from stash', ...statusLines(repo), ...(sub === 'pop' ? [keep] : [])].join('\n'), 1);
        const out = [...none, ...m.msgs, ...statusLines(repo)];
        if (bad) { throw new GitError([...out, ...(sub === 'pop' ? [keep] : [])].join('\n'), 1); }
        if (sub === 'pop') { S.splice(n, 1); out.push(`Dropped refs/stash@{${n}} (${s.sha})`); ctx.world.log.push({ pop: s }); }
        return out;
      }
      throw unsupported(`git stash ${sub}`);
    },

    reflog(repo, args) {
      const m = args.map(a => /^-(?:n)?(\d+)$/.exec(a)).find(Boolean);
      if (args.some(a => !/^-n?\d+$/.test(a) && !['show', 'HEAD'].includes(a))) throw unsupported(`git reflog ${args.join(' ')}`);
      return repo.reflog.slice(0, m ? +m[1] : undefined).map((r, i) => `${short(r.c.sha)}${repo.deco(r.c)} HEAD@{${i}}: ${r.msg}`);
    },

    'cherry-pick': sequencer('cherry-pick'),
    revert: sequencer('revert'),

    rebase(repo, args, ctx) {
      const flags = flagsOf(args), pos = args.filter(a => !flags.includes(a)), op = repo.op?.type === 'rebase' ? repo.op : null;
      only('rebase', flags, ['-i', '--interactive', '--continue', '--abort', '--skip']);
      const verb = flags.find(f => ['--continue', '--abort', '--skip'].includes(f));
      if (verb) {
        if (!op) throw new GitError('fatal: No rebase in progress?');
        if (verb === '--abort') { hard(repo, op.orig.files); repo.op = null; repo.branches[op.branch] = op.orig; repo.moveHead({ branch: op.branch }, `${op.why} (abort): returning to refs/heads/${op.branch}`); return []; }
        if (verb === '--skip') { hard(repo, repo.tree); op.current = null; return runRebase(repo, ctx); }
        const U = Object.keys(repo.conflicts);
        if (U.length) throw new GitError([...U.map(f => `${f}: needs merge`), 'You must edit all merge conflicts and then', 'mark them as resolved using git add'].join('\n'), 1);
        if (repo.unstaged.length) throw new GitError('error: cannot rebase: You have unstaged changes.\nerror: Please commit or stash them.'.replace(/^.*\n.*$/s, 'You must edit all merge conflicts and then\nmark them as resolved using git add'), 1);
        return [...finishStep(repo, ctx, true), ...runRebase(repo, ctx)];
      }
      const i = flags.some(f => ['-i', '--interactive'].includes(f));
      if (pos.length > 1) throw unsupported('git rebase <上游> <branch>。先切到那個 branch 再 rebase');
      const name = pos[0] || (repo.shared.upstream[repo.head.branch] && `origin/${repo.shared.upstream[repo.head.branch]}`);
      if (!name) throw new GitError('There is no tracking information for the current branch.\nPlease specify which branch you want to rebase against.\nSee git-rebase(1) for details.\n\n    git rebase \'<branch>\'', 1);
      if (op) throw unsupported('在 rebase 進行到一半時再開一次 rebase。先 --continue 或 --abort');
      const onto = repo.find(name);
      if (!onto) throw new GitError(`fatal: invalid upstream '${name}'`);
      return startRebase(repo, name, onto, ctx, { interactive: i });
    },

    remote(repo, args) {
      if (!args.length) return repo.hasRemote ? ['origin'] : [];
      if (args[0] === '-v') return repo.hasRemote ? [`origin\t${repo.url} (fetch)`, `origin\t${repo.url} (push)`] : [];
      throw unsupported(`git remote ${args[0]}`);
    },
    fetch(repo, args, ctx) { if (args.some(a => !['origin', '--all'].includes(a))) throw unsupported(`git fetch ${args.join(' ')}`); return fetchAll(repo, ctx); },
    push: pushTo,
    pull(repo, args, ctx) {
      const flags = flagsOf(args), pos = args.filter(a => !flags.includes(a));
      only('pull', flags, ['--rebase', '--no-rebase', '--ff-only', '--no-edit']);
      if (pos.length && !(pos[0] === 'origin' && (!pos[1] || pos[1] === repo.head.branch))) throw unsupported(`git pull ${pos.join(' ')}`);
      const reb = flags.includes('--rebase');
      if (reb && repo.unstaged.some(f => f !== SUB)) throw new GitError('error: cannot pull with rebase: You have unstaged changes.\nerror: Please commit or stash them.', 128);
      if (reb && repo.staged.length) throw new GitError('error: cannot pull with rebase: Your index contains uncommitted changes.\nerror: Please commit or stash them.', 128);
      if (Object.keys(repo.conflicts).length) throw new GitError("error: Pulling is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use 'git add/rm <file>'\nhint: as appropriate to mark resolution and make a commit.\nfatal: Exiting because of an unresolved conflict.");
      const out = fetchAll(repo, ctx), up = repo.remote[repo.shared.upstream[repo.head.branch]];
      if (!repo.head.branch) throw new GitError([...out, 'You are not currently on a branch.', 'Please specify which branch you want to merge with.', 'See git-pull(1) for details.', '', '    git pull <remote> <branch>', ''].join('\n'), 1);
      if (!up) throw new GitError([...out, 'There is no tracking information for the current branch.', 'Please specify which branch you want to merge with.', 'See git-pull(1) for details.', '', '    git pull <remote> <branch>', '', 'If you wish to set tracking information for this branch you can do so with:', '', `    git branch --set-upstream-to=origin/<branch> ${repo.head.branch}`, ''].join('\n'), 1);
      const split = !isAncestor(repo.at, up) && !isAncestor(up, repo.at), why = ['pull', ...args].join(' ');
      try {
        if (split && !flags.some(f => ['--rebase', '--no-rebase', '--ff-only'].includes(f))) throw new GitError(['hint: You have divergent branches and need to specify how to reconcile them.', 'hint: You can do so by running one of the following commands sometime before', 'hint: your next pull:', 'hint: ', 'hint:   git config pull.rebase false  # merge', 'hint:   git config pull.rebase true   # rebase', 'hint:   git config pull.ff only       # fast-forward only', 'hint: ', 'hint: You can replace "git config" with "git config --global" to set a default', 'hint: preference for all repositories. You can also pass --rebase, --no-rebase,', 'hint: or --ff-only on the command line to override the configured default per', 'hint: invocation.', 'fatal: Need to specify how to reconcile divergent branches.'].join('\n'));
        if (reb && split) return [...out, ...startRebase(repo, up.sha, up, ctx, { why })];
        if (reb && isAncestor(up, repo.at)) return [...out, repo.at === up ? 'Already up to date.' : `Current branch ${repo.head.branch} is up to date.`];
        return [...out, ...mergeInto(repo, up, up.sha, ctx, { ffOnly: flags.includes('--ff-only'), pull: why })];
      } catch (e) { if (e instanceof GitError) throw new GitError([...out, e.message].join('\n'), e.code); throw e; }
    },

    describe(repo, args) {
      only('describe', flagsOf(args), ['--tags']);
      const c = repo.rev(args.find(a => !a.startsWith('-')) || 'HEAD');
      if (!args.includes('--tags')) throw new GitError(Object.keys(repo.tags).length ? `fatal: No annotated tags can describe '${c.sha}'.\nHowever, there were unannotated tags: try --tags.` : 'fatal: No names found, cannot describe anything.');
      const d = repo.describe(c);
      if (/~|heads/.test(d)) throw new GitError(`fatal: No tags can describe '${c.sha}'.\nTry --always, or create some tags.`);
      return [d];
    },
    'rev-parse'(repo, args) {
      only('rev-parse', flagsOf(args), ['--short', '--show-toplevel']);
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
    'ls-files': (repo, args) => { if (args.length) throw unsupported(`git ls-files ${args.join(' ')}`); return Object.keys(repo.index).sort(); },
    'ls-tree'(repo, args, ctx) {
      const flags = flagsOf(args), rest = args.filter(a => !flags.includes(a));
      only('ls-tree', flags, ['-r']);
      if (!rest.length) throw new GitError('usage: git ls-tree [-r] <tree-ish> [<path>...]', 129);
      const files = repo.rev(rest[0]).files;
      const row = (e, path) => `${e.mode.padStart(6, '0')} ${e.type} ${e.sha()}\t${path}`;
      const list = prefix => treeEntries(files, prefix).flatMap(e => (flags.length && e.type === 'tree' ? list(`${prefix}${e.name}/`) : [row(e, prefix + e.name)]));
      if (rest.length === 1) return list('');
      return rest.slice(1).flatMap(p => {
        const deep = p.endsWith('/'), path = repoPath(repo, ctx.cwd, p), cut = path.lastIndexOf('/') + 1;
        const hit = treeEntries(files, path.slice(0, cut)).find(e => e.name === path.slice(cut));
        if (!hit) return [];
        return hit.type === 'tree' && (deep || flags.length) ? list(`${path}/`) : [row(hit, path)];
      });
    },
    config(repo, args, ctx) {
      const pos = args.filter(a => !['--global', '--local'].includes(a)), u = ctx.world.user, k = { 'user.name': 'name', 'user.email': 'email' }[pos[0]];
      if (!k) throw unsupported('user.name 和 user.email 以外的 git config');
      if (pos[1] === undefined) return [u[k]];
      if (/[<>\n]/.test(pos[1])) throw new GitError('【沙盒】名字和信箱不能有 < 或 >。', 1);
      u[k] = pos[1]; return [];
    },

    submodule(repo, args, ctx) {
      const sub = args[0] && !args[0].startsWith('-') ? args[0] : 'status', flags = flagsOf(args);
      if (!repo.pin) return [];
      const url = /url = (.*)/.exec(repo.files['.gitmodules'] || repo.index['.gitmodules'])[1];
      const register = () => { if (repo.shared.inited) return []; repo.shared.inited = true; return [`Submodule '${SUB}' (${url}) registered for path '${SUB}'`]; };
      if (sub === 'status') {
        only('submodule', flags, []);
        if (!repo.sub) return [`-${repo.pin} ${SUB}`];
        const c = repo.sub.at;
        return [`${repo.subMoved ? '+' : ' '}${c.sha} ${SUB} (${repo.sub.describe(c)})`];
      }
      if (sub === 'init') return register();
      if (sub === 'update') {
        only('submodule update', flags, ['--init', '--recursive', '--remote']);
        const named = args.slice(1).some(a => !a.startsWith('-'));
        const out = flags.includes('--init') ? register() : [];
        if (!repo.shared.inited) return named ? [`Submodule path '${SUB}' not initialized`, "Maybe you want to use 'update --init'?"] : [];
        const fresh = !repo.sub;
        if (fresh) { out.push(`Cloning into '${repo.path}/${SUB}'...`); repo.sub = ctx.world.clone(url, `${repo.path}/${SUB}`, repo); }
        const s = repo.sub;
        if (!s.find(repo.pin)) out.push(...fetchAll(s, ctx));
        const target = flags.includes('--remote') ? (fetchAll(s, ctx), s.remote.main) : s.find(repo.pin);
        if (!target) throw new GitError([...out, `fatal: remote error: upload-pack: not our ref ${repo.pin}`, `fatal: Fetched in submodule path '${SUB}', but it did not contain ${repo.pin}. Direct fetching of that commit failed.`].join('\n'));
        if (fresh || s.at !== target) {
          try { if (fresh) hard(s, target.files); else goTo(s, target); } catch (e) { throw new GitError([...out, e.message, `fatal: Unable to checkout '${target.sha}' in submodule path '${SUB}'`].join('\n'), 1); }
          s.moveHead({ commit: target, label: short(target.sha), from: target }, `checkout: moving from ${s.head.branch || s.at.sha} to ${target.sha}`);
          out.push(`Submodule path '${SUB}': checked out '${target.sha}'`);
        }
        return out;
      }
      throw unsupported(`git submodule ${sub}`);
    },

    bisect(repo, args, ctx) {
      const [sub, ...rest] = args, b = repo.bisect;
      if (!sub) throw new GitError('usage: git bisect [help|start|bad|good|new|old|terms|skip|next|reset|visualize|view|replay|log|run]', 1);
      if (sub === 'start') {
        const names = rest.filter(r => r !== '--'), revs = names.map(r => repo.rev(r)), from = b ? b.from : repo.head;
        if (b) { goTo(repo, from.branch ? repo.branches[from.branch] : from.commit); repo.head = from; }
        const nb = repo.bisect = { from, bad: null, good: [], log: [], found: null };
        // 逐一登記起訖，最後才選中點；log 的寫法跟著真 git
        revs.forEach((c, i) => { if (i) nb.good.push(c); else nb.bad = c; nb.log.push(`# ${i ? 'good' : 'bad'}: [${c.sha}] ${c.subject}`); });
        nb.log.push(`git bisect start${names.map(n => ` '${n}'`).join('')}`);
        return bisectNext(repo);
      }
      if (sub === 'reset') {
        if (!b) return ['We are not bisecting.'];
        const prev = repo.at, detached = !repo.head.branch;
        const next = rest[0] ? { commit: repo.rev(rest[0]), label: rest[0], from: repo.rev(rest[0]) } : b.from;
        goTo(repo, next.branch ? repo.branches[next.branch] : next.commit);
        repo.bisect = null;
        repo.moveHead(next, `checkout: moving from ${prev.sha} to ${next.branch || next.commit.sha}`);
        const out = detached && prev !== repo.at ? [`Previous HEAD position was ${line1(prev)}`] : [];
        if (repo.head.branch) out.push(`${detached ? 'Switched to branch' : 'Already on'} '${repo.head.branch}'`, ...tracking(repo));
        else out.push(`HEAD is now at ${line1(repo.at)}`);
        return out;
      }
      if (sub === 'log') { if (!b) throw new GitError('error: We are not bisecting.', 1); return b.log.slice(); }
      if (sub === 'good' || sub === 'bad') {
        if (!b) throw new GitError('You need to start by "git bisect start"\n', 1);
        const list = rest.length ? rest.map(r => repo.rev(r)) : [repo.at];
        if (sub === 'bad' && list.length > 1) throw new GitError("error: 'git bisect bad' can take only one argument.", 1);
        for (const c of list) { if (sub === 'bad') b.bad = c; else b.good.push(c); b.log.push(`# ${sub}: [${c.sha}] ${c.subject}`, `git bisect ${sub} ${c.sha}`); }
        return bisectNext(repo);
      }
      if (sub === 'run') {
        if (!b || !b.bad || !b.good.length) throw new GitError('error: bisect run failed: please mark at least one good and one bad commit first', 1);
        if (!rest.length) throw new GitError('error: bisect run failed: no command provided.', 1);
        const out = [];
        for (let guard = 0; guard < 99 && !b.found; guard++) {
          out.push(`running ${rest.map(r => `'${r}'`).join(' ')}`);
          const r = ctx.exec(rest);
          out.push(...r.out);
          if (r.code >= 126) throw new GitError([...out, `error: bisect run failed: exit code ${r.code} from ${rest.map(x => ` '${x}'`).join('')} is < 0 or >= 128`].join('\n'), 1);
          out.push(...commands.bisect(repo, [r.code ? 'bad' : 'good'], ctx));
        }
        return [...out, 'bisect found first bad commit'];
      }
      throw unsupported(`git bisect ${sub}`);
    },

    worktree(repo, args, ctx) {
      const [sub, ...rest] = args, flags = flagsOf(rest), trees = repo.shared.trees, world = ctx.world;
      if (sub === 'list') {
        only('worktree list', flags, []);
        const w = Math.max(...trees.map(t => t.path.length));
        return trees.slice(0, 1).concat(trees.slice(1).sort((a, b) => (a.path < b.path ? -1 : 1))).map(t => `${t.path.padEnd(w + 1)} ${short(t.at.sha)} ${t.head.branch ? `[${t.head.branch}]` : '(detached HEAD)'}`);
      }
      if (sub === 'add') {
        let name = null; const pos = [];
        for (let i = 0; i < rest.length; i++) {
          if (rest[i] === '-b') name = rest[++i]; else if (rest[i] === '--detach' || rest[i] === '-d') continue;
          else if (rest[i].startsWith('-')) throw unsupported(`git worktree add ${rest[i]}`); else pos.push(rest[i]);
        }
        const detach = flags.includes('--detach') || flags.includes('-d'), [dir, from] = pos;
        if (!dir) throw unsupported('沒有寫資料夾的 git worktree add。寫法是 git worktree add <資料夾> <版本>');
        const path = world.resolve(dir, ctx.cwd), base = path.split('/').pop(), exists = world.repos.has(path) || world.stat(path);
        if (!exists && !world.isTop(path)) throw new GitError(`【沙盒】請把資料夾開在 repo 外面，例如 ../${base}。放進 repo 裡，git status 會把它當成一堆沒追蹤的檔案。`, 1);
        const c = repo.find(from || 'HEAD');
        if (!c) throw new GitError(`fatal: invalid reference: ${from}`);
        let head, says;
        const taken = n => { const u = repo.usedBy(n); if (u) throw new GitError(`fatal: '${n}' is already used by worktree at '${u.path}'`); };
        if (name || (!from && !detach && !has(repo.branches, base))) {
          const n = name || base; says = `Preparing worktree (new branch '${n}')`;
          try { newBranch(repo, n, from); } catch (e) { throw new GitError(`${says}\n${e.message}`, 255); }
          head = { branch: n };
        } else if (!detach && (from ? has(repo.branches, from) : true)) {
          const n = from || base; says = `Preparing worktree (checking out '${n}')`;
          try { taken(n); } catch (e) { throw new GitError(`${says}\n${e.message}`, e.code); }
          head = { branch: n };
        } else { says = `Preparing worktree (detached HEAD ${short(c.sha)})`; head = { commit: c, label: null, from: c }; }      // 真 git 在這裡也不記來源
        if (exists) throw new GitError(`${says}\nfatal: '${dir}' already exists`);
        const t = world.link(repo, path); t.head = head; hard(t, t.at.files);
        t.reflog = [{ c: t.at, msg: 'reset: moving to HEAD' }];
        world.log.push({ add: t.at, path });
        return [says, `HEAD is now at ${line1(t.at)}`];
      }
      if (sub === 'remove') {
        const force = flags.some(f => f === '--force' || f === '-f'); only('worktree remove', flags, ['--force', '-f']);
        const dir = rest.find(a => !a.startsWith('-'));
        if (!dir) throw unsupported('沒有寫資料夾的 git worktree remove');
        const path = world.resolve(dir, ctx.cwd), t = trees.find(x => x.path === path);
        if (!t) throw new GitError(`fatal: '${dir}' is not a working tree`);
        if (!t.linked) throw new GitError(`fatal: '${dir}' is a main working tree`);
        if (!force && t.sub) throw new GitError('fatal: working trees containing submodules cannot be moved or removed');
        if (!force && (!t.clean || t.untracked.length)) throw new GitError(`fatal: '${dir}' contains modified or untracked files, use --force to delete it`);
        if (world.cwd === path || world.cwd.startsWith(path + '/')) throw new GitError('【沙盒】你正站在這個資料夾裡。先 cd 回原本的資料夾，再把它收掉。', 1);
        trees.splice(trees.indexOf(t), 1);
        for (const p of [...world.repos.keys()]) if (p === path || p.startsWith(path + '/')) world.repos.delete(p);
        world.log.push({ remove: path });
        return [];
      }
      if (sub === 'prune') return [];
      throw unsupported(sub ? `git worktree ${sub}` : '沒有寫動作的 git worktree。可以用 add、list、remove');
    },
  };

  function bisectNext(repo) {
    const b = repo.bisect;
    if (!b.bad && !b.good.length) { b.log.push('# status: waiting for both good and bad commits'); return ['status: waiting for both good and bad commits']; }
    if (!b.bad) { const s = `waiting for bad commit, ${plural(b.good.length, 'good commit')} known`; b.log.push(`# status: ${s}`); return [`status: ${s}`]; }
    if (!b.good.length) { b.log.push('# status: waiting for good commit(s), bad commit known'); return ['status: waiting for good commit(s), bad commit known']; }
    if (b.good.some(g => !isAncestor(g, b.bad))) throw new GitError('Some good revs are not ancestors of the bad rev.\ngit bisect cannot work properly in this case.\nMaybe you mistook good and bad revs?', 3);
    const cleared = new Set(b.good.flatMap(ancestors));
    const left = ancestors(b.bad).filter(c => !cleared.has(c)).reverse();     // 舊 → 新，最後一個是 bad
    if (left.some(c => c.parents.length > 1)) throw unsupported('在有合併的歷史上 bisect');
    if (!left.length) throw new GitError(`${b.bad.sha} was both good and bad`, 1);
    if (left.length === 1) {
      const c = left[0];
      if (!b.found) b.log.push(`# first bad commit: [${c.sha}] ${c.subject}`);
      b.found = c;
      return [`${c.sha} is the first bad commit`, ...header(repo, c, false), '', ...stat(parentFiles(c), c.files), ...modes(parentFiles(c), c.files)];
    }
    b.found = null;
    // 真 git 在剩 3 個時會挑第 2 個，其餘取中點
    const n = left.length, w = n === 3 ? 2 : Math.floor(n / 2), pick = left[w - 1];
    const lg = Math.floor(Math.log2(n)), e = 1 << lg, steps = n < 3 ? 0 : e < 3 * (n - e) ? lg : lg - 1, was = headName(repo);
    goTo(repo, pick);
    repo.moveHead({ commit: pick, label: short(pick.sha), from: pick }, `checkout: moving from ${was} to ${pick.sha}`);
    return [`Bisecting: ${plural(n - w - 1, 'revision')} left to test after this (roughly ${plural(steps, 'step')})`, `[${pick.sha}] ${pick.subject}`];
  }

  Object.assign(root.Git, { commands, hard, statusLines });
})(typeof window === 'undefined' ? globalThis : window);
