// 畫面、存檔與旁白。遊戲狀態 = 輸入過的指令，重新整理時整串重播。
{
  const { build, LEVELS, CULPRITS, ROUNDS, short } = Story;
  const { World, HOME, noiseScale } = Shell;
  const $ = id => document.getElementById(id);
  const KEY = 'git-detective-v1';
  const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

  const blank = () => ({ cmds: [], hints: 0, solved: false, picks: {}, round: 0 });
  let state = { level: 'box', play: {} };
  let world, w, seen, hist = 0;
  const lv = () => LEVELS.find(l => l.id === state.level) || LEVELS[0];
  const play = () => (state.play[lv().id] ||= blank());

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* 無痕模式：只是不記進度 */ }
    window.claude?.hot?.snapshot?.(() => state);
  }
  const usable = s => s && typeof s === 'object' && s.play && LEVELS.some(l => l.id === s.level);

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
    if (cls !== 'say') for (const m of text.matchAll(/\b[0-9a-f]{7,40}\b/g)) {
      if (!/\d/.test(m[0]) && m[0].length < 40) continue;
      d.append(text.slice(last, m.index), shaLink(m[0]));
      last = m.index + m[0].length;
    }
    d.append(text.slice(last));
    $('screen').append(d);
  }
  const say = text => print(text, 'say');
  const place = () => w.cwd.replace(HOME, '~');

  function run(line, { silent = false } = {}) {
    const sub = /^\s*submit\b\s*(\S*)/.exec(line);
    const p = el('div', { className: 'in' }, el('span', { textContent: `${place()} $ ` }), line);
    $('screen').append(p);
    if (sub) { w.history.push(line); if (silent) return; submit(sub[1]); return; }
    const before = snapshot(), r = w.run(line);
    if (/(^|[;&|]\s*)clear\s*$/.test(line)) $('screen').replaceChildren();
    const isDiff = r.out.some(l => l.startsWith('diff --git') || l.startsWith('@@ '));
    for (const l of r.out) print(l, !isDiff ? '' : /^\+/.test(l) ? 'add' : /^-/.test(l) ? 'del' : /^@@/.test(l) ? 'hunk' : '');
    const note = narrate(line, r, before);
    if (note) say(note);
  }

  // ---------- 旁白：每句只說一次 ----------
  const mainRepo = () => w.repos.get(`${HOME}/dp-report`) || [...w.repos.values()].find(r => r.url.includes('dp-report'));
  const boxRepo = () => mainRepo()?.sub || [...w.repos.values()].find(r => r.url.includes('noisebox')) || null;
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
      const c = el('div', { className: 'closed' }, el('div', { className: 'stamp', textContent: '結案' }), el('p', { textContent: l.wrap }));
      if (l.id === 'box') {
        c.append(el('h2', { textContent: l.quiz.title }));
        l.quiz.items.forEach((q, i) => c.append(quizItem(q.q, i, q.a, q.ok, q.why)));
        c.append(el('div', { className: 'row' }, el('button', { type: 'button', textContent: '下一關：四十個嫌疑人', onclick: () => open('lineup') })));
      } else {
        const n = p.cmds.filter(x => /check\.py/.test(x) && !/bisect run/.test(x)).length;
        c.append(el('p', { textContent: `${world.culprit.msg}（${world.culprit.who === 'ray' ? 'Ray' : world.culprit.who === 'wen' ? 'Wen' : 'Mina'}）。你${n ? `手動執行了 ${n} 次 check.py` : '沒有手動執行 check.py'}，看了 ${p.hints} 個提示。` }));
        c.append(quizItem('為什麼這個改動會讓雜訊消失？先用 git show 看過再回答。', 'why', CULPRITS.map(x => x.why.split('，').slice(0, 2).join('，').replace(/。$/, '') + '。'), CULPRITS.indexOf(world.culprit), world.culprit.why));
        c.append(el('p', { textContent: '隔一週再來，換一個兇手，不看提示破案。做得到就代表你學會了。' }),
          el('div', { className: 'row' }, el('button', { type: 'button', textContent: '換一個兇手再玩', onclick: () => { state.play.lineup = { ...blank(), round: (p.round + 1) % ROUNDS }; open('lineup'); } })));
      }
      root.append(c); return;
    }
    const input = el('input', { id: 'sha', type: 'text', placeholder: 'commit 編號', autocomplete: 'off', spellcheck: false });
    input.setAttribute('autocapitalize', 'off'); input.setAttribute('aria-label', 'commit 編號');
    const f = el('form', {}, input, el('button', { textContent: '提交' }));
    f.onsubmit = e => { e.preventDefault(); submit(input.value); };
    const out = el('div', { className: 'say2', textContent: msg }); out.setAttribute('role', 'status');
    const hints = el('div', { id: 'hints' });
    if (p.hints) hints.append(el('ol', {}, ...l.hints.slice(0, p.hints).map(h => el('li', { textContent: h }))));
    if (p.hints < l.hints.length) hints.append(el('button', { type: 'button', className: 'ghost', textContent: p.hints ? `再給一個提示（剩 ${l.hints.length - p.hints} 個）` : '卡住了，給我提示', onclick: () => { p.hints++; save(); drawAnswer(); } }));
    root.append(el('h3', { textContent: '提交答案' }), f, out, hints);
  }

  function drawBrief() {
    const l = lv();
    $('brief').replaceChildren(el('h2', { textContent: l.name }), ...l.story.map(t => el('p', { textContent: t })), el('p', { className: 'task', textContent: l.task }));
  }
  function drawTabs() {
    $('tabs').replaceChildren(...LEVELS.map(l => {
      const b = el('button', { type: 'button', textContent: l.name + (state.play[l.id]?.solved ? '（已結案）' : ''), onclick: () => open(l.id) });
      if (l === lv()) b.setAttribute('aria-current', 'true');
      return b;
    }));
  }

  // ---------- 現場 ----------
  const HATS = {
    Zhe: 'M-13 -31h26M-8 -31v-9h16v9z', Wen: 'M-10 -32a10 10 0 0 1 20 0z', Ray: 'M-10 -32a10 9 0 0 1 20 0h7v3h-27z', Mina: 'M-10 -30q-2-14 10-14t10 14l3 12h-5v-10h-16v10h-5z',
  };
  const wave = (scale, x, y, wd, amp) => {
    let d = `M${x} ${y}`;
    for (let i = 1; i <= 40; i++) d += ` L${(x + wd * i / 40).toFixed(1)} ${(y + (scale > 0 ? Math.sin(i * 12.9898) * Math.cos(i * 4.1) * amp : 0)).toFixed(1)}`;
    return d;
  };

  function boxScene() {
    const main = mainRepo(), full = !!main?.sub, solved = play().solved;
    const label = !main ? '還沒抓專案' : full ? '證物已到手' : '箱子是空的';
    const paper = (x, y, r, name, c) => `<g transform="translate(${x} ${full ? y : 235}) rotate(${r})" opacity="${full ? 1 : 0}"><path d="M0 0h74l14 14v96H0z" fill="${c}"/><path d="M74 0v14h14z" fill="#1d1216" opacity=".25"/><path d="M10 34h56M10 46h64M10 58h48" stroke="#1d1216" stroke-width="4" opacity=".35"/><text x="9" y="22" font-size="13" font-weight="700" fill="#1d1216">${name}</text></g>`;
    const s = w.noise;
    return `<svg class="box" viewBox="0 0 800 330" role="img" aria-label="${label}">
<path d="M0 0h800v330H0z" fill="var(--red)"/><path d="M560 0 800 0V330H330z" fill="#fff" opacity=".09"/>
<path d="M0 262h800v68H0z" fill="#1d1216" opacity=".32"/>
<g><path d="M52 96h190a10 10 0 0 1 10 10v128a10 10 0 0 1-10 10H52a10 10 0 0 1-10-10V106a10 10 0 0 1 10-10z" fill="#1d1216"/><path d="M92 244h110l12 18H80z" fill="#120a0d"/><path d="M110 96 78 46M176 96l36-56" stroke="#1d1216" stroke-width="5" stroke-linecap="round"/>
<path d="M58 112h146v114H58z" fill="${s === null ? '#5b4048' : '#8be0f2'}"/><path d="M58 112h70l-50 114H58z" fill="#fff" opacity=".16"/>
<path d="${wave(s === null ? 0 : s, 62, 164, 138, 38)}" fill="none" stroke="#1d1216" stroke-width="4" stroke-linejoin="round"/>
<text x="131" y="217" text-anchor="middle" font-size="14" font-weight="700" fill="#1d1216">${s === null ? '尚未檢查' : `noise = ${s.toFixed(1)}`}</text><circle cx="228" cy="132" r="9" fill="#dd3b28"/><circle cx="228" cy="162" r="9" fill="#ffd9d0"/></g>
<ellipse cx="420" cy="282" rx="150" ry="13" fill="#1d1216" opacity=".4"/>
<path d="M310 158h216l-22 28H332z" fill="#6b3a22"/>
${paper(334, 78, -8, 'noise.py', '#fff')}${paper(400, 58, 3, 'config.py', '#ffd9d0')}${paper(452, 88, 12, 'check.py', '#fff')}
<path d="M310 158h176v122H310z" fill="#d79a63"/><path d="M486 158h40v106l-40 16z" fill="#a86d3e"/><path d="M310 158h176v10H310z" fill="#efb982"/>
<path d="M310 158l-34 30h-18l34-30zM526 158l32 24h18l-32-24z" fill="#efb982"/>
<text x="398" y="212" text-anchor="middle" font-size="19" font-weight="700" fill="#1d1216" font-family="var(--mono)">noisebox</text>
<path d="M340 228h116v34H340z" fill="#fff"/><circle cx="350" cy="245" r="4" fill="#d79a63"/><text x="402" y="250" text-anchor="middle" font-size="15" font-weight="700" fill="#1d1216" font-family="var(--mono)">${solved ? short(world.pinned.sha) : '編號 ?'}</text>
<g transform="translate(668 0)"><ellipse cx="0" cy="284" rx="78" ry="11" fill="#1d1216" opacity=".4"/>
<path d="M-62 284c-6-70 0-118 30-134h64c30 16 36 64 30 134z" fill="#33212a"/><path d="M0 150h32c30 16 36 64 30 134H18z" fill="#1d1216"/><path d="M-22 150 0 186l22-36z" fill="#fff"/><path d="M-5 166h10l5 50-10 14-10-14z" fill="#dd3b28"/>
<path d="M-30 92c0-34 60-34 60 0v26c0 38-60 38-60 0z" fill="#f3b28f"/><path d="M8 68c14 4 22 12 22 24v26c0 18-14 28-28 28 10-22 14-52 6-78z" fill="#d98c66"/>
<path d="M-66 84h132c-6 10-126 10-132 0z" fill="#1d1216"/><path d="M-38 84c0-46 14-52 38-44 24-8 38-2 38 44z" fill="#33212a"/><path d="M-38 74h76v10h-76z" fill="#dd3b28"/>
<circle cx="-13" cy="104" r="4" fill="#1d1216"/><circle cx="13" cy="104" r="4" fill="#1d1216"/><path d="M-9 ${full ? 128 : 131}q9 ${full ? 8 : -6} 18 0" fill="none" stroke="#1d1216" stroke-width="4" stroke-linecap="round"/>
<path d="M-50 196c-26 14-44 10-60-8" stroke="#33212a" stroke-width="24" fill="none" stroke-linecap="round"/><circle cx="-112" cy="182" r="12" fill="#f3b28f"/><path d="m-112 180-10-28" stroke="#1d1216" stroke-width="8" stroke-linecap="round"/><circle cx="-131" cy="126" r="28" fill="#8be0f2" fill-opacity=".45" stroke="#1d1216" stroke-width="7"/></g>
<text x="24" y="36" font-size="21" font-weight="900" fill="#fff">${label}</text></svg>`;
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
  function drawScene() { $('scene').innerHTML = lv().id === 'box' ? boxScene() : lineupScene(); }

  // ---------- 流程 ----------
  const bottom = () => { $('screen').scrollTop = $('screen').scrollHeight; };
  function refresh() { $('prompt').textContent = `${place().split('/').pop()} $`; drawScene(); bottom(); }

  function open(id) {
    state.level = id;
    const l = lv(), p = play();
    world = build(p.round); w = new World(world.remotes); seen = {};
    $('screen').replaceChildren();
    l.setup.forEach(c => w.run(c)); w.history = [];
    say(l.id === 'box' ? '輸入指令開始調查，不知道能用什麼就輸入 help。第一步已經幫你填好，按 Enter 就行。' : '專案已經抓好了。第一步已經幫你填好，按 Enter 就行。');
    p.cmds.forEach(c => run(c, { silent: true }));
    hist = p.cmds.length;
    $('cmd').value = p.cmds.length ? '' : l.start;
    drawTabs(); drawBrief(); drawAnswer(); refresh(); save();
  }

  function enter() {
    const line = $('cmd').value.trim();
    if (!line) return;
    $('cmd').value = '';
    const p = play();
    p.cmds.push(line); hist = p.cmds.length;
    run(line); save(); refresh();
  }
  function recall(step) {
    const c = play().cmds;
    hist = Math.max(0, Math.min(c.length, hist + step));
    $('cmd').value = c[hist] || '';
  }
  function tab() {
    const r = w.complete($('cmd').value);
    $('cmd').value = r.text;
    if (r.list.length) { print(r.list.join('  ')); bottom(); }
  }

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
