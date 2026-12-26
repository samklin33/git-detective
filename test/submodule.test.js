const { test, assert, pair, Story } = require('./helper.js');

test('第一關：submodule 的每一步都和真 git 相同', () => {
  const { world, w, both, cd } = pair(0);
  both('git status');
  both(`git clone ${Story.URLS.report}`);
  both(`git clone ${Story.URLS.report}`);
  cd('dp-report');
  for (const c of ['ls vendor/noisebox', 'cat .gitmodules', 'python3 report.py', 'git submodule status', 'git submodule update', 'git submodule update vendor/noisebox', 'git ls-tree HEAD vendor/noisebox', 'git ls-tree HEAD', 'git ls-tree -r HEAD', 'git ls-tree HEAD vendor/', 'git rev-parse HEAD:vendor/noisebox', 'git status', 'git remote -v']) both(c);
  both('git log', { deco: true }); both('git log --oneline', { deco: true });
  both('git log -p -- vendor/noisebox', { deco: true }); both('git log --stat', { deco: true });
  cd('vendor/noisebox'); both('git log --oneline', { deco: true }); both('git rev-parse --show-toplevel'); cd('../..');
  both('git submodule init'); both('git submodule init');
  both('git submodule update --init'); both('git submodule update --init'); both('git submodule status'); both('git submodule');
  both('python3 report.py'); both('git status'); both('git diff');
  cd('vendor/noisebox');
  for (const c of ['git status', 'git branch', 'git branch -a', 'git tag', 'python3 check.py', 'git describe', 'git describe --tags']) both(c);
  both('git log --oneline', { deco: true }); both('git log --oneline --all', { deco: true });
  both('git checkout main'); both('git checkout main'); both('git log -3', { deco: true });
  cd('../..');
  both('git status'); both('git diff'); both('git submodule status'); both('git submodule update'); both('git status');
  both('git submodule update --remote'); both('git submodule status'); both('git checkout HEAD~2'); both('git status'); both('git submodule status');
  both('git checkout main'); both('git submodule update');
  assert.equal(w.repoAt(w.cwd).sub.at, world.pinned);
});

test('git clone --recurse-submodules', () => {
  const { both } = pair(1);
  both(`git clone --recurse-submodules ${Story.URLS.report}`);
});
