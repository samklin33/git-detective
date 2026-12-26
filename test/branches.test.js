// 分頭行動：merge、衝突、遠端、stash
const { test, assert, pair, Story, Git } = require('./helper.js');
const start = (days = 4) => { const p = pair(Story.visitorLog(days)); p.both(`git clone ${Story.URLS.log}`); p.cd('visitor-log'); p.all = (...l) => l.forEach(c => p.both(c, { deco: true })); p.put = (f, t) => p.edit('visitor-log', f, t); return p; };

test('merge：快轉、真的合併、刪 branch、graph', () => {
  const { all, put } = start();
  all('git switch -c west'); put('gates.md', t => t + '- West gate\n');
  all('git commit -am "Add west gate"', 'git switch main', 'git status', 'git merge west', 'git merge west', 'git log --oneline -2', 'git branch -d west', 'git switch -c a');
  put('a.md', 'a\n'); all('git add a.md', 'git commit -m A', 'git switch main'); put('README.md', t => t.replace('5501', '5507'));
  all('git commit -am "Fix phone"', 'git log --oneline --graph --all', 'git merge a', 'git status', 'git log -1', 'git show', 'git show --stat', 'git log --oneline --graph', 'git log --oneline', 'git log --oneline -- README.md', 'git log --stat -2', 'git diff HEAD~1 HEAD --stat', 'git branch -d a', 'git log --oneline HEAD^2 -2', 'git log --merges --oneline', 'git switch -c b HEAD~2');
  put('b.md', 'b\n'); all('git add .', 'git commit -m B', 'git branch -d main', 'git merge main --no-edit', 'git switch main', 'git merge --no-ff b --no-edit', 'git log --oneline --graph --all', 'git reflog', 'git branch -d b', 'git merge nope', 'git merge --ff-only b');
});

test('衝突：標記、diff、status、解完、放棄', () => {
  const { all, put } = start();
  all('git switch -c staff'); put('rules.md', t => t.replace('3 times a day.', '3 times a day, staff excluded.').replace('first Friday', 'second Friday')); all('git commit -am "Leave staff out"', 'git switch main');
  put('rules.md', t => t.replace('3 times', '2 times')); all('git commit -am "Two times"');
  put('README.md', 'dirty\n'); all('git merge staff', 'git status', 'git diff', 'cat rules.md', 'git merge --abort', 'git status', 'git restore README.md', 'git merge staff', 'git status', 'git status -s', 'git diff', 'git commit -m x', 'git switch staff', 'git checkout staff', 'git merge staff', 'git merge --abort', 'git status', 'git merge staff');
  put('rules.md', t => t.replace(/<<<<<<<[^]*>>>>>>> staff\n/, 'Count each person at most 2 times a day, staff excluded.\n'));
  all('git diff', 'git add rules.md', 'git status', 'git diff --staged', 'git switch staff', 'git commit --no-edit', 'git status', 'git log -1', 'git show', 'git log --oneline --graph --all', 'git merge staff');
});

test('衝突：刪掉對上修改、兩邊都新增、長檔案', () => {
  const { all, put } = start();
  put('long.md', Array.from({ length: 30 }, (_, i) => `line ${i}\n`).join('')); all('git add .', 'git commit -m long', 'git switch -c o');
  put('long.md', t => t.replace('line 3\n', 'LINE 3\n').replace('line 10\n', 'ten\neleven\n').replace('line 20\n', '')); put('new.md', 'one\ntwo\n'); all('rm gates.md', 'git add -A', 'git commit -m other', 'git switch main');
  put('long.md', t => t.replace('line 4\n', 'LINE 4\n').replace('line 25\n', 'twentyfive\n').replace('line 20\n', 'twenty\n')); put('new.md', 'one\n2\n'); put('gates.md', t => t + '- W\n');
  all('git add -A', 'git commit -m ours', 'git merge o', 'git status', 'git status -s', 'cat long.md', 'cat new.md', 'git diff', 'git rm gates.md', 'git checkout --ours new.md'.replace('--ours ', ''), 'git add long.md new.md', 'git status', 'git commit -m "Merge o"', 'git show');
});

