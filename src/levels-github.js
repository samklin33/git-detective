// 第六章：在模擬的 GitHub 上和同事一起改 visitor-count。別人的留言、審查、合併都在每一關的 step 裡。
(function (root) {
  'use strict';
  const { LEVELS, CHAPTERS, tools } = root.Levels, { skip, text } = tools;
  const { counter, after, rep, add, put, URLS, NUMBERS, DECEMBER } = root.Story, { makeHub, openItem, say, look, lastRun, verdicts, mergePr, closePr, closes } = root.Gh;
  const { ancestors, isAncestor, changed } = root.Git, { python } = root.Python, { HOME } = root.Shell;

  const DIR = `${HOME}/visitor-count`, FAST = { text: '然後把時間快轉三個月', done: false };
  const repo = w => w.repos.get(DIR), server = w => w.remotes[URLS.count], items = (w, kind) => server(w).hub.items.filter(x => x.kind === kind), mine = (w, kind) => items(w, kind).filter(x => x.by === 'you');
  const count = (files, month) => { try { const r = python(files, 'count.py', [`data/2026-${month}.csv`]); return r.code ? null : r.out[0]; } catch { return null; } };
  const tests = files => { try { return !python(files, 'test.py').code; } catch { return false; } };
  const hub = (world, o) => { const s = world.remotes[URLS.count]; s.hub = makeHub({ name: 'lab/visitor-count', about: 'Turns gate records into the number we publish', ci: 'test.py', ...o }); return s; };
  const setup = [`git clone ${URLS.count}`, 'cd visitor-count'];
  // PR 從上次看過之後有沒有變：新的 commit、改過的說明，或你的新留言
  const stamp = (s, pr) => `${look(s, pr).head.sha}|${pr.title}|${pr.body}|${pr.comments.filter(c => c.by === 'you').length}`;
  const fresh = (world, s, pr) => { const k = stamp(s, pr), seen = (world.seen ||= {}); if (seen[pr.n] === k) return false; seen[pr.n] = k; return true; };
  // 拿掉 Closes #7 這種句子之後，還有沒有說明
  const reason = t => t.replace(/\b(close[sd]?|fix(e[sd])?|resolve[sd]?|see|refs?):?\s+#\d+/gi, '').replace(/^- \*\*.*\*\*$/gm, '').replace(/[\s.,。，#]/g, '').length >= 8;
  // 某個人在 issue 或 PR 上說話，同時告訴玩家
  const speak = (w, pr, by, words_, state) => { say(pr, by, words_, w.clock, state); w.news.push(`${NAME[by]} 在 #${pr.n} ${{ APPROVED: '核准了', CHANGES_REQUESTED: '要求修改', null: '留言' }[state || null]}：「${words_.replace(/\n+/g, ' ')}」`); };
  const NAME = { wen: 'Wen', ray: 'Ray', mina: 'Mina', zhe: 'Zhe' };
  // 改到了原始記錄（多加一個測試用的檔案沒關係）
  const record = v => changed(v.before, v.after).some(f => f.startsWith('data/') && f in v.before);
  const pushedMain = (w) => w.log.some(e => e.refused);
  const noMain = ['refused', 'main 有保護，只能透過 PR 改。先 git switch -c <名字> 開一個 branch，把它推上去，再 gh pr create。你在本機 main 上的 commit 會一起跟過去。'];

  // Ray 想讓 total 快一點，結果少了「每天」
  const PER_DAY = `    seen = {}
    for day, gate, card, kind in rows:
        if kind.lower() in SKIP:
            continue
        key = (day, card.upper())
        seen[key] = min(seen.get(key, 0) + 1, LIMIT)
    return sum(seen.values())
`, FASTER = `    seen = {}
    for day, gate, card, kind in rows:
        if kind.lower() not in SKIP:
            seen[card.upper()] = seen.get(card.upper(), 0) + 1
    return sum(min(n, LIMIT) for n in seen.values())
`, FIXED = `    seen = {}
    for day, gate, card, kind in rows:
        if kind.lower() not in SKIP:
            key = (day, card.upper())
            seen[key] = seen.get(key, 0) + 1
    return sum(min(n, LIMIT) for n in seen.values())
`;
  const MAIN = '\n\nif __name__ == "__main__":\n';
  const func = body => rep('count.py', MAIN, `\n\n${body}${MAIN}`);
  const BY_GATE = `def by_gate(rows):
    """Visits per gate, without the daily limit."""
    out = {}
    for day, gate, card, kind in rows:
        if kind.lower() not in SKIP:
            out[gate] = out.get(gate, 0) + 1
    return out
`, BUSIEST = `def busiest(rows):
    """The gate with the most visits."""
    out = {}
    for day, gate, card, kind in rows:
        if kind.lower() not in SKIP:
            out[gate] = out.get(gate, 0) + 1
    return max(out, key=out.get)
`;
  const LAST = '"Delivery")]), 0),\n';
  // 一串 commit 接在某個 commit 後面，放上遠端的 branch
  const grow = (s, from, name, list, time) => { let c = from; list.forEach((x, i) => { c = after(c, x, time + i * 3600); }); s.branches[name] = c; return c; };

  CHAPTERS.push({ name: '六、和別人一起改', levels: ['report', 'pr', 'small', 'review', 'checks', 'owner'] });
  LEVELS.push(
    {
      id: 'report', name: '把問題說清楚', learn: 'gh issue create、list、view、comment', scene: 'hub',
      make: () => {
        const world = counter(6), s = hub(world, { next: 4 }), t = world.count.at(-1).time + 7200;
        openItem(s, 'issue', 'zhe', t - 9 * 86400, { title: 'Support a second building', body: '東翼明年開，到時候檔案會多一欄 building。先記著，還不急。', labels: ['later'] });
        openItem(s, 'issue', 'ray', t - 3 * 86400, { title: 'Number looks wrong', body: '跑出來怪怪的，請修。', labels: ['question'], comments: [{ by: 'wen', text: '哪個月？哪一版？怎麼跑的？你覺得應該是多少？', at: t - 2 * 86400 }] });
        openItem(s, 'issue', 'mina', t - 86400, { title: 'Write down how to read the columns', body: 'README 可以說明 data 裡每一欄的意思嗎？新來的人看不懂 kind。', labels: ['docs'] });
        return world;
      },
      story: ['visitor-count 搬到 GitHub 上了，問題都記在 issue，修改都走 PR。這裡的 GitHub 是模擬的，不用登入，也不會碰到你的帳號。',
        'Mina 用紙本數過，11 月應該是 8 次。你跑出來不是這個數字。程式是 Wen 在顧，他今天在別的地方，只看得到你寫的字。'],
      task: '開一個 issue，讓 Wen 不用問你就能重現這個問題。',
      setup, start: 'gh issue list',
      hints: ['先看別人寫得怎樣。gh issue view 5 是一個寫得不好的例子，看 Wen 追問了什麼。', '跑一次 python3 count.py data/2026-11.csv 看結果，git rev-parse --short HEAD 看你用的是哪一版。這兩樣加上預期的數字，Wen 就能重現。',
        '輸入 gh issue create，第一行寫標題，空一行之後寫：版本（剛才的編號）、執行的指令 python3 count.py data/2026-11.csv、結果是 10、應該是 8。漏了什麼，Wen 會在留言裡問，用 gh issue comment 7 補上。'],
      step(world, w) {
        const it = mine(w, 'issue').find(x => /11|nov|十一/i.test(x.title + x.body)) || mine(w, 'issue').at(-1); if (!it || world.clear) return;
        const all = [it.title, it.body, ...it.comments.filter(c => c.by === 'you').map(c => c.text)].join('\n'), at = world.count.at(-1), k = `${it.n}|${all}`;
        if (world.heard === k) return; world.heard = k;
        const miss = [!(all.match(/\b[0-9a-f]{7,40}\b/g) || []).some(x => at.sha.startsWith(x)) && '你用的是哪一版？給我 commit 編號', !/count\.py/.test(all) && '你執行了什麼指令', !(/2026-11/.test(all)) && '是哪一個資料檔', !/\b10\b|十/.test(all) && '跑出來是多少', !/\b8\b|八/.test(all) && '你覺得應該是多少，為什麼'].filter(Boolean);
        if (miss.length) speak(w, it, 'wen', `我這邊還沒辦法重現。${miss.join('？')}？`);
        else { world.clear = it; it.labels = [...it.labels.filter(l => l !== 'bug'), 'bug']; speak(w, it, 'wen', '照著做，我也跑出 10 了。東門把卡號寫成小寫，a1 和 A1 被當成兩張卡。'); }
      },
      goals(world, w) { return [{ text: '開一個 issue，說明 11 月的數字不對', done: mine(w, 'issue').length > 0 }, { text: 'Wen 照著你寫的重現了問題：哪一版、什麼指令、跑出多少、應該多少', done: !!world.clear }]; },
      tell(line, r, w, world) {
        if (/^gh issue view 5/.test(line)) return ['bad', '「怪怪的，請修」。三天過去了，沒有人能動手。'];
        if (/count\.py.*2026-11/.test(line) && !r.code) return ['ten', '10，不是 8。先不用找原因，把看到的寫清楚就好。'];
        return null;
      },
      quiz: { title: '寫一個好的 issue', items: [
        { q: '你猜得到原因，但還不確定。issue 該怎麼寫？', a: ['只寫你猜的原因', '先寫看到的現象和重現方法，再註明這是猜測', '不寫，等確定了再說'], ok: 1, why: '現象是事實，原因可能猜錯。只寫猜測，會把看的人帶往錯的方向。' },
        { q: '為什麼要寫是哪一版？', a: ['GitHub 規定的', '程式一直在改，同一個指令在別的版本結果可能不同', '方便統計'], ok: 1, why: '對方跑最新版沒問題，可能是已經修好了，也可能是你們的版本不同。有編號就不用猜。' },
      ] },
      wrap: (world, w) => { const n = world.clear ? world.clear.comments.filter(c => c.by === 'wen').length - 1 : 0; return `${n > 0 ? `Wen 追問了 ${n} 次才重現。每一次來回，在真實世界裡常常就是一天。` : 'Wen 一次就重現了，沒有來回追問。'}好的 issue 有四樣東西：哪一版、怎麼重現、看到什麼、應該是什麼。這也是 gh issue create 打開編輯器時，你可以拿來填的格式。`; },
    },
    {
      id: 'pr', name: '第一個 PR', learn: 'gh pr create、view，連到 issue', scene: 'hub',
      make: () => {
        const world = counter(6), s = hub(world, { next: 7, protect: true, need: true }), at = world.count.at(-1);
        openItem(s, 'issue', 'you', at.time + 7200, { title: 'November counts one person twice', labels: ['bug'], body: `在 ${at.sha.slice(0, 7)} 執行 python3 count.py data/2026-11.csv，結果是 10。Mina 用紙本數的是 8。`, comments: [{ by: 'wen', text: '重現了。東門把卡號寫成小寫，a1 和 A1 被當成兩張卡。你要不要來修？', at: at.time + 9000 }] });
        return world;
      },
      story: ['Wen 找到原因了：東門的機器把卡號寫成小寫，a1 和 A1 被當成兩個人。他把 issue #7 交給你修。',
        'main 有保護，不能直接推。要在自己的 branch 上改好，開一個 pull request，讓 Wen 看過再合併。'],
      task: '修好 issue #7，開一個 PR，讓 Wen 看得懂也合併得了。',
      setup, start: 'gh issue view 7',
      hints: ['先 git switch -c same-card 開一個 branch。count.py 的 total 用 (day, card) 分辨每個人，讓大小寫變成一樣就好。Python 把字變大寫的寫法是 card.upper()。', '改完跑 python3 count.py data/2026-11.csv 和 python3 test.py。commit 之後 git push -u origin same-card，再 gh pr create。PR 的內容寫為什麼要改，加上 Closes #7。',
        '依序輸入：git switch -c same-card，edit count.py（把 key = (day, card) 改成 key = (day, card.upper())），git commit -am "Treat a1 and A1 as the same card"，git push -u origin same-card，gh pr create -t "Treat a1 and A1 as the same card" -b "The east gate writes card numbers in lower case. Closes #7"。'],
      step(world, w) {
        const s = server(w); for (const pr of mine(w, 'pr').filter(p => p.state === 'OPEN' && !p.draft)) {
          if (!fresh(world, s, pr)) continue;
          const v = look(s, pr), run = lastRun(s, pr), got = count(v.merged, '11'), body = [pr.body, ...v.commits.map(c => c.msg.split('\n').slice(1).join('\n')), ...pr.comments.filter(c => c.by === 'you').map(c => c.text)].join('\n');
          if (v.clash.length) speak(w, pr, 'wen', '這個 branch 和 main 有衝突，先解決再請我看。');
          else if (!run?.ok) speak(w, pr, 'wen', '檢查沒過。先在你那邊跑 python3 test.py，過了再推。', 'CHANGES_REQUESTED');
          else if (got !== String(NUMBERS.november)) speak(w, pr, 'wen', `我在你的 branch 上跑 11 月，得到 ${got ?? '錯誤'}，不是 8。`, 'CHANGES_REQUESTED');
          else if (record(v)) speak(w, pr, 'wen', 'data 是原始記錄，不要改。改程式就好。', 'CHANGES_REQUESTED');
          else if (!closes(pr).includes(7)) speak(w, pr, 'wen', '程式看起來對了。這是要解決哪一個 issue？在 PR 的內容裡寫 Closes #7，合併的時候它會自動關掉。用 gh pr edit 可以改內容。');
          else if (!reason(body)) speak(w, pr, 'wen', '改了什麼我看 diff 就知道。為什麼要改？用 gh pr edit 補一句，以後查歷史的人才看得懂。');
          else { speak(w, pr, 'wen', '數字對了，理由也清楚。', 'APPROVED'); mergePr(s, pr, 'merge', 'wen', w.clock); world.merged = pr; w.news.push(`Wen 合併了 #${pr.n}，issue #7 跟著自動關閉。`); }
        }
      },
      goals(world, w) {
        const s = server(w), list = mine(w, 'pr'), good = p => count(look(s, p).merged, '11') === String(NUMBERS.november);
        return [{ text: '開一個 PR，修好 11 月的數字', done: list.some(good) }, { text: 'PR 寫了為什麼要改，也連到 issue #7', done: list.some(p => closes(p).includes(7) && reason([p.body, ...look(s, p).commits.map(c => c.msg.split('\n').slice(1).join('\n'))].join('\n'))) }, { text: 'Wen 核准並合併，issue #7 關閉', done: !!world.merged }];
      },
      tell(line, r, w) {
        if (pushedMain(w) && /push/.test(line)) return noMain;
        if (/^git push/.test(line) && !r.code) return ['pushed', 'branch 推上去了，但還沒有人知道。gh pr create 請人來看。'];
        if (/^gh pr create/.test(line) && !r.code) return ['made', '開好了。gh pr view 看得到它現在的樣子，gh pr checks 看自動檢查。'];
        return null;
      },
      quiz: { title: 'PR 的說明', items: [
        { q: 'PR 的說明最該寫什麼？', a: ['逐行解釋改了什麼', '為什麼要改，還有怎麼確認它是對的', '「請審查」'], ok: 1, why: '改了什麼，diff 都看得到。看不到的是原因，以及你怎麼知道修好了。' },
        { q: '在內容寫 Closes #7，會發生什麼事？', a: ['馬上關掉 #7', '這個 PR 合併進 main 時，自動關掉 #7', '只是文字，沒有作用'], ok: 1, why: '關鍵字要等合併才生效。以後看 issue 的人，也能從那裡找到是哪個 PR 修好的。' },
      ] },
      wrap: (world) => { const n = world.merged ? world.merged.comments.filter(c => c.by === 'wen').length - 1 : 0; return `issue 說明問題，PR 說明解法，commit 是實際的修改，三個連在一起，以後從任何一個都找得到另外兩個。${n > 0 ? `這次 Wen 來回了 ${n} 次，大多是說明裡缺了東西。` : '說明寫得夠清楚，Wen 一次就合併了。'}`; },
    },
    {
      id: 'small', name: '太大的 PR', learn: '拆小 PR、gh pr view --comments、diff、close', scene: 'hub',
      make: () => {
        const world = counter(7), s = hub(world, { next: 9, protect: true, need: true }), t = world.count.at(-1).time + 86400, main = s.branches.main;
        grow(s, main, 'november', [
          ['you', 'Explain the columns in README\n\nNew people ask what kind means.', add('README.md', '\n## Columns\n\n- day: month and day\n- gate: which door\n- card: card number\n- kind: visitor or delivery\n')],
          ['you', 'Count visits per gate\n\nZhe wants to know which gate needs a second counter.', func(BY_GATE)],
          ['you', 'Say where the records come from\n\nThey are exported by hand every month.', add('README.md', '\n## Records\n\nExported from the gate system on the first of each month.\n')],
          ['you', 'Test visits per gate', rep('test.py', 'import total\n', 'import by_gate, total\n'), rep('test.py', LAST, `${LAST}    check("per gate", by_gate([A, B, A]), {"north": 2, "east": 1}),\n`)],
        ], t);
        world.big = openItem(s, 'pr', 'you', t + 5 * 3600, { title: 'November changes', head: 'november', body: '這個月改的東西都在這裡。', comments: [{ by: 'wen', text: 'README 和程式混在一起，我沒辦法一次看完。\n\nREADME 的部分兩分鐘就能核准，程式的部分我要坐下來跑。可以拆成兩個 PR 嗎？', at: t + 7 * 3600 }] });
        return world;
      },
      story: ['你把這個月改的東西全放進同一個 PR，#9。兩天了，還沒有人核准。', '裡面其實有兩件事：README 的說明，還有一個新功能，算每個門各有多少人。'],
      task: '把 #9 拆開，讓每個 PR 只做一件事，全部通過 Wen 的審查。',
      setup: [...setup, 'git switch november'], start: 'gh pr view 9 --comments',
      hints: ['gh pr diff 9 --name-only 看它動了哪些檔案，git log --oneline main..november 看有哪些 commit。四個 commit 剛好兩個一組。', '從 main 開一個新的 branch，用 git cherry-pick 把其中一組搬過去，推上去，gh pr create --fill。另一組再做一次。最後 gh pr close 9。',
          '依序輸入：git switch -c docs main，git cherry-pick <兩個 README 的編號，舊的在前>，git push -u origin docs，gh pr create --fill。再 git switch -c per-gate main，git cherry-pick <另外兩個編號>，git push -u origin per-gate，gh pr create --fill。最後 gh pr close 9 -c "拆成兩個 PR 了"。'],
      step(world, w) {
        const s = server(w); for (const pr of mine(w, 'pr').filter(p => p.state === 'OPEN')) {
          if (pr === world.big && world.seen?.[pr.n] === undefined) { fresh(world, s, pr); continue; }
          if (!fresh(world, s, pr) || verdicts(pr).get('wen') === 'APPROVED') continue;
          const v = look(s, pr), run = lastRun(s, pr), f = topics(v);
          if (v.clash.length) speak(w, pr, 'wen', '這個 branch 和 main 有衝突。');
          else if (f.docs && f.code) speak(w, pr, 'wen', '這裡面還是有兩件事。README 和程式分開好嗎？');
          else if (!run?.ok) speak(w, pr, 'wen', '檢查沒過，test.py 用到的函式不在這個 branch 上。', 'CHANGES_REQUESTED');
          else speak(w, pr, 'wen', f.docs ? '兩分鐘看完，清楚。' : '跑過了，每個門的數字和我手算的一樣。', 'APPROVED');
        }
      },
      goals(world, w) {
        const s = server(w), open = mine(w, 'pr').filter(p => p.state !== 'CLOSED'), want = look(s, world.big), all = {};
        for (const p of open) { const v = look(s, p); for (const f of changed(v.before, v.after)) all[f] = v.after[f]; }
        const whole = changed(world.count.at(-1).files, (world.aim ||= want.after)).every(f => all[f] === world.aim[f]), single = open.length > 0 && open.every(p => { const t = topics(look(s, p)); return !(t.docs && t.code); });
        return [{ text: '每個開著的 PR 只做一件事', done: single && open.length > 1 }, { text: '原本的內容都在，一行也沒少', done: whole && single && open.length > 1 }, { text: 'Wen 全部核准', done: whole && single && open.length > 1 && open.every(p => p.state === 'MERGED' || verdicts(p).get('wen') === 'APPROVED') }];
      },
      trouble(world, w) {
        const open = mine(w, 'pr').filter(p => p.state === 'OPEN');
        return open.length > 2 && open.includes(world.big) ? '新的 PR 都開好了，但原本的 #9 還開著，裡面的內容會重複。用 gh pr close 9 關掉它。' : '';
      },
      tell(line, r, w) {
        if (/^gh pr view/.test(line) && /--comments|-c\b/.test(line)) return ['ask', 'Wen 不是不想看，是一次看不完。大的 PR 常常放著，或是隨便看看就核准。'];
        if (/^gh pr diff/.test(line)) return ['diff', '四個檔案裡，README.md 是一件事，count.py 和 test.py 是另一件事。'];
        if (/^git cherry-pick/.test(line) && !r.code) return ['moved', '搬過來了。這就是 commit 切得小的好處：可以重新組合。'];
        return null;
      },
      quiz: { title: 'PR 多大才好', items: [
        { q: '為什麼小的 PR 比較容易抓到錯？', a: ['GitHub 對小 PR 檢查比較嚴', '看的人記得住全部，每一行都會認真看', '行數少，錯就少'], ok: 1, why: '五十行會被認真討論，五百行常常只得到一句 LGTM。' },
        { q: '第二個 PR 需要第一個的程式才能跑，怎麼辦？', a: ['合成一個大的', '第二個從第一個的 branch 開，--base 指向它，並在說明裡寫清楚順序', '等第一個合併完才開始寫'], ok: 1, why: '一個疊著一個也可以。先看完底下那個，上面的 diff 就只剩新的部分。' },
      ] },
      wrap: '同樣的內容，放在一起沒人看，拆開之後各自很快就過了。能這樣拆，是因為當初 commit 就切得夠小。如果四件事全在一個 commit 裡，就要用 git reset 和 git add -p 重新切。',
    },
    {
      id: 'review', name: '換你審查', learn: 'gh pr checkout、diff、review', scene: 'hub',
      make: () => {
        const world = counter(7), s = hub(world, { next: 12, protect: true, need: true }), t = world.count.at(-1).time + 86400;
        world.bad = grow(s, s.branches.main, 'faster-total', [['ray', 'Speed up total\n\nTake the minimum once at the end instead of once per row.', rep('count.py', PER_DAY, FASTER)]], t);
        world.pr = openItem(s, 'pr', 'ray', t + 3600, { title: 'Speed up total', head: 'faster-total', body: '每一列都算一次 min 太慢了，改成最後再算。少了兩行，結果應該不變。\n\ntest.py 都過了。' });
        world.pr.asked.push('you');
        return world;
      },
      story: ['這次換你審查。Ray 改寫了 total，說結果不變、只是比較快，自動檢查也都過了。', 'Mina 下午就要用這支程式發布 11 月的數字。main 上算出來是 8。'],
      task: '審查 PR #12，確認它真的沒有問題，再決定要不要核准。',
      setup, start: 'gh pr view 12',
      hints: ['檢查通過，只代表 test.py 裡寫到的情況沒問題。gh pr checkout 12 把它抓到你的電腦，用真的資料跑一次。', '在 PR 的版本跑 python3 count.py data/2026-11.csv，和 main 的 8 比較。再看 gh pr diff 12，原本的 key 裡有什麼，現在少了什麼？',
          '結果是 7，因為上限變成整個月算一次，不是每天。輸入 gh pr review 12 --request-changes -b "11 月跑出 7，main 是 8。上限應該每天算，key 少了 day"。Ray 推了修正之後，再 gh pr checkout 12，重跑一次，然後 gh pr review 12 --approve。'],
      step(world, w) {
        const s = server(w), pr = world.pr, v = look(s, pr);
        for (const e of w.log) if (e.ran === 'count.py' && e.clean && /2026-11/.test(e.args.join())) { if (e.at === world.bad) world.tried = true; if (world.good && e.at === world.good) world.again = true; }
        const last = pr.comments.filter(c => c.by === 'you' && c.state).at(-1); if (!last || last === world.last) return; world.last = last;
        if (last.state === 'APPROVED') { if (last.sha === world.good?.sha) world.passed = true; return; }
        if (world.good || last.state !== 'CHANGES_REQUESTED') return;
        if (!/day|date|daily|每天|每日|日期|天|\b[78]\b/i.test(last.text)) { speak(w, pr, 'ray', '哪裡不對？test.py 都過了。可以給我一個跑得出問題的例子嗎？'); return; }
        world.good = s.branches['faster-total'] = after(v.head, ['ray', 'Keep the limit per day\n\nThe key lost the day, so the limit applied to the whole month.', rep('count.py', FASTER, FIXED), rep('test.py', LAST, `${LAST}    check("two days", total([A, A, A, ("10-02", "north", "A1", "visitor")]), 3),\n`)], w.clock);
        speak(w, pr, 'ray', '真的，我把日期弄丟了。test.py 只有同一天的例子，所以沒抓到。修好了，也補了跨日的測試，請再看一次。'); pr.again = { you: true };
      },
      goals(world, w) { return [{ text: '在 PR 的版本上，用 11 月的資料實際跑過', done: !!world.tried }, { text: '要求修改，並讓 Ray 看得懂哪裡錯了', done: !!world.good }, { text: 'Ray 修好之後，再跑一次並核准', done: !!world.passed && !!world.again }]; },
      trouble(world, w) {
        const last = world.pr.comments.filter(c => c.by === 'you' && c.state).at(-1);
        if (!world.good && last?.state === 'APPROVED') return '你核准了，但 Mina 發現 11 月的數字從 8 變成 7，趕在發布前停了下來。用 gh pr review 12 --request-changes 改成要求修改，寫清楚哪裡不對。';
        if (world.passed && !world.again) return '你核准了修好的版本，但還沒有在那一版上跑過。gh pr checkout 12 抓下來，再跑一次 11 月。';
        return '';
      },
      tell(line, r, w, world) {
        if (/^gh pr checks/.test(line)) return ['green', '全部通過。但檢查只會回答 test.py 有問到的事。'];
        if (/count\.py.*2026-11/.test(line) && r.out[0] === '7') return ['seven', '7。main 是 8。「結果應該不變」，但它變了。'];
        if (/^gh pr checkout/.test(line) && !r.code) return ['out', '現在你的資料夾就是這個 PR 的樣子，可以實際執行。'];
        if (/^gh pr diff/.test(line) && !world.tried) return ['read', '看起來很合理。光用看的，很容易放過這種錯。'];
        return null;
      },
      quiz: { title: '審查要看什麼', items: [
        { q: '自動檢查全綠，審查的人還要做什麼？', a: ['直接核准', '確認它做的事是對的，以及測試有沒有測到這次的修改', '檢查縮排'], ok: 1, why: '機器已經看過的不用再看。人要看的是機器沒被教過的：意圖對不對，少測了什麼。' },
        { q: '哪一個審查留言最有幫助？', a: ['「這樣寫不好」', '「11 月跑出 7，main 是 8。key 少了 day，所以上限變成整個月算一次」', '「我會用別的寫法」'], ok: 1, why: '說出看到什麼、為什麼會這樣，對方馬上能動手。對事，不對人。' },
      ] },
      wrap: '測試全過、說明合理、程式也比較短，錯還是在裡面。你抓到它，是因為真的跑了一次。Ray 補上的跨日測試也很重要：同一種錯，以後機器會自己擋下來。',
    },
    {
      id: 'checks', name: '檢查沒過', learn: 'gh pr checks、gh run view、gh pr merge', scene: 'hub',
      make: () => {
        const world = counter(7), s = hub(world, { next: 14, protect: true, need: true }), main = s.branches.main, t = main.time + 86400;
        grow(s, main, 'busiest', [
          ['you', 'Find the busiest gate\n\nZhe wants to know where to put a second counter.', func(BUSIEST)],
          ['you', 'wip', rep('test.py', 'import total\n', 'import busiest, total\n'), rep('test.py', LAST, `${LAST}    check("busiest", busiest([A, B, A]), "nroth"),\n`)],
          ['you', 'typo', rep('test.py', 'nroth', 'north')],
        ], t);
        world.rename = s.branches.main = after(main, ['mina', 'Rename SKIP to IGNORE\n\nSKIP sounded like skipping a day.', rep('config.py', 'SKIP', 'IGNORE'), rep('count.py', 'LIMIT, SKIP', 'LIMIT, IGNORE'), rep('count.py', 'if kind.lower() in SKIP', 'if kind.lower() in IGNORE')], t + 4 * 3600);
        world.pr = openItem(s, 'pr', 'you', t + 5 * 3600, { title: 'Find the busiest gate', head: 'busiest', body: 'Zhe 想在人最多的門加裝第二個計數器，需要知道是哪一個門。' });
        return world;
      },
      story: ['你的 PR #14 加了一個功能，找出人最多的門。在你的電腦上 python3 test.py 全過，GitHub 上的檢查卻是紅的。', 'main 有保護：檢查要通過，也要有人核准，才能合併。'],
      task: '找出檢查失敗的原因，修好它，把 PR #14 合併進 main。',
      setup: [...setup, 'git switch busiest'], start: 'python3 test.py',
      hints: ['gh pr checks 14 會列出每個檢查，gh run list 看得到那次執行的編號。gh run view <編號> --log-failed 只印出失敗的那一段。', 'NameError 說 SKIP 沒有定義。你的 branch 上明明有，所以是 main 變了：檢查跑的是「合併之後」的樣子。git fetch，git log origin/main 看看誰改了什麼，再 git merge origin/main。',
          '依序輸入：git fetch，git merge origin/main，edit count.py（把 busiest 裡的 SKIP 改成 IGNORE），python3 test.py，git commit -am "Use IGNORE in busiest"，git push，gh pr checks 14，gh pr merge 14 --squash -d。'],
      step(world, w) {
        const s = server(w), pr = world.pr;
        if (pr.state === 'OPEN' && lastRun(s, pr)?.ok && fresh(world, s, pr) && verdicts(pr).get('wen') !== 'APPROVED') speak(w, pr, 'wen', '檢查過了，功能也對。你來合併吧，歷史要怎麼留，你決定。', 'APPROVED');
      },
      goals(world, w) {
        const s = server(w), pr = world.pr, main = s.branches.main, at = look(s, pr).head;
        return [{ text: '把 main 上的新修改合進你的 branch', done: isAncestor(world.rename, at) }, { text: 'PR #14 的檢查通過', done: !!(lastRun(s, pr) || pr.frozen?.run)?.ok && isAncestor(world.rename, at) }, { text: '合併進 main，main 的測試會過', done: pr.state === 'MERGED' && tests(main.files) }];
      },
      trouble(world, w) {
        if (world.pr.state === 'MERGED' && !tests(server(w).branches.main.files)) return '--admin 跳過了檢查，現在 main 上的 test.py 跑不過，所有人都受影響。開一個新的 branch，把 busiest 裡的 SKIP 改成 IGNORE，用 PR 修好它。';
        return world.pr.state === 'CLOSED' ? 'PR #14 關掉了。用 gh pr reopen 14 打開它。如果 branch 被刪掉，先 git push 推回去。' : '';
      },
      tell(line, r, w, world) {
        const out = r.out.join('\n');
        if (/^python3 test\.py/.test(line) && !r.code && !isAncestor(world.rename, repo(w).at)) return ['local', '你的電腦上全過。GitHub 上卻沒過，差別在哪裡？'];
        if (/^gh run view/.test(line) && /NameError/.test(out)) return ['name', 'SKIP 沒有定義。可是你的 config.py 裡有 SKIP。GitHub 跑的，和你跑的不是同一份程式。'];
        if (/^gh pr merge/.test(line) && /prohibits the merge/.test(out)) return ['blocked', '被擋下來了。--admin 可以硬合進去，但壞掉的東西就會進 main。先修好檢查。'];
        if (/^git merge origin\/main|^git pull/.test(line) && !r.code) return ['clean', '沒有衝突。git 只看文字有沒有撞在一起，看不出 Mina 改了名字、你還在用舊的。'];
        return null;
      },
      quiz: { title: '合併的三種方式', items: [
        { q: 'PR 裡有三個 commit：正式的修改、wip、typo。哪種合併方式最合適？', a: ['--merge，全部留著', '--squash，收成一個 commit', '--rebase，三個都接到 main 上'], ok: 1, why: 'wip 和 typo 對以後的人沒有意義，單獨拿出來也不一定跑得動。收成一個，main 上每個 commit 都是完整的一件事。' },
        { q: 'PR 裡有五個整理好的 commit，每個都跑得動，也各有理由。', a: ['--squash，統一收成一個', '--merge 或 --rebase，把每一步留下來', '拆成五個 PR 才行'], ok: 1, why: '這些步驟以後 blame 和 bisect 都用得到。很多團隊會統一規定一種，跟著團隊走就好。' },
      ] },
      wrap: (world) => `文字沒有衝突，合起來卻跑不動，只有自動檢查抓得到，因為它測的是合併之後的樣子。${{ squash: '你用 squash，main 上只多一個完整的 commit，wip 和 typo 都不見了。', merge: '你用 merge，每一個 commit 都留著，包括 wip 和 typo。以後 bisect 可能會停在它們上面；不想留的話，可以改用 squash。', rebase: '你用 rebase，歷史是一直線，但 wip 和 typo 也各自成為 main 上的 commit。不想留的話，可以改用 squash。' }[world.pr.how] || ''}`,
    },
    {
      id: 'owner', name: '專案交給你', learn: '從 issue 到合併，再回頭查自己的歷史', scene: 'hub',
      make: () => {
        const world = counter(7), last = world.count.at(-1), s = hub(world, { next: 20, protect: true, need: true });
        world.start = s.branches.main = after(last, ['mina', 'Add December records', put('data/2026-12.csv', DECEMBER)], last.time + 30 * 86400);
        return world;
      },
      story: ['Wen 要去別的組了，visitor-count 從今天起由你負責。他還會幫忙看 PR，但不會再告訴你下一步。', 'Mina 早上來敲門：「12 月的數字跑不出來。我用紙本數是 5。」'],
      task: '修好它。過程要留下 issue 和 PR，合併由你來按。',
      setup, start: 'python3 count.py data/2026-12.csv',
      hints: ['先重現，再記成 issue，然後開 branch 修。忘了怎麼寫，回去看「把問題說清楚」和「第一個 PR」。', '門禁系統的檔案長什麼樣子，用 cat data/2026-12.csv 看。原始記錄不要改，讓程式能處理它。', '想想三個月後的人，也就是你自己：他會看哪裡？留下原因的地方有三個，commit、PR 和測試。'],
      later: {
        story: () => ['三個月過去了。Ray 開了一個 PR，想把你當初加的那段程式拿掉。他說看起來是多餘的，門禁系統的檔案不會長那樣。', '你隱約記得有原因，但想不起來是什麼。'],
        task: '查出當初的原因，回覆 Ray 的 PR，不要讓它就這樣合併。',
        start: 'gh pr list',
        hints: ['gh pr view 看 Ray 寫了什麼，gh pr diff 看他拿掉了哪幾行，gh pr checks 看檢查有沒有擋下來。', 'git pull 之後，git blame count.py 找到那幾行是哪個 commit，再用 git show 看。gh pr list -s all 和 gh issue list -s all 找得到你當初的 PR 和 issue。', '用 gh pr review <編號> --request-changes，把當初的 issue 編號（例如 #20）或 commit 編號寫進去，Ray 就能自己看到前因後果。'],
      },
      step(world, w) {
        const s = server(w);
        if (world.later) {
          const pr = world.ray, said = pr.comments.filter(c => c.by === 'you').map(c => c.text).join('\n'), refs = (said.match(/#(\d+)/g) || []).map(x => +x.slice(1));
          world.told = refs.some(n => world.trail.includes(n)) || (said.match(/\b[0-9a-f]{7,40}\b/g) || []).some(x => world.fixes.some(c => c.sha.startsWith(x)));
          if (world.told && !world.done && (pr.state === 'CLOSED' || verdicts(pr).get('you') === 'CHANGES_REQUESTED')) { world.done = true; speak(w, pr, 'ray', '看到了，原來系統重開機會留下空行。我把這個 PR 收掉，改成在程式旁邊加一句註解。'); if (pr.state === 'OPEN') closePr(s, pr, w.clock); }
          return;
        }
        for (const pr of mine(w, 'pr').filter(p => p.state === 'OPEN' && !p.draft)) {
          if (!fresh(world, s, pr)) continue;
          const v = look(s, pr), got = count(v.merged, '12'), linked = closes(pr).filter(n => items(w, 'issue').some(i => i.n === n && i.by === 'you'));
          if (record(v)) speak(w, pr, 'wen', '原始記錄不能改。下個月的檔案一樣會有這種情況，要讓程式能處理。', 'CHANGES_REQUESTED');
          else if (!lastRun(s, pr)?.ok) speak(w, pr, 'wen', '檢查沒過。', 'CHANGES_REQUESTED');
          else if (got !== String(NUMBERS.december)) speak(w, pr, 'wen', `我跑 12 月得到 ${got ?? '錯誤'}，Mina 數的是 5。`, 'CHANGES_REQUESTED');
          else if (count(v.merged, '11') !== String(NUMBERS.november)) speak(w, pr, 'wen', '11 月的數字變了，不再是 8。', 'CHANGES_REQUESTED');
          else if (!linked.length) speak(w, pr, 'wen', '程式沒問題。這是在解決哪個 issue？沒有的話先開一個，再用 gh pr edit 連過去。');
          else speak(w, pr, 'wen', '可以。剩下的交給你了。', 'APPROVED');
        }
        const pr = mine(w, 'pr').find(p => p.state === 'MERGED' && closes(p).some(n => items(w, 'issue').some(i => i.n === n && i.by === 'you')));
        if (!pr || count(s.branches.main.files, '12') !== String(NUMBERS.december)) return;
        const before = world.start.files, now = s.branches.main, was = now.files, own = ancestors(now).filter(c => !isAncestor(c, world.start));
        world.trail = [...mine(w, 'pr').filter(p => p.state === 'MERGED').map(p => p.n), ...mine(w, 'issue').map(i => i.n)]; world.fixes = [...own, ...look(s, pr).commits];
        world.told_ = reason([pr.body, ...world.fixes.map(c => c.msg.split('\n').slice(1).join('\n')), ...mine(w, 'issue').map(i => i.body)].join('\n'));
        world.later = skip(w, URLS.count, 90, [['zhe', 'Say who owns the project', add('README.md', '\nMaintained by You.\n')]]);
        // Ray 把你改過的程式換回原本的樣子，測試留著
        const back = Object.fromEntries(['count.py', 'config.py'].filter(f => was[f] !== before[f]).map(f => [f, before[f]])), t = w.clock - 7200;
        s.branches['simplify-read'] = after(world.later, ['ray', 'Simplify count.py\n\nRemove a check that never happens.', files => { Object.assign(files, back); }], t);
        world.ray = openItem(s, 'pr', 'ray', t + 600, { title: 'Simplify count.py', head: 'simplify-read', body: '這段檢查看起來是多餘的，門禁系統匯出的檔案不會長那樣。拿掉比較好讀。' }); world.ray.asked.push('you');
        root.Gh.sync(s, w.clock); world.caught = !lastRun(s, world.ray)?.ok;
        w.news.push(`── 三個月後 ──　Ray 開了 PR #${world.ray.n}：「這段檢查看起來是多餘的，拿掉比較好讀。」${world.caught ? '自動檢查是紅的。' : '自動檢查全部通過。'}`);
      },
      goals(world, w) {
        const s = server(w);
        if (!world.later) return [{ text: '開一個 issue，記下 12 月的問題', done: mine(w, 'issue').length > 0 }, { text: '修好的 PR 連到那個 issue，通過審查', done: mine(w, 'pr').some(p => verdicts(p).get('wen') === 'APPROVED') }, { text: '合併進 main，12 月算得出 5', done: count(s.branches.main.files, '12') === String(NUMBERS.december) }, FAST];
        const pr = world.ray;
        return [{ text: `沒有讓 PR #${pr.n} 就這樣合併：要求修改，或關閉它`, done: !!world.done || pr.state === 'CLOSED' || pr.state === 'OPEN' && verdicts(pr).get('you') === 'CHANGES_REQUESTED' }, { text: '在回覆裡指出當初的 issue、PR 或 commit 編號', done: !!world.told }];
      },
      trouble(world, w) {
        if (!world.later) return '';
        if (world.ray.state === 'MERGED') return `PR #${world.ray.n} 合併了，12 月又跑不出來。這一關只能重來了：下次先查當初的原因，再決定要不要合併。`;
        if (verdicts(world.ray).get('you') === 'APPROVED') return '你核准了。在 PR 的版本上跑一次 python3 count.py data/2026-12.csv 看看。';
        return '';
      },
      tell(line, r, w, world) {
        if (pushedMain(w) && /push/.test(line)) return noMain;
        if (!world.later && /count\.py.*2026-12/.test(line) && r.code) return ['crash', '讀到某一列就停了。cat 看看那一列長什麼樣子。'];
        if (world.later && /^gh pr checks/.test(line)) return world.caught ? ['caught', '你三個月前加的測試擋下來了。它比你還記得。'] : ['green', '檢查全過，因為 test.py 裡沒有空行的例子。現在只有你知道會出事。'];
        if (world.later && /^git blame/.test(line)) return ['blame', '那幾行是你自己寫的。git show 看當時的訊息。'];
        return null;
      },
      quiz: { title: '負責一個專案', items: [
        { q: '修好一個錯之後，哪一樣最能防止它再回來？', a: ['在群組裡提醒大家', '一個測試，錯的時候會自己變紅', '把那段程式鎖起來'], ok: 1, why: '人會忘記、會離開。測試每次都會跑，而且會說出是哪一種情況。' },
        { q: '一年後有人問「為什麼要這樣寫」，最好的答案在哪裡？', a: ['當時寫的人腦中', 'blame 找得到的 commit，連到 PR 和 issue', '聊天記錄'], ok: 1, why: '從那一行程式出發，不用問任何人，就能一路走回當初的問題。這就是版本控制，不只是備份。' },
      ] },
      wrap: world => `${world.caught ? '你當初補了測試，所以 Ray 的 PR 一送出就變紅，你甚至可以不在場。' : '檢查沒有擋下來，因為當初沒有補空行的測試。這次靠你查歷史才攔住；下次可以在修錯的 PR 裡順手加一個測試。'}${world.told_ ? '原因也寫在當時的說明裡，指給 Ray 看就好。' : '當時的說明寫得很少，你得自己拼湊原因。'}git 的指令你早就會了，這一關用到的是另一件事：讓以後的人，包括你自己，看得懂。`,
    },
  );
  const topics = v => { const f = changed(v.before, v.after); return { docs: f.some(x => /\.md$/.test(x)), code: f.some(x => !/\.md$/.test(x)) }; };
})(typeof window === 'undefined' ? globalThis : window);
