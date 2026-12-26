// 記錄：add、commit、restore、rm、amend、revert、.gitignore。每一行都和真 git 比對。
const { test, assert, pair, Story } = require('./helper.js');
const start = (days = 3) => { const p = pair(Story.visitorLog(days)); p.both(`git clone ${Story.URLS.log}`); p.cd('visitor-log'); p.all = (...l) => l.forEach(c => p.both(c, { deco: true })); return p; };

test('add 與 commit', () => {
  const { edit, all } = start();
  edit('visitor-log', 'gates.md', t => t + '- West gate\n'); edit('visitor-log', 'notes/me.txt', 'hi\n'); edit('visitor-log', 'todo.txt', 'x\n');
  all('git status', 'git status -s', 'git diff', 'git diff --staged', 'git commit -m nope', 'git add', 'git add nothing.txt', 'git add gates.md', 'git status', 'git diff', 'git diff --staged', 'git diff --staged --stat');
  edit('visitor-log', 'gates.md', t => t + '- Roof\n');
  all('git status', 'git status -s', 'git diff', 'git commit -m "Add west gate"', 'git status', 'git log --oneline -3', 'git show', 'git diff', 'git commit -am "Add roof"', 'git log -2', 'git status',
    'git add notes', 'git status', 'git add -A', 'git status -s', 'git commit -m "Add notes" -m "Second paragraph"', 'git log -1', 'git show --stat', 'git show', 'git status', 'git commit -m again', 'git reflog', 'git rev-parse HEAD', 'git ls-files');
});

test('.gitignore 與把加錯的拿出來', () => {
  const { edit, all, cd } = start(2);
  for (const [f, t] of [['raw/a.csv', '1\n'], ['raw/b.csv', '2\n'], ['summary/2026-09.md', 'ok\n'], ['x.log', 'l\n'], ['deep/x.log', 'l\n'], ['deep/keep.md', 'k\n']]) edit('visitor-log', f, t);
  all('git add .', 'git status', 'git restore --staged raw', 'git status', 'git reset x.log', 'git reset', 'git status -s');
  edit('visitor-log', '.gitignore', 'raw/\n*.log\n!deep/x.log\n');
  all('git status', 'git add raw/a.csv', 'git add raw', 'git add -f raw/a.csv', 'git status', 'git rm --cached raw/a.csv', 'git status', 'git add .', 'git status', 'git commit -m "Ignore raw data"', 'git status', 'git show --stat');
  edit('visitor-log', '.gitignore', 'raw/\n*.log\n/summary/2026-0?.md\n');
  all('git status', 'git rm --cached summary/2026-07.md', 'git status', 'git commit -am "Drop july"', 'git status', 'git rm nope', 'git rm summary', 'git rm -r summary', 'git status', 'git restore --staged --worktree summary', 'git status');
  cd('deep'); all('git add keep.md', 'git status -s', 'git log --oneline -- ../gates.md', 'git restore ../gates.md');
});

test('反悔：restore、amend、revert', () => {
  const { edit, all, w } = start();
  edit('visitor-log', 'rules.md', 'cat on keyboard\n'); edit('visitor-log', 'README.md', t => t + 'More.\n');
  all('git restore nope.md', 'git restore rules.md', 'git status', 'git diff', 'git add README.md', 'git commit -m "Add mroe"', 'git commit --amend -m "Add more"', 'git log -2', 'git status', 'git reflog');
  edit('visitor-log', 'README.md', t => t + 'Even more.\n');
  all('git add README.md', 'git commit --amend --no-edit', 'git show', 'git revert --no-edit HEAD', 'git log -1', 'git show', 'git log --oneline -4');
  const slip = w.run('git log --oneline --grep "Line up"').out[0].slice(0, 7);
  all(`git revert --no-edit ${slip}`, 'git show', 'git status', 'git log --oneline -3');
  all('git checkout HEAD~2 -- README.md', 'git status', 'git checkout HEAD -- README.md', 'git status', 'git restore --source HEAD~3 README.md', 'git status', 'git checkout README.md', 'git checkout nope.md');
  edit('visitor-log', 'hours.md', t => t.replace('18:00', '20:00'));
  all('git commit -am "Stay open"', 'git revert --no-edit HEAD~2', 'git status', 'git revert --no-edit HEAD~1', 'git status', 'git diff', 'git revert --continue', 'git revert --abort', 'git status', 'git log --oneline -2', 'git revert --no-edit HEAD~1');
  edit('visitor-log', 'hours.md', '# merged\n'); all('git add hours.md', 'git status', 'git commit -m "Revert by hand"', 'git status', 'git log -1');
});

test('刪檔案、新增和刪除的統計、detached HEAD 上的 commit', () => {
  const { edit, all } = start();
  all('rm gates.md', 'git status', 'git status -s', 'git diff --stat', 'git add gates.md', 'git status', 'git commit -m "Remove gates"', 'git show --stat', 'git show', 'git checkout HEAD~1 -- gates.md', 'git status', 'git commit -m "Bring back"',
    'git checkout HEAD~1', 'git status');
  edit('visitor-log', 'a.md', 'a\n');
  all('git add a.md', 'git commit -m "Loose"', 'git status', 'git branch', 'git log --oneline -3', 'git switch main', 'git reflog', 'git checkout HEAD@{1}', 'git switch -c keep', 'git branch', 'git log --oneline --graph --all');
});
