// 第五、六章的 repo：同一個 visitor-log 的後續、剛發布 1.0 的 noisebox，以及把門禁記錄算成數字的 visitor-count。
(function (root) {
  'use strict';
  const { chain, put, add, rep, PEOPLE, URLS, LOG, BEFORE } = root.Story, { makeCommit } = root.Git;
  URLS.count = 'https://git.whitenoise.example/lab/visitor-count.git';

  const RULES = '# Counting rules\n\nCount each person at most 3 times a day.\n\nDo not count deliveries, even if they come inside.\n\nChildren count as visitors.\n\nAsk Wen before changing a rule.\n\nPublish on the first Friday of the month.\n';
  const LOG_MORE = [
    ['wen', 'Write down every rule', put('rules.md', RULES)],
    ['ray', 'Count the east gate at 90%\n\nIts counter sees some people twice. Drop this line once the counter\nis replaced.', rep('rules.md', 'Children count as visitors.\n', 'Children count as visitors.\n\nCount the east gate at 90%.\n')],
  ];
  function longLog(more = 1) {
    const log = chain([...LOG, ...LOG_MORE.slice(0, more)], Date.UTC(2026, 8, 1, 1, 0) / 1000, 86400);
    return { log, remotes: { [URLS.log]: { branches: { main: log.at(-1) }, tags: {} } } };
  }
  // noisebox 剛發布 1.0 不久：後面的歷史由玩家和關卡一起寫
  const YOUNG = [
    ['mina', 'Add mean helper', put('stats.py', 'def mean(xs):\n    return sum(xs) / len(xs)\n')],
    ['wen', 'Add formatting helper', put('fmt.py', 'from config import ROUND_TO\n\n\ndef show(x):\n    return f"{x:.{ROUND_TO}f}"\n')],
    ['zhe', 'Describe epsilon in README', add('README.md', '\n## Epsilon\n\nSmaller epsilon means more noise.\n')],
    ['ray', 'Ignore editor files', add('.gitignore', '.vscode/\n')],
  ];
  function youngBox() {
    const box = chain([...BEFORE, ...YOUNG], Date.UTC(2026, 9, 1, 2, 10) / 1000, 86400);
    return { box, remotes: { [URLS.noisebox]: { branches: { main: box.at(-1) }, tags: { 'v1.0': box[BEFORE.length - 1] } } } };
  }

  // ---------- visitor-count ----------
  const COUNT = `"""Turn gate records into the number we publish."""
import sys

from config import LIMIT, SKIP


def read(path):
    rows = []
    for line in open(path):
        day, gate, card, kind = line.strip().split(",")
        rows.append((day, gate, card, kind))
    return rows[1:]


def total(rows):
    """Visits, at most LIMIT per card per day."""
    seen = {}
    for day, gate, card, kind in rows:
        if kind in SKIP:
            continue
        key = (day, card)
        seen[key] = min(seen.get(key, 0) + 1, LIMIT)
    return sum(seen.values())


if __name__ == "__main__":
    print(total(read(sys.argv[1])))
`;
  const TEST = `import sys

from count import total


def check(name, got, want):
    print(f"{'ok' if got == want else 'FAIL'}: {name}, got {got}, want {want}")
    return got == want


A = ("10-01", "north", "A1", "visitor")
B = ("10-01", "east", "B2", "visitor")
results = [
    check("one visit", total([A]), 1),
    check("two cards", total([A, B]), 2),
    check("delivery", total([("10-01", "north", "D1", "delivery")]), 0),
]
sys.exit(0 if all(results) else 1)
`;
  const csv = text => `day,gate,card,kind\n${text.trim().split('\n').map(l => l.trim()).join('\n')}\n`;
  const OCTOBER = csv(`10-01,north,A1,visitor
    10-01,east,A1,visitor
    10-01,north,A1,visitor
    10-01,south,A1,visitor
    10-01,north,B2,visitor
    10-02,north,B2,visitor
    10-02,north,B2,visitor
    10-02,east,B2,visitor
    10-02,north,D1,delivery
    10-02,south,C3,visitor
    10-03,north,C3,visitor
    10-03,north,D2,Delivery
    10-03,east,E4,visitor
    10-03,east,E4,visitor`);
  const NOVEMBER = csv(`11-02,north,A1,visitor
    11-02,east,a1,visitor
    11-02,south,A1,visitor
    11-02,north,B2,visitor
    11-03,north,b2,visitor
    11-03,north,B2,visitor
    11-03,east,B2,visitor
    11-03,south,D1,delivery
    11-04,north,C3,visitor
    11-04,east,C3,visitor
    11-05,east,F5,visitor`);
  // 中間有一行空白：門禁系統重開機時留下的
  const DECEMBER = csv(`12-01,north,A1,visitor
    12-01,east,B2,visitor
    12-02,north,A1,visitor

    12-02,north,A1,visitor
    12-02,south,A1,visitor
    12-03,east,C3,visitor
    12-03,south,D1,delivery`);
  // 每一版算出來的數字。10 月發布的時候，上限是 3 次，大寫的 Delivery 也被算成訪客
  const NUMBERS = { octoberThen: 12, octoberFixed: 11, octoberNow: 9, november: 8, novemberBug: 10, december: 5 };

  const LIMIT2 = ['mina', 'Count at most 2 visits a day\n\nThe lab agreed on this for numbers from November on.', rep('config.py', 'LIMIT = 3', 'LIMIT = 2')];
  const NOV = ['ray', 'Add November records', put('data/2026-11.csv', NOVEMBER)];
  const CAPITAL = ['ray', 'Skip deliveries written in capitals\n\nThe south gate writes "Delivery", so they were counted as visitors.', rep('count.py', 'if kind in SKIP', 'if kind.lower() in SKIP'),
    rep('test.py', '"D1", "delivery")]), 0),\n', '"D1", "delivery")]), 0),\n    check("Delivery", total([("10-01", "south", "D1", "Delivery")]), 0),\n')];
  const SAME_CARD = ['you', 'Treat a1 and A1 as the same card\n\nThe east gate writes card numbers in lower case, so one person was\ncounted as two. Closes #7.', rep('count.py', 'key = (day, card)', 'key = (day, card.upper())'),
    rep('test.py', '    check("delivery", ', '    check("same card", total([A, A, ("10-01", "east", "a1", "visitor")]), 2),\n    check("delivery", ')];
  const COUNTER = [
    ['zhe', 'Start visitor-count', put('README.md', '# visitor-count\n\nTurns gate records into the number we publish.\n\n    python3 count.py data/2026-10.csv\n\nRun `python3 test.py` before you open a pull request.\n'), put('config.py', '# counting rules\nLIMIT = 3\nSKIP = ["delivery"]\n'), put('count.py', COUNT), put('.gitignore', '__pycache__/\n')],
    ['wen', 'Add tests', put('test.py', TEST)],
    ['mina', 'Add October records', put('data/2026-10.csv', OCTOBER)],
    LIMIT2, NOV, CAPITAL, SAME_CARD,
  ];
  // steps：走到第幾個 commit。3 是發布 10 月數字的時候，6 是第六章開頭，7 是修好卡號之後
  function counter(steps) {
    const count = chain(COUNTER.slice(0, steps), Date.UTC(2026, 9, 28, 1, 0) / 1000, steps > 3 ? 5 * 86400 : 86400);
    return { count, remotes: { [URLS.count]: { branches: { main: count.at(-1) }, tags: {} } } };
  }
  // 在某個 commit 後面接一個新的
  function after(parent, [who, msg, ...edits], time) {
    const files = { ...parent.files }, [name, email] = PEOPLE[who];
    edits.forEach(e => e(files));
    return makeCommit({ files, parents: [parent], name, email, time, msg });
  }

  Object.assign(root.Story, { longLog, youngBox, counter, after, LIMIT2, NOV, CAPITAL, NUMBERS, DECEMBER });
})(typeof window === 'undefined' ? globalThis : window);
