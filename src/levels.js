// 前四章的十五關：文字、提示與判定。歷史資料在 story.js。後兩章在 levels-later.js 和 levels-github.js。
(function (root) {
  'use strict';
  const { build, visitorLog, URLS, PEOPLE } = root.Story;
  const { makeCommit, ancestors, isAncestor } = root.Git;
  const { HOME, noiseScale } = root.Shell;

  const LOG = `${HOME}/visitor-log`, BOX = `${HOME}/noisebox`;
  const cloneLog = [`git clone ${URLS.log}`, 'cd visitor-log'], cloneBox = [`git clone ${URLS.noisebox}`, 'cd noisebox'];
  const log = w => w.repos.get(LOG), text = (files, f) => (typeof files?.[f] === 'string' ? files[f] : '');
  const head = r => r.at?.files || {};
  const MARKS = /^(<{7}|={7}|>{7})/m;
  const noisy = files => { try { return noiseScale(files) > 0; } catch { return false; } };
  // 某個人在某個版本之後做的 commit（準備關卡用）
  const later = (parent, who, msg, changes, time) => { const [name, email] = PEOPLE[who]; return makeCommit({ files: { ...parent.files, ...changes }, parents: [parent], name, email, time, msg }); };

  const CHAPTERS = [
    { name: '一、記錄', levels: ['first', 'ignore', 'history', 'undo'] },
    { name: '二、分頭行動', levels: ['fork', 'clash', 'sync', 'shelve'] },
    { name: '三、查案', levels: ['trace', 'desk', 'lineup'] },
    { name: '四、收拾善後', levels: ['rescue', 'tidy', 'box', 'ship'] },
  ];

  const LEVELS = [
    // ---------- 一、記錄 ----------
    {
      id: 'first', name: '第一天上班', learn: 'git status、git add、git commit', scene: 'trays', make: () => visitorLog(1),
      story: ['你剛加入白噪研究室，負責統計每個月有多少人來訪。同事 Zhe 已經幫你把 visitor-log 這個專案抓下來了。',
        '南門今天裝好了計數器，但清單 gates.md 裡還沒有它。另外，資料夾裡的 todo.txt 是你自己的待辦事項，別人不需要看到。'],
      task: '在 gates.md 加上南門（South gate），做成一個 commit。不要把 todo.txt 收進去。',
      setup: cloneLog, prepare: w => w.script([{ file: 'todo.txt', text: 'buy breakfast\nask Zhe where the coffee is\n' }]),
      start: 'git status',
      hints: [
        '改檔案用 edit gates.md，會打開編輯器。加一行 - South gate，再按儲存。',
        '改完的檔案還不算記錄。git add gates.md 是挑選「這次要記的東西」，git commit 才是真的記下來。',
        '依序輸入：edit gates.md（加上 - South gate 後儲存），git add gates.md，git commit -m "Add south gate"。',
      ],
      goals(world, w) {
        const r = log(w), edited = /south/i.test(text(r.files, 'gates.md')) || /south/i.test(text(head(r), 'gates.md')), done = /south/i.test(text(head(r), 'gates.md'));
        return [
          { text: 'gates.md 裡有南門', done: edited },
          { text: '這個修改已經 commit', done },
          { text: 'todo.txt 還在資料夾裡，但沒有被記進去', done: done && 'todo.txt' in r.files && !('todo.txt' in head(r)) && !('todo.txt' in r.index) },
        ];
      },
      trouble(world, w) {
        const r = log(w);
        if ('todo.txt' in head(r)) return 'todo.txt 被一起記進 commit 了。用 git rm --cached todo.txt 讓 git 不再追蹤它，再 commit 一次。檔案本身會留著。';
        if ('todo.txt' in r.index) return 'todo.txt 也被選進去了。用 git restore --staged todo.txt 把它拿出來。';
        return '';
      },
      tell(line, r) {
        if (/^git status/.test(line)) return ['status', 'git status 會說現在有哪些變動。Untracked 是 git 還沒看過的檔案，不管它也沒關係。'];
        if (/^git add/.test(line) && !r.code) return ['add', '選好了，但還沒記下來。這一區叫暫存區，git status 會用 Changes to be committed 表示。'];
        if (/^git commit/.test(line) && !r.code) return ['commit', '記下來了。方括號裡那串編號，就是這個 commit 的名字。'];
        if (/^git commit/.test(line) && /no changes added/.test(r.out.join())) return ['nothing', 'git 不會自動把所有修改都記下來。先用 git add 告訴它要記哪些。'];
        return null;
      },
      quiz: { title: '先選，再記', items: [
        { q: '你改了三個檔案，但只有兩個跟這次的修正有關。', a: ['三個一起 commit，訊息寫清楚', 'git add 那兩個檔案，再 commit', '先把第三個檔案改回去'], ok: 1, why: '暫存區就是為了這種時候。一個 commit 只做一件事，之後要找、要還原都容易。' },
        { q: 'git add 之後又改了同一個檔案，然後直接 commit。記下來的是哪一版？', a: ['最新的內容', 'git add 當時的內容', 'git 會拒絕'], ok: 1, why: 'git add 記的是「那一刻的內容」。後來的修改要再 add 一次。' },
      ] },
      wrap: '每次都是同樣三步：git status 看狀況，git add 選要記的，git commit 記下來。資料夾裡的檔案、選好的內容、歷史，是三個不同的地方。',
    },
    {
      id: 'ignore', name: '不該進來的檔案', learn: '.gitignore、git restore --staged', scene: 'trays', make: () => visitorLog(2),
      story: ['你算好了 9 月的訪客摘要，順手打了 git add .，把所有東西都選了進去。',
        '準備 commit 前，你發現 raw/ 裡的原始記錄也在裡面。那裡記著每張門禁卡幾點幾分走過哪個門。這種東西一旦 commit 再推上去，就很難收回來了。'],
      task: '只 commit 9 月摘要，並且讓 git 以後都不理會 raw/。原始記錄要留在你的電腦上。',
      setup: cloneLog,
      prepare: w => w.script([{ file: 'raw/2026-09-north.csv', text: 'time,card\n09:02,A1730\n09:05,B0412\n' }, { file: 'raw/2026-09-south.csv', text: 'time,card\n09:11,A1730\n' }, { file: 'summary/2026-09.md', text: '# September 2026\n\nVisitors: 2071\n' }, 'git add .']),
      start: 'git status',
      hints: [
        '還沒 commit，所以來得及。git status 的括號裡就寫了怎麼把檔案從暫存區拿出來。',
        '.gitignore 這個檔案列出 git 不該理會的東西，一行一個。資料夾結尾加斜線，例如 raw/。它自己也要 commit，同事才會用到同一份規則。',
        '依序輸入：git restore --staged raw，echo "raw/" >> .gitignore，git add .gitignore summary，git commit -m "Add September summary"。',
      ],
      goals(world, w) {
        const r = log(w), mine = ancestors(r.at).filter(c => !isAncestor(c, world.log.at(-1))), raw = f => Object.keys(f).some(x => x.startsWith('raw/')), done = 'summary/2026-09.md' in head(r);
        return [
          { text: '9 月摘要已經 commit', done },
          { text: '沒有任何 commit 含有 raw/，暫存區裡也沒有', done: done && !raw(r.index) && !mine.some(c => raw(c.files)) },
          { text: '.gitignore 已經 commit，raw/ 不再出現在 git status', done: '.gitignore' in head(r) && raw(r.files) && !r.untrackedFiles.some(f => f.startsWith('raw/')) && !raw(r.index) },
        ];
      },
      trouble(world, w) {
        const r = log(w), bad = ancestors(r.at).filter(c => Object.keys(c.files).some(f => f.startsWith('raw/')));
        if (!Object.keys(r.files).some(f => f.startsWith('raw/'))) return '原始記錄從資料夾裡消失了。這一關要留著它，請重來這一關。';
        if (!bad.length) return '';
        return bad[0] === r.at && bad.length === 1 ? 'raw/ 被記進 commit 了，好在還沒推上去。用 git rm -r --cached raw 拿掉，再用 git commit --amend --no-edit 把這個 commit 換掉。' : 'raw/ 還留在比較早的 commit 裡。新的 commit 拿掉檔案，舊的 commit 還是看得到。這一關重來會比較快。';
      },
      tell(line, r) {
        if (/^git (restore --staged|reset|rm .*--cached)/.test(line) && !r.code) return ['out', '拿出來了。檔案還在資料夾裡，只是這次不記它。'];
        if (/^(echo|save)/.test(line) && /gitignore/.test(line)) return ['rule', '規則寫好了。再看一次 git status，raw/ 應該不見了。'];
        if (/^git rm(?!.*--cached)/.test(line)) return ['rm', '小心，git rm 不加 --cached 會把檔案一起刪掉。'];
        return null;
      },
      quiz: { title: '.gitignore 管得到什麼', items: [
        { q: '一個設定檔早就 commit 過了，現在才把它寫進 .gitignore。', a: ['git 從此不再理它', '沒有用，git 還是會追蹤它', '它會從歷史裡消失'], ok: 1, why: '.gitignore 只管還沒追蹤的檔案。要先 git rm --cached 檔名，讓 git 停止追蹤，規則才會生效。' },
        { q: 'API 金鑰不小心 commit 並推上公開的 repo 了，第一件事做什麼？', a: ['立刻作廢這把金鑰，換一把新的', '再 commit 一次把它刪掉', '寫進 .gitignore'], ok: 0, why: '推上去的那一刻就要當作外洩了，歷史裡也還找得到。先作廢，再慢慢清歷史。' },
      ] },
      wrap: '好習慣是別急著用 git add .，或至少在 commit 前看一眼 git status。資料、金鑰、產生出來的檔案，一開始就寫進 .gitignore 最省事。',
    },
    {
      id: 'history', name: '東門幾點關', learn: 'git log、git show、git diff', scene: 'board', make: () => visitorLog(3),
      story: ['有訪客抱怨：東門明明開到 18:00，網站上卻寫 13:00，害他白跑一趟。網站的資料來自 hours.md。',
        '沒有人承認改過時間。不過每次修改都有記錄，你可以自己查。'],
      task: '找出把東門（East gate）的關門時間從 18:00 改成 13:00 的 commit。',
      setup: cloneLog, start: 'git log --oneline',
      hints: [
        'git log 列出所有 commit。後面加上 -- hours.md，就只剩動過這個檔案的。',
        'git show 接一個編號，會顯示那次改了什麼。減號那行是改之前，加號那行是改之後。',
        '輸入 git log --oneline -- hours.md，只有三個 commit。中間那個用 git show 看看，再把編號交出來。',
      ],
      judge(sha, w) {
        if (w.slip.sha.startsWith(sha)) return { ok: true };
        const c = w.log.find(x => x.sha.startsWith(sha));
        if (!c) return { msg: '找不到這個編號，檢查一下有沒有貼錯。' };
        const was = c.parent?.files['hours.md'];
        return { msg: was === c.files['hours.md'] ? '這個 commit 沒有動到 hours.md。' : was ? '這個 commit 改了 hours.md，但沒有動到東門的時間。' : '這是最早寫下時間的 commit，那時東門還是 18:00。' };
      },
      tell(line, r, w, world) {
        if (/^git log\b.*hours\.md/.test(line) && r.out.length) return ['narrow', '只有三個 commit 動過 hours.md，範圍小多了。'];
        if (/^git log --oneline$/.test(line)) return ['list', '最上面是最新的。每行開頭是編號，後面是作者寫的訊息。'];
        if (/^git show/.test(line) && r.out.join('\n').includes(world.slip.sha)) return ['found', '看看 East gate 那一行。訊息只說對齊表格，實際上連時間也改了。'];
        return null;
      },
      quiz: { title: '看哪兩個版本的差別', items: [
        { q: '改了幾個檔案，還沒 git add，想看改了什麼。', a: ['git diff', 'git diff --staged', 'git show'], ok: 0, why: 'git diff 比的是「資料夾」和「暫存區」。git add 之後就要用 git diff --staged 才看得到。' },
        { q: '想看 hours.md 從某個 commit 到現在一共變了什麼。', a: ['git show 編號', 'git diff 編號 HEAD -- hours.md', 'git log hours.md'], ok: 1, why: 'git diff 接兩個版本，會直接比頭尾，中間改來改去的過程不會出現。' },
      ] },
      wrap: '是 Ray 對齊表格時手滑改到的。commit 訊息只說作者「想」做什麼，git show 才看得到他「真的」做了什麼。',
    },
    {
      id: 'undo', name: '三種反悔', learn: 'git restore、git commit --amend、git revert', scene: 'trays', make: () => visitorLog(3),
      story: ['今天不太順。研究室的貓走過你的鍵盤，rules.md 變得亂七八糟，還好沒有 commit。',
        '你剛才的 commit 把 README 打成 READEM，還沒推上去。而 Ray 弄錯的東門時間，早就推給所有人了。'],
      task: '用三種不同的方法，把這三件事都救回來。',
      setup: cloneLog,
      prepare: w => w.script([{ file: 'README.md', text: t => t + 'Opening hours are in hours.md.\n' }, 'git commit -am "Link hours from READEM"', { file: 'rules.md', text: 'jjjjjjkkkkkkk;;;;;;;;;\n\n\n\n]]]]]]]]\n' }]),
      start: 'git status',
      hints: [
        '三種情況用三種方法：還沒 commit 的用 git restore，剛 commit 還沒推的用 git commit --amend，已經推給別人的用 git revert。',
        '--amend 只能改最後一個 commit，所以要先改訊息，再做 revert。Ray 的那個 commit 可以用 git log --oneline -- hours.md 找到。',
        '依序輸入：git restore rules.md，git commit --amend -m "Link hours from README"，最後 git revert --no-edit 接 Ray 那個 commit 的編號。',
      ],
      goals(world, w) {
        const r = log(w), all = ancestors(r.at), mine = all.filter(c => !isAncestor(c, world.log.at(-1)));
        return [
          { text: 'rules.md 恢復原狀', done: r.files['rules.md'] === world.log.at(-1).files['rules.md'] },
          { text: '寫錯字的 commit 訊息改好了', done: !mine.some(c => /READEM/.test(c.msg)) && /Opening hours/.test(text(head(r), 'README.md')) },
          { text: '東門改回 18:00，Ray 原本的 commit 也還在歷史裡', done: /East gate\s+09:00-18:00/.test(text(head(r), 'hours.md')) && all.includes(world.slip) },
        ];
      },
      trouble(world, w) {
        const r = log(w), all = ancestors(r.at);
        if (!all.includes(world.log.at(-1))) return '你把已經推給大家的歷史改掉了，同事的 repo 會和你對不起來。用 git reflog 找回原本的位置，或重來這一關。';
        if (all.some(c => /READEM/.test(c.msg)) && !/READEM/.test(r.at.msg)) return '寫錯字的 commit 已經不是最後一個，--amend 改不到它了。這一關重來，先改訊息再 revert，會比較快。';
        return '';
      },
      tell(line, r) {
        if (/^git (restore|checkout)/.test(line) && !r.code && /rules/.test(line)) return ['restore', '回到上次 commit 的樣子了。注意，剛才亂掉的內容沒有任何記錄，restore 之後就真的找不回來。'];
        if (/^git commit --amend/.test(line) && !r.code) return ['amend', '編號變了，因為這其實是一個新的 commit，取代了舊的。所以只適合還沒推出去的。'];
        if (/^git revert/.test(line) && !r.code) return ['revert', 'revert 沒有刪掉 Ray 的 commit，而是多加一個「反過來做」的 commit。歷史只往前走，同事拉下來不會出問題。'];
        return null;
      },
      quiz: { title: '這時候該用哪一個？', items: [
        { q: '剛 commit 完，發現漏了一個檔案，還沒 push。', a: ['git revert HEAD', 'git add 那個檔案，再 git commit --amend --no-edit', '重新 clone'], ok: 1, why: '還在自己手上的 commit，直接換一個更好的就行。' },
        { q: '昨天推上 main 的功能壞了，好幾個人已經拉下來。', a: ['git revert', 'git reset --hard 再強制推送', 'git commit --amend'], ok: 0, why: '別人已經有的歷史就不要改寫。用 revert 加一個反向的 commit，大家正常拉就好。' },
      ] },
      wrap: '判斷方法只有一個問題：這個修改走到哪裡了？還在資料夾裡用 restore，剛 commit 用 --amend，已經給別人了就用 revert。',
    },

    // ---------- 二、分頭行動 ----------
    {
      id: 'fork', name: '西門蓋不蓋', learn: 'git branch、git switch、git merge', scene: 'board', make: () => visitorLog(4),
      story: ['研究室打算開西門，但主任還沒點頭。你想先把 gates.md 改好放著，又不想影響正式版。',
        '改到一半，Mina 跑來說 README 的電話寫錯了，應該是 5507，不是 5501。這個要馬上改在正式版上。'],
      task: '在新的 branch 上加西門（West gate），回到 main 修好電話，最後把兩邊合併。',
      setup: cloneLog, start: 'git switch -c west-gate',
      hints: [
        'branch 就是一條獨立的路線。git switch -c 名字 會開一條新的並走過去，git switch main 走回來。',
        '在 west-gate 上改 gates.md 並 commit。切回 main 之後，西門會從檔案裡消失，那是正常的。接著改 README.md 並 commit。',
        '兩邊都 commit 之後，人在 main，輸入 git merge west-gate --no-edit。再用 git log --oneline --graph --all 看看那條分岔又合起來的線。',
      ],
      goals(world, w) {
        const r = log(w), did = f => w.log.some(e => e.commit && f(e)), m = r.branches.main.files;
        const west = did(e => e.branch && e.branch !== 'main' && /west/i.test(text(e.commit.files, 'gates.md')));
        return [
          { text: '在 main 以外的 branch 上 commit 了西門', done: west },
          { text: '在 main 上把電話改成 5507 並 commit', done: did(e => e.branch === 'main' && /5507/.test(text(e.commit.files, 'README.md'))) },
          { text: '合併之後，main 同時有西門和新電話', done: west && /west/i.test(text(m, 'gates.md')) && /5507/.test(text(m, 'README.md')) && !/5501/.test(text(m, 'README.md')) },
        ];
      },
      trouble(world, w) {
        return !w.log.some(e => e.commit && e.branch && e.branch !== 'main' && /west/i.test(text(e.commit.files, 'gates.md'))) && w.log.some(e => e.commit && e.branch === 'main' && /west/i.test(text(e.commit.files, 'gates.md')))
          ? '西門直接 commit 在 main 上了，主任還沒同意呢。重來這一關，先用 git switch -c west-gate 開一條新的路線。' : '';
      },
      tell(line, r, w) {
        if (/^git (switch -c|checkout -b)/.test(line) && !r.code) return ['new', '新 branch 開好了。它現在和 main 指著同一個 commit，等你 commit 之後才會分開。'];
        if (/^git (switch|checkout) main/.test(line) && !r.code) return log(w).unstaged.length ? ['carry', '還沒 commit 的修改會跟著你走，所以它現在也出現在 main。先回去把它 commit 好。'] : ['back', '回到 main 了。打開 gates.md 看看，西門不在這裡，它好好地待在另一條路線上。'];
        if (/^git merge/.test(line) && /Fast-forward/.test(r.out.join())) return ['ff', '這次 main 沒有自己的新 commit，所以 git 只是把 main 往前移，叫做 fast-forward。'];
        if (/^git merge/.test(line) && /ort/.test(r.out.join())) return ['merge', '兩邊都有新東西，git 做了一個有兩個上一代的 commit，把兩條路接起來。'];
        return null;
      },
      quiz: { title: 'branch 到底是什麼', items: [
        { q: '開一個新 branch，git 做了什麼？', a: ['把整個資料夾複製一份', '多一張寫著 commit 編號的標籤', '在伺服器上開一個新專案'], ok: 1, why: 'branch 只是一個會跟著你往前移的標籤，所以開幾個都不花空間。' },
        { q: '合併完，west-gate 這個 branch 可以刪嗎？', a: ['不行，commit 會一起消失', '可以，commit 已經在 main 的歷史裡了'], ok: 1, why: '刪掉的只是標籤。git branch -d 還會先幫你檢查有沒有合併過，沒有就不給刪。' },
      ] },
      wrap: '主任同意了，西門也順利上線。沒把握的事放在自己的 branch，main 就隨時可以處理急事。',
    },
    {
      id: 'clash', name: '兩個版本的規則', learn: '解決 merge conflict', scene: 'board', make: () => visitorLog(4),
      story: ['你和 Wen 同時改了計數規則的同一行。你把「一人一天最多算 3 次」改成 2 次，Wen 則在後面加上「staff excluded」，不算員工。',
        '兩個修改都是對的，但 git 不知道該怎麼把同一行的兩個版本變成一個。'],
      task: '把 wen-rules 合併進 main，讓規則變成：Count each person at most 2 times a day, staff excluded.',
      setup: cloneLog,
      prepare: (w, world) => { w.script(['git config user.name Wen', 'git config user.email wen@whitenoise.example', 'git switch -c wen-rules', { file: 'rules.md', text: t => t.replace('3 times a day.', '3 times a day, staff excluded.') }, 'git commit -am "Leave staff out"',
        'git config user.name You', 'git config user.email you@whitenoise.example', 'git switch main', { file: 'rules.md', text: t => t.replace('3 times', '2 times') }, 'git commit -am "Count twice at most"']); world.wen = log(w).branches['wen-rules']; world.mine = log(w).branches.main; },
      start: 'git merge wen-rules',
      hints: [
        '看到 CONFLICT 不用緊張，什麼都沒壞。用 edit rules.md 打開檔案，git 把兩個版本都放在裡面了。',
        '<<<<<<< 到 ======= 之間是你的版本，======= 到 >>>>>>> 之間是 Wen 的。把整段改成一行正確的內容，三行標記都要刪掉。',
        '編輯器裡只留下 Count each person at most 2 times a day, staff excluded. 這一行，儲存。然後 git add rules.md，git commit --no-edit。',
      ],
      goals(world, w) {
        const r = log(w), ok = t => /at most 2 times a day/i.test(t) && /staff/i.test(t) && !MARKS.test(t) && !/3 times/.test(t), merged = isAncestor(world.wen, r.branches.main) && isAncestor(world.mine, r.branches.main);
        return [
          { text: '開始合併，遇到衝突', done: merged || r.op?.type === 'merge' },
          { text: 'rules.md 同時有兩個人的修改，沒有留下標記', done: ok(text(r.files, 'rules.md')) },
          { text: '合併完成並 commit', done: merged && ok(text(r.branches.main.files, 'rules.md')) },
        ];
      },
      trouble(world, w) {
        const r = log(w), t = text(r.branches.main.files, 'rules.md'), merged = isAncestor(world.wen, r.branches.main);
        if (merged && MARKS.test(t)) return '衝突標記被 commit 進去了，規則現在長得很奇怪。打開 rules.md 改好，再 commit 一次。';
        if (merged && !(/2 times/.test(t) && /staff/i.test(t))) return '合併完成了，但有一個人的修改不見了。打開 rules.md 補上，再 commit 一次。';
        return '';
      },
      tell(line, r, w) {
        if (/CONFLICT/.test(r.out.join())) return ['conflict', 'git 停下來等你決定。現在可以慢慢看，想放棄就輸入 git merge --abort，會完全回到合併之前。'];
        if (/^git merge --abort/.test(line) && !r.code) return ['abort', '回到合併之前了，準備好再試一次。'];
        if (/^git add/.test(line) && !r.code && MARKS.test(text(log(w).index, 'rules.md'))) return ['marks', '等一下，rules.md 裡還有 <<<<<<< 這種標記。git 不會幫你檢查，要自己刪乾淨。'];
        if (/^git add/.test(line) && !r.code && log(w).op) return ['resolved', 'git add 在這裡的意思是「這個檔案我解決好了」。最後再 commit，合併就完成。'];
        return null;
      },
      quiz: { title: '衝突的時候', items: [
        { q: '什麼情況會產生衝突？', a: ['兩邊改了同一個檔案', '兩邊改了同一處，而且內容不同', '兩邊都有新的 commit'], ok: 1, why: '改同一個檔案的不同地方，git 會自己合好。只有同一處或緊鄰的行才需要你決定。' },
        { q: '解到一半越改越亂，想從頭來。', a: ['刪掉資料夾重新 clone', 'git merge --abort', '先 commit 再說'], ok: 1, why: '--abort 會回到合併之前的樣子，兩邊的 commit 都不會受影響。' },
      ] },
      wrap: '衝突不是錯誤，是 git 在問你問題。先弄清楚兩邊各想做什麼，再寫出正確的內容，不是單純選一邊。',
    },
    {
      id: 'sync', name: '推不上去', learn: 'git fetch、git pull、git push', scene: 'board', make: () => visitorLog(4),
      story: ['你在自己的電腦上加好了北側門，正準備推上去給大家。',
        '同一個早上，Mina 也推了一個 commit。她動作比你快一步，而你還不知道。'],
      task: '把你的 commit 推上去，而且不能弄丟 Mina 的。',
      setup: cloneLog,
      prepare: (w, world) => {
        w.script([{ file: 'gates.md', text: t => t + '- North side gate\n' }, 'git commit -am "Add north side gate"']);
        const s = world.remotes[URLS.log], p = s.branches.main;
        world.mina = s.branches.main = later(p, 'mina', 'Add October holiday', { 'hours.md': p.files['hours.md'] + 'Closed on 10 October.\n' }, w.clock); w.clock += 60;
      },
      start: 'git push',
      hints: [
        '被拒絕是好事：如果 git 讓你推，Mina 的 commit 就會被蓋掉。你要先把她的拿下來。',
        'git fetch 只下載，不動你的檔案。git pull 是下載加合併。兩邊都有新 commit 時，git 會要你選 --rebase（把你的接到她後面）或 --no-rebase（做一個合併 commit）。',
        '輸入 git pull --rebase，再輸入 git push。千萬不要用 --force。',
      ],
      goals(world, w) {
        const r = log(w), has = (c, tip) => isAncestor(c, tip), side = t => /side gate/i.test(text(t.files, 'gates.md')), s = r.server.branches.main;
        return [
          { text: '把 Mina 的 commit 抓下來', done: r.shared.objects.has(world.mina.sha) },
          { text: '你的 main 同時有兩個人的 commit', done: has(world.mina, r.branches.main) && side(r.branches.main) },
          { text: '推上去了，兩個人的都在', done: has(world.mina, s) && side(s) },
        ];
      },
      trouble: (world, w) => (isAncestor(world.mina, log(w).server.branches.main) ? '' : '強制推送把 Mina 的 commit 從遠端蓋掉了，她現在很困惑。重來這一關，這次先把她的 commit 拉下來。'),
      tell(line, r) {
        if (/^git push/.test(line) && /fetch first/.test(r.out.join())) return ['rejected', '遠端有你沒看過的 commit，所以 git 不讓你推。這是在保護同事的東西。'];
        if (/^git fetch/.test(line) && !r.code) return ['fetch', '下載好了，你的檔案完全沒動。origin/main 是遠端的位置，用 git log --oneline --graph --all 看看兩條線。'];
        if (/divergent/.test(r.out.join())) return ['how', '兩邊都往前走了，git 要你選怎麼接。加上 --rebase 或 --no-rebase 都可以。'];
        if (/^git pull --rebase|^git rebase/.test(line) && !r.code) return ['rebase', '你的 commit 被重新做了一次，接在 Mina 後面。內容一樣，編號不同。'];
        if (/^git pull/.test(line) && /ort/.test(r.out.join())) return ['merged', '兩邊接起來了，多了一個合併 commit。'];
        return null;
      },
      quiz: { title: '三個動作的差別', items: [
        { q: '想先看看同事推了什麼，再決定要不要合併。', a: ['git pull', 'git fetch', 'git push'], ok: 1, why: 'fetch 只更新 origin/main 這類標籤，不碰你的 branch 和檔案，隨時可以放心用。' },
        { q: '你剛 rebase 過自己的 branch，只有你一個人在用，推送被拒絕。', a: ['git push --force-with-lease', 'git pull 再推', 'git push --force 到 main'], ok: 0, why: '改寫過的歷史本來就需要強制推送。--force-with-lease 會先確認遠端沒有你沒看過的東西，比 --force 安全。只用在自己的 branch。' },
      ] },
      wrap: '遠端只接受「往前走」的更新。被拒絕時先把別人的拿下來接好，再推一次。',
    },
    {
      id: 'shelve', name: '做到一半被叫走', learn: 'git stash', scene: 'trays', make: () => visitorLog(4),
      story: ['你在 autumn-rules 上改秋季的計數規則，寫到一半，連句子都還沒完成。',
        'Zhe 打來：東門從今天起提早到 16:00 關，要馬上改在 main 上。你想切過去，git 卻不讓你走。'],
      task: '把做到一半的東西收起來，在 main 上改好東門時間，再回來繼續。',
      setup: cloneLog,
      prepare: w => w.script(['git switch -c autumn-rules', { file: 'rules.md', text: t => t.replace('3 times', '2 times') }, 'git commit -am "Count twice at most in autumn"', { file: 'rules.md', text: t => t + '\nIn November, visitors who only come for the\n' }]),
      start: 'git switch main',
      hints: [
        'git 擋下來，是因為切過去會蓋掉你還沒 commit 的 rules.md。git stash 可以先把它收進抽屜。',
        '收好之後就能 git switch main。改 hours.md 裡 East gate 的關門時間，commit。做完記得切回 autumn-rules，用 git stash pop 拿出來。',
        '依序輸入：git stash，git switch main，edit hours.md（把 East gate 改成 09:00-16:00），git commit -am "Close east gate at 16:00"，git switch autumn-rules，git stash pop。',
      ],
      goals(world, w) {
        const r = log(w), HALF = /only come for the/, fixed = /East gate\s+09:00-16:00/.test(text(r.branches.main?.files, 'hours.md')) && !HALF.test(text(r.branches.main?.files, 'rules.md'));
        const back = fixed && r.head.branch === 'autumn-rules' && HALF.test(text(r.files, 'rules.md')) && !HALF.test(text(head(r), 'rules.md'));
        return [
          { text: 'main 上的東門改成 16:00 關，並且 commit', done: fixed },
          { text: '回到 autumn-rules，寫到一半的句子還在', done: back },
          { text: '抽屜清空了，沒有留下忘記的 stash', done: back && !r.stash.length },
        ];
      },
      trouble(world, w) {
        const r = log(w), HALF = /only come for the/;
        if (HALF.test(text(r.branches.main?.files, 'rules.md'))) return '寫到一半的規則跑進 main 了。重來這一關，先用 git stash 收起來再切過去。';
        if (HALF.test(text(r.branches['autumn-rules']?.files, 'rules.md'))) return '你把寫到一半的東西 commit 了。這也是一種做法，但這一關要練 stash。用 git reset HEAD~1 可以把它變回未 commit 的狀態。';
        if (!r.stash.length && !HALF.test(text(r.files, 'rules.md'))) return '寫到一半的句子不見了。如果剛才 drop 了 stash 或 restore 了檔案，就只能重來這一關。';
        return '';
      },
      tell(line, r) {
        if (/overwritten by checkout/.test(r.out.join())) return ['blocked', '切過去會蓋掉你還沒 commit 的 rules.md，所以 git 先擋下來。'];
        if (/^git stash( push.*)?$/.test(line) && !r.code) return ['stash', '收進抽屜了，資料夾回到上次 commit 的樣子。git stash list 可以看抽屜裡有什麼。'];
        if (/^git stash pop/.test(line) && !r.code) return ['pop', '拿出來了，抽屜也清空了。'];
        if (/^git stash apply/.test(line) && !r.code) return ['apply', 'apply 會把東西拿出來，但抽屜裡還留著一份。確定不需要就用 git stash drop 清掉。'];
        return null;
      },
      quiz: { title: 'stash 的界線', items: [
        { q: '你新建了一個檔案，還沒 git add 過，然後執行 git stash。', a: ['新檔案也會被收起來', '新檔案會留在資料夾裡', '新檔案會被刪掉'], ok: 1, why: 'stash 預設只收已經追蹤的檔案。要連新檔案一起收，用 git stash -u。' },
        { q: '這件事要擱置兩個星期。', a: ['git stash 放著', '在自己的 branch 上 commit', '複製一份資料夾'], ok: 1, why: 'stash 沒有名字又容易忘記，適合放幾分鐘到幾小時。要放久一點，就 commit 在 branch 上，訊息寫 wip 也沒關係。' },
      ] },
      wrap: 'stash 是暫時的抽屜，收進去就要記得拿出來。如果連檔案都不能動，例如程式正在跑，第三章會教另一種做法。',
    },

    // ---------- 三、查案 ----------
    {
      id: 'trace', name: '消失的那一行', learn: 'git log、git show、git log -S', make: r => build(r, { early: true }),
      story: ['研究室每個月公布訪客統計。公布前一定要加雜訊，才不會洩漏任何一個人的行蹤。但 11 月公布的竟然就是原始數字，加雜訊的套件 noisebox 出了問題。',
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
      id: 'desk', name: '兩個現場', learn: 'branch 與 git worktree', make: r => build(r, { early: true }),
      story: ['Wen 說 noisebox 發布 v1.0 時，雜訊明明是正常的。要相信這句話，最好親自在 v1.0 跑一次 check.py。',
        '可是你的實驗正在 noisebox 資料夾裡跑，要跑到晚上。config.py 也改到一半，還沒 commit。這個資料夾現在不能切到別的版本。'],
      task: '不動到手上的修改，在 v1.0 執行 check.py。',
      setup: [`git clone ${URLS.noisebox}`, 'cd noisebox'],
      prepare: w => w.script([{ file: '~/noisebox/config.py', text: t => t.replace('EPSILON = 1.0', 'EPSILON = 0.5') }]),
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
          { text: '收掉臨時資料夾，手上的修改都還在', done: ran && main.shared.trees.length === 1 && main.unstaged.includes('config.py') },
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
      id: 'lineup', name: '四十個嫌疑人', learn: 'git bisect', make: (r, first) => build(r, { early: !first, firstVersion: first }),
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

    // ---------- 四、收拾善後 ----------
    {
      id: 'rescue', name: '消失的報告', learn: 'git reset、git reflog', scene: 'board', ghosts: true, make: () => build(0),
      story: ['兇手找到了，你花了一個下午寫事件報告 incident.md，一共三個 commit。之後你又隨手試了一個設定，也 commit 了。',
        '試驗沒用，你想退掉最後那一個，卻把 HEAD~1 打成 HEAD~4。一個指令，整個下午的報告都不見了。'],
      task: '把三個報告的 commit 找回來，最後那個亂試的不要。',
      setup: cloneBox,
      prepare: (w, world) => { w.script([{ file: 'incident.md', text: '# Missing noise, November 2026\n\nRaw visitor numbers were published.\n' }, 'git add incident.md', 'git commit -m "Start incident report"', { file: 'incident.md', text: t => t + '\n## Cause\n\nOne commit set the noise scale to zero.\n' }, 'git commit -am "Explain the cause"',
        { file: 'incident.md', text: t => t + '\n## Next steps\n\nRun check.py before every release.\n' }, 'git commit -am "List next steps"', { file: 'config.py', text: t => t.replace('EPSILON = 1.0', 'EPSILON = 99.0') }, 'git commit -am "Try a silly epsilon"']);
      const all = ancestors(w.repos.get(BOX).at); world.bad = all[0]; world.report3 = all[1]; world.old = all[4]; w.script(['git reset --hard HEAD~4']); },
      start: 'git log --oneline -3',
      hints: [
        'reset 只是把 main 這張標籤往回移。那些 commit 還在，只是沒有標籤指著它們，所以 git log 看不到。',
        'git reflog 記著 HEAD 去過的每個地方。找到 List next steps 那一行，前面就是它的編號。',
        '輸入 git reflog，找到 commit: List next steps 那一行，再輸入 git reset --hard 接那個編號。',
      ],
      goals(world, w) {
        const r = w.repos.get(BOX), main = r.branches.main;
        return [
          { text: '有 branch 指著三個報告的 commit', done: Object.values(r.branches).some(c => isAncestor(world.report3, c)) },
          { text: 'main 上有完整的報告，沒有亂試的設定', done: main.files['incident.md'] === world.report3.files['incident.md'] && !isAncestor(world.bad, main) && !/99/.test(text(main.files, 'config.py')) },
        ];
      },
      trouble: (world, w) => (isAncestor(world.bad, w.repos.get(BOX).branches.main) ? '報告回來了，但亂試的設定也跟著回來了。這次小心一點：git reset --hard HEAD~1。' : ''),
      tell(line, r) {
        if (/^git reflog/.test(line)) return ['reflog', '每一行都是 HEAD 停過的地方，最上面是最新的。那個 reset 之前的位置都還在。'];
        if (/^git log/.test(line)) return ['log', 'log 只列得出現在走得到的 commit，所以看不到報告。換個地方找。'];
        if (/^git (reset --hard|cherry-pick|branch|merge)/.test(line) && !r.code) return ['back', '找回來了。看看 incident.md 的內容對不對。'];
        return null;
      },
      quiz: { title: '三種 reset', items: [
        { q: '最後三個 commit 太零碎，想重新整理成一個，內容都要留著。', a: ['git reset --soft HEAD~3，再 commit', 'git reset --hard HEAD~3', 'git revert HEAD~3'], ok: 0, why: '--soft 只移動標籤，修改都還在暫存區，直接 commit 就變成一個。--hard 會連檔案一起倒回去。' },
        { q: '哪一種東西 reflog 救不回來？', a: ['reset --hard 掉的 commit', '刪掉的 branch 上的 commit', '從來沒有 commit 過的修改'], ok: 2, why: '只要 commit 過，git 預設會留好幾週。沒 commit 過就沒有記錄，所以有疑慮就先 commit。' },
      ] },
      wrap: 'commit 過的東西很難真的弄丟。慌的時候先停手，不要再 reset，打開 git reflog 找回上一個好的位置。',
    },
    {
      id: 'tidy', name: '交出去之前', learn: 'git cherry-pick、git rebase -i', scene: 'board', make: () => build(0),
      story: ['為了不再發生同樣的事，你在 guard 這個 branch 寫了發布前的把關程式。功能完成了，但歷史裡夾著 wip 和 oops 兩個不能見人的 commit。',
        'Wen 的草稿 wen-draft 裡也有一個很有用的 commit：發布清單。但草稿的其他部分還沒寫完，不能整個合併。'],
      task: '把 Wen 的「Add publish checklist」搬過來，再把 wip 和 oops 併進前一個 commit。',
      setup: cloneBox,
      prepare: (w, world) => {
        const wen = ['git config user.name Wen', 'git config user.email wen@whitenoise.example'], you = ['git config user.name You', 'git config user.email you@whitenoise.example'], G = '"""Refuse to publish without noise."""\nimport sys\n\nfrom noise import noise_scale\n';
        w.script([...wen, 'git switch -c wen-draft', { file: 'dashboard.py', text: '# half done\n' }, 'git add dashboard.py', 'git commit -m "Start dashboard"', { file: 'checklist.md', text: '# Before you publish\n\n1. Run check.py\n2. Ask a second person to look\n' }, 'git add checklist.md', 'git commit -m "Add publish checklist"', { file: 'dashboard.py', text: '# still half done\nprint("todo")\n' }, 'git commit -am "Dashboard, not working yet"',
          ...you, 'git switch -c guard main', { file: 'guard.py', text: G }, 'git add guard.py', 'git commit -m "Add publish guard"', { file: 'guard.py', text: G + '\nif noise_scale() <= 0:\n    sys.exit("no noise")\n' }, 'git commit -am "wip"', { file: 'guard.py', text: G + '\nif noise_scale() <= 0:\n    sys.exit("No noise. Do not publish.")\n' }, 'git commit -am "oops"', { file: 'README.md', text: t => t + '\n## Guard\n\n`guard.py` stops a release without noise.\n' }, 'git commit -am "Document the guard"']);
        const r = w.repos.get(BOX); world.guard = r.branches.guard; world.pick = r.branches['wen-draft'].parent;
      },
      start: 'git log --oneline --graph --all -9',
      hints: [
        'git cherry-pick 接一個編號，只把那一個 commit 的修改搬到現在的 branch。編號在 git log --oneline wen-draft 裡。',
        'git rebase -i main 會打開一張清單，列出 guard 上的 commit。把 wip 和 oops 前面的 pick 改成 fixup，它們就會併進上一個 commit。',
        '先 git cherry-pick 接 Add publish checklist 的編號。再輸入 git rebase -i main，把 wip 和 oops 那兩行的 pick 改成 fixup，儲存。',
      ],
      goals(world, w) {
        const r = w.repos.get(BOX), tip = r.branches.guard || world.guard, mine = ancestors(tip).filter(c => !isAncestor(c, r.branches.main));
        return [
          { text: 'guard 上有 Wen 的發布清單，沒有寫到一半的 dashboard', done: mine.some(c => c.name === 'Wen' && /checklist/.test(c.msg)) && !('dashboard.py' in tip.files) },
          { text: 'wip 和 oops 不見了，但修改的內容都還在', done: !r.op && !mine.some(c => /^(wip|oops)/m.test(c.msg)) && tip.files['guard.py'] === world.guard.files['guard.py'] && mine.some(c => /Document the guard/.test(c.msg)) },
        ];
      },
      trouble(world, w) {
        const r = w.repos.get(BOX), tip = r.branches.guard;
        if (!tip || r.op) return '';
        if ('dashboard.py' in tip.files) return '寫到一半的 dashboard 也進來了。用 git reset --hard ORIG_HEAD 退回去，或重來這一關。';
        if (tip.files['guard.py'] !== world.guard.files['guard.py']) return 'guard.py 少了一部分修改。清單上用 drop 或刪掉整行，會連內容一起丟掉，要用 fixup。輸入 git reset --hard ORIG_HEAD 可以回到 rebase 之前。';
        return '';
      },
      tell(line, r, w) {
        if (/^git cherry-pick/.test(line) && !r.code) return ['pick', '搬過來了。作者還是 Wen，但編號不同，因為它接在不同的 commit 後面。'];
        if (/rebase/.test(line) && !r.code && w.log.some(e => e.rebase)) return ['rebase', '歷史重寫好了。每個 commit 的編號都換了，所以只在還沒給別人的 branch 上這樣做。'];
        if (w.repos.get(BOX).op?.type === 'rebase') return ['stuck', 'rebase 停在一半。解決衝突後 git add，再 git rebase --continue；想放棄就 git rebase --abort。'];
        return null;
      },
      quiz: { title: '可以改寫歷史嗎？', items: [
        { q: '你的 branch 上有十個零碎的 commit，還沒推過，準備請人 review。', a: ['直接送出，反正內容一樣', '先用 rebase -i 整理成幾個有意義的 commit', '全部 revert'], ok: 1, why: '看的人會一個一個 commit 讀。整理過的歷史好讀，之後要用 bisect 找問題也容易。' },
        { q: '大家共用的 main 上有個訊息寫得很醜。', a: ['rebase -i 改掉，再強制推送', '不要動它'], ok: 1, why: '改寫共用的歷史，會讓每個人的 repo 都對不起來。訊息不好看，沒有比這更嚴重。' },
      ] },
      wrap: '草稿可以亂，交出去的要讓人看得懂。cherry-pick 拿走你要的一個，rebase -i 整理自己的，兩者都只用在還沒分享的歷史上。',
    },
    {
      id: 'box', name: '空的證物箱', learn: 'git submodule',
      make: (r, first) => build(r, { firstVersion: first }),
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
    {
      id: 'ship', name: '真正的修好', learn: '更新 submodule：改、推、更新指標', scene: 'board', make: () => build(0),
      story: ['最後一步。noisebox 的 config.py 有一行把 / 寫成了 //，整數除法讓雜訊變成 0。改一個字就好，但它在另一個 repo 裡。',
        '報表專案 dp-report 只記著 noisebox 的某個 commit。所以要先修好 noisebox 並推上去，再讓報表指向新的 commit。Mina 正等著用報表重新發布 11 月的數字。'],
      task: '修好 noisebox，更新報表，兩個 repo 都推上去，讓 Mina 抓得到。',
      setup: [`git clone --recurse-submodules ${URLS.report}`, 'cd dp-report'], start: 'python3 report.py',
      hints: [
        '進到 vendor/noisebox，裡面是一個完整的 repo。它現在停在某個 commit 上，不在任何 branch，所以先 git switch main 再開始改。',
        '在 noisebox 裡改 config.py、commit、git push。回到 dp-report，git status 會說 vendor/noisebox 有 new commits，把它 add、commit、push。順序很重要：先推 noisebox。',
        '依序輸入：cd vendor/noisebox，git switch main，edit config.py（把 1 // CLIP 改成 1 / CLIP），git commit -am "Bring noise back"，git push，cd ../..，git add vendor/noisebox，git commit -m "Use fixed noisebox"，git push。',
      ],
      goals(world, w) {
        const far = world.remotes[URLS.noisebox].branches, main = world.remotes[URLS.report].branches.main, pin = main.files['vendor/noisebox'].gitlink, r = w.repos.get(`${HOME}/dp-report`), sub = r?.sub;
        const fixed = c => noisy(c.files) && isAncestor(world.pinned, c), here = Object.values(far).flatMap(ancestors).find(c => c.sha === pin);
        return [
          { text: '在 noisebox 裡 commit 了修正', done: !!sub && [sub.at, ...Object.values(sub.branches)].some(fixed) || fixed(far.main) },
          { text: '修正推上了 noisebox 的 main', done: fixed(far.main) },
          { text: '報表指向修好的版本，也推上去了', done: !!here && fixed(here) },
        ];
      },
      trouble(world, w) {
        const pin = world.remotes[URLS.report].branches.main.files['vendor/noisebox'].gitlink, sub = w.repos.get(`${HOME}/dp-report`)?.sub;
        if (!Object.values(world.remotes[URLS.noisebox].branches).flatMap(ancestors).some(c => c.sha === pin)) return '報表指向一個只存在你電腦裡的 commit。Mina 現在更新會失敗，因為 noisebox 還沒推上去。快到 vendor/noisebox 裡 git push。';
        if (sub && !sub.head.branch && sub.at !== world.pinned && !sub.bisect && noisy(sub.at.files) && isAncestor(world.pinned, sub.at) && !Object.values(sub.branches).some(c => isAncestor(sub.at, c))) return '這個修正不在任何 branch 上，現在切走就會找不到。先用 git switch -c fix 給它一個 branch，再切到 main 合併。';
        return '';
      },
      tell(line, r, w, world) {
        const main = w.repos.get(`${HOME}/dp-report`), sub = main?.sub, here = w.repoAt(w.cwd);
        if (/report\.py/.test(line) && w.noise <= 0) return ['raw', '現在發布的話，出去的又是原始數字。'];
        if (/report\.py/.test(line) && w.noise > 0) return ['fixed', '你電腦上的報表正常了。但別人的還沒有。'];
        if (here === sub && sub && !sub.head.branch && /^(cd|git status)/.test(line)) return ['detached', '這裡是 noisebox 自己的 repo。注意 HEAD 是 detached，也就是不在任何 branch 上。改之前先 git switch main。'];
        if (here === sub && /^git push/.test(line) && !r.code) return ['pushed', 'noisebox 的修正大家都拿得到了。不過報表還指著舊的 commit，它不會自己更新。'];
        if (here === main && /^git status/.test(line) && main?.subMoved) return ['moved', 'new commits 的意思是：vendor/noisebox 現在停的位置，和報表記的不一樣。'];
        return null;
      },
      quiz: { title: 'submodule 的順序', items: [
        { q: '為什麼要先推 noisebox，再推 dp-report？', a: ['git 規定的順序', '不然別人會拿到一個指向不存在 commit 的報表', '這樣比較快'], ok: 1, why: '主專案只記編號。編號對應的 commit 不在遠端的話，別人更新時就會失敗。' },
        { q: '同事拉了最新的 dp-report，vendor/noisebox 卻還是舊的。', a: ['他要再執行 git submodule update', '他要重新 clone', '你漏了一次 push'], ok: 0, why: 'git pull 只更新主專案記的編號，submodule 的內容要再用 git submodule update --init 換過去。' },
      ] },
      wrap: '雜訊回來了，Mina 重新發布了 11 月的數字，這次沒有洩漏任何人的行蹤。改 submodule 永遠是兩個 commit、兩次 push，先裡面，再外面。',
    },
  ];

  // 開始一關：建好遠端、抓下來、擺好現場。畫面和測試都從這裡進去
  function begin(l, round = 0, first = false) {
    const world = l.make(round, first), w = new root.Shell.World(world.remotes);
    for (const c of first && l.firstSetup || l.setup) { const r = w.run(c); if (r.code) throw new Error(`劇本錯誤：${c}\n${r.out.join('\n')}`); }
    w.history = []; l.prepare?.(w, world);
    if (l.step) { w.step = () => l.step(world, w); w.settle(); }
    return { world, w };
  }
  // 時間往後跳，期間別人在 main 上做了這些 commit
  function skip(w, url, days, list = []) {
    const s = w.remotes[url], start = w.clock;
    list.forEach((step, i) => { s.branches.main = root.Story.after(s.branches.main, step, start + Math.floor(days * 86400 * (i + 1) / (list.length + 1))); });
    w.clock = start + days * 86400;
    return s.branches.main;
  }

  root.Levels = { CHAPTERS, LEVELS, begin, tools: { skip, log, text, head, noisy, MARKS, cloneLog, LOG, BOX } };
})(typeof window === 'undefined' ? globalThis : window);
