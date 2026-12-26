// 案件資料：noisebox 與 dp-report 兩個虛構 repo 的歷史。關卡在 levels.js。
(function (root) {
  'use strict';
  const { makeCommit, ancestors, short } = root.Git;

  const PEOPLE = {
    zhe: ['Zhe', 'zhe@whitenoise.example'], wen: ['Wen', 'wen@whitenoise.example'],
    ray: ['Ray', 'ray@whitenoise.example'], mina: ['Mina', 'mina@whitenoise.example'],
    you: ['You', 'you@whitenoise.example'],
  };
  const URLS = { report: 'https://git.whitenoise.example/dp-report.git', noisebox: 'https://git.whitenoise.example/noisebox.git', log: 'https://git.whitenoise.example/visitor-log.git' };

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
      parent = makeCommit({ files, parents: parent ? [parent] : [], name, email, time, msg });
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
      remotes: { [URLS.report]: { branches: { main: report.at(-1) }, tags: {} }, [URLS.noisebox]: { branches: { main: early ? pinned : box.at(-1) }, tags: { 'v1.0': good } } },
    };
  }

  // ---------- 前兩章用的小 repo：visitor-log ----------
  const HOURS = '# Opening hours\n\nNorth gate  09:00-18:00\nEast gate   09:00-18:00\n\nTimes are local time.\n';
  const LOG = [
    ['zhe', 'Start visitor log', put('README.md', '# visitor-log\n\nHow the lab counts visitors.\n')],
    ['zhe', 'List gates with a counter', put('gates.md', '# Gates with a counter\n\n- North gate\n- East gate\n')],
    ['wen', 'Write down opening hours', put('hours.md', HOURS)],
    ['wen', 'Write counting rules', put('rules.md', '# Counting rules\n\nCount each person at most 3 times a day.\n\nDo not count deliveries.\n\nPublish on the first Friday of the month.\n')],
    ['mina', 'Add July summary', put('summary/2026-07.md', '# July 2026\n\nVisitors: 1840\n')],
    ['ray', 'Line up the hours table', rep('hours.md', 'North gate  09:00-18:00\nEast gate   09:00-18:00\n', 'North gate   09:00-18:00\nEast gate    09:00-13:00\n')],
    ['mina', 'Add phone number to README', add('README.md', '\nQuestions? Call 5501.\n')],
    ['wen', 'Explain deliveries', rep('rules.md', 'Do not count deliveries.', 'Do not count deliveries, even if they come inside.')],
    ['zhe', 'Add closing day', add('hours.md', '\nClosed on Monday.\n')],
    ['mina', 'Add August summary', put('summary/2026-08.md', '# August 2026\n\nVisitors: 2215\n')],
    // 以下是玩家在第一章做的事，後面的關卡接著用
    ['you', 'Add south gate', add('gates.md', '- South gate\n')],
    ['you', 'Add September summary', put('summary/2026-09.md', '# September 2026\n\nVisitors: 2071\n'), put('.gitignore', 'raw/\n')],
    ['you', 'Revert "Line up the hours table"', put('hours.md', HOURS + '\nClosed on Monday.\n')],
  ];
  // days: 走到第幾天。1 剛報到，2 有了南門，3 有了 9 月摘要，4 修好開放時間
  function visitorLog(days = 1) {
    const log = chain(LOG.slice(0, 9 + days), Date.UTC(2026, 8, 1, 1, 0) / 1000, 86400);
    return { log, slip: log[5], remotes: { [URLS.log]: { branches: { main: log.at(-1) }, tags: {} } } };
  }

  root.Story = { build, visitorLog, chain, put, add, rep, PEOPLE, URLS, LOG, BEFORE, CULPRITS, ROUNDS: SLOTS.length, ancestors, short };
})(typeof window === 'undefined' ? globalThis : window);
