// 進階：reset、reflog、cherry-pick、rebase、更新 submodule
const { test, assert, pair, Story } = require('./helper.js');
const start = () => { const p = pair(Story.visitorLog(4)); p.both(`git clone ${Story.URLS.log}`); p.cd('visitor-log'); p.all = (...l) => l.forEach(c => p.both(c, { deco: true })); p.put = (f, t) => p.edit('visitor-log', f, t);
  p.commit = (f, msg, t = `${msg}\n`) => { p.put(f, t); p.all(`git add ${f}`, `git commit -m "${msg}"`); }; return p; };

test('reset 三種模式與 reflog 救援', () => {
  const { all, put, commit } = start();
  ['one', 'two', 'three', 'four'].forEach(x => commit(`${x}.md`, x));
  all('git reset --soft HEAD~1', 'git status', 'git commit -m four2', 'git reset HEAD~1', 'git status', 'git add .', 'git commit -m four3', 'git reset --hard HEAD~4', 'git status', 'git log --oneline -2', 'git reflog', 'git reflog -3', 'git reset --hard HEAD@{1}', 'git log --oneline -5', 'git show HEAD@{3} --stat', 'git branch save HEAD@{2}', 'git log --oneline --graph --all', 'git reset --hard ORIG_HEAD', 'git reset --hard nope');
  put('README.md', 'z\n'); all('git add README.md', 'git reset README.md', 'git reset HEAD README.md', 'git reset', 'git reset --hard', 'git status', 'git switch save', 'git reflog -7');
});

test('cherry-pick', () => {
  const { all, put, commit, w } = start();
  all('git switch -c draft'); commit('a.md', 'A'); commit('rules.md', 'B', 'changed\n'); commit('c.md', 'C'); all('git switch main');
  all('git cherry-pick draft~2', 'git log -1', 'git show', 'git status', 'git cherry-pick draft~2', 'git status', 'git cherry-pick --skip', 'git status', 'git cherry-pick nope'); commit('rules.md', 'mine', 'mine\n');
  all('git cherry-pick draft~1', 'git status', 'git diff', 'git cherry-pick --continue', 'git cherry-pick --abort', 'git status', 'git cherry-pick draft~1'); put('rules.md', 'both\n');
  all('git add rules.md', 'git status', 'git cherry-pick --continue', 'git log -1', 'git status', 'git switch -c x HEAD~3', 'git cherry-pick draft~2 draft', 'git log --oneline -4', 'git log --oneline --graph --all');
});

test('rebase 與衝突', () => {
  const { all, put, commit } = start();
  all('git switch -c topic'); commit('a.md', 'A'); commit('rules.md', 'B', 'theirs\n'); commit('c.md', 'C'); all('git switch main'); commit('m.md', 'M'); all('git switch topic', 'git rebase main', 'git log --oneline --graph --all', 'git rebase main', 'git switch main'); commit('rules.md', 'M2', 'ours\n');
  all('git switch topic', 'git rebase main', 'git status', 'git diff', 'git branch', 'git rebase --continue', 'git rebase --abort', 'git status', 'git log --oneline -3', 'git rebase main'); put('rules.md', 'both\n');
  all('git add rules.md', 'git status', 'git rebase --continue', 'git status', 'git log --oneline --graph --all', 'git reflog', 'git switch main', 'git merge topic', 'git rebase --continue', 'git rebase nope'); put('m.md', 'dirty\n'); all('git rebase topic', 'git rebase HEAD~1');
});

