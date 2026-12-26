// 日常會用到的其他指令：blame、grep、mv、clean、add -p、annotated tag、各種 log 格式……
const { test, assert, pair, Story, Git } = require('./helper.js');
const fs = require('node:fs'), path = require('node:path');
const start = () => { const p = pair(0); p.both(`git clone ${Story.URLS.report}`); p.both(`git clone ${Story.URLS.noisebox}`); p.cd('noisebox'); return { ...p, both: line => p.both(line, { deco: true }) }; };

test('blame', () => {
  const { both, edit, cd } = start();
  for (const f of ['config.py', 'noise.py', 'README.md', 'CHANGELOG.md']) both(`git blame ${f}`);
  both('git blame -L 2,4 noise.py'); both('git blame -L 3,+2 noise.py'); both('git blame -L /def/,+3 noise.py'); both('git blame -L 3 config.py');
  both('git blame -s config.py'); both('git blame -e config.py'); both('git blame --date=short config.py');
  both('git blame v1.0 noise.py'); both('git blame HEAD~5 -- noise.py'); both('git blame nope.py'); both('git blame -L 99,100 config.py'); both('git blame');
  // 改名之後還是追得到原本的 commit，而且會多一欄檔名
  both('git mv config.py settings.py'); both('git commit -m "refactor: rename config"'); both('git blame settings.py');
  edit('noisebox', 'settings.py', t => t + 'EXTRA = 1\n'); both('git commit -am "feat: add extra"'); both('git blame settings.py'); both('git log --oneline --follow settings.py'); both('git log --stat --follow settings.py'); both('git log -p -2 --follow settings.py');
  cd('../dp-report'); both('git blame README.md');
});

test('blame 遇到合併時，兩邊各算各的', () => {
  const { both, edit } = start();
  both('git switch -c left'); edit('noisebox', 'README.md', t => `left\n${t}`); both('git commit -am left');
  both('git switch main'); edit('noisebox', 'README.md', t => `${t}right\n`); both('git commit -am right');
  both('git merge left --no-edit'); both('git blame README.md'); both('git log --oneline --first-parent -4'); both('git log --stat --first-parent -2');
  both('git branch --merged'); both('git branch --no-merged HEAD~1'); both('git branch --contains HEAD~1'); both('git merge-base left HEAD'); both('git merge-base --is-ancestor HEAD left'); both('git merge-base HEAD left~1');
  both('git revert HEAD'); both('git revert -m 1 HEAD --no-edit'); both('git log -1'); both('git cherry-pick -m 1 left'); both('git cherry-pick HEAD~1');
});

test('grep 和 shortlog', () => {
  const { both, cd } = start();
  for (const a of ['scale', '-n scale', '-i EPSILON', '-c def', '-l import', '-w noise', '-v import -- noise.py', '-n "def "', '-E "clip|scale"', '-n scale v1.0', '-F "()"', '"noise_scale()"', 'nothing-here', '-in clip -- config.py']) both(`git grep ${a}`);
  both('git grep'); both('git grep scale nope');
  for (const a of ['HEAD', '-s HEAD', '-sn HEAD', '-sne HEAD', 'v1.0..HEAD', '--no-merges HEAD']) both(`git shortlog ${a}`);
  cd('../dp-report'); both('git grep -n noise'); both('git grep -l noise');
});

test('mv 與改名偵測', () => {
  const { both, edit, cd } = start();
  both('git mv fmt.py format.py'); both('git status'); both('git status -s'); both('git diff --staged'); both('git diff --staged --stat'); both('git diff --staged --name-status'); both('git diff --staged --numstat');
  edit('noisebox', 'format.py', t => t.replace(/\n/, '\n# moved\n')); both('git status -s'); both('git add format.py'); both('git status'); both('git diff --staged'); both('git diff --cached --stat');
  both('git commit -m "refactor: rename fmt"'); both('git show --stat'); both('git show --name-status'); both('git show --name-only'); both('git log --name-status -2'); both('git log -p -1');
  both('git mv nope x'); both('git mv noise.py config.py'); both('git mv -v -f noise.py config.py'); both('git status -s'); both('git reset --hard');
  both('git mv -n noise.py laplace.py'); both('git mv'); both('git mv README.md config.py nowhere'); both('git mv -k nope x');
  both('git revert --no-edit HEAD'); both('git diff HEAD~1 --stat'); both('git diff HEAD~2 --shortstat');
  edit('noisebox', 'loose.txt', 'x\n'); both('git mv loose.txt tight.txt');
});

