// 從這台電腦上的 git 和 gh 產生 src/usage.js：node tools/build-usage.js
// 沙盒對照的版本是 git 2.43 和 gh 2.89.0，換版本會讓 test/help.test.js 失敗。
'use strict';
const { spawnSync } = require('node:child_process');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');

const home = fs.mkdtempSync(path.join(os.tmpdir(), 'usage-')), repo = path.join(home, 'r');
const env = { PATH: process.env.PATH, HOME: home, LC_ALL: 'C.UTF-8', GIT_CONFIG_NOSYSTEM: '1', NO_COLOR: '1', GH_NO_UPDATE_NOTIFIER: '1' };
const run = (cmd, args, cwd = repo) => spawnSync(cmd, args, { cwd, env, encoding: 'utf8', input: '', timeout: 5000 });
const text = r => (r.stdout + r.stderr).split('\n').map(l => l.trimEnd()).join('\n').trimEnd();
run('git', ['init', '-q', repo], home);

// git help -a 列出的每一個指令和說明；不是 git 自己的外掛（lfs、clang-format）不收
const about = {};
let list = run('git', ['help', '-a']).stdout; list = list.slice(0, (list + '\nExternal commands').indexOf('\nExternal commands')).trimEnd();
for (const [, c, d] of list.matchAll(/^ {3}(\S+) {2,}(.+)$/gm)) about[c] = d;
const guides = {}, topics = run('git', ['help', '-g']).stdout.trimEnd();
for (const [, c, d] of topics.matchAll(/^ {3}(\S+) {2,}(.+)$/gm)) guides[c] = d;

// 這些收到 -h 不會印用法：會直接開始執行，或只印錯誤
const silent = ['filter-branch', 'http-backend', 'shell'];
const usage = { '': text(run('git', ['--help'])) }, code = {};
const installed = new Set(run('git', ['--list-cmds=main,others,nohelpers']).stdout.trim().split('\n'));
for (const c of Object.keys(about).sort()) {
  if (!installed.has(c) || silent.includes(c)) continue;
  const r = run('git', [c, '-h']), t = text(r);
  if (r.error || !/^\s*(usage|or):/im.test(t)) { console.error(`略過 git ${c} -h（${r.status}）`); continue; }
  usage[c] = t; if (r.status !== 129) code[c] = r.status;
}

const gh = {};
(function walk(args) {
  const t = text(run('gh', [...args, '--help'])); gh[args.join(' ')] = t;
  for (const [, block] of t.matchAll(/^[A-Z ]*COMMANDS\n((?: {2}\S.*\n?)+)/gm)) for (const [, c] of block.matchAll(/^ {2}([\w-]+):/gm)) if (args.length || !['co', 'copilot'].includes(c)) walk([...args, c]);
})([]);

const q = s => '`' + s.replace(/[\\`]|\$\{/g, '\\$&') + '`';
const obj = o => `{\n${Object.entries(o).map(([k, v]) => `    ${JSON.stringify(k)}: ${typeof v === 'string' ? q(v) : v},\n`).join('')}  }`;
const out = `// 由 tools/build-usage.js 產生，不要手改。
// GIT：\`git --help\` 與 \`git <指令> -h\` 的原文，git 2.43，GPL-2.0，https://git-scm.com
// GH：\`gh <指令> --help\` 的原文，gh 2.89.0，MIT，https://github.com/cli/cli
(function (root) {
  'use strict';
  const GIT = ${obj(usage)};
  const CODE = ${JSON.stringify(code)};      // git <指令> -h 的結束代碼，沒列的都是 129
  const ABOUT = ${obj(about)};
  const ALL = ${q(list)};
  const GUIDES = ${obj(guides)};
  const TOPICS = ${q(topics)};
  const GH = ${obj(gh)};
  root.Usage = { GIT, CODE, ABOUT, ALL, GUIDES, TOPICS, GH };
})(typeof window === 'undefined' ? globalThis : window);
`;
if (out.includes(home) || out.includes(os.homedir())) throw new Error('內容裡有這台電腦的路徑');
fs.writeFileSync(path.join(__dirname, '../src/usage.js'), out);
fs.rmSync(home, { recursive: true });
console.log(`git ${Object.keys(usage).length} 份用法、${Object.keys(about).length} 個指令；gh ${Object.keys(gh).length} 頁；${(out.length / 1024) | 0} KB`);
