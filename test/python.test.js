// 迷你 Python 和真的 python3 跑同一段程式，比對輸出、錯誤類型和 exit code。
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { spawnSync } = require('node:child_process');
for (const f of ['git', 'python']) require(`../src/${f}.js`);
const { python } = globalThis.Python;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mini-py-'));
test.after(() => fs.rmSync(dir, { recursive: true, force: true }));
const tidy = s => s.replace(/\s+$/, '').split('\n').filter(l => !/^\s*[~^]+\s*$/.test(l)).join('\n');       // 真的 python 會多畫一行 ^^^^
function same(src, extra = {}, argv = []) {
  const d = fs.mkdtempSync(path.join(dir, 'p')), files = { 'main.py': src, ...extra };
  for (const [f, t] of Object.entries(files)) fs.writeFileSync(path.join(d, f), t);
  const r = spawnSync('python3', ['main.py', ...argv], { cwd: d, encoding: 'utf8', env: { PATH: process.env.PATH, PYTHONDONTWRITEBYTECODE: '1', PYTHONHASHSEED: '0' } }), m = python(files, 'main.py', argv, { dir: d });
  assert.equal(tidy(m.out.join('\n')), tidy(r.stdout + r.stderr), src); assert.equal(m.code, r.status, src);
}

test('運算、字串、容器', () => {
  same(`"""Doc."""
x = 7 // 2 + 3 * 2 ** 3 - -4 % 3
y = 1 / 4 + 2
print(x, y, 10 / 2, 7 % -3, -7 // 2, 1e3, 0.1 + 0.2, round(2.5), round(3.14159, 2), abs(-3.5))
print(f"{y:.1f}|{x:>5}|{'ab':<6}|{12345:,}|{0.256:.1%}|{x:03d}|{{ok}}|{[1, 'a', None, True, 2.0]}")
a, b = 1, 2
a, b = b, a
d = {"n": 1, ("x", 2): [3, 4]}
d["m"] = d.get("m", 0) + 5
d["n"] += 1
print(a, b, d, d.get("zz"), "n" in d, "q" not in d, len(d), sorted([3, 1, 2]), (1,))
s = "  North,east,WEST \\n"
print(s.strip().split(","), s.strip().lower().replace("e", "3"), ",".join(["a", "b"]), s.strip()[0:5], "abc"[-1], [1, 2, 3][1:])
print([i * 2 for i in range(5) if i % 2], sum(x for x in [1, 2, 3]), {k: v for k, v in [("a", 1)]}, max(3, 9, 4), min([5, 2]), any([0, 1]), all([]))
print(1 < 2 < 3, not 1, None is None, 1 == 1.0, "a" < "b", 5 if a > b else 6, [] or "empty", 0 and 1)
for i, (p, q) in enumerate(zip("ab", [1, 2])):
    print(i, p, q)
`);
});
test('函式、迴圈、模組、結束碼', () => {
  same(`import sys
from helper import double, NAME

def f(n, step=1):
    """Doc."""
    out = []
    while True:
        if n > 5:
            break
        elif n == 3:
            n += step
            continue
        out.append(n)
        n += step
    return out

def main():
    total = 0
    for line in open("data.csv"):
        parts = line.strip().split(",")
        if not parts[0]:
            continue
        total += int(parts[1])
    print(NAME, double(total), f(1), f(1, step=2))
    return total

if __name__ == "__main__":
    main()
    print(sys.argv[1:])
    sys.exit(3)
`, { 'helper.py': 'NAME = "h"\n\n\ndef double(x):\n    return x * 2\n', 'data.csv': 'a,1\n\nb,2\n' }, ['one', 'two']);
});
test('錯誤訊息和 Python 一樣', () => {
  for (const body of ['x = 1 / 0', 'a, b, c = "1,2".split(",")', 'a, b = [1, 2, 3]', 'print(missing)', 'x = {"a": 1}["b"]', 'int("x1")', '"a" + 1', '[1][5]', 'open("no.csv")', 'import nothing_here', 'max([])', 'None < 3', 'assert 1 == 2, "nope"', 'raise ValueError("bad row")', '"s".foo', 'len(3)', 'for x in 5:\n    pass']) {
    same(`def run():\n    ${body.replace(/\n/g, '\n    ')}\n\n\nprint("start")\nrun()\n`);
  }
  same('import sys\nsys.exit("stop here")\n'); same('from other import thing\n', { 'other.py': 'x = 1\n' });
  same('def f(a, b):\n    return a\n\n\nf(1)\n'); same('def f(a):\n    return a\n\n\nf(1, 2)\n');
});
test('看不懂的寫法會說明，停不下來的迴圈會停', () => {
  for (const s of ['class A:\n    pass\n', 'f = lambda x: x\n', 'try:\n    pass\nexcept:\n    pass\n', 'import json\n', 'while True:\n    pass\n']) assert.throws(() => python({ 'a.py': s }, 'a.py'), /【沙盒】/, s);
});