test('一邊改名、一邊改內容，合併後改動會跟著走', () => {
  const { both, edit } = start();
  both('git switch -c rename'); both('git mv noise.py laplace.py'); both('git commit -m "refactor: rename noise"');
  both('git switch main'); edit('noisebox', 'noise.py', t => t + '# tail\n'); both('git commit -am "docs: note"');
  both('git merge rename --no-edit'); both('git status'); both('git show --stat'); both('git blame laplace.py'); both('git log --oneline --graph -5');
  both('git reset --hard HEAD~1'); edit('noisebox', 'noise.py', t => t.replace('import', 'import  ')); both('git commit -am "style: a"');
  both('git switch rename'); edit('noisebox', 'laplace.py', t => t.replace('import', 'import   ')); both('git commit -am "style: b"'); both('git merge main --no-edit'); both('git diff'); both('git status'); both('cat laplace.py');
});

test('clean', () => {
  const { both, edit } = start();
  both('git clean');
  for (const f of ['a.txt', 'out/b.txt', 'out/c/d.txt', 'trace.log']) edit('noisebox', f, 'x\n');
  edit('noisebox', '.gitignore', '*.log\n');
  for (const a of ['-n', '-nd', '-ndx', '-ndX', '-nx', '-n a.txt', '-nd out', '-n out']) both(`git clean ${a}`);
  both('git clean -f a.txt'); both('git clean -fd'); both('git clean -fX'); both('git clean -n -d'); both('git status -s'); both('git clean -f -x -X');
});

test('log、show、diff 的各種格式', () => {
  const { both, edit, cd } = start();
  for (const a of ['--name-only -3', '--name-status -3', '--oneline --name-only -3', '--numstat -2', '--shortstat -2', '--oneline --stat -2', '--stat -p -1', '--pretty=short -2', '--pretty=full -2', '--pretty=fuller -2', '--pretty=oneline -2', '--abbrev-commit -2', '--no-decorate -2',
    '--format="%h %an %s" -4', '--format=%H%n%b -2', '--format="%h|%ad|%ae|%cn|%p" --date=short -3', '--format="%s" --name-only -2', '--pretty=format:%h -3', '--format=%aI -1', '--format=%as -1', '--format="%h%d" -2', '--date=iso -1', '--date=short -1', '-i --grep=NOISE --oneline', '--author=Zhe --oneline', '-G "scale\\|clip" --oneline', '--since="2020-01-01 00:00" --oneline -2', '--until="2020-01-01 00:00" --oneline', '--pretty=nope', '--first-parent --oneline -3'])
    both(`git log ${a}`);
  for (const a of ['--name-only', '--name-status', '--numstat', '--shortstat', '--format=%h', '--format=%s --stat', '--format= --name-only', '--pretty=fuller', '--date=short -s', '--oneline -p'])
    both(`git show ${a}`);
  both('git show HEAD~1:config.py');
  edit('noisebox', 'config.py', t => t.replace('=', ' =')); edit('noisebox', 'README.md', t => t + 'more\n');
  for (const a of ['--name-status', '--numstat', '--shortstat', '--quiet', '--exit-code', '--exit-code --staged', 'HEAD~3 --name-status', '-- config.py']) both(`git diff ${a}`);
  both('git status -sb'); both('git switch -c lonely'); both('git status -sb');
  both('git rev-list --count HEAD'); both('git rev-list HEAD'); both('git rev-list --count v1.0..HEAD'); both('git cat-file -t HEAD'); both('git cat-file -p HEAD'); both('git cat-file -p HEAD:config.py'); both('git cat-file -p HEAD^{tree}'); both('git cat-file -t nope');
  cd('../dp-report'); both('git log --name-status -4'); both('git cat-file -p HEAD^{tree}');
});

