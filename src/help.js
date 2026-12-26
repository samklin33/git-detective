// 沙盒支援哪些寫法。git <指令> --help 會接在官方用法（usage.js）後面，測試會確認每一種都真的能用。
(function (root) {
  'use strict';
  const USE = {
    'status': ['-s', '-sb'],
    'add': ['<檔案>', '.', '-A', '-u', '-f', '-p'],
    'commit': ['-m "訊息"', '-am "訊息"', '-m "訊息" <檔案>', '--amend', '--no-edit', '--allow-empty', '-s', '-q', '--fixup=<版本>'],
    'rm': ['<檔案>', '-r', '--cached', '-f'],
    'restore': ['<檔案>', '--staged', '--worktree', '--source=<版本>', '--ours <檔案>', '--theirs <檔案>'],
    'mv': ['<檔案> <新名字>', '-n', '-v', '-f', '-k'],
    'clean': ['-n', '-f', '-fd', '-fx', '-fX', '-q'],
    'reset': ['--soft', '--mixed', '--hard', '<檔案>'],
    'log': ['--oneline', '--oneline --graph --all', '--stat', '-p', '-n <數量>', '--name-only', '--name-status', '--numstat', '--shortstat', '--format=<格式>', '--date=short', '-S <文字>', '-G <樣式>', '--since=<日期>', '--until=<日期>', '--author=<名字>', '--grep=<文字>', '--reverse', '--merges', '--no-merges', '--first-parent', '--follow <檔案>', '-- <檔案>', 'A..B', '-i', '--no-decorate', '--abbrev-commit'],
    'show': ['<版本>', '<版本>:<檔案>', '--stat', '--name-only', '--name-status', '--format=<格式>', '--oneline', '-s'],
    'blame': ['<檔案>', '-L 3,8 <檔案>', '-L 3,+5 <檔案>', '-s <檔案>', '-e <檔案>', '--date=short <檔案>', '<版本> <檔案>'],
    'grep': ['<文字>', '-n <文字>', '-i <文字>', '-l <文字>', '-c <文字>', '-w <文字>', '-v <文字>', '-E <樣式>', '-F <文字>', '<文字> <版本>', '<文字> -- <檔案>', '--cached <文字>'],
    'shortlog': ['HEAD', '-s HEAD', '-n HEAD', '-e HEAD', '--no-merges', '--all'],
    'diff': ['--staged', '--stat', '--name-only', '--name-status', '--numstat', '--shortstat', '--quiet', '--exit-code', 'A..B', '-- <檔案>'],
    'checkout': ['<branch>', '-b <名字>', '--detach', '<版本> -- <檔案>', '--ours <檔案>', '--theirs <檔案>'],
    'switch': ['<branch>', '-', '-c <名字>', '--detach'],
    'branch': ['<名字>', '-a', '-r', '-l', '-v', '-vv', '-d', '-D', '-m', '-u origin/main', '--unset-upstream', '--merged', '--no-merged', '--contains <版本>', '--no-contains <版本>', '--show-current'],
    'tag': ['<名字>', '-a <名字> -m "說明"', '-l', '-n', '-d', '-f', '--contains <版本>'],
    'merge': ['<branch>', '--no-ff <branch>', '--ff-only <branch>', '--squash <branch>', '--no-edit <branch>', '-m "訊息" <branch>', '--continue', '--abort'],
    'stash': ['push', 'push -m "訊息"', 'push -u', 'push -- <檔案>', 'list', 'show', 'show -p', 'apply', 'pop', 'drop', 'clear'],
    'reflog': ['-n<數量>'],
    'cherry-pick': ['<版本>', 'A..B', '-x <版本>', '-m 1 <合併的版本>', '--continue', '--skip', '--abort'],
    'revert': ['<版本>', '--no-edit', '-m 1 <合併的版本>', '--continue', '--skip', '--abort'],
    'rebase': ['<branch>', '--onto <版本> <版本>', '-i <版本>', '--continue', '--skip', '--abort'],
    'remote': ['-v', 'get-url origin'],
    'fetch': ['origin', 'origin <branch>', '--all', '--prune', '--tags'],
    'push': ['-u origin <branch>', '--force-with-lease', '--force', '--tags', '-d'],
    'pull': ['--rebase', '--no-rebase', '--ff-only', 'origin <branch>'],
    'describe': ['--tags', '--always'],
    'rev-parse': ['<版本>', '--short <版本>', '--abbrev-ref HEAD', '--show-toplevel'],
    'rev-list': ['HEAD', '--count HEAD', '--reverse HEAD', '--merges HEAD', '--no-merges HEAD', '--first-parent HEAD', '--all'],
    'merge-base': ['<版本> <版本>', '--is-ancestor <版本> <版本>'],
    'cat-file': ['-t <版本>', '-p <版本>'],
    'ls-files': [],
    'ls-tree': ['-r <版本>'],
    'config': ['user.name', 'user.email', '--global alias.co checkout', 'pull.rebase true', '--list', '--get user.name', '--unset alias.co'],
    'submodule': ['status', 'init', 'update', 'update --init', 'update --recursive', 'update --remote'],
    'bisect': ['start <壞的> <好的>', 'good', 'bad', 'skip', 'run <指令>', 'log', 'reset'],
    'worktree': ['add <資料夾> <版本>', 'add -b <branch> <資料夾>', 'list', 'remove <資料夾>', 'prune'],
    'clone': ['<網址>', '--recurse-submodules'],
    'init': ['<資料夾>'],
  };
  const NOTE = {
    add: '用 -p 時，g（跳到某一塊）、/（搜尋）和 e（手動修改）不能用。',
    commit: '不寫 -m 會打開網頁上的編輯器，狀態說明比真的 git 簡短一點。',
    config: '可以設 user.*、alias.*、pull.rebase、pull.ff、push.autoSetupRemote、fetch.prune。設定在這一關裡共用，不分 repo。',
    remote: '每個 repo 只有 origin 一個遠端，不能新增。',
    log: '--graph 只能搭配 --oneline，不能再加篩選條件。',
    rebase: '-i 的清單可以用 pick、squash、fixup、drop。',
  };
  // 手冊的檔名：指令是 git-<名字>，說明文章是 git<名字>
  const docName = c => {
    const { ABOUT, GUIDES, ALL } = root.Usage;
    if (!c || /^git|^scalar$/.test(c)) return c || 'git';
    return c in GUIDES || (c in ABOUT && ALL.indexOf(`\n   ${c} `) > ALL.indexOf('\nUser-facing repository')) ? `git${c}` : `git-${c}`;
  };
  const manual = c => `https://git-scm.com/docs/${docName(c)}`;
  root.GitHelp = { USE, NOTE, manual, docName };
})(typeof window === 'undefined' ? globalThis : window);
