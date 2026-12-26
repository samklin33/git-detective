const { test, assert, pair, Story } = require('./helper.js');

test('worktree：開、查、切 branch、收掉，都和真 git 相同', () => {
  const { w, both, cd, edit } = pair(0);
  both(`git clone ${Story.URLS.noisebox}`);
  edit('noisebox', 'config.py', t => t.replace('EPSILON = 1.0', 'EPSILON = 0.5'));
  cd('noisebox');
  for (const c of ['git status', 'git diff', 'git diff --stat', 'git diff v1.0 -- config.py', 'cat config.py', 'python3 check.py',
    'git checkout v1.0', 'git switch --detach v1.0', 'git checkout HEAD~1', 'git status', 'git checkout main',
    'git worktree list', 'git worktree add ../b main', 'git worktree add ../old v1.0', 'git worktree list', 'git worktree add ../old v1.0', 'git worktree add ../x nope', 'git worktree add -b z ../old', 'git branch',
    'git log --oneline -3', 'git status']) both(c, { deco: true });
  cd('../old');
  for (const c of ['cat .git', 'git status', 'python3 check.py', 'git worktree list', 'git branch', 'git switch main', 'git checkout main', 'git log --oneline', 'git rev-parse --show-toplevel']) both(c, { deco: true });
  cd('../noisebox');
  for (const c of ['git worktree remove ../nope', 'git worktree remove ../noisebox', 'git worktree remove ../old', 'git worktree list', 'git status', 'git diff',
    'git worktree add ../fix', 'git branch', 'git log --oneline -2', 'git worktree add -b hot ../hotfix v1.0', 'git worktree add -b hot ../again', 'git worktree list', 'git branch -a',
    'git switch fix', 'git branch -d hot', 'git worktree remove ../hotfix', 'git branch -d hot', 'git worktree remove ../fix', 'git worktree add ../fix', 'git worktree remove ../fix', 'git switch fix', 'git switch -', 'git branch -d fix', 'git branch -d fix',
    'git worktree add --detach ../d', 'git worktree list', 'git worktree remove ../d']) both(c, { deco: true });
  assert.ok(w.repoAt(w.cwd).unstaged.length === 1, '手上的修改還在');
});

test('branch：建立、切換、刪除', () => {
  const { both, cd } = pair(1);
  both(`git clone ${Story.URLS.noisebox}`); cd('noisebox');
  for (const c of ['git branch try', 'git branch try', 'git branch old v1.0', 'git branch', 'git log --oneline -1', 'git switch try', 'git status', 'git switch -c new', 'git checkout -b new2 v1.0', 'git checkout -b new2',
    'git status', 'git log --oneline', 'git branch --show-current', 'git branch -d try', 'git branch -D try', 'git branch -d new2', 'git branch -d nope', 'git switch main', 'git branch -d old new2 new', 'git checkout v1.0', 'git switch -c from-old', 'git checkout HEAD~2', 'git checkout -b y main', 'git branch',
    'git bisect start main v1.0', 'git status', 'git bisect reset']) both(c, { deco: true });
});

test('含 submodule 的 repo 開 worktree', () => {
  const { both, cd } = pair(0);
  both(`git clone --recurse-submodules ${Story.URLS.report}`); cd('dp-report');
  both('cat vendor/noisebox/.git');
  for (const c of ['git worktree add ../two HEAD~1', 'ls ../two/vendor/noisebox', 'git worktree remove ../two', 'git worktree list']) both(c);
  both('git worktree add ../two HEAD~1'); cd('../two'); both('git submodule status'); both('git submodule update'); both('cat vendor/noisebox/README.md'); both('git status'); cd('../dp-report'); both('git worktree remove ../two'); both('git worktree remove --force ../two'); both('git worktree list');
});