test('rebase -i：fixup、squash、drop、換順序', () => {
  const { all, both, commit, w } = start();
  commit('a.md', 'A'); commit('a.md', 'wip', 'A\nmore\n'); commit('b.md', 'B'); commit('a.md', 'typo', 'A\nMore\n'); commit('d.md', 'D');
  const edit = fn => ({ deco: true, todo: t => fn(t.split('\n').filter(l => l && !l.startsWith('#'))).join('\n') + '\n' });
  both('git rebase -i HEAD~5', edit(l => l)); all('git log --oneline -6');
  both('git rebase -i HEAD~5', edit(l => [l[0], l[1].replace('pick', 'fixup'), l[3].replace('pick', 'fixup'), l[2], l[4]])); all('git log --oneline -5', 'git show HEAD~2', 'git status');
  both('git rebase -i HEAD~3', edit(l => [l[0], l[1].replace('pick', 's'), l[2]])); all('git log -3'); both('git rebase -i HEAD~2', edit(l => [l[1], l[0]])); all('git log --oneline -4');
  both('git rebase -i HEAD~2', edit(l => [l[0].replace('pick', 'drop'), l[1]])); all('git log --oneline -4', 'git log --oneline --graph --all -4', 'git status');
  commit('a.md', 'X', 'x\n'); commit('a.md', 'Y', 'y\n'); commit('a.md', 'Z', 'z\n');
  both('git rebase -i HEAD~3', edit(l => [l[1], l[0], l[2]])); all('git status', 'git diff', 'git rebase --skip', 'git status', 'git rebase --abort', 'git log --oneline -3', 'git status');
});

test('submodule：改子專案、推送、更新指標', () => {
  const p = pair(0), { both, cd, edit } = p, all = (...l) => l.forEach(c => both(c, { deco: true }));
  both(`git clone --recurse-submodules ${Story.URLS.report}`); cd('dp-report/vendor/noisebox');
  all('git status', 'git branch', 'git switch main', 'git status', 'python3 check.py', 'git log --oneline -3');
  edit('dp-report/vendor/noisebox', 'config.py', t => t.replace('1 // CLIP', '1 / CLIP'));
  all('python3 check.py', 'git diff'); cd('../..'); all('git status'); cd('vendor/noisebox'); all('git commit -am "Bring noise back"', 'git status');
  cd('../..'); all('git status', 'git diff', 'git submodule status', 'git add vendor/noisebox', 'git status', 'git diff --staged', 'git commit -m "Use fixed noisebox"', 'git show', 'git status', 'git submodule status', 'python3 report.py', 'git push', 'git log --oneline -2');
  cd('~'); both(`git clone ${Story.URLS.report} other`); cd('other');
  cd('../dp-report/vendor/noisebox'); all('git push', 'git status'); cd('~/other'); all('git submodule update --init', 'python3 report.py', 'git submodule status', 'git status');
});

// 用隨機指令和真 git 比對時抓到的組合
const log = () => { const p = pair(Story.visitorLog(4)); p.both(`git clone ${Story.URLS.log}`); p.cd('visitor-log'); return p; };
const all = (p, lines) => lines.forEach(l => { p.both(l, { deco: true }); p.both('git status'); });

test('空的 cherry-pick：不會偷偷做出空 commit，也不能帶著它換 branch', () => {
  all(log(), ['git cherry-pick main', 'git cherry-pick --continue', 'git commit -m x', 'git switch -c y', 'git merge main', 'git checkout HEAD~1', 'git switch main', 'git cherry-pick main', 'git stash -u', 'git cherry-pick main', 'git revert --abort', 'git reflog']);
});
test('stash 收得到 rm --cached 的檔案，-u 不蓋掉已經存在的檔案', () => {
  const p = log(); p.edit('visitor-log', 'gates.md', t => t + 'x\n');
  all(p, ['git rm --cached rules.md', 'git stash', 'git stash pop', 'git restore --staged rules.md', 'git stash -u', 'git log --oneline --graph --all -4', 'git stash pop']);
  p.edit('visitor-log', 'a.md', () => 'one\n'); all(p, ['git stash -u']); p.edit('visitor-log', 'a.md', () => 'two\n'); all(p, ['git stash pop', 'git stash list']);
});
test('換 branch 時不會弄丟沒追蹤的檔案，刪掉的檔案不擋路', () => {
  all(log(), ['git checkout HEAD@{7}', 'git switch -c y HEAD~1', 'git reset --soft origin/main', 'git switch main', 'git reset --hard', 'git switch main', 'rm README.md', 'git rm README.md', 'git switch y', 'git commit -m "Drop README"', 'git commit --amend --no-edit', 'git branch -d main']);
});
