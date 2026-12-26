// 畫面、存檔與旁白。遊戲狀態 = 輸入過的指令，重新整理時整串重播。
{
  const { CULPRITS, ROUNDS, short } = Story, { LEVELS, CHAPTERS, begin } = Levels;
  const { ancestors, walk, isAncestor } = Git;
  const { HOME, noiseScale } = Shell;
  const $ = id => document.getElementById(id);
  const KEY = 'git-detective-v1';
  const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

  const blank = () => ({ cmds: [], hints: 0, solved: false, picks: {}, round: 0, v: 2 });       // v: 開場設定的版本，沒有就是第一版存檔
  let state = { level: LEVELS[0].id, play: {} };
  let world, w, seen, hist = 0;
  const lv = () => LEVELS.find(l => l.id === state.level) || LEVELS[0];
  const play = () => (state.play[lv().id] ||= blank());
  // 快轉三個月之後，同一關換成後半段的故事、任務和提示
  const part = () => (world.later && lv().later ? { ...lv(), ...lv().later, story: lv().later.story(world), tips: 'late' } : { ...lv(), tips: 'hints' });

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* 無痕模式：只是不記進度 */ }
    window.claude?.hot?.snapshot?.(() => state);
  }
  const usable = s => s && typeof s === 'object' && s.play && LEVELS.some(l => l.id === s.level);

  const typed = p => p.cmds.filter(c => typeof c === 'string');       // 其餘是編輯器存檔的紀錄

  // ---------- 終端機 ----------
  // 用 span 而不是 button，長編號才能跟文字一起自然斷行
  function shaLink(sha) {
    const s = el('span', { className: 'sha', textContent: sha, title: '貼到輸入列', tabIndex: 0 });
    s.setAttribute('role', 'button');
    return s;
  }
  function print(text, cls = '') {
    const d = el('div', { className: cls });
    let last = 0;
    if (cls !== 'say') for (const m of text.matchAll(/https:\/\/(?:git-scm\.com\/docs|cli\.github\.com\/manual)\/[\w-]*|\b[0-9a-f]{7,40}\b/g)) {
      if (m[0].startsWith('https')) { d.append(text.slice(last, m.index), el('a', { href: m[0], target: '_blank', rel: 'noopener', textContent: m[0] })); last = m.index + m[0].length; continue; }
      if (!/\d/.test(m[0]) && m[0].length < 40) continue;
      d.append(text.slice(last, m.index), shaLink(m[0]));
      last = m.index + m[0].length;
    }
    d.append(text.slice(last));
    $('screen').append(d);
  }
  const say = text => print(text, 'say');
  const place = () => w.cwd.replace(HOME, '~');
  const note = t => print(t, 'note');

  function show(out) {
    const cc = out.some(l => l.startsWith('diff --cc')), isDiff = cc || out.some(l => l.startsWith('diff --git') || l.startsWith('@@ '));
    const plus = cc ? /^( ?\+|\+)/ : /^\+/, minus = cc ? /^( ?-|-)/ : /^-/;
    for (const l of out) print(l, !isDiff ? '' : plus.test(l) ? 'add' : minus.test(l) ? 'del' : /^@@/.test(l) ? 'hunk' : '');
  }
  // 一步做完之後的旁白與判定
  function after(line, r, before) {
    const l = lv();
    if (r.ask || /^\s*(git|gh)\s+(.*\s)?(--help|-h)\s*$|^\s*(git|gh)\s+help\b/.test(line)) { /* 還在等回答，或只是查用法，不當成做了那件事 */ }
    else if (l.tell) { const t = l.tell(line, r, w, world); if (t && !seen[t[0]]) { seen[t[0]] = true; say(t[1]); } } else { const t = narrate(line, r, before); if (t) say(t); }
    w.news.splice(0).forEach(say);
    if (part().tips === 'late' && !seen.late) { seen.late = true; say('案情往下走了，新的任務寫在案情說明那裡。'); }
    const bad = l.trouble?.(world, w) || '';
    if (bad && bad !== seen.trouble) say(bad);
    seen.trouble = bad;
    checkGoals();
  }
  function run(line, { silent = false } = {}) {
    const sub = /^\s*submit\b\s*(\S*)/.exec(line);
    const p = el('div', { className: 'in' }, el('span', { textContent: `${place()} $ ` }), line);
    $('screen').append(p);
    if (sub) { w.history.push(line); if (silent) return; submit(sub[1]); return; }
    const before = snapshot(), r = w.run(line);
    if (/(^|[;&|]\s*)clear\s*$/.test(line)) $('screen').replaceChildren();
    show(r.out);
    after(line, r, before);
    if (r.open && !silent) openEditor(r.open);
    if (r.ask) { asked = line; question(r.ask); if (!silent) openEditor(r.ask); }
  }
  // 編輯器裡的動作也是存檔的一部分，重播時照做
  function replay(c) {
    if (typeof c === 'string') return run(c, { silent: true });
    const before = snapshot(); let r = { out: [], code: 0 };
    if (c.cancel) { note(w.pending?.gaveUp || (/rebase/.test(asked) ? '沒有儲存，清單放棄了。' : '沒有儲存，放棄了。')); w.pending = null; return; }
    if (c.edit) { w.save(c.edit, c.text); note(`已儲存 ${c.edit.split('/').pop()}`); after(`save ${c.edit}`, r, before); return; }
    if (w.pending?.keys) qline?.append(c.answer);
    r = w.answer(c.answer); show(r.out); after(asked, r, before); question(r.ask);
  }

  // ---------- 編輯器 ----------
  let editing = null, asked = '';       // asked：是哪個指令在等回答
  function openEditor(f) {
    if (f.keys) { asking(); return; }
    editing = f;
    $('ename').textContent = f.title; $('etext').value = f.text;
    $('enote').textContent = f.note || (f.done ? '改每一行開頭的字，或搬動整行，然後儲存。' : /^<{7}/m.test(f.text) ? '<<<<<<< 到 ======= 是你這邊的版本，======= 到 >>>>>>> 是對方的。改成你要的內容，三行標記都要刪掉。' : '');
    $('term').classList.add('editing');
    $('etext').focus({ preventScroll: true }); $('etext').setSelectionRange(0, 0); $('etext').scrollTop = 0;
  }
  function closeEditor(step) {
    editing = null; $('term').classList.remove('editing');
    if (step) act(() => { play().cmds.push(step); replay(step); });
    if (w.pending) openEditor(w.pending);
    $('cmd').focus({ preventScroll: true });
  }

  // git add -p：一塊一塊問，按按鈕或輸入字母都可以
  let qline = null;
  function question(a) { if (a?.keys) { print(a.prompt, 'in'); qline = $('screen').lastChild; } }
  const CHOICES = { y: '要這一塊', n: '不要', s: '再切小一點', a: '後面全都要', q: '到此為止', '?': '說明' };
  function asking() {
    const p = w.pending?.keys ? w.pending : null;
    $('term').classList.toggle('asking', !!p);
    $('choices').replaceChildren(...(p ? Object.keys(CHOICES).filter(k => p.keys.includes(k) || k === '?').map(k => el('button', { type: 'button', textContent: `${k}　${CHOICES[k]}`, onclick: () => reply(k) })) : []));
  }
  function reply(k) { act(() => { play().cmds.push({ answer: k }); replay({ answer: k }); }); $('cmd').value = ''; $('cmd').focus({ preventScroll: true }); }

  // 沒有「提交答案」的關卡：做到就算
  function checkGoals() {
    const l = lv(), p = play();
    if (!l.goals || p.solved) return;
    const g = l.goals(world, w);
    if (!g.every(x => x.done)) return;
    p.solved = true;
    say(`${'零一兩三四'[g.length]}件事都做到了。結案報告出來了，往下還有題目。`);
  }

  // ---------- 旁白：每句只說一次 ----------
  const mainRepo = () => w.repos.get(`${HOME}/dp-report`) || [...w.repos.values()].find(r => r.url?.includes('dp-report'));
  const boxRepo = () => mainRepo()?.sub || (w.repoAt(w.cwd)?.url?.includes('noisebox') && w.repoAt(w.cwd)) || [...w.repos.values()].find(r => r.url?.includes('noisebox')) || null;
  function snapshot() {
    const b = boxRepo();
    return { box: !!mainRepo()?.sub, at: b?.at, checked: seen.checked, marks: b?.bisect ? b.bisect.good.length + (b.bisect.bad ? 1 : 0) : 0 };
  }
  const once = (key, text) => (seen[key] ? '' : ((seen[key] = true), text));
  function narrate(line, r, was) {
    const main = mainRepo(), box = boxRepo(), here = w.repoAt(w.cwd);
    if (/python3?\s+check\.py/.test(line) && box) seen.checked = box.at;
    if (lv().id === 'box') {
      if (!was.box && main?.sub) return once('open', '證物箱打開了。這些檔案是另一個 repo，只是放在這裡。');
      if (/^git submodule update/.test(line) && !r.out.length && !main?.sub) return once('noinit', '什麼都沒發生。這個 submodule 還沒登記過，update 會安靜地跳過它。');
      if (/^ls\b/.test(line) && !r.out.length && !main?.sub) return once('empty', '空的。東西沒有遺失，只是還沒抓下來。');
      if (/^git (log|show|status)/.test(line) && here === main && main && !main.sub && w.cwd.includes('/vendor/')) return once('outer', '小心：箱子還是空的，這裡沒有 noisebox 的 git。你看到的是外層報表專案的歷史。');
      if (main?.subMoved && was.at !== main.sub.at) return once('moved', '你換掉了箱子裡的版本，但主 repo 記的編號沒有變，所以 git status 會說 new commits。');
      return '';
    }
    if (lv().id === 'trace') {
      if (/^git log\b.*-S\s*["']?DEBUG/.test(line) && r.out.length) { seen.traced = true; return once('traced', '兩個 commit 動過 DEBUG。上面的比較新，用 git show 看哪一個是拿掉的。'); }
      if (/^git log --oneline$/.test(line)) return once('list', '四十幾個 commit，沒有一句提到 DEBUG。只看訊息是找不到的。');
      if (/^grep\b.*DEBUG/.test(line) && r.code) return once('grep', '現在的檔案裡沒有，但歷史裡有。');
      if (/--grep=.*debug/i.test(line) && !r.out.length) return once('msg', '--grep 找的是 commit 訊息，不是檔案內容。');
      return '';
    }
    if (lv().id === 'desk') {
      const last = w.log.at(-1);
      if (/overwritten by checkout/.test(r.out.join())) return once('blocked', 'git 擋下來了，不然你改到一半的 config.py 會被蓋掉。這個資料夾先別動。');
      if (/^git stash/.test(line)) return once('stash', 'stash 平常是個好辦法，但實驗還在這個資料夾裡跑，檔案不能換掉。');
      if (/^git clone/.test(line) && !r.code) return once('clone', '再 clone 一份也行，只是整份歷史又抓了一次，兩邊的 branch 也互不相通。試試從原本的 repo 開第二個資料夾。');
      if (/^git worktree add/.test(line) && r.code && /already used by/.test(r.out.join())) return once('taken', '同一個 branch 不能同時在兩個資料夾裡。');
      if (/^git worktree add/.test(line) && !r.code) return last.add === world.good ? once('desk', '多了一張桌子，原本的資料夾沒有動。過去看看。') : once('wrongdesk', '資料夾開好了，但它不是停在 v1.0。可以 remove 之後重開，或進去再切版本。');
      if (/check\.py/.test(line) && last?.check === world.good && last.linked) return once('ran', 'Wen 說得沒錯，v1.0 有雜訊。看完了，記得把臨時資料夾收掉。');
      if (/check\.py/.test(line) && last?.check && last.check !== world.good) return once('notold', '這是現在的版本，沒有雜訊。要跑的是 v1.0。');
      return '';
    }
    const b = box?.bisect;
    const m = /^\s*git bisect (good|bad)\s*$/.exec(line);
    if (m && was.checked && was.checked === was.at && was.at && (noiseScale(was.at.files) > 0) !== (m[1] === 'good')) {
      return `剛才 check.py 說 ${m[1] === 'good' ? 'FAIL' : 'PASS'}，你卻標成 ${m[1]}。標錯的話，後面會一路錯下去，可以用 git bisect reset 重來。`;
    }
    if (b?.found) return once('found' + b.found.sha, 'git 說這就是第一個壞掉的 commit。先用 git show 看它改了什麼，再提交。');
    if (b && was.marks < 2 && b.bad && b.good.length) return once('jump', 'git 已經跳到正中間的 commit 了。檢查它，再告訴 git 結果是 good 還是 bad。');
    if (/check\.py/.test(line) && r.code === 1 && !b) return once('bad', '現在這個版本確實沒有雜訊。問題是從哪一個 commit 開始的？');
    return '';
  }

  // ---------- 交答案 ----------
  function submit(raw) {
    const sha = String(raw || '').trim().toLowerCase(), p = play();
    let msg;
    if (lv().goals) { say('這一關不用交編號，把清單上的事做完就結案。'); bottom(); return; }
    if (!/^[0-9a-f]{4,40}$/.test(sha)) msg = '請貼 commit 編號，至少 4 碼，例如 1a2b3c4。';
    else {
      const v = lv().judge(sha, world);
      if (v.ok) { p.solved = true; p.moves = p.moves || p.cmds.length; msg = '沒錯，就是它。結案報告出來了，往下還有題目。'; } else msg = v.msg;
    }
    say(msg); save(); drawAnswer(msg); drawTabs(); drawScene(); bottom();
    if (p.solved) $('answer').scrollIntoView({ block: 'nearest' });
  }

  function quizItem(q, key, options, right, why) {
    const p = play(), got = p.picks[key] || [], done = got.includes(right);
    const box = el('div', { className: 'opts' });
    options.forEach((o, i) => box.append(el('button', { type: 'button', textContent: o, disabled: done, className: got.includes(i) ? (i === right ? 'yes' : 'no') : '',
      onclick: () => { p.picks[key] = [...new Set([...got, i])]; save(); drawAnswer(); } })));
    const d = el('div', { className: 'q' }, el('h3', { textContent: q }), box);
    if (done) d.append(el('p', { textContent: why })); else if (got.length) d.append(el('p', { textContent: '不是這個，再想想。' }));
    return d;
  }

  function drawAnswer(msg = '') {
    const l = lv(), p = play(), root = $('answer');
    root.replaceChildren();
    if (p.solved) {
      const c = el('div', { className: 'closed' }, el('div', { className: 'stamp', textContent: '結案' }), el('p', { textContent: typeof l.wrap === 'function' ? l.wrap(world, w) : l.wrap }));
      if (l.quiz) {
        c.append(el('h2', { textContent: l.quiz.title }));
        l.quiz.items.forEach((q, i) => c.append(quizItem(q.q, i, q.a, q.ok, q.why)));
      }
      const row = el('div', { className: 'row' }), next = LEVELS[LEVELS.indexOf(l) + 1];
      if (l.id === 'lineup') {
        const n = typed(p).filter(x => /check\.py/.test(x) && !/bisect run/.test(x)).length;
        c.append(el('p', { textContent: `${world.culprit.msg}（${world.target.name}）。你${n ? `手動執行了 ${n} 次 check.py` : '沒有手動執行 check.py'}，看了 ${p.hints} 個提示。` }));
        c.append(quizItem('為什麼這個改動會讓雜訊消失？先用 git show 看過再回答。', 'why', CULPRITS.map(x => x.why.split('，').slice(0, 2).join('，').replace(/。$/, '') + '。'), CULPRITS.indexOf(world.culprit), world.culprit.why));
        c.append(el('p', { textContent: '隔一週再來，換一個兇手，不看提示破案。做得到就代表你學會了。' }));
        row.append(el('button', { type: 'button', className: next ? 'ghost' : '', textContent: '換一個兇手再玩', onclick: () => { state.play.lineup = { ...blank(), round: (p.round + 1) % ROUNDS }; open('lineup'); } }));
      }
      if (next) row.prepend(el('button', { type: 'button', textContent: `下一關：${next.name}`, onclick: () => { open(next.id); scrollTo(0, 0); } }));
      else {
        const left = LEVELS.filter(x => !state.play[x.id]?.solved);
        if (left.length) row.append(el('button', { type: 'button', textContent: `還沒結案：${left[0].name}`, onclick: () => { open(left[0].id); scrollTo(0, 0); } }));
        else c.append(el('p', { textContent: '二十六關全部結案。過一週回到「四十個嫌疑人」，換一個兇手再抓一次。' }));
      }
      c.append(row);
      root.append(c); return;
    }
    const bad = l.trouble?.(world, w);
    if (bad) root.append(el('p', { className: 'bad', textContent: bad }));
    if (l.goals) root.append(el('h3', { textContent: '要做到的事' }), el('ul', { className: 'goals' }, ...l.goals(world, w).map(g => el('li', { className: g.done ? 'done' : '', textContent: g.text + (g.done ? '（完成）' : '') }))));
    const input = el('input', { id: 'sha', type: 'text', placeholder: 'commit 編號', autocomplete: 'off', spellcheck: false });
    input.setAttribute('autocapitalize', 'off'); input.setAttribute('aria-label', 'commit 編號');
    const f = el('form', {}, input, el('button', { textContent: '提交' }));
    f.onsubmit = e => { e.preventDefault(); submit(input.value); };
    const out = el('div', { className: 'say2', textContent: msg }); out.setAttribute('role', 'status');
    const hints = el('div', { id: 'hints' }), { hints: tips, tips: key } = part(), used = p[key] || 0;
    if (used) hints.append(el('ol', {}, ...tips.slice(0, used).map(h => el('li', { textContent: h }))));
    if (used < tips.length) hints.append(el('button', { type: 'button', className: 'ghost', textContent: used ? `再給一個提示（剩 ${tips.length - used} 個）` : '卡住了，給我提示', onclick: () => { p[key] = used + 1; save(); drawAnswer(); } }));
    if (!l.goals) root.append(el('h3', { textContent: '提交答案' }), f, out);
    root.append(hints);
  }

  function drawBrief() {
    const l = part();
    $('brief').replaceChildren(el('h2', { textContent: l.name }), el('p', { className: 'learn', textContent: `練習：${l.learn}` }), ...l.story.map(t => el('p', { textContent: t })), el('p', { className: 'task', textContent: l.task }));
  }
  function drawTabs() {
    const solved = id => !!state.play[id]?.solved, now = CHAPTERS.find(c => c.levels.includes(lv().id));
    const button = (text, on, go) => { const b = el('button', { type: 'button', textContent: text, onclick: go }); if (on) b.setAttribute('aria-current', 'true'); return b; };
    $('tabs').replaceChildren(
      el('div', { className: 'chapters' }, ...CHAPTERS.map(c => button(`${c.name}\u2002${c.levels.filter(solved).length}/${c.levels.length}`, c === now, () => { if (c !== now) open(c.levels.find(id => !solved(id)) || c.levels[0]); }))),
      el('div', { className: 'levels' }, ...now.levels.map(id => button(LEVELS.find(l => l.id === id).name + (solved(id) ? ' ✓' : ''), id === lv().id, () => open(id)))));
  }

  // ---------- 現場 ----------
  const HATS = {
    Zhe: 'M-13 -31h26M-8 -31v-9h16v9z', Wen: 'M-10 -32a10 10 0 0 1 20 0z', Ray: 'M-10 -32a10 9 0 0 1 20 0h7v3h-27z', Mina: 'M-10 -30q-2-14 10-14t10 14l3 12h-5v-10h-16v10h-5z', You: 'M-18 -27h36v4h-36zM-10 -27l2-12q8 4 16 0l2 12z',
  };
  const wave = (scale, x, y, wd, amp) => {
    let d = `M${x} ${y}`;
    for (let i = 1; i <= 40; i++) d += ` L${(x + wd * i / 40).toFixed(1)} ${(y + (scale > 0 ? Math.sin(i * 12.9898) * Math.cos(i * 4.1) * amp : 0)).toFixed(1)}`;
    return d;
  };

  const room = `<path d="M0 0h800v330H0z" fill="var(--red)"/><path d="M560 0 800 0V330H330z" fill="#fff" opacity=".09"/>
<path d="M0 262h800v68H0z" fill="#1d1216" opacity=".32"/>`;
  // 說明文字放在圖外面，手機上才不會跟著圖縮小
  const caption = (t, note = '') => `<p class="cap"><b>${t}</b>${note ? `<span>${note}</span>` : ''}</p>`;
  const tv = s => `<g><path d="M52 96h190a10 10 0 0 1 10 10v128a10 10 0 0 1-10 10H52a10 10 0 0 1-10-10V106a10 10 0 0 1 10-10z" fill="#1d1216"/><path d="M92 244h110l12 18H80z" fill="#120a0d"/><path d="M110 96 78 46M176 96l36-56" stroke="#1d1216" stroke-width="5" stroke-linecap="round"/>
<path d="M58 112h146v114H58z" fill="${s === null ? '#5b4048' : '#8be0f2'}"/><path d="M58 112h70l-50 114H58z" fill="#fff" opacity=".16"/>
<path d="${wave(s === null ? 0 : s, 62, 164, 138, 38)}" fill="none" stroke="#1d1216" stroke-width="4" stroke-linejoin="round"/>
<text x="131" y="217" text-anchor="middle" font-size="14" font-weight="700" fill="#1d1216">${s === null ? '尚未檢查' : `noise = ${s.toFixed(1)}`}</text><circle cx="228" cy="132" r="9" fill="#dd3b28"/><circle cx="228" cy="162" r="9" fill="#ffd9d0"/></g>`;
  const detective = (x, y, happy, glass = true) => `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="284" rx="78" ry="11" fill="#1d1216" opacity=".4"/>
<path d="M-62 284c-6-70 0-118 30-134h64c30 16 36 64 30 134z" fill="#33212a"/><path d="M0 150h32c30 16 36 64 30 134H18z" fill="#1d1216"/><path d="M-22 150 0 186l22-36z" fill="#fff"/><path d="M-5 166h10l5 50-10 14-10-14z" fill="#dd3b28"/>
<path d="M-30 92c0-34 60-34 60 0v26c0 38-60 38-60 0z" fill="#f3b28f"/><path d="M8 68c14 4 22 12 22 24v26c0 18-14 28-28 28 10-22 14-52 6-78z" fill="#d98c66"/>
<path d="M-66 84h132c-6 10-126 10-132 0z" fill="#1d1216"/><path d="M-38 84c0-46 14-52 38-44 24-8 38-2 38 44z" fill="#33212a"/><path d="M-38 74h76v10h-76z" fill="#dd3b28"/>
<circle cx="-13" cy="104" r="4" fill="#1d1216"/><circle cx="13" cy="104" r="4" fill="#1d1216"/><path d="M-9 ${happy ? 128 : 131}q9 ${happy ? 8 : -6} 18 0" fill="none" stroke="#1d1216" stroke-width="4" stroke-linecap="round"/>
${glass ? `<path d="M-50 196c-26 14-44 10-60-8" stroke="#33212a" stroke-width="24" fill="none" stroke-linecap="round"/><circle cx="-112" cy="182" r="12" fill="#f3b28f"/><path d="m-112 180-10-28" stroke="#1d1216" stroke-width="8" stroke-linecap="round"/><circle cx="-131" cy="126" r="28" fill="#8be0f2" fill-opacity=".45" stroke="#1d1216" stroke-width="7"/>` : ''}</g>`;

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const cut = (s, n) => (s.length > n ? s.slice(0, Math.max(1, n - 1)) + '…' : s);
  const sceneRepo = () => [w.repoAt(w.cwd)].find(r => /\/(visitor-log|visitor-count|noisebox)\.git$/.test(r?.url)) || w.repos.get(`${HOME}/visitor-log`) || w.repos.get(`${HOME}/noisebox`) || mainRepo()?.sub || null;

  // 線索板：每張卡是一個 commit，紅線接著上一個，紙條是 branch
  function boardScene() {
    const l = lv(), r = sceneRepo(), W = Math.max(320, $('scene').clientWidth), wide = W >= 700, bw = W - (wide ? 170 : 0) - 24;
    if (!r) return `${caption('還沒抓到專案')}<svg viewBox="0 0 800 240" role="img" aria-label="空的線索板">${room}</svg>`;
    const s = r.server, far = s && s.branches.main !== r.remote.main ? s.branches.main : null, pin = l.id === 'ship' && mainRepo();
    const lost = l.ghosts ? ancestorsOf(r.reflog.map(x => x.c)).filter(c => !reach(r).has(c)) : [];
    const every = ancestorsOf([...Object.values(r.branches), ...Object.values(r.remote), r.at, far, ...lost]);
    const cols = Math.max(4, Math.floor((bw - 20) / 66)), fit = l.id === 'history', need = Math.min(12, 1 + Math.max(...Object.values(r.branches).map(c => every.indexOf(c)))), list = every.slice(0, fit ? every.length : Math.max(cols, need)).reverse(), step = Math.min(92, (bw - 20) / list.length), tiny = step < 60;
    // 一條 branch 一排：main 在最上面
    const lane = new Map(); let lanes = 0;
    const tips = [r.branches.main, far, r.remote.main, ...Object.entries(r.branches).filter(([b]) => b !== 'main').map(x => x[1]), ...Object.values(r.remote), r.at, ...lost];
    for (const t of tips) { let used = false; for (let c = t; c && !lane.has(c) && list.includes(c); c = c.parent) { lane.set(c, lanes); used = true; } if (used) lanes++; }
    // 紙條
    const tags = new Map(), tag = (c, name, kind) => { if (c && lane.has(c)) tags.set(c, [...(tags.get(c) || []), { name, kind }]); };
    for (const [b, c] of Object.entries(r.branches)) tag(c, b, r.head.branch === b ? 'on' : '');
    if (!r.head.branch) tag(r.at, 'HEAD', 'on');
    for (const [b, c] of Object.entries(r.remote)) tag(c, `origin/${b}`, 'far');
    if (far) tag(far, '遠端的 main', 'dark');
    if (pin) { const at = sha => every.find(c => c.sha === sha), out = pin.server.branches.main.files[Git.SUB].gitlink; tag(at(out), '報表指向這裡', 'dark'); if (pin.pin !== out) tag(at(pin.pin), '你的報表', 'dark'); }
    const X = c => 22 + (list.indexOf(c) + .5) * step, rows = Array.from({ length: lanes }, () => []), flags = [];
    for (const c of list) for (const t of tags.get(c) || []) {
      const wd = [...t.name].reduce((n, ch) => n + (ch.charCodeAt(0) > 255 ? 13 : 7.9), 14), x = Math.max(16, Math.min(X(c) - wd / 2, bw - wd + 4)), L = rows[lane.get(c)];
      let k = 0; while (L[k]?.some(([a, b]) => x < b + 4 && x + wd > a - 4)) k++;
      (L[k] ||= []).push([x, x + wd]); flags.push({ ...t, x, wd, k, c });
    }
    const top = []; let y = 26; rows.forEach((L, i) => { top[i] = y + L.length * 25 + 6; y = top[i] + (tiny ? 44 : 66); });
    const H = Math.max(y + 18, wide ? 300 : 200), shift = (H - y - 18) / 2, Y = c => top[lane.get(c)] + shift + 20;
    const slip = world.slip, marked = c => l.id !== 'history' || !seen.narrow && !play().solved || c.parent?.files['hours.md'] !== c.files['hours.md'];
    const ghost = c => lost.includes(c) || c === far && !r.shared.objects.has(c.sha);
    const strings = list.flatMap(c => c.parents.map(p => {
      const a = list.includes(p) ? [X(p), Y(p)] : [14, Y(c)], b = [X(c), Y(c)], sag = a[1] === b[1] ? 9 : 0;
      return `<path d="M${a[0].toFixed(1)} ${a[1].toFixed(1)}Q${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2 + sag).toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}" fill="none" stroke="#a3271a" stroke-width="3.5" ${ghost(c) ? 'stroke-dasharray="6 6" opacity=".6"' : ''}/>`;
    })).join('');
    const cw = tiny ? Math.max(18, step - 6) : 44, ch = tiny ? 30 : 40;
    const cards = list.map(c => {
      const now = c === r.at, hit = play().solved && c === slip, dim = ghost(c) || !marked(c);
      return `<g transform="translate(${X(c).toFixed(1)} ${Y(c).toFixed(1)})" ${dim ? 'opacity=".45"' : ''}><title>${esc(`${short(c.sha)} ${c.name}：${c.subject}`)}</title><path d="M${3 - cw / 2} ${4 - ch / 2}h${cw}v${ch}h-${cw}z" fill="#1d1216" opacity=".28"/><path d="M${-cw / 2} ${-ch / 2}h${cw}v${ch}h-${cw}z" fill="${hit ? '#ffd9d0' : now ? '#8be0f2' : '#fff'}"/>
<g transform="translate(0 ${tiny ? 14 : 19}) scale(${tiny ? .62 : .86})" fill="#1d1216"><circle cy="-15" r="12"/><path d="${HATS[c.name] || HATS.You}"/><path d="M-13 3q13-10 26 0z"/><circle cx="-4" cy="-16" r="1.9" fill="#fff"/><circle cx="4" cy="-16" r="1.9" fill="#fff"/></g><circle cy="${-ch / 2 + 1}" r="4.5" fill="#dd3b28"/><circle cx="-1.4" cy="${-ch / 2 - .5}" r="1.4" fill="#fff"/>
${tiny ? '' : `<text y="${ch / 2 + 16}" text-anchor="middle" font-size="13" font-weight="700" fill="#33180d" stroke="#d79a63" stroke-width="5" paint-order="stroke">${short(c.sha)}</text>`}</g>`;
    }).join('');
    const paint = { on: ['#8be0f2', '#1d1216'], far: ['#fff', '#1d1216'], dark: ['#1d1216', '#fff'], '': ['#ffd9d0', '#1d1216'] };
    const papers = flags.map(t => { const ty = Y(t.c) - ch / 2 - 12 - (t.k + 1) * 25 + 6, [bg, fg] = paint[t.kind]; return `<path d="M${t.x} ${ty}h${t.wd}v21h-${t.wd}z" fill="${bg}"/><text x="${t.x + t.wd / 2}" y="${ty + 15.5}" text-anchor="middle" font-size="13" font-weight="700" fill="${fg}">${esc(t.name)}</text>`; }).join('');
    const conflict = Object.keys(r.conflicts).length, label = conflict ? '兩個版本對不起來' : r.op ? '做到一半，還沒結束' : lost.length ? `${lost.length} 個 commit 沒有標籤指著` : l.id === 'history' ? (play().solved ? '找到了' : seen.narrow ? '只剩三個動過 hours.md' : `${list.length} 個 commit`) : r.head.branch ? `你在 ${r.head.branch}` : '你不在任何 branch 上';
    const info = conflict ? `還沒解決：${Object.keys(r.conflicts).join('、')}` : r.at ? `藍色是你現在的位置：${cut(r.at.subject, 40)}` : '';
    const floor = `<path d="M0 0h${W}v${H + 24}H0z" fill="var(--red)"/><path d="M${W * .7} 0H${W}V${H + 24}H${W * .42}z" fill="#fff" opacity=".09"/>`;
    return `${caption(esc(label), esc(info))}<svg viewBox="0 0 ${W} ${H + 24}" role="img" aria-label="${esc(label)}">${floor}
<path d="M10 16h${bw + 4}v${H}h-${bw + 4}z" fill="#1d1216" opacity=".35"/><path d="M6 8h${bw + 4}v${H}h-${bw + 4}z" fill="#6b3a22"/><path d="M6 8h${bw + 4}v5h-${bw + 4}z" fill="#a86d3e"/><path d="M14 16h${bw - 12}v${H - 16}h-${bw - 12}z" fill="#d79a63"/><path d="M14 16h${bw - 12}L14 ${H * .7}z" fill="#efb982" opacity=".45"/>
<g transform="translate(0 6)" font-family="var(--mono)">${strings}${cards}${papers}</g>${wide ? detective(W - 76, H + 24 - 300, play().solved, false) : ''}</svg>`;
  }
  const ancestorsOf = tips => walk(tips.filter(Boolean));
  const reach = r => new Set(ancestorsOf([...Object.values(r.branches), ...Object.values(r.remote), r.at]));

  // 桌面、暫存區、檔案櫃：檔案現在在哪一區
  function traysScene() {
    const r = sceneRepo(), W = Math.max(320, $('scene').clientWidth), wide = W >= 700, area = W - (wide ? 170 : 0), z = area / 3, H = wide ? 300 : 236, pad = wide ? 18 : 7, inner = z - pad * 2, base = H - 40;
    const chars = Math.floor((inner - 14) / 7.9), base_ = f => (f.endsWith('/') ? f : f.split('/').pop()), name = f => esc(cut(base_(f), chars));
    const work = r.work, kinds = [...Object.keys(r.conflicts).map(f => [f, 'clash']), ...r.unstaged.map(f => [f, work[f] === undefined ? 'gone' : 'edit']), ...r.untracked.map(f => [f, 'new']),
      ...new Set(Object.keys(r.files).filter(f => !(f in r.index) && Git.ignored(r.rules, f)).map(f => Git.ignored(r.rules, f)))].map(x => (Array.isArray(x) ? x : [x, 'skip']));
    const staged = r.staged.map(f => [f, r.index[f] === undefined ? 'gone' : f in r.tree ? 'edit' : 'new']);
    const tint = { edit: '#ffd9d0', new: '#fff', gone: '#e9c5bd', clash: '#8be0f2', skip: '#5b4048' };
    const max = wide ? 5 : 4, sheets = (x, list, floorY) => {
      const some = list.length > max ? [...list.slice(0, max - 1), [`還有 ${list.length - max + 1} 個`, 'new']] : list;
      return some.map(([f, k], i) => { const y = floorY - (some.length - i) * 34; return `<g transform="translate(${x + (i % 2 ? 2 : -2)} ${y}) rotate(${i % 2 ? .8 : -1} ${inner / 2} 15)"><path d="M3 4h${inner}v30H3z" fill="#1d1216" opacity=".3"/><path d="M0 0h${inner - 9}l9 9v21H0z" fill="${tint[k]}"/><path d="M${inner - 9} 0v9h9z" fill="#1d1216" opacity=".25"/><text x="7" y="20" font-size="13" font-weight="700" fill="${k === 'skip' ? '#fff' : '#1d1216'}" ${k === 'gone' ? 'text-decoration="line-through"' : ''}>${name(f)}</text></g>`; }).join('');
    };
    const title = (i, t) => `<text x="${i * z + z / 2}" y="30" text-anchor="middle" font-size="${wide ? 18 : 15}" font-weight="900" fill="#fff" font-family="Noto Sans TC, sans-serif">${t}</text>`;
    const idle = (i, t, y) => `<text x="${i * z + z / 2}" y="${y}" text-anchor="middle" font-size="13" font-weight="700" fill="#fff" font-family="Noto Sans TC, sans-serif">${t}</text>`;
    const desk = `<path d="M${pad + 6} ${base}h12v34h-12zM${z - pad - 18} ${base}h12v34h-12z" fill="#6b3a22"/><path d="M${pad - 5} ${base - 10}h${inner + 10}v14h-${inner + 10}z" fill="#d79a63"/><path d="M${pad - 5} ${base - 10}h${inner + 10}v4h-${inner + 10}z" fill="#efb982"/>${r.stash.length ? `<path d="M${z / 2 - 46} ${base + 4}h92v26h-92z" fill="#a86d3e"/><text x="${z / 2}" y="${base + 22}" text-anchor="middle" font-size="13" font-weight="700" fill="#fff" font-family="Noto Sans TC, sans-serif">抽屜 ${r.stash.length} 份</text>` : ''}`;
    const fx = z + pad - 3, fw = inner + 6, folder = `<path d="M${fx} 56h${fw * .4}l10 12h${fw * .6 - 10}V${base + 10}H${fx}z" fill="#a86d3e"/><path d="M${fx} 72h${fw}V${base + 10}H${fx}z" fill="#efb982"/><path d="M${fx} ${base - 4}h${fw}v14h-${fw}z" fill="#d79a63"/>`;
    const line = r.at ? ancestors(r.at).slice(0, wide ? 5 : 4) : [], fresh = c => !r.remote.main || !isAncestor(c, r.remote.main), cx = 2 * z + pad - 3, dh = (base + 24 - 52) / Math.max(4, line.length);
    const cabinet = `<path d="M${cx + 5} 52h${fw}V${base + 30}h-${fw}z" fill="#1d1216" opacity=".35"/><path d="M${cx} 46h${fw}V${base + 24}h-${fw}z" fill="#33212a"/><path d="M${cx} 46h${fw}v5h-${fw}z" fill="#5b4048"/>${line.map((c, i) => `<g transform="translate(${cx + 5} ${54 + i * dh})"><title>${esc(`${short(c.sha)} ${c.name}：${c.subject}`)}</title><path d="M0 0h${fw - 10}v${dh - 6}H0z" fill="${fresh(c) ? '#8be0f2' : '#ffd9d0'}"/><text x="6" y="${dh / 2 + 2}" font-size="13" font-weight="700" fill="#1d1216">${esc(cut(c.subject, Math.floor((fw - 22) / 7.9)))}</text></g>`).join('')}`;
    const busy = kinds.filter(k => k[1] !== 'skip').length, label = Object.keys(r.conflicts).length ? '兩個版本對不起來' : staged.length ? `選好 ${staged.length} 個檔案，還沒記下來` : busy ? '桌上有還沒記的東西' : r.stash.length ? '收進抽屜了，桌面是乾淨的' : '都記下來了';
    return `${caption(label, '粉紅是改過的，白色是新檔案，藍色是還沒推上去的 commit')}<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}"><path d="M0 0h${W}v${H}H0z" fill="var(--red)"/><path d="M${W * .7} 0H${W}V${H}H${W * .42}z" fill="#fff" opacity=".09"/><path d="M0 ${base + 14}h${W}v${H}H0z" fill="#1d1216" opacity=".32"/>
${title(0, '資料夾')}${title(1, '暫存區')}${title(2, '歷史')}<g font-family="var(--mono)">${desk}${sheets(pad, kinds, base - 12)}${folder}${sheets(z + pad, staged, base - 6)}${cabinet}</g>${kinds.length ? '' : idle(0, '沒有未記的修改', base - 30)}${staged.length ? '' : `<g style="--x:0">${idle(1, '空的', base - 60).replace('fill="#fff"', 'fill="#6b3a22"')}</g>`}${wide ? detective(W - 76, H - 300, play().solved, false) : ''}</svg>`;
  }

  // 消失的那一行：noise.py 的現在，以及一整排歷史
  function traceScene() {
    const list = world.box.slice(0, world.box.indexOf(world.pinned) + 1), on = list.indexOf(world.switchOn), off = list.indexOf(world.switchOff);
    const solved = play().solved, known = seen.traced || solved, label = solved ? 'Ray 說的是真的' : known ? '有兩個版本動過它' : '這裡少了一行';
    const code = [['def noise_scale():', 0], ['', 1], ['scale = ...', 16], ['return scale', 16]];
    const page = `<path d="M50 62h250l34 34v170H50z" fill="#fff"/><path d="M300 62v34h34z" fill="#e9c5bd"/><text x="68" y="90" font-size="17" font-weight="700" fill="#b52d1d">noise.py</text>
${code.map(([t, dx], i) => (dx === 1 ? `<path d="M80 ${102 + i * 34}h200v28H80z" fill="${known ? '#8be0f2' : 'none'}" stroke="#b52d1d" stroke-width="3" stroke-dasharray="7 6"/><text x="180" y="${122 + i * 34}" text-anchor="middle" font-size="16" font-weight="700" fill="#1d1216">${known ? 'DEBUG = False' : 'DEBUG ?'}</text>` : `<text x="${68 + dx}" y="${122 + i * 34}" font-size="16" fill="#1d1216">${t}</text>`)).join('')}`;
    const step = 700 / list.length, bar = list.map((c, i) => {
      const inside = known && i >= on && i < off;
      return `<path d="M${(50 + i * step).toFixed(1)} ${inside ? 280 : 288}h${(step - 4).toFixed(1)}v${inside ? 38 : 30}h-${(step - 4).toFixed(1)}z" fill="${inside ? '#8be0f2' : '#1d1216'}"/>`;
    }).join('');
    return `${caption(label, known ? '藍色這段期間，DEBUG 開關還在' : '每一格是一個 commit，左邊最舊')}<svg class="box" viewBox="0 30 800 300" role="img" aria-label="${label}">${room}<g font-family="var(--mono)"><path d="M62 74h250l34 34v170H62z" fill="#1d1216" opacity=".35"/>${page}</g>
${bar}${detective(690, 0, known)}</svg>`;
  }

  // 兩個現場：每個 worktree 一張桌子
  function deskScene() {
    const main = w.repos.get(`${HOME}/noisebox`), trees = main.shared.trees, solved = play().solved;
    const second = trees.find(t => t.linked && t.path === w.cwd) || trees.find(t => t.linked);
    const last = t => w.log.filter(e => e.check && e.path === t.path).at(-1);
    const name = t => t.head.branch || Object.keys(t.tags).find(k => t.tags[k] === t.at) || short(t.at.sha);
    const desk = (x, t, busy) => {
      const c = t && last(t), here = t && w.repoAt(w.cwd) === t;
      if (!t) return `<g transform="translate(${x} 0)"><path d="M30 104h170v112H30zM0 230h230v18H0z" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="9 8" opacity=".75"/><text x="115" y="166" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">${solved ? '已經收掉' : '還沒有第二張桌子'}</text></g>`;
      return `<g transform="translate(${x} 0)"><ellipse cx="115" cy="292" rx="128" ry="10" fill="#1d1216" opacity=".4"/><path d="M8 246h14v46H8zM208 246h14v46h-14z" fill="#6b3a22"/><path d="M-8 230h246v18H-8z" fill="#d79a63"/><path d="M-8 230h246v6H-8z" fill="#efb982"/>
<path d="M100 214h30v16h-30z" fill="#120a0d"/><path d="M36 92h158a8 8 0 0 1 8 8v108a8 8 0 0 1-8 8H36a8 8 0 0 1-8-8V100a8 8 0 0 1 8-8z" fill="${here ? '#fff' : '#1d1216'}"/><path d="M38 102h154v104H38z" fill="${c ? '#8be0f2' : '#ffd9d0'}"/>
<g font-family="var(--mono)" fill="#1d1216"><text x="50" y="126" font-size="16" font-weight="700">${t.path.split('/').pop().slice(0, 13).replace(/[<&]/g, '')}</text><text x="50" y="146" font-size="14">${name(t).slice(0, 15).replace(/[<&]/g, '')}</text></g>
<path d="${wave(c ? c.scale : 0, 50, 168, 130, 14)}" fill="none" stroke="#1d1216" stroke-width="3"/><text x="50" y="198" font-size="13" font-weight="700" fill="#1d1216">${c ? `noise = ${c.scale.toFixed(1)}` : '尚未檢查'}</text>
${busy ? '<path d="M50 60h128v24H50z" fill="#fff"/><path d="M50 60h84v24H50z" fill="#ffd9d0"/><text x="114" y="77" text-anchor="middle" font-size="13" font-weight="700" fill="#1d1216">實驗執行中</text><path d="M206 206h22v24h-22z" fill="#fff"/><path d="M228 211q12 0 10 8t-10 6" fill="none" stroke="#fff" stroke-width="4"/>' : ''}</g>`;
    };
    const label = second ? '兩張桌子，同一個 repo' : solved ? '桌子收好了，實驗還在跑' : '這張桌子不能動';
    return `${caption(label)}<svg class="box" viewBox="0 30 800 300" role="img" aria-label="${label}">${room}${desk(40, main, true)}${desk(320, second, false)}${detective(700, 0, !!second || solved)}</svg>`;
  }

  function boxScene() {
    const main = mainRepo(), full = !!main?.sub, solved = play().solved;
    const label = !main ? '還沒抓專案' : full ? '證物已到手' : '箱子是空的';
    const paper = (x, y, r, name, c) => `<g transform="translate(${x} ${full ? y : 235}) rotate(${r})" opacity="${full ? 1 : 0}"><path d="M0 0h74l14 14v96H0z" fill="${c}"/><path d="M74 0v14h14z" fill="#1d1216" opacity=".25"/><path d="M10 34h56M10 46h64M10 58h48" stroke="#1d1216" stroke-width="4" opacity=".35"/><text x="9" y="22" font-size="13" font-weight="700" fill="#1d1216">${name}</text></g>`;
    const s = w.noise;
    return `${caption(label)}<svg class="box" viewBox="0 30 800 300" role="img" aria-label="${label}">
${room}
${tv(s)}

<ellipse cx="420" cy="282" rx="150" ry="13" fill="#1d1216" opacity=".4"/>
<path d="M310 158h216l-22 28H332z" fill="#6b3a22"/>
${paper(334, 78, -8, 'noise.py', '#fff')}${paper(400, 58, 3, 'config.py', '#ffd9d0')}${paper(452, 88, 12, 'check.py', '#fff')}
<path d="M310 158h176v122H310z" fill="#d79a63"/><path d="M486 158h40v106l-40 16z" fill="#a86d3e"/><path d="M310 158h176v10H310z" fill="#efb982"/>
<path d="M310 158l-34 30h-18l34-30zM526 158l32 24h18l-32-24z" fill="#efb982"/>
<text x="398" y="212" text-anchor="middle" font-size="19" font-weight="700" fill="#1d1216" font-family="var(--mono)">noisebox</text>
<path d="M340 228h116v34H340z" fill="#fff"/><circle cx="350" cy="245" r="4" fill="#d79a63"/><text x="402" y="250" text-anchor="middle" font-size="15" font-weight="700" fill="#1d1216" font-family="var(--mono)">${solved ? short(world.pinned.sha) : '編號 ?'}</text>
${detective(668, 0, full)}

</svg>`;
  }

  // 公告欄：每張紙是一個 issue 或 PR，紅線把 PR 接到它要解決的 issue
  function hubScene() {
    const s = Object.values(w.remotes).find(r => r.hub), r = w.repoAt(w.cwd), W = Math.max(320, $('scene').clientWidth), wide = W >= 700, bw = W - (wide ? 170 : 0) - 12;
    const all = [...s.hub.items].sort((a, b) => b.n - a.n), list = all.slice(0, 4), row = 66, H = Math.max(wide ? 276 : 0, list.length * row + 34), x = 24, cw = bw - 54, chars = Math.floor((cw - 74) / 8.5);
    const long = (t, n) => { let k = 0, out = ''; for (const ch of t) { k += ch.charCodeAt(0) > 255 ? 1.7 : 1; if (k > n) return `${out}…`; out += ch; } return out; };
    const Y = i => 30 + i * row, who = { you: 'You', wen: 'Wen', ray: 'Ray', mina: 'Mina', zhe: 'Zhe' }, state = { OPEN: '開著', CLOSED: '已關閉', MERGED: '已合併' };
    const cards = list.map((it, i) => {
      const pr = it.kind === 'pr', run = pr && Gh.lastRun(s, it), votes = pr ? [...Gh.verdicts(it)].filter(v => v[1] !== 'DISMISSED').map(([by, v]) => `${by === 'you' ? '你' : `${who[by]} `}${v === 'APPROVED' ? '核准' : '要求修改'}`) : [];
      const facts = [pr ? 'PR' : 'issue', state[it.state], ...(it.state === 'OPEN' && run ? [run.ok ? '檢查通過' : '檢查沒過'] : []), ...votes, ...(!votes.length && it.comments.length ? [`${it.comments.length} 則留言`] : [])].join('・');
      const here = pr && it.state === 'OPEN' && r?.head.branch === it.head, open = it.state === 'OPEN', fill = !open ? '#e9c5bd' : here ? '#8be0f2' : '#fff';
      return `<g transform="translate(${x} ${Y(i)})"><title>${esc(`#${it.n} ${it.title}`)}</title><path d="M4 5h${cw}v52H4z" fill="#1d1216" opacity=".28"/><path d="M0 0h${cw}v52H0z" fill="${fill}"/><path d="M0 0h44v52H0z" fill="${run && open && !run.ok ? '#dd3b28' : '#1d1216'}"/>
<g transform="translate(22 40) scale(.86)" fill="#fff"><circle cy="-15" r="12"/><path d="${HATS[who[it.by]]}"/><path d="M-13 3q13-10 26 0z"/><circle cx="-4" cy="-16" r="1.9" fill="#1d1216"/><circle cx="4" cy="-16" r="1.9" fill="#1d1216"/></g>
<text x="54" y="22" font-size="14" font-weight="700" fill="#1d1216" font-family="var(--mono)">${esc(long(`#${it.n} ${it.title}`, chars))}</text><text x="54" y="42" font-size="13" fill="#1d1216" font-family="Noto Sans TC, sans-serif">${esc(facts)}</text><circle cx="${cw - 8}" cy="8" r="4.5" fill="#dd3b28"/></g>`;
    }).join('');
    const strings = list.flatMap((it, i) => (it.kind === 'pr' ? Gh.closes(it) : []).map(n => list.findIndex(x => x.n === n)).filter(j => j >= 0).map(j => { const a = Y(i) + 26, b = Y(j) + 26, px = x + cw - 2; return `<path d="M${px} ${a}Q${px + 34} ${(a + b) / 2} ${px} ${b}" fill="none" stroke="#a3271a" stroke-width="3.5"/>`; })).join('');
    const prs = all.filter(i => i.kind === 'pr' && i.state === 'OPEN').length, issues = all.filter(i => i.kind === 'issue' && i.state === 'OPEN').length, label = `${issues} 個 issue、${prs} 個 PR 開著`, info = r?.head.branch ? `你在 ${r.head.branch}` : r ? '你不在任何 branch 上' : '';
    return `${caption(label, esc(info))}<svg viewBox="0 0 ${W} ${H + 24}" role="img" aria-label="${label}"><path d="M0 0h${W}v${H + 24}H0z" fill="var(--red)"/><path d="M${W * .7} 0H${W}V${H + 24}H${W * .42}z" fill="#fff" opacity=".09"/>
<path d="M10 16h${bw - 8}v${H}h-${bw - 8}z" fill="#1d1216" opacity=".35"/><path d="M6 8h${bw - 8}v${H}h-${bw - 8}z" fill="#6b3a22"/><path d="M14 16h${bw - 24}v${H - 16}h-${bw - 24}z" fill="#d79a63"/><path d="M14 16h${bw - 24}L14 ${H * .7}z" fill="#efb982" opacity=".45"/>${cards}${strings}${list.length ? '' : `<text x="${bw / 2}" y="${H / 2 + 12}" text-anchor="middle" font-size="15" font-weight="700" fill="#33180d" font-family="Noto Sans TC, sans-serif">還沒有 issue 或 PR</text>`}${wide ? detective(W - 76, H + 24 - 300, play().solved, false) : ''}</svg>`;
  }

  function lineupScene() {
    const list = world.suspects, box = boxRepo(), b = box?.bisect, W = Math.max(320, $('scene').clientWidth);
    const cols = W >= 620 ? 20 : 10, rows = list.length / cols, cw = W / cols, k = Math.min(1.15, cw / 34), small = W < 620, rh = small ? 72 * k : 92 * k + 8, top = 52, H = top + (rows - 1) * rh + 92 * k + 14;
    const idx = c => list.indexOf(c);
    let lo = -1, hi = list.length - 1;
    if (b) { lo = Math.max(-1, ...b.good.map(idx)); if (b.bad && idx(b.bad) >= 0) hi = idx(b.bad); }
    const both = b && b.bad && b.good.length, here = box ? idx(box.at) : -1, caught = play().solved ? idx(world.target) : -1;
    const left = both ? Math.max(1, hi - lo) : list.length;
    const label = caught >= 0 ? `抓到第 ${caught + 1} 個了` : b?.found ? '只剩一個' : `剩 ${left} 個嫌疑人`;
    const bars = Array.from({ length: Math.ceil(H / 26) }, (_, i) => `<path d="M0 ${i * 26}h${W}" stroke="#fff" opacity=".13"/>`).join('');
    const figs = list.map((c, i) => {
      const x = (i % cols + .5) * cw, y = top + Math.floor(i / cols) * rh + 50 * k;
      const out = caught >= 0 ? i !== caught : both && (i <= lo || i > hi), now = i === here && caught < 0;
      const fill = i === caught ? '#fff' : now ? '#8be0f2' : '#1d1216', eye = fill === '#1d1216' ? '#fff' : '#1d1216';
      return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(3)})" opacity="${out && !now ? .2 : 1}">${now || i === caught ? '<path d="M-17 -52h34v92h-34z" fill="#fff" opacity=".22"/>' : ''}<path d="M-15 38c-1-28 1-36 9-39h12c8 3 10 11 9 39z" fill="${fill}"/><circle cy="-15" r="12" fill="${fill}"/><path d="${HATS[c.name]}" fill="${fill}"/><circle cx="-4" cy="-16" r="1.9" fill="${eye}"/><circle cx="4" cy="-16" r="1.9" fill="${eye}"/></g>`;
    }).join('');
    const tip = here >= 0 && caught < 0 ? `${small ? '藍色：現在' : '藍色：你現在看的版本'}（第 ${here + 1} 個）` : caught >= 0 ? world.culprit.msg : '左上最舊，右下最新';
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}。${tip}"><path d="M0 0h${W}v${H}H0z" fill="var(--red)"/>${bars}<text x="16" y="34" font-size="${small ? 19 : 22}" font-weight="900" fill="#fff">${label}</text><text x="${W - 16}" y="33" text-anchor="end" font-size="${small ? 13 : 15}" fill="#fff">${tip}</text>${figs}</svg>`;
  }
  function drawScene() { $('scene').innerHTML = { trays: traysScene, board: boardScene, trace: traceScene, desk: deskScene, lineup: lineupScene, box: boxScene, hub: hubScene }[lv().scene || lv().id](); }

  // ---------- 流程 ----------
  const bottom = () => { $('screen').scrollTop = $('screen').scrollHeight; };
  function refresh() { asking(); $('prompt').textContent = w.pending?.keys ? '回答' : `${place().split('/').pop()} $`; drawScene(); bottom(); }

  function open(id) {
    state.level = id;
    const l = lv(), p = play();
    const first = !p.v;
    editing = null; $('term').classList.remove('editing');
    ({ world, w } = begin(l, p.round, first)); seen = {}; asked = '';
    $('screen').replaceChildren();
    say(l === LEVELS[0] ? '下面這一列是輸入指令的地方，不知道能用什麼就輸入 help。第一步已經幫你填好，按 Enter 就行。' : '第一步已經幫你填好，按 Enter 就行。');
    w.news.splice(0).forEach(say);
    p.cmds.forEach(replay);
    hist = typed(p).length;
    $('cmd').value = p.cmds.length ? '' : first && l.firstSetup ? 'cd vendor/noisebox' : l.start;
    drawTabs(); drawBrief(); drawAnswer(); refresh(); save();
    if (w.pending) openEditor(w.pending);
  }

  // 做一步，然後更新畫面與存檔
  function act(step) {
    const p = play(), was = p.solved, late = !!world.later;
    step(); if (!late && world.later && lv().later) { drawBrief(); $('cmd').value = lv().later.start; } hist = typed(p).length; save(); refresh();
    if (lv().goals) { drawAnswer(); drawTabs(); if (p.solved && !was) $('answer').scrollIntoView({ block: 'nearest' }); }
  }

  function enter() {
    const line = $('cmd').value.trim();
    if (w.pending?.keys) { reply(line); return; }
    if (!line) return;
    $('cmd').value = '';
    act(() => { play().cmds.push(line); run(line); });
  }
  function recall(step) {
    const c = typed(play());
    hist = Math.max(0, Math.min(c.length, hist + step));
    $('cmd').value = c[hist] || '';
  }
  function tab() {
    if (w.pending?.keys) return;
    const r = w.complete($('cmd').value);
    $('cmd').value = r.text;
    if (r.list.length) { print(r.list.join('  ')); bottom(); }
  }

  $('editor').onsubmit = e => { e.preventDefault(); const f = editing, text = $('etext').value; if (f) closeEditor(f.done ? { answer: text } : { edit: f.path, text }); };
  $('ecancel').onclick = () => closeEditor(editing?.done ? { cancel: true } : null);
  $('etext').onkeydown = e => {
    if (e.isComposing) return;
    if (e.key === 'Escape') { e.preventDefault(); $('ecancel').click(); }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); $('editor').requestSubmit(); }
  };
  $('line').onsubmit = e => { e.preventDefault(); enter(); };
  $('cmd').onkeydown = e => {
    if (e.isComposing) return;
    if (e.key === 'Tab' && !e.shiftKey && $('cmd').value) { e.preventDefault(); tab(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); recall(-1); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); recall(1); }
  };
  $('screen').onclick = e => {
    if (e.target.className !== 'sha') { if (!String(getSelection())) $('cmd').focus({ preventScroll: true }); return; }
    const c = $('cmd'); c.value += (c.value && !c.value.endsWith(' ') ? ' ' : '') + e.target.textContent; c.focus({ preventScroll: true });
  };
  $('screen').onkeydown = e => { if (e.target.className === 'sha' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.target.click(); } };
  let sure = 0;
  $('keys').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    const k = b.dataset.k;
    if (k === 'reset') {
      if (Date.now() - sure > 3000) { sure = Date.now(); b.textContent = '再按一次就重來'; setTimeout(() => { b.textContent = '重來這一關'; }, 3000); return; }
      sure = 0; b.textContent = '重來這一關';
      state.play[lv().id] = { ...blank(), round: play().round }; open(lv().id); return;
    }
    if (k === 'tab') tab(); else if (k === 'up') recall(-1); else if (k === 'down') recall(1);
    else { $('cmd').value = 'help'; enter(); }
    $('cmd').focus({ preventScroll: true });
  };
  let width = 0;
  const ro = new ResizeObserver(() => { const n = $('scene').clientWidth; if (w && n !== width) { width = n; drawScene(); } });
  ro.observe($('scene'));

  const start = data => {
    let s = usable(data) ? data : null;
    if (!s) try { s = JSON.parse(localStorage.getItem(KEY)); } catch { /* 沒有存檔 */ }
    if (usable(s)) state = s;
    open(state.level);
  };
  if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start(window.claude?.hot?.data);
}
