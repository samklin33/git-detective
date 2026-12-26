// 案件資料：兩個虛構 repo 的歷史，以及每一關的文字、提示與判定。
(function (root) {
  'use strict';
  const { makeCommit, ancestors, short } = root.Git;

  const PEOPLE = {
    zhe: ['Zhe', 'zhe@whitenoise.example'], wen: ['Wen', 'wen@whitenoise.example'],
    ray: ['Ray', 'ray@whitenoise.example'], mina: ['Mina', 'mina@whitenoise.example'],
  };
  const URLS = { report: 'https://git.whitenoise.example/dp-report.git', noisebox: 'https://git.whitenoise.example/noisebox.git' };

  // 編輯動作。rep 找不到目標就直接報錯，避免劇本悄悄壞掉。
  const put = (f, text) => files => { files[f] = text; };
  const add = (f, text) => files => { files[f] = (files[f] || '') + text; };
  const rep = (f, a, b) => files => {
    if (typeof files[f] !== 'string' || !files[f].includes(a)) throw new Error(`劇本錯誤：${f} 找不到「${a}」`);
    files[f] = files[f].replace(a, () => b);
  };

  const NOISE = `"""Laplace noise for published counts."""
import random

from config import EPSILON, SENSITIVITY


def noise_scale():
    scale = SENSITIVITY / EPSILON
    return scale


def laplace(scale):
    if scale == 0:
        return 0.0
    return random.expovariate(1 / scale) - random.expovariate(1 / scale)


def add_noise(value):
    return value + laplace(noise_scale())
`;
  const CHECK = `"""Exit 0 if noise is added, 1 if it is not."""
import sys

from noise import noise_scale

scale = noise_scale()
print(f"noise scale = {scale}")
if scale > 0:
    print("PASS: noise is added")
    sys.exit(0)
print("FAIL: published numbers are the raw numbers")
sys.exit(1)
`;

  const BEFORE = [
    ['zhe', 'Initial commit', put('README.md', '# noisebox\n\nAdds Laplace noise to counts before they are published.\n'), put('.gitignore', '__pycache__/\n')],
    ['zhe', 'Add Laplace noise', put('config.py', '# noisebox settings\nCLIP = 2\nEPSILON = 1.0\nSENSITIVITY = 1 / CLIP\n\n# output\nROUND_TO = 0\nLANG = "en"\n'), put('noise.py', NOISE)],
    ['wen', 'Add check script', put('check.py', CHECK)],
    ['wen', 'Document the check script', add('README.md', '\n## Check\n\nRun `python3 check.py`. It must say PASS.\n')],
    ['zhe', 'Release 1.0', put('CHANGELOG.md', '# Changelog\n\n## 1.0\n- first release\n')],
  ];

  const MIDDLE = [
    ['mina', 'Add mean helper', put('stats.py', 'def mean(xs):\n    return sum(xs) / len(xs)\n')],
    ['ray', 'Fix typo in README', rep('README.md', 'Adds Laplace noise to counts', 'Adds Laplace noise to every count')],
    ['mina', 'Handle empty list in mean', rep('stats.py', '    return sum(xs) / len(xs)', '    if not xs:\n        return 0.0\n    return sum(xs) / len(xs)')],
    ['wen', 'Add formatting helper', put('fmt.py', 'from config import ROUND_TO\n\n\ndef show(x):\n    return f"{x:.{ROUND_TO}f}"\n')],
    ['zhe', 'Describe epsilon in README', add('README.md', '\n## Epsilon\n\nSmaller epsilon means more noise.\n')],
    ['ray', 'Round to one decimal', rep('config.py', 'ROUND_TO = 0', 'ROUND_TO = 1')],
    ['mina', 'Add median helper', add('stats.py', '\n\ndef median(xs):\n    ys = sorted(xs)\n    return ys[len(ys) // 2]\n')],
    ['wen', 'Update changelog', add('CHANGELOG.md', '\n## Unreleased\n- stats helpers\n')],
    ['ray', 'Make local testing easier', rep('noise.py', 'def noise_scale():\n', 'DEBUG = False\n\n\ndef noise_scale():\n    if DEBUG:\n        return 0.0\n')],
    ['zhe', 'Explain sensitivity in README', add('README.md', '\n## Sensitivity\n\nHow much one person can change a count.\n')],
    ['mina', 'Add docstring to mean', rep('stats.py', 'def mean(xs):\n', 'def mean(xs):\n    """Average of xs, 0.0 if empty."""\n')],
    ['wen', 'Add percent format', add('fmt.py', '\n\ndef percent(x):\n    return f"{x * 100:.1f}%"\n')],
    ['ray', 'Ignore editor files', add('.gitignore', '.vscode/\n')],
    ['zhe', 'Name the noise function in README', add('README.md', '\n## Use\n\nCall `add_noise(value)` once per published number.\n')],
    ['wen', 'Switch default language to zh', rep('config.py', 'LANG = "en"', 'LANG = "zh"')],
    ['mina', 'Add docstring to median', rep('stats.py', 'def median(xs):\n', 'def median(xs):\n    """Upper median of xs."""\n')],
    ['ray', 'Clean up noise module', rep('noise.py', 'DEBUG = False\n\n\ndef noise_scale():\n    if DEBUG:\n        return 0.0\n', 'def noise_scale():\n')],
    ['zhe', 'Add docstring to add_noise', rep('noise.py', 'def add_noise(value):\n', 'def add_noise(value):\n    """Return value plus fresh noise."""\n')],
    ['wen', 'List helpers in changelog', add('CHANGELOG.md', '- percent format\n')],
    ['mina', 'Add total helper', add('stats.py', '\n\ndef total(xs):\n    return sum(xs)\n')],
    ['ray', 'Round back to whole numbers', rep('config.py', 'ROUND_TO = 1', 'ROUND_TO = 0')],
    ['wen', 'Add signed format', add('fmt.py', '\n\ndef signed(x):\n    return f"{x:+.1f}"\n')],
    ['zhe', 'Warn against reusing noise', add('README.md', 'Do not call it twice for the same number.\n')],
    ['mina', 'Add spread helper', add('stats.py', '\n\ndef spread(xs):\n    return max(xs) - min(xs)\n')],
    ['ray', 'Ignore build folder', add('.gitignore', 'build/\n')],
    ['wen', 'Add contributors file', put('AUTHORS', 'Zhe\nWen\nRay\nMina\n')],
    ['zhe', 'Add docstring to laplace', rep('noise.py', 'def laplace(scale):\n', 'def laplace(scale):\n    """One sample from Laplace(0, scale)."""\n')],
    ['mina', 'Handle empty list in spread', rep('stats.py', '    return max(xs) - min(xs)', '    return max(xs) - min(xs) if xs else 0')],
    ['wen', 'Add table row format', add('fmt.py', '\n\ndef row(name, x):\n    return f"{name:<12}{show(x)}"\n')],
    ['ray', 'Sort contributors', put('AUTHORS', 'Mina\nRay\nWen\nZhe\n')],
    ['zhe', 'Link paper in README', add('README.md', '\n## Background\n\nDwork et al., 2006.\n')],
    ['mina', 'Add count helper', add('stats.py', '\n\ndef count(xs):\n    return len(xs)\n')],
    ['wen', 'Widen table names', rep('fmt.py', '{name:<12}', '{name:<16}')],
    ['ray', 'Add output comment in config', rep('config.py', '# output\n', '# output, used by fmt.py\n')],
    ['zhe', 'Clarify check in README', rep('README.md', 'It must say PASS.', 'It must say PASS before every release.')],
    ['mina', 'Add docstring to spread', rep('stats.py', 'def spread(xs):\n', 'def spread(xs):\n    """Largest minus smallest."""\n')],
    ['wen', 'Mention table format in changelog', add('CHANGELOG.md', '- table row format\n')],
    ['ray', 'Ignore csv output', add('.gitignore', '*.csv\n')],
    ['mina', 'Drop unused count helper', rep('stats.py', '\n\ndef count(xs):\n    return len(xs)\n', '')],
  ];

  const AFTER = [
    ['wen', 'Add maintainers note', add('README.md', '\n## Maintainers\n\nSee AUTHORS.\n')],
    ['mina', 'Add docstring to total', rep('stats.py', 'def total(xs):\n', 'def total(xs):\n    """Sum of xs."""\n')],
    ['ray', 'Ignore log files', add('.gitignore', '*.log\n')],
  ];

  // 兇手：commit 訊息都很無辜，但會讓 noise scale 變成 0
  const CULPRITS = [
    { who: 'ray', msg: 'Tidy constants in config', edit: rep('config.py', 'SENSITIVITY = 1 / CLIP', 'SENSITIVITY = 1 // CLIP'),
      why: '把 / 改成 //，整數除法讓 1 // 2 變成 0，sensitivity 歸零。' },
    { who: 'wen', msg: 'Guard against negative scale', edit: rep('noise.py', '    return scale\n', '    return min(0.0, scale)\n'),
      why: '想擋掉負數，卻把 max 寫成 min，結果 scale 永遠不會大於 0。' },
    { who: 'mina', msg: 'Unify epsilon setting', edit: rep('config.py', 'EPSILON = 1.0', 'EPSILON = float("inf")'),
      why: 'epsilon 被設成無限大，等於完全不做隱私保護，雜訊歸零。' },
  ];
  const SLOTS = [25, 11, 32, 18, 7, 36, 21, 29, 14];     // 兇手插在 MIDDLE 的哪個位置

  function chain(steps, start, stepSec) {
    let parent = null, files = {}, time = start;
    const list = [];
    for (const [who, msg, ...edits] of steps) {
      files = { ...files };
      edits.forEach(e => e(files));
      const [name, email] = PEOPLE[who];
      parent = makeCommit({ files, parent, name, email, time, msg });
      list.push(parent);
      time += stepSec + (list.length * 7919) % 9000;
    }
    return list;
  }

  // 第一版存檔裡記著當時的 commit 編號，所以保留當時的訊息
  const FIRST_VERSION = { 'Make local testing easier': 'Add debug switch for noise', 'Clean up noise module': 'Remove debug switch for noise' };

  // round 0 是第一次玩；之後每次換位置、換手法。
  // early: 報表用的那個版本就是當時最新的，後面 3 個 commit 還不存在。
  function build(round = 0, { early = false, firstVersion = false } = {}) {
    const culprit = CULPRITS[round % CULPRITS.length], slot = SLOTS[round % SLOTS.length];
    const mid = MIDDLE.map(([who, msg, ...edits]) => [who, (firstVersion && FIRST_VERSION[msg]) || msg, ...edits]);
    mid.splice(slot, 0, [culprit.who, culprit.msg, culprit.edit]);
    const box = chain([...BEFORE, ...mid, ...AFTER], Date.UTC(2026, 9, 1, 2, 10) / 1000, 100000);
    const good = box[BEFORE.length - 1], pinned = box[BEFORE.length + mid.length - 1];
    const link = c => files => { files['vendor/noisebox'] = { gitlink: c.sha }; };
    const report = chain([
      ['wen', 'Start monthly report', put('.gitignore', '__pycache__/\n'),
        put('.gitmodules', `[submodule "vendor/noisebox"]\n\tpath = vendor/noisebox\n\turl = ${URLS.noisebox}\n`), link(good),
        put('report.py', `"""Print the monthly visitor report."""
import sys

sys.path.insert(0, "vendor/noisebox")
from noise import noise_scale

scale = noise_scale()
print("Monthly visitors")
print(f"noise scale = {scale}")
print("OK to publish" if scale > 0 else "WARNING: these are the raw numbers!")
`)],
      ['wen', 'Add October report', put('reports/2026-10.md', '# October 2026\n\nPublished with noise.\n')],
      ['zhe', 'Explain how to run', put('README.md', '# dp-report\n\nRun `python3 report.py` from this folder.\nNoise comes from noisebox, a separate repo.\n')],
      ['ray', 'Use newer noisebox', link(pinned)],
      ['wen', 'Add November report', put('reports/2026-11.md', '# November 2026\n\nPublished with noise.\n')],
    ], Date.UTC(2026, 10, 27, 1, 30) / 1000, 86400);
    const target = box[BEFORE.length + slot];
    const touched = box.filter(c => c.parent && /DEBUG/.test(c.files['noise.py']) !== /DEBUG/.test(c.parent.files['noise.py'] || ''));
    return {
      culprit, target, switchOn: touched[0], switchOff: touched[1], good, pinned, box, report,
      suspects: box.slice(BEFORE.length, BEFORE.length + mid.length),
      remotes: { [URLS.report]: { tip: report[report.length - 1], tags: {} }, [URLS.noisebox]: { tip: early ? pinned : box[box.length - 1], tags: { 'v1.0': good } } },
    };
  }

  // ---------- 關卡 ----------
  // 順序跟著一般學 git 的進度：看歷史 → branch → 除錯 → 多個 repo
  const LEVELS = [
    {
      id: 'trace', name: '消失的那一行', learn: 'git log、git show、git log -S', early: true,
      story: ['白噪研究室每個月公布訪客統計。公布前一定要加雜訊，才不會洩漏任何一個人的行蹤。但 11 月公布的竟然就是原始數字，加雜訊的套件 noisebox 出了問題。',
        'Mina 記得 Ray 以前在 noise.py 加過一個 DEBUG 開關，打開就沒有雜訊。Ray 說他早就拿掉了。現在的檔案裡確實找不到 DEBUG，但沒有人記得是哪一次改的。'],
      task: '找出把 DEBUG 開關拿掉的 commit，證明 Ray 說的是真的。',
      setup: [`git clone ${URLS.noisebox}`, 'cd noisebox'],
      start: 'git log --oneline',
      hints: [
        'commit 訊息只是作者寫的一句話，不一定會提到 DEBUG。要找的是「內容曾經有這個字、後來沒有了」的地方。',
        'git log -S 後面接一段文字，會列出讓這段文字「變多或變少」的 commit。加上去和拿掉都算。',
        '輸入 git log -S DEBUG --oneline，會得到兩個 commit，上面的比較新。用 git show 接編號，看哪一個是拿掉的。',
      ],
      judge(sha, w) {
        if (w.switchOff.sha.startsWith(sha)) return { ok: true };
        if (w.switchOn.sha.startsWith(sha)) return { msg: '這是加上開關的 commit。要找的是後來拿掉它的那一個。' };
        const c = w.box.find(x => x.sha.startsWith(sha));
        return { msg: c ? '這個 commit 沒有動到 DEBUG 開關。用 git show 看看它改了什麼。' : '找不到這個編號，檢查一下有沒有貼錯。' };
      },
      quiz: {
        title: '該用哪一種 log？',
        items: [
          { q: '想知道某個設定值是什麼時候出現在程式裡的。', a: ['git log -S 設定值', 'git log --grep=設定值', 'git log -- 檔名'], ok: 0,
            why: '-S 找的是檔案內容。--grep 找的是 commit 訊息，作者沒寫就找不到。' },
          { q: '想看 noise.py 一路以來被誰改過。', a: ['git log -S noise.py', 'git log -- noise.py', 'git show noise.py'], ok: 1,
            why: '-- 後面接檔名，就只列出改過這個檔案的 commit。加上 -p 還會附上每次改了什麼。' },
          { q: '只記得訊息裡寫過 changelog。', a: ['git log -S changelog', 'git log -- changelog', 'git log --grep=changelog'], ok: 2,
            why: '找訊息用 --grep，找內容用 -S，找檔案用 --。' },
        ],
      },
      wrap: 'Ray 是清白的：開關早就拿掉了，雜訊卻還是沒有回來，兇手另有其人。檔案裡已經不見的東西，歷史裡都還在，git log -S 可以把它找出來。',
    },
    {
      id: 'desk', name: '兩個現場', learn: 'branch 與 git worktree', early: true,
      story: ['Wen 說 noisebox 發布 v1.0 時，雜訊明明是正常的。要相信這句話，最好親自在 v1.0 跑一次 check.py。',
        '可是你的實驗正在 noisebox 資料夾裡跑，要跑到晚上。config.py 也改到一半，還沒 commit。這個資料夾現在不能切到別的版本。'],
      task: '不動到手上的修改，在 v1.0 執行 check.py。',
      setup: [`git clone ${URLS.noisebox}`, 'cd noisebox'],
      prepare: w => w.edit('/home/you/noisebox', 'config.py', t => t.replace('EPSILON = 1.0', 'EPSILON = 0.5')),
      start: 'git status',
      hints: [
        '直接 git checkout v1.0 的話，git 會擋下來，因為會蓋掉你改到一半的 config.py。你需要的是第二個資料夾。',
        'git worktree add <資料夾> <版本> 會從同一個 repo 再開一個資料夾，停在你指定的版本。把它開在旁邊，例如 ../old。',
        '依序輸入：git worktree add ../old v1.0，cd ../old，python3 check.py。看完後 cd ../noisebox，再 git worktree remove ../old。',
      ],
      goals(world, w) {
        const good = world.good, added = w.log.some(e => e.add === good), ran = w.log.some(e => e.check === good && e.linked);
        const main = w.repos.get('/home/you/noisebox');
        return [
          { text: '從同一個 repo 開出第二個資料夾，停在 v1.0', done: added || ran },
          { text: '在那個資料夾執行 check.py', done: ran },
          { text: '收掉臨時資料夾，手上的修改都還在', done: ran && main.shared.trees.length === 1 && main.edited.includes('config.py') },
        ];
      },
      quiz: {
        title: '需要開第二個資料夾嗎？',
        items: [
          { q: '訓練正在跑，你想同時在另一個 branch 改程式。', a: ['直接切 branch', '用 git worktree 開第二個資料夾', '等訓練跑完'], ok: 1,
            why: '切 branch 會把資料夾裡的檔案換掉，跑到一半的程式可能讀到別的版本。開第二個資料夾就互不影響。' },
          { q: '只想看一眼 v1.0 的 config.py 長什麼樣。', a: ['git show v1.0:config.py', 'git worktree add ../old v1.0', 'git checkout v1.0'], ok: 0,
            why: '只看一個檔案，用 git show 版本:檔名 最快，什麼都不用切換。要執行舊版程式時才需要資料夾。' },
          { q: '你已經在 main 上，又執行 git worktree add ../b main，會怎麼樣？', a: ['兩個資料夾都在 main', 'main 會搬到新資料夾', 'git 會拒絕'], ok: 2,
            why: '同一個 branch 同時只能在一個資料夾裡，否則兩邊各自 commit 會打架。給新資料夾開一個新 branch 就好。' },
        ],
      },
      wrap: 'v1.0 確實有雜訊，所以東西是在那之後壞掉的。worktree 讓同一個 repo 同時攤開兩個版本，歷史和 branch 共用，不用重新 clone。用完記得 remove。',
    },
    {
      id: 'lineup', name: '四十個嫌疑人', learn: 'git bisect', early: true,
      story: ['現在的 noisebox 沒有雜訊，v1.0 有。從 v1.0 到現在，一共有 40 個 commit。',
        '其中一個讓雜訊消失了。每個 commit 的訊息看起來都很無辜，也沒有人承認。noisebox 裡的 check.py 可以檢查「當下這個版本」有沒有雜訊。'],
      task: '找出第一個讓雜訊消失的 commit。',
      setup: [`git clone ${URLS.noisebox}`, 'cd noisebox'],
      firstSetup: [`git clone --recurse-submodules ${URLS.report}`, 'cd dp-report'],     // 第一版存檔用的開場
      start: 'python3 check.py',
      hints: [
        '不用一個一個查。如果中間那個 commit 是好的，兇手就在後半；是壞的，就在前半。每查一次，嫌疑人少一半。',
        'git bisect 會幫你跳到中間。先 git bisect start，再告訴它現在是壞的（git bisect bad）、v1.0 是好的（git bisect good v1.0）。',
        '每跳到一個 commit，就執行 python3 check.py。PASS 輸入 git bisect good，FAIL 輸入 git bisect bad，直到它說出 first bad commit。最後用 git show 看它改了什麼。',
      ],
      judge(sha, w) {
        if (w.target.sha.startsWith(sha)) return { ok: true };
        const i = w.suspects.findIndex(x => x.sha.startsWith(sha)), t = w.suspects.indexOf(w.target);
        if (i >= 0) return { msg: i > t ? '這個 commit 的雜訊確實是壞的，但它不是第一個。在它之前就壞了。' : '這個 commit 還好好的，雜訊是在它之後才消失的。' };
        if (w.good.sha.startsWith(sha)) return { msg: '這是 v1.0，雜訊正常。' };
        return { msg: '嫌疑人名單裡沒有這個編號，檢查一下有沒有貼錯。' };
      },
      wrap: '二分搜尋查 40 個 commit，大約 5 到 6 次就夠；4,000 個也只要 12 次左右。條件是你有一個能判斷好壞的檢查，而且歷史是「之前都好、之後都壞」。',
    },
    {
      id: 'box', name: '空的證物箱', learn: 'git submodule',
      story: ['兇手抓到了。但公布原始數字的是報表專案 dp-report，它的加雜訊程式來自 noisebox 這個獨立的 repo。',
        '你要確認報表用的是不是壞掉的版本。把報表專案抓下來，打開裝著 noisebox 的資料夾，裡面卻是空的。'],
      task: '把 noisebox 拿到手，再查出：報表現在用的是 noisebox 的哪一個 commit？',
      setup: [],
      start: `git clone ${URLS.report}`,
      hints: [
        '先抓專案、進資料夾，再看看 vendor/noisebox 裡有什麼。.gitmodules 這個檔案會告訴你它原本該是什麼。',
        'noisebox 是 submodule。主 repo 只記「哪個 repo、哪個 commit」，內容要另外抓。git submodule status 會列出它記的 commit，開頭的減號代表還沒抓。',
        '依序輸入：git submodule update --init，然後 git submodule status。那串編號就是答案。',
      ],
      judge(sha, w) {
        if (w.pinned.sha.startsWith(sha)) return { ok: true };
        const c = w.box.find(x => x.sha.startsWith(sha));
        if (c === w.box[w.box.length - 1]) return { msg: '這是 noisebox 上最新的 commit。但報表不會自動跟著最新版走，再看看主 repo 記的是哪一個。' };
        if (c === w.good) return { msg: '這是 10 月報表用的版本，後來有人換過了。' };
        if (c) return { msg: '這個 commit 確實在 noisebox 裡，但不是報表現在用的那一個。' };
        if (w.report.some(x => x.sha.startsWith(sha))) return { msg: '這是報表專案自己的 commit。題目問的是 noisebox 的。' };
        return { msg: '兩個 repo 裡都找不到這個編號，檢查一下有沒有貼錯。' };
      },
      quiz: {
        title: '換你決定怎麼切 repo',
        items: [
          { q: '你要用一個熱門套件，完全不打算改它。', a: ['鎖定版本，當一般依賴', '用 submodule', '搬進自己的 repo'], ok: 0,
            why: '不改它，就不需要它的 git 歷史。鎖定版本最省事，別人安裝時也不會拿到空資料夾。' },
          { q: '你 fork 了一個套件並改了幾處，還想跟上原作者的更新。', a: ['鎖定版本，當一般依賴', '用 submodule 引入你的 fork', '複製貼上改過的檔案'], ok: 1,
            why: '你需要在它的歷史上繼續 commit，又要讓主專案記住確切版本，這正是 submodule 的用途。改完記得先 push 子專案，再更新主專案。' },
          { q: '兩份程式碼幾乎每次都要一起改。', a: ['拆成兩個 repo，用 submodule 連起來', '各自發版本，互相依賴', '放在同一個 repo'], ok: 2,
            why: '拆開的話，每次改動都要動兩個 repo、更新一次指標。常一起改的東西就放一起。' },
        ],
      },
      wrap: 'submodule 只是一個指標：主 repo 記下「哪個 repo 的哪個 commit」。所以 clone 完會是空的，也不會自動更新到最新版。報表記的那個 commit 在兇手之後，這就是原始數字被公布的原因。',
    },
  ];

  root.Story = { build, LEVELS, URLS, CULPRITS, ROUNDS: SLOTS.length, ancestors, short };
})(typeof window === 'undefined' ? globalThis : window);
