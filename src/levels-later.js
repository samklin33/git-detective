// 第五章：先照自己的意思做，再把時間快轉三個月，用自己留下的歷史解決問題。
(function (root) {
  'use strict';
  const { LEVELS, CHAPTERS, tools } = root.Levels, { skip, log, text, head, noisy, MARKS, cloneLog, LOG, BOX } = tools;
  const { longLog, youngBox, visitorLog, counter, rep, add, put, URLS, NUMBERS, LIMIT2, NOV, CAPITAL } = root.Story;
  const { ancestors, isAncestor, changed } = root.Git, { HOME, noiseScale } = root.Shell;

  const COUNT = `${HOME}/visitor-count`, FAST = { text: '然後把時間快轉三個月', done: false };
  const far = (w, url) => w.remotes[url].branches.main;
  // 訊息裡有沒有寫原因：程式看不懂內容，只看標題以外還有沒有字，或有沒有說明原因的詞
  const why = msg => msg.split('\n').slice(1).join(' ').trim().length >= 8 || /because|since\b|so that|already|no longer|replaced|avoid|因為|為了|避免|不然|已經|否則|清潔|打掃/i.test(msg);
  const mine = (from, to) => ancestors(to).filter(c => !isAncestor(c, from) && c.name === 'You');
  const crashes = files => { try { noiseScale(files); return false; } catch { return true; } };

  CHAPTERS.push({ name: '五、三個月後的你', levels: ['split', 'why', 'steps', 'weekly', 'which'] });
  LEVELS.push(
    {
      id: 'split', name: '一次只做一件事', learn: '怎麼切 commit、git add -p、git revert', scene: 'trays', make: () => longLog(),
      story: ['Zhe 早上交代了兩件事：每人每天最多算 2 次（原本是 3 次），發布日改到第一個星期一。你一口氣把 rules.md 都改好了，還沒 commit。',
        '要怎麼 commit 由你決定。這一章的每一關都會先讓你照自己的意思做，再快轉三個月，看看那時候的你過得好不好。'],
      task: '把兩個修改都 commit，推上 main。',
      setup: cloneLog, prepare: w => w.script([{ file: 'rules.md', text: t => t.replace('at most 3 times', 'at most 2 times').replace('first Friday', 'first Monday') }]),
      start: 'git diff',
      hints: [
        '這兩個修改的原因不同，以後可能只有其中一個要反悔。想想看要放在同一個 commit，還是分成兩個。',
        'git add rules.md 會把整個檔案的修改都選進去。git add -p rules.md 會一塊一塊問你要不要。',
        '分開記的做法：git add -p rules.md，第一塊按 y，第二塊按 n，git commit -m "Count at most 2 times a day"。再 git commit -am "Publish on the first Monday"，最後 git push。',
      ],
      later: {
        story: (world) => ['三個月過去了。星期一早上辦公室常常沒人，發布老是拖到下午。Mina 請你把發布日改回第一個星期五。',
          world.apart ? '每天最多 2 次的規則大家用得很習慣，不要動到它。' : '每天最多 2 次的規則大家用得很習慣，不要動到它。但你當時把這兩個修改放在同一個 commit 裡。'],
        task: '把發布日改回星期五，最多 2 次的規則留著，推上 main。',
        start: 'git log --oneline',
        hints: ['先 git pull 拿到這三個月的 commit，再用 git log --oneline -- rules.md 找到當時改發布日的那一個。', 'git revert <編號> 會做一個反過來的 commit。它一次撤掉整個 commit，不能只撤一半。',
          '分開記的話：git pull，git revert --no-edit <改發布日的編號>，git push。混在一起的話，撤掉之後還要用 edit rules.md 把 3 times 改回 2 times，再 commit、push。'],
      },
      step(world, w) {
        const main = far(w, URLS.log), t = text(main.files, 'rules.md');
        if (world.later || !/at most 2 times/.test(t) || !/first Monday/.test(t)) return;
        const made = mine(world.log.at(-1), main), hit = re => made.filter(c => re.test(text(c.parent.files, 'rules.md')) !== re.test(text(c.files, 'rules.md')));
        world.days = hit(/first Friday/); world.apart = !world.days.some(c => hit(/at most 3 times/).includes(c));
        world.later = skip(w, URLS.log, 90, [['wen', 'Add October summary', put('summary/2026-10.md', '# October 2026\n\nVisitors: 1998\n')], ['ray', 'Add a west gate', add('gates.md', '- West gate\n')], ['mina', 'Add November summary', put('summary/2026-11.md', '# November 2026\n\nVisitors: 1870\n')]]);
        w.news.push('── 三個月後 ──　Mina：「星期一早上沒人在，發布日可以改回第一個星期五嗎？最多 2 次那條不要動。」');
      },
      goals(world, w) {
        const main = text(far(w, URLS.log).files, 'rules.md'), here = text(head(log(w)), 'rules.md');
        if (!world.later) return [{ text: '每人每天最多 2 次，已經推上 main', done: /at most 2 times/.test(main) }, { text: '發布日是第一個星期一，已經推上 main', done: /first Monday/.test(main) }, FAST];
        return [{ text: '發布日改回第一個星期五', done: /first Friday/.test(here) }, { text: '每天最多 2 次的規則還在', done: /at most 2 times/.test(here) && here !== text(world.later.files, 'rules.md') }, { text: '推上 main', done: /first Friday/.test(main) && /at most 2 times/.test(main) }];
      },
      trouble(world, w) {
        const here = text(head(log(w)), 'rules.md');
        if (world.later && /at most 3 times/.test(here)) return '最多 2 次的規則也一起被撤掉了，因為它們在同一個 commit 裡。用 edit rules.md 把 3 times 改回 2 times，再 commit 一次。';
        return '';
      },
      tell(line, r, w, world) {
        if (/^git add (-p|--patch)/.test(line)) return ['patch', '一次問一塊。y 是要，n 是不要，q 是到此為止。'];
        if (!world.later && /^git commit/.test(line) && !r.code && log(w).unstaged.length) return ['half', '只記了一部分，剩下的還在桌上。git status 看得到。'];
        if (!world.later && /^git commit/.test(line) && !r.code && /first Monday/.test(text(head(log(w)), 'rules.md')) && ancestors(log(w).at)[1] === world.log.at(-1)) return ['mixed', '兩個修改記成了一個 commit。還沒推，想改主意的話可以 git reset HEAD~1 重來。也可以就這樣推上去，看看以後會怎樣。'];
        if (world.later && /^git revert/.test(line) && !r.code && world.apart) return ['clean', '一個指令就撤掉了，別的修改都沒有動到。'];
        return null;
      },
      quiz: { title: '怎麼切 commit', items: [
        { q: '怎麼判斷兩個修改該不該放在同一個 commit？', a: ['看它們是不是在同一個檔案', '看以後會不會只想撤掉其中一個', '看改了幾行'], ok: 1, why: '一個 commit 是撤銷、搬動、審查的最小單位。同一個檔案可以有兩件事，一件事也可以動到五個檔案。' },
        { q: '訊息寫著 "Fix typo and update limit and reformat"，透露了什麼？', a: ['寫得很清楚', '這個 commit 做了三件事', '應該用中文寫'], ok: 1, why: '需要用 and 才說得完，通常就是該分開。' },
      ] },
      wrap: world => (world.apart ? '你把兩件事分開記，所以三個月後只要一個 git revert。切 commit 多花的一分鐘，在反悔的那天會還給你。' : '兩件事放在同一個 commit，撤掉一件就得把另一件補回來。這次只有兩行，補得回來；如果是二十個檔案，就很難看出哪些該留。可以重來這一關，試試 git add -p 分開記的結果。'),
    },
    {
      id: 'why', name: '為什麼有這一行', learn: 'commit 訊息寫原因、git blame', scene: 'board', make: () => longLog(2),
      story: ['清潔公司每天早上 6 點到 7 點半進來打掃，三個人共用一張門禁卡。把他們算進去，外面的人光看數字就猜得出誰在值班。',
        'Zhe 請你在 rules.md 加一條規則：07:30 以前不計。'],
      task: '在 rules.md 加上 Do not count anyone before 07:30. 這一行，commit 之後推上 main。',
      setup: cloneLog, start: 'cat rules.md',
      hints: ['用 edit rules.md 加上那一行，放在哪裡都可以。', '從修改的內容看得出改了什麼，看不出為什麼。git commit 不加 -m 會打開編輯器：第一行寫改了什麼，空一行之後寫原因。',
        '依序輸入：edit rules.md（加上那一行後儲存），git commit -a（在編輯器寫訊息和原因），git push。'],
      later: {
        story: () => ['三個月過去了。Mina 在整理 rules.md，跑來問你：「有兩行看起來很多餘。九點才開門，07:30 以前本來就不會有人。東門打九折也很怪，為什麼要打折？這兩行可以刪嗎？」',
          '你已經不記得了。去問當時的 commit。'],
        task: '查出這兩行的來歷，刪掉不再需要的那一行，寫明原因，推上 main。',
        start: 'git blame rules.md',
        hints: ['先 git pull。git blame rules.md 會列出每一行最後是在哪個 commit 改的，左邊就是編號。', 'git show <編號> 看完整的訊息，不只看標題。寫著什麼時候可以刪的那一行，條件達成了沒？看看 gates.md 最近的 commit。',
          '東門的計數器已經換了，所以打九折那行可以刪，07:30 那行要留。依序輸入：git pull，edit rules.md（刪掉 Count the east gate at 90%.），git commit -a（寫下為什麼可以刪），git push。'],
      },
      step(world, w) {
        const main = far(w, URLS.log);
        if (world.later) { const c = mine(world.later, main).find(x => !/at 90%/.test(text(x.files, 'rules.md'))); if (c) world.cut = c; return; }
        if (!/07:?30/.test(text(main.files, 'rules.md'))) return;
        world.mine = mine(world.log.at(-1), main).at(-1); world.told = why(world.mine.msg);
        world.later = skip(w, URLS.log, 90, [['wen', 'Add October summary', put('summary/2026-10.md', '# October 2026\n\nVisitors: 1998\n')], ['zhe', 'Replace the east gate counter\n\nThe new one counts each person once.', rep('gates.md', '- East gate\n', '- East gate (new counter)\n')], ['mina', 'Add November summary', put('summary/2026-11.md', '# November 2026\n\nVisitors: 1870\n')]]);
        w.news.push('── 三個月後 ──　Mina：「rules.md 有兩行看起來很多餘，07:30 那行和東門打九折那行。可以刪嗎？」');
      },
      goals(world, w) {
        const main = far(w, URLS.log), t = text(main.files, 'rules.md'), here = text(head(log(w)), 'rules.md');
        if (!world.later) return [{ text: 'rules.md 有 07:30 以前不計的規則', done: /07:?30/.test(here) }, { text: '推上 main', done: /07:?30/.test(t) }, FAST];
        return [{ text: '不再需要的那一行刪掉了，還需要的留著', done: !/at 90%/.test(here) && /07:?30/.test(here) }, { text: '刪除的 commit 寫了為什麼可以刪', done: !!world.cut && why(world.cut.msg) || mine(world.later, log(w).at).some(c => !/at 90%/.test(text(c.files, 'rules.md')) && why(c.msg)) }, { text: '推上 main', done: !/at 90%/.test(t) && /07:?30/.test(t) && !!world.cut && why(world.cut.msg) }];
      },
      trouble(world, w) {
        const r = log(w), here = text(head(r), 'rules.md');
        if (!world.later) return '';
        if (!/07:?30/.test(here)) return `07:30 那行不能刪。刪掉之後，清潔人員又會被算進去，外面就猜得出誰在值班。${world.told ? '你的 commit 訊息裡寫了原因。' : '可惜你當時的訊息沒有寫原因。'}用 git revert 撤回這個刪除。`;
        const c = mine(world.later, r.at).find(x => !/at 90%/.test(text(x.files, 'rules.md')));
        return c && !why(c.msg) ? `刪除的訊息只寫了「${c.subject}」。下一個人還是會問為什麼。${isAncestor(c, r.remote.main) ? '已經推上去了，可以 git revert 之後重新刪一次，把原因寫清楚。' : '用 git commit --amend 補上原因再推。'}` : '';
      },
      tell(line, r, w, world) {
        if (!world.later && /^git commit|^rebase$/.test(line) && !r.code && /07:?30/.test(text(head(log(w)), 'rules.md'))) return why(log(w).at.msg) ? ['told', '改了什麼、為什麼改，都寫下來了。'] : ['short', '訊息說了改什麼，沒有說為什麼。三個月後的你看得懂嗎？還沒推，現在用 git commit --amend 補得上。'];
        if (/^git blame/.test(line) && !r.code) return ['blame', '左邊那串編號，是最後改到這一行的 commit。用 git show 看它的完整訊息。'];
        if (world.later && /^git (show|log)/.test(line) && !world.told && r.out.join('\n').includes(world.mine.subject)) return ['self', '這是你自己寫的。三個月前的你知道原因，只是沒有寫下來。'];
        return null;
      },
      quiz: { title: '訊息要寫什麼', items: [
        { q: '哪一個 commit 訊息最有用？', a: ['Update rules.md', 'Add line about 07:30', 'Skip visits before 07:30，下面寫：清潔人員共用一張卡，算進去會洩漏班表'], ok: 2, why: '改了哪個檔案、加了哪一行，diff 都看得到。只有寫的人知道的是原因。' },
        { q: '看到一行多餘的程式，想刪掉之前該先做什麼？', a: ['git blame 找到 commit，看它當初的理由', '直接刪，有人抱怨再加回來', '加上註解說它看起來多餘'], ok: 0, why: '先知道它為什麼在，才能判斷理由還成不成立。東門那行的理由已經不成立，07:30 那行還成立。' },
      ] },
      wrap: world => `兩行看起來都多餘，能不能刪要看當初的理由還在不在。${world.told ? '你把 07:30 的原因寫進了 commit，三個月後一查就知道。' : 'Ray 寫了什麼時候可以刪，所以東門那行查得到答案。你自己的 07:30 沒寫原因，只能靠記得的人。'}程式只看得出訊息裡有沒有寫原因，寫得好不好，要由下一個讀的人來說。`,
    },
    {
      id: 'steps', name: '每一步都能跑', learn: '每個 commit 都是好的、git bisect skip', scene: 'board', make: () => youngBox(),
      story: ['SENSITIVITY 這個名字太長，你在 noisebox 裡把它改成 BOUND。做了四個 commit，都還沒推。',
        '第一個改了 config.py，第三個才改 noise.py，中間那兩個版本是跑不動的。最後的結果沒問題。'],
      task: '把這四個 commit 的內容推上 main。要不要先整理，由你決定。',
      setup: [`git clone ${URLS.noisebox}`, 'cd noisebox'],
      prepare: w => w.script([{ file: 'config.py', text: t => t.replace('SENSITIVITY', 'BOUND') }, 'git commit -am "Rename SENSITIVITY to BOUND"', { file: 'README.md', text: t => `${t}\n## Bound\n\nHow much one person can change a count.\n` }, 'git commit -am "Explain the bound in README"',
        { file: 'noise.py', text: t => t.replaceAll('SENSITIVITY', 'BOUND') }, 'git commit -am "Use BOUND in noise.py"', { file: 'CHANGELOG.md', text: t => `${t}\n## Unreleased\n- SENSITIVITY is now BOUND\n` }, 'git commit -am "Mention BOUND in changelog"']),
      start: 'git log --oneline',
      hints: ['git switch --detach HEAD~2 可以切到中間的版本，跑 python3 check.py 看看。看完用 git switch main 回來。', '還沒推的 commit 可以整理。git rebase -i origin/main 會列出這四個，把改 noise.py 的那一行移到改 config.py 的下面，開頭改成 fixup。',
        '不整理：直接 git push。整理：git rebase -i origin/main，把 Use BOUND in noise.py 移到第二行、開頭的 pick 改成 fixup，儲存，python3 check.py 確認，git push。'],
      later: {
        story: world => ['三個月過去了。noisebox 又多了幾個 commit，然後有人發現雜訊不見了。1.0 還是好的。', world.broken ? 'git bisect 會帶你在歷史裡跳來跳去。你留下的那幾個跑不動的版本，也在裡面。' : 'git bisect 會帶你在歷史裡跳來跳去。你整理過的那幾個 commit 也在裡面，每一個都跑得動。'],
        task: '找出讓雜訊消失的 commit，用 git revert 撤掉它，推上 main。',
        start: 'git pull',
        hints: ['git pull 之後，git bisect start HEAD v1.0 開始。每到一個版本就跑 python3 check.py，再標 good 或 bad。', '如果看到 ImportError，那是這個版本跑不動，不是雜訊消失。不要標 bad，用 git bisect skip 跳過。',
          '依序輸入：git pull，git bisect start HEAD v1.0，然後重複 python3 check.py 和 git bisect good、bad 或 skip，直到找出來。git bisect reset，git revert --no-edit <編號>，git push。'],
      },
      step(world, w) {
        const r = w.repos.get(BOX), main = far(w, URLS.noisebox);
        if (world.later) { if (r.bisect?.found === world.culprit) world.found = true; return; }
        if (crashes(main.files) || !/BOUND/.test(text(main.files, 'config.py')) || !/Bound/.test(text(main.files, 'README.md')) || !/BOUND/.test(text(main.files, 'CHANGELOG.md'))) return;
        world.broken = mine(world.box.at(-1), main).filter(c => crashes(c.files)).length;
        world.later = skip(w, URLS.noisebox, 90, [['mina', 'Handle empty list in mean', rep('stats.py', '    return sum', '    if not xs:\n        return 0.0\n    return sum')], ['ray', 'Ignore log files', add('.gitignore', '*.log\n')], ['wen', 'Guard against negative scale', rep('noise.py', '    return scale\n', '    return min(0.0, scale)\n')], ['zhe', 'Link paper in README', add('README.md', '\n## Background\n\nDwork et al., 2006.\n')], ['ray', 'Add contributors file', put('AUTHORS', 'Zhe\nWen\nRay\nMina\n')]]);
        world.culprit = ancestors(world.later).find(c => c.subject === 'Guard against negative scale');
        w.news.push('── 三個月後 ──　Wen：「noisebox 的雜訊又不見了，1.0 是好的。查得出是哪一個 commit 嗎？」');
      },
      goals(world, w) {
        const r = w.repos.get(BOX), main = far(w, URLS.noisebox);
        if (!world.later) return [{ text: '改名的工作推上了 main，最後的版本跑得動', done: false }, FAST];
        const undone = c => ancestors(c).some(x => x.msg.includes(world.culprit.sha));
        return [{ text: '找出讓雜訊消失的 commit', done: !!world.found || undone(r.at) || undone(main) }, { text: '撤掉它，雜訊回來了', done: undone(r.branches.main) && noisy(r.branches.main.files) || undone(main) }, { text: '推上 main', done: undone(main) && noisy(main.files) }];
      },
      trouble(world, w) {
        const b = w.repos.get(BOX).bisect, main = far(w, URLS.noisebox);
        if (!world.later) return main !== world.box.at(-1) && crashes(main.files) ? 'main 上現在是跑不動的版本，別人 pull 下來就壞了。把剩下的 commit 也推上去。' : '';
        if (b?.bad && crashes(b.bad.files)) return '你把一個跑不動的版本標成 bad 了。它不是沒有雜訊，是根本測不出來。這樣查下去會抓錯人，git bisect reset 重來，遇到這種版本用 git bisect skip。';
        return '';
      },
      tell(line, r, w, world) {
        const b = w.repos.get(BOX).bisect, cant = /ImportError|NameError/.test(r.out.join('\n'));
        if (/check\.py/.test(line) && cant && !world.later) return ['crash', '這個版本跑不動。最後的版本沒事，但歷史裡留著它。'];
        if (/check\.py/.test(line) && cant && b) return ['skip', '這是你三個月前留下的版本，跑不動，所以測不出有沒有雜訊。用 git bisect skip 跳過它。'];
        if (/^git bisect skip/.test(line) && !r.code) return ['skipped', '跳過了。git 挑了附近的另一個版本。跳過的越多，查起來越慢，最後也越難確定是誰。'];
        if (/^git bisect run/.test(line) && world.later && world.broken && b?.found && b.found !== world.culprit) return ['wrong', '抓錯人了。跑不動的版本也會讓指令失敗，bisect run 就把它當成 bad。這種歷史只能手動查，遇到就 skip。'];
        if (/^git bisect run/.test(line) && b?.found === world.culprit) return ['run', '每個版本都跑得動，所以可以整個交給 bisect run。'];
        return null;
      },
      quiz: { title: '每個 commit 都要能跑', items: [
        { q: '重新命名要同時改五個檔案，該怎麼 commit？', a: ['一個檔案一個 commit，比較細', '五個檔案放同一個 commit', '改完一半先推上去'], ok: 1, why: '一件事只做一半，版本就跑不動。小的意思是只做一件事，不是只改一個檔案。' },
        { q: '開發途中每天都有跑不動的 commit，怎麼辦？', a: ['自己的 branch 上沒關係，合併前整理好', '永遠不 commit，等全部做完', '直接推上 main'], ok: 0, why: '隨手存檔很好用。推給別人或合併之前，再用 rebase -i 收成幾個跑得動的 commit，或在合併時用 squash。' },
      ] },
      wrap: world => (world.broken ? `你推上去的歷史裡有 ${world.broken} 個跑不動的版本，所以查案時得一個一個跳過，也不能放心用 bisect run。main 上的每個 commit 都跑得動，以後不管停在哪裡都能測。可以重來這一關，先整理再推，比較看看。` : 'main 上的每個 commit 都跑得動，所以停在哪裡都能測，也能整個交給 bisect run。整理那幾個 commit 的幾分鐘，就是花在這裡。'),
    },
    {
      id: 'weekly', name: '放了三週的 branch', learn: '小步合併、git merge origin/main', scene: 'board', make: () => ({ ...longLog(), week: 0, clash: [] }),
      story: ['實驗室要開一棟新的東翼，相關的修改要做三個星期。你開了一個 branch 叫 new-wing，每個星期改好一部分，commit 之後推上去。',
        '同一段時間，其他人也在 main 上改同樣的檔案。每個星期要不要先把 main 合進來，由你決定。'],
      task: '每週的修改 commit 之後推上 new-wing。三週後合併進 main，兩邊的修改都要留著。',
      setup: cloneLog, prepare: w => w.script(['git switch -c new-wing', 'git push -u origin new-wing']), start: 'git diff',
      hints: ['每週做兩步：git commit -am "訊息"，git push。推上去之後，下一週的修改會自動出現在資料夾裡。', '想每週合併的話，在 push 之前加兩步：git fetch，git merge origin/main。有衝突就用 edit 打開，兩邊的意思都留下來，再 git add 和 git commit --no-edit。',
        '三週都推完之後：git switch main，git pull，git merge new-wing，解決衝突，git push。東門是 08:00-17:00，規則是 at most 2 times a day in each wing，gates.md 那行要同時有 floor 1 和 (new wing)。'],
      step(world, w) {
        const r = log(w), s = w.remotes[URLS.log], op = r.op?.type === 'merge' ? r.op : null;
        if (op && op !== world.op) world.clash.push(op.clash.length); world.op = op;
        if (world.week > 0 && world.week <= 3) { const [, f, , done] = WEEKS[world.week - 1]; if (!done.test(text(s.branches['new-wing']?.files, f))) return; }
        if (world.week > 3 || op || !r.clean || r.head.branch !== 'new-wing') return;
        world.week++;
        if (world.week > 3) { w.clock += 5 * 86400; w.news.push('三週的工作都推上 new-wing 了。最後一步：回到 main，把 new-wing 合併進來，推上去。'); return; }
        const [when, f, change, , their, said] = WEEKS[world.week - 1];
        if (world.week > 1) skip(w, URLS.log, 7, [their]); else s.branches.main = root.Story.after(s.branches.main, their, w.clock);
        r.files[f] = change(text(r.files, f));
        w.news.push(`${when}：你改好了 ${f}，還沒 commit。${said}`);
      },
      goals(world, w) {
        const s = w.remotes[URLS.log], t = f => text(s.branches.main.files, f), wing = s.branches['new-wing'], n = WEEKS.filter(([, f, , done]) => ancestors(wing || s.branches.main).some(c => done.test(text(c.files, f)))).length;
        const joined = !Object.values(s.branches.main.files).some(v => MARKS.test(v));
        return [{ text: `三週的修改都推上 new-wing（${n}/3）`, done: n === 3 }, { text: 'new-wing 合併進 main 並推上去', done: n === 3 && !!wing && joined && WEEKS.every(([, f, , done]) => done.test(t(f))) },
          { text: '其他人在 main 上的三個修改也都還在', done: n === 3 && /^East gate +08:00-17:00/m.test(t('hours.md')) && /at most 2 times a day in each wing/.test(t('rules.md')) && t('gates.md').split('\n').some(l => /new wing/.test(l) && /floor 1/.test(l)) }];
      },
      trouble(world, w) {
        const r = log(w), t = f => text(head(r), f);
        if (Object.entries(head(r)).some(([, v]) => MARKS.test(v))) return '衝突的標記被 commit 進去了。用 edit 刪掉 <<<<<<<、=======、>>>>>>> 這三行，再 commit 一次。';
        const lost = [], has = i => ancestors(r.at).some(c => c.subject === WEEKS[i][4][1]);
        if (has(0) && WEEKS[0][3].test(t('hours.md')) && !/08:00-17:00/.test(t('hours.md'))) lost.push('hours.md 的東門應該是 08:00-17:00：你改的是開門，Wen 改的是關門');
        if (has(1) && /in each wing/.test(t('rules.md')) && !/at most 2 times/.test(t('rules.md'))) lost.push('rules.md 要用 Mina 的 2 次，加上你的 in each wing');
        if (has(2) && /new wing/.test(t('gates.md')) && !/floor 1/.test(t('gates.md'))) lost.push('gates.md 的東門要同時有 floor 1 和 (new wing)');
        return lost.length ? `合併的時候丟掉了別人的修改。${lost.join('。')}。` : '';
      },
      tell(line, r, w, world) {
        if (/^git merge origin\/main|^git pull .*origin main/.test(line) && r.code && world.op) return ['weekly', '這星期只有一個檔案要處理，Wen 他們為什麼這樣改，你也還記得。'];
        if (/^git merge new-wing/.test(line) && r.code && world.clash.at(-1) > 1) return ['late', '三個星期的衝突一次出現。每一個都要回想：對方當時為什麼改？往上翻，每週的訊息還在。'];
        if (/^git merge new-wing/.test(line) && !r.code) return ['easy', '沒有衝突。該處理的，前幾個星期都處理完了。'];
        return null;
      },
      quiz: { title: 'branch 放多久', items: [
        { q: '衝突的總量差不多，為什麼還是早點合併比較好？', a: ['git 對新的衝突比較寬容', '每次少一點，而且還記得雙方為什麼改', '可以少打幾個指令'], ok: 1, why: '難的不是解標記，是判斷兩邊各自想做什麼。隔越久越難問，也越容易丟掉別人的修改。' },
        { q: '新功能要做一個月，又怕 branch 放太久。', a: ['切成幾個可以單獨合併的小步驟', '停止其他人的工作', '最後一天再處理'], ok: 0, why: '每一小步都能合併回 main，branch 就不必活一個月。還不想讓使用者看到的部分，可以先用設定關著。' },
      ] },
      wrap: world => { const n = world.clash.length, max = Math.max(0, ...world.clash); return `你遇到 ${n} 次衝突，最多一次要處理 ${max} 個檔案。${max > 1 ? '同樣的工作，如果每週先合併 main，每次只會有一個。可以重來這一關比較看看。' : '每週合併，每次只處理一個，最後合進 main 就沒有事。'}各團隊的做法不同：常合併會讓歷史多出 merge commit，有些團隊改用 rebase 保持直線。共通的是別讓 branch 放太久。`; },
    },
    {
      id: 'which', name: '這個數字是哪一版算的', learn: '結果追溯到版本、git tag、在舊版本上修正', scene: 'board',
      make: () => { const a = visitorLog(4), b = counter(3); return { ...a, count: b.count, remotes: { ...a.remotes, ...b.remotes } }; },
      story: ['10 月的訪客數要發布了。數字由 visitor-count 這個 repo 算，摘要寫在另一個 repo，visitor-log。',
        '在 visitor-count 執行 python3 count.py data/2026-10.csv，把結果寫進 visitor-log 的 summary/2026-10.md。摘要還要不要寫別的，由你決定。'],
      task: '算出 10 月的數字，寫進 summary/2026-10.md，推上去。',
      setup: [`git clone ${URLS.log}`, `git clone ${URLS.count}`, 'cd visitor-count'], start: 'python3 count.py data/2026-10.csv',
      hints: ['數字算出來之後，cd ../visitor-log，看看 summary/2026-09.md 怎麼寫，照樣用 edit summary/2026-10.md 寫一份。', 'visitor-count 以後還會改，改了數字就會不一樣。想一想，以後要怎麼知道這個數字是哪一版算的。',
          '可以在 visitor-count 打 tag：git tag 2026-10，git push origin 2026-10。也可以把 git rev-parse --short HEAD 的編號寫進摘要。然後在 visitor-log 裡 git add summary/2026-10.md，git commit -m "Add October summary"，git push。'],
      later: {
        story: world => ['三個月過去了。有人拿著 10 月的摘要來問：「你們寫 12，可是現在的程式跑出來是 9。哪一個才對？」',
          `上限已經從 3 次改成 2 次，但 10 月應該照當時的規則算。另外，Ray 修過一個錯：大寫的 Delivery 會被當成訪客，10 月那份也受影響。${world.mark ? '好在你留下了當時是哪一版。' : '摘要裡只有數字，沒有寫是哪一版算的。'}`],
        task: '回到當時的版本重算出 12。再從那一版開 branch，只搬 Ray 的修正過去，算出正確的數字，把 branch 推上去。',
        start: 'git pull',
        hints: ['先在 visitor-count 執行 git pull。當時的版本，從你留的 tag 或編號找；沒有留的話，用 git log --oneline --before=2026-11-01 從日期推。', 'git switch -c october <當時的版本> 會從舊版本開一個 branch。Ray 的修正是一個 commit，用 git cherry-pick -x 搬過來，-x 會在訊息裡註明是從哪裡搬的。',
          '依序輸入：git pull，git log --oneline，git switch -c october <Add October records 的編號>，python3 count.py data/2026-10.csv（12），git cherry-pick -x <Skip deliveries written in capitals 的編號>，python3 count.py data/2026-10.csv（11），git push -u origin october。'],
      },
      step(world, w) {
        const main = far(w, URLS.log), s = text(main.files, 'summary/2026-10.md'), srv = w.remotes[URLS.count];
        if (world.later) { for (const e of w.log) if (e.ran === 'count.py' && e.clean && /2026-10/.test(e.args.join()) && /LIMIT = 3/.test(text(e.at.files, 'config.py'))) { if (e.out[0] === String(NUMBERS.octoberThen)) world.again = true; if (e.out[0] === String(NUMBERS.octoberFixed)) world.fixed = e.at; } return; }
        if (!new RegExp(`\\b${NUMBERS.octoberThen}\\b`).test(s)) return;
        const at = world.count.at(-1), sha = (s.match(/\b[0-9a-f]{7,40}\b/g) || []).some(x => at.sha.startsWith(x)), tag = Object.keys(srv.tags).find(t => srv.tags[t] === at);
        world.mark = tag ? `tag ${tag}` : sha ? '摘要裡的編號' : '';
        w.log.length = 0; world.later = skip(w, URLS.count, 90, [LIMIT2, NOV, CAPITAL]); world.repair = world.later;
        w.news.push(`── 三個月後 ──　Mina：「有人問 10 月的 12 是怎麼算的，我現在跑出來是 9。${world.mark ? '你當時有記下是哪一版嗎？' : '摘要裡沒有寫是哪一版，只能從日期推了。'}」`);
      },
      goals(world, w) {
        const s = text(far(w, URLS.log).files, 'summary/2026-10.md'), srv = w.remotes[URLS.count];
        if (!world.later) return [{ text: '10 月的數字寫進 summary/2026-10.md，推上 main', done: new RegExp(`\\b${NUMBERS.octoberThen}\\b`).test(s) }, FAST];
        return [{ text: '在當時的版本重算，得到摘要上的 12', done: !!world.again }, { text: '只搬 Ray 的修正過去，用當時的上限重算', done: !!world.fixed },
          { text: '修好的舊版本推上自己的 branch', done: !!world.fixed && Object.entries(srv.branches).some(([b, c]) => b !== 'main' && isAncestor(world.fixed, c)) }];
      },
      trouble(world, w) {
        const r = w.repos.get(COUNT), here = w.repoAt(w.cwd);
        if (!world.later) { const p = log(w), sum = text(head(p), 'summary/2026-10.md'); return sum && !new RegExp(`\\b${NUMBERS.octoberThen}\\b`).test(sum) ? 'summary/2026-10.md 裡的數字和 count.py 算出來的不一樣。' : ''; }
        if (here === r && changed(r.tree, r.work).includes('config.py')) return '你在現在的程式上改設定，湊出當時的樣子。這次也許剛好對，但別人沒辦法照做。用 git restore 還原，切到當時的版本再跑。';
        if (r.branches.main !== world.later && r.branches.main.time > world.later.time && /LIMIT = 3/.test(text(r.branches.main.files, 'config.py'))) return 'main 上的上限應該是 2。舊版本的修正要放在自己的 branch 上，不要改到 main。';
        return '';
      },
      tell(line, r, w, world) {
        const n = r.out[0];
        if (/count\.py/.test(line) && world.later && n === String(NUMBERS.octoberThen)) return ['same', '12，和摘要一模一樣。當時沒有算錯，是規則後來改了。'];
        if (/count\.py/.test(line) && world.later && n === String(NUMBERS.octoberNow)) return ['now', '9。這是現在的規則算出來的，不能拿來和 10 月的摘要比。'];
        if (/count\.py/.test(line) && world.later && n === String(NUMBERS.octoberFixed)) return ['eleven', '11。照當時的上限，再扣掉那個誤算的送貨員。這才是該更正的數字。'];
        if (/^git cherry-pick/.test(line) && !r.code) return ['picked', '只搬了 Ray 的修正，上限還是當時的 3 次。'];
        if (/^git tag/.test(line) && !r.code && !world.later) return ['tag', 'tag 也要推上去別人才看得到：git push origin <tag 名字>。'];
        return null;
      },
      quiz: { title: '結果和版本', items: [
        { q: '論文裡的一張圖，最少要記下什麼才能重做？', a: ['畫圖那天的日期', '程式的 commit、用的資料和設定', '電腦的型號'], ok: 1, why: '日期只能推測。有 commit 編號和資料，任何人都能回到同一個版本重跑。' },
        { q: '在還沒 commit 的修改上跑出了好結果。', a: ['先記下數字，之後再 commit', '先 commit 再重跑，記下 commit 編號', '截圖存證'], ok: 1, why: '沒 commit 的狀態再也回不去。先 commit，再用那一版跑，數字才對得到程式。' },
      ] },
      wrap: world => `${world.mark ? `靠著你留下的${world.mark}，馬上就回到了當時的版本。` : '摘要沒有寫版本，這次還能從日期推，是因為那個月的 commit 很少。下次在摘要裡寫下編號，或打一個 tag。'}10 月該更正成 11，不是 9：規則照當時的，錯誤要修。維護舊版本就是這樣做的，從舊版開 branch，只搬需要的修正。`,
    },
  );
  // 你的修改、判斷做完了沒、別人在 main 上的修改、消息
  const WEEKS = [
    ['第一週', 'hours.md', t => t.replace(/(East gate +)09:00/, '$108:00'), /East gate +08:00/, ['wen', 'Close the east gate at 17:00', rep('hours.md', 'East gate   09:00-18:00', 'East gate   09:00-17:00')], '同一天，Wen 在 main 上把東門的關門時間改成 17:00，因為晚上沒有警衛。'],
    ['第二週', 'rules.md', t => t.replace('times a day.', 'times a day in each wing.'), /times a day in each wing/, ['mina', 'Count at most 2 times a day', rep('rules.md', 'at most 3 times', 'at most 2 times')], 'Mina 在 main 上把每天的上限從 3 次降到 2 次，為了保護常來的人。'],
    ['第三週', 'gates.md', t => t.replace(/^(- East gate.*)$/m, '$1 (new wing)'), /East gate.*\(new wing\)/, ['zhe', 'Write down which floor', rep('gates.md', '- North gate\n- East gate\n', '- North gate, floor 1\n- East gate, floor 1\n')], 'Zhe 在 main 上幫北門和東門加上樓層。'],
  ];
})(typeof window === 'undefined' ? globalThis : window);