test('branch 的清單和上游', () => {
  const { both, edit } = start();
  both('git branch -v'); both('git branch -vv'); both('git switch -c feature'); edit('noisebox', 'a.txt', 'a\n'); both('git add a.txt'); both('git commit -m "feat: a"');
  both('git branch -v'); both('git branch -vv -a'); both('git branch -u origin/main'); both('git branch -vv'); both('git status -sb'); both('git branch --unset-upstream'); both('git branch --unset-upstream'); both('git branch -u origin/nope'); both('git branch -u origin/main nope');
  both('git branch -l "f*"'); both('git branch --no-contains HEAD'); both('git branch -a --merged'); both('git checkout --detach'); both('git branch -v');
  both('git switch feature'); both('git push -u origin feature'); both('git push origin -d feature'); both('git branch -vv'); both('git remote get-url origin'); both('git remote get-url nope');
  both('git fetch origin main'); both('git fetch origin nope'); both('git fetch nowhere');
});

test('commit 的其他寫法', () => {
  const { both, edit } = start();
  edit('noisebox', 'README.md', t => t + 'one\n'); edit('noisebox', 'config.py', t => t + '# two\n'); both('git add config.py');
  both('git commit -m "docs: only readme" README.md'); both('git status -s'); both('git commit -m x nope'); both('git commit -s -m "chore: signed"'); both('git log -1 --format=%B');
  edit('noisebox', 'README.md', t => t + 'three\n'); both('git commit -a --fixup HEAD~1'); both('git log --oneline -3');
  edit('noisebox', 'README.md', t => t + 'four\n'); both('git commit -q -am quiet'); both('git commit -m none README.md'); both('git commit -a -m x README.md');
  both('git switch -c other HEAD~2'); edit('noisebox', 'b.txt', 'b\n'); both('git add b.txt'); both('git commit -m "feat: b"');
  both('git cherry-pick -x main~1'); both('git log -1 --format=%B'); both('git merge --squash main'); both('git status'); both('git commit -m squashed'); both('git merge --squash main~3');
  both('git switch main'); both('git switch -c ahead'); edit('noisebox', 'c.txt', 'c\n'); both('git add c.txt'); both('git commit -m "feat: c"'); both('git switch main'); both('git merge --squash ahead'); both('git diff --staged --stat');
});

test('annotated tag', () => {
  const { both } = start();
  both('git tag -a v2.0 -m "Second release"'); both('git tag'); both('git tag -n'); both('git show v2.0 -s'); both('git show v2.0 --stat'); both('git rev-parse v2.0'); both('git rev-parse v1.0'); both('git cat-file -t v2.0'); both('git cat-file -p v2.0'); both('git describe'); both('git describe HEAD~1');
  both('git log --oneline -2'); both('git tag v2.0'); both('git tag -f v2.0 HEAD~1'); both('git tag -l "v1*"'); both('git tag -d v2.0'); both('git tag -a v2.1 -m "Two\n\nlines" HEAD~2'); both('git describe'); both('git describe --tags'); both('git tag --contains HEAD~2'); both('git push origin v2.1'); both('git push --tags');
  both('git tag bad..name'); both('git describe v1.0~1 --always'); both('git describe v1.0~1');
});

test('只收起一個檔案、衝突時選一邊', () => {
  const { both, edit } = start();
  edit('noisebox', 'README.md', t => t + 'one\n'); edit('noisebox', 'config.py', t => t + '# two\n');
  both('git stash push -m readme -- README.md'); both('git status -s'); both('git stash show -p'); both('git stash push nope'); both('git commit -am two'); both('git stash pop'); both('git commit -am one');
  both('git switch -c x HEAD~1'); edit('noisebox', 'README.md', t => t + 'ONE\n'); both('git commit -am ONE'); both('git merge main'); both('git checkout --ours README.md'); both('cat README.md'); both('git checkout --theirs -- README.md'); both('cat README.md'); both('git restore --ours README.md'); both('git status -s'); both('git add README.md'); both('git commit --no-edit');
});