test('遠端：推送被拒、fetch、pull 三種做法', () => {
  const { all, put, w, sh, srv, world } = start();
  // Mina 在你 clone 之後推了一個 commit
  const push = (file, text, msg) => {
    const s = world.remotes[Story.URLS.log], p = s.branches.main, time = w.clock;
    s.branches.main = Git.makeCommit({ files: { ...p.files, [file]: text }, parents: [p], name: 'Mina', email: 'mina@whitenoise.example', time, msg });
    const env = { GIT_AUTHOR_NAME: 'Mina', GIT_AUTHOR_EMAIL: 'mina@whitenoise.example', GIT_COMMITTER_NAME: 'Mina', GIT_COMMITTER_EMAIL: 'mina@whitenoise.example', GIT_AUTHOR_DATE: `${time} +0800`, GIT_COMMITTER_DATE: `${time} +0800` };
    const dir = `${srv}/visitor-log.git`;
    sh(['git', 'reset', '-q', '--hard'], dir); require('fs').writeFileSync(`${dir}/${file}`, text); sh(['git', 'add', '.'], dir); sh(['git', 'commit', '-qm', msg], dir, env);
    assert.equal(sh(['git', 'rev-parse', 'HEAD'], dir).stdout.trim(), s.branches.main.sha);
  };
  put('gates.md', t => t + '- West gate\n'); all('git commit -am "Add west gate"', 'git status', 'git push', 'git status', 'git push');
  push('mina.md', 'hi\n', 'Add mina'); put('a.md', 'a\n'); all('git add .', 'git commit -m A', 'git push', 'git status', 'git fetch', 'git fetch', 'git status', 'git push', 'git log --oneline --graph --all -4', 'git pull', 'git diff HEAD...origin/main', 'git log --oneline HEAD..origin/main', 'git pull --rebase', 'git status', 'git log --oneline --graph -4', 'git push', 'git branch -a', 'git reflog');
  push('m2.md', 'hi\n', 'Add m2'); put('b.md', 'b\n'); all('git add .', 'git commit -m B', 'git pull --no-rebase', 'git commit --amend -m Merged', 'git log -1', 'git push', 'git log --oneline --graph -6');
  push('m3.md', 'hi\n', 'Add m3'); all('git status', 'git pull', 'git log --oneline -1', 'git pull', 'git pull --rebase');
  all('git switch -c topic', 'git push', 'git push -u origin topic', 'git status', 'git switch main', 'git branch -d topic'); put('c.md', 'c\n'); all('git switch -c t2', 'git add .', 'git commit -m C', 'git push -u origin HEAD', 'git switch main', 'git branch -d t2', 'git branch -D t2', 'git branch', 'git switch t2', 'git commit --amend -m C2', 'git push', 'git push --force-with-lease', 'git push origin --delete t2', 'git branch -a', 'git status', 'git checkout -b x origin/main', 'git push origin nope', 'git push nowhere');
});

test('pull 另一個 branch，以及不寫 -m 的 commit', () => {
  const { all, put, both } = start();
  all('git switch -c topic'); put('gates.md', t => t + '- West gate\n'); put('note.md', 'hi\n'); both('git add .');
  both('git commit', { todo: t => `Add west gate\n\n\nIt opens in May.   \n${t}` }); all('git log -1', 'git push -u origin topic', 'git switch main'); put('rules.md', t => t + 'New rule\n');
  all('git commit -am "Add rule"', 'git push', 'git switch topic', 'git pull origin main --no-rebase', 'git commit --amend -m Merged', 'git log --oneline --graph', 'git status', 'git pull origin main', 'git pull origin nope', 'git switch main'); put('gates.md', t => t + '- East gate 2\n');
  all('git commit -am "Add second east gate"', 'git push', 'git switch topic', 'git pull origin main', 'git pull --no-rebase origin main', 'git status', 'git diff', 'git merge --abort', 'git status', 'git pull --rebase origin main', 'git rebase --abort');
  both('git commit --amend', { todo: t => t.replace(/^.*/, 'Renamed') }); both('git log -2', { deco: true }); put('a.md', 'a\n'); both('git add a.md'); both('git commit', { todo: () => '# nothing\n' }); both('git status');
});

test('stash', () => {
  const { all, put } = start();
  all('git switch -c autumn'); put('rules.md', t => t.replace('3 times', '1 time')); all('git commit -am "One time"'); put('rules.md', t => t + 'Half do'); put('new.md', 'n\n');
  all('git switch main', 'git checkout main', 'git stash list', 'git stash', 'git stash list', 'git status', 'git log --oneline -2', 'git switch main', 'git stash show', 'git stash pop', 'git status', 'git diff', 'git restore --source HEAD --staged --worktree rules.md', 'git status', 'git stash list', 'git switch autumn', 'git stash pop', 'git stash pop', 'git stash push -m "my note"', 'git stash list', 'git stash apply', 'git restore rules.md', 'git stash drop', 'git stash drop');
  put('gates.md', 'x\n'); all('git add gates.md'); put('rules.md', 'y\n'); all('git status', 'git stash -u', 'git status', 'git stash show', 'git stash pop', 'git status', 'git stash');
  put('rules.md', 'z\n'); all('git stash pop', 'git stash list', 'git log --oneline --graph --all -4');
});

test('--track：從遠端的 branch 開本機的 branch', () => {
  const p = start(); p.all('git push origin main:topic', 'git fetch', 'git checkout --track origin/topic', 'git status', 'git switch main', 'git switch -c mine --track origin/topic', 'git branch -vv', 'git switch main', 'git checkout -b other --track origin/topic', 'git checkout -t origin/topic', 'git switch --track origin/nope');
});