test('rebase --onto，以及略過上游已經有的修改', () => {
  const { both, edit } = start();
  both('git switch -c a'); edit('noisebox', 'a.txt', 'a\n'); both('git add a.txt'); both('git commit -m a');
  both('git switch -c b'); edit('noisebox', 'b.txt', 'b\n'); both('git add b.txt'); both('git commit -m b'); edit('noisebox', 'c.txt', 'c\n'); both('git add c.txt'); both('git commit -m c');
  both('git rebase --onto main a'); both('git log --oneline -4'); both('git switch main'); both('git cherry-pick b~1'); both('git switch b'); both('git rebase main'); both('git log --oneline -4'); both('git rebase main a'); both('git status -sb'); both('git rebase --onto nope main');
});

test('config 會影響後面的指令', () => {
  const { both } = start();
  both('git config --global alias.st "status -s"'); both('git st'); both('git config --get alias.st'); both('git config alias.nope'); both('git config foo'); both('git config --unset alias.none'); both('git config --global --unset alias.st');
  both('git config push.autoSetupRemote true'); both('git switch -c auto'); both('git push'); both('git config --get remote.origin.url'); both('git config');
});

// 把回答用管線餵給真的 git add -p，比對整段對話
test('add -p 的整段對話與真 git 相同', () => {
  const { w, both, edit, sh, home } = start();
  edit('noisebox', 'long.txt', Array.from({ length: 30 }, (_, i) => `line ${i + 1}\n`).join('')); both('git add long.txt'); both('git commit -m "add long"');
  const talk = (answers, more = '') => {
    let r = w.run(`git add -p${more}`), mine = r.out.join('\n') + (r.ask ? '\n' : '');
    for (const a of answers) { if (!r.ask) break; mine += r.ask.prompt; r = w.answer(a); mine += r.out.join('\n') + (r.ask || r.out.at(-1) === '' ? '\n' : ''); }
    const real = sh(['bash', '-c', `printf '%s\\n' ${answers.map(a => `'${a}'`).join(' ')} | git add -p${more} 2>&1`], path.join(home, 'noisebox'));
    if (process.env.COLLECT && mine.trimEnd() !== real.stdout.trimEnd()) { fs.writeFileSync(`${home}/x`, mine); fs.writeFileSync(`${home}/y`, real.stdout); console.log(answers.join(' '), sh(['diff', 'x', 'y'], home).stdout); } else
    assert.equal(mine.trimEnd(), real.stdout.trimEnd(), answers.join(' ')); both('git diff --staged'); both('git diff'); both('git status -s');
  };
  const change = () => {
    edit('noisebox', 'long.txt', t => t.replace('line 3\n', 'line three\n').replace('line 6\n', 'line 6\nextra\n').replace('line 8\n', '').replace('line 20\n', 'line twenty\n').replace('line 28\n', 'l28\nl29\n'));
    edit('noisebox', 'README.md', t => t + 'tail\n');
  };
  for (const a of [['y', 'n', 'y', 'y'], ['n', 's', 'y', 'n', 'y', 'n', 'y'], ['n', 's', '?', 'z', 'K', 'J', 'J', 'k', 'y', 'a', 'q'], ['a', 'd'], ['q'], ['y', 'q'], ['n', 'j', 'y', 'n', 'y'], ['', 'n', 's', 'n', 'J', 'k', 'n', 'n', 'n', 'n', 'n']]) { change(); talk(a); both('git reset --hard'); }
  change(); talk(['y', 'n', 'n'], ' long.txt'); both('git reset --hard'); talk([]);
  both('rm config.py'); talk(['?', 'y']);
});
