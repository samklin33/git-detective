// 由 tools/build-usage.js 產生，不要手改。
// GIT：`git --help` 與 `git <指令> -h` 的原文，git 2.43，GPL-2.0，https://git-scm.com
// GH：`gh <指令> --help` 的原文，gh 2.89.0，MIT，https://github.com/cli/cli
(function (root) {
  'use strict';
  const GIT = {
    "": `usage: git [-v | --version] [-h | --help] [-C <path>] [-c <name>=<value>]
           [--exec-path[=<path>]] [--html-path] [--man-path] [--info-path]
           [-p | --paginate | -P | --no-pager] [--no-replace-objects] [--bare]
           [--git-dir=<path>] [--work-tree=<path>] [--namespace=<name>]
           [--config-env=<name>=<envvar>] <command> [<args>]

These are common Git commands used in various situations:

start a working area (see also: git help tutorial)
   clone     Clone a repository into a new directory
   init      Create an empty Git repository or reinitialize an existing one

work on the current change (see also: git help everyday)
   add       Add file contents to the index
   mv        Move or rename a file, a directory, or a symlink
   restore   Restore working tree files
   rm        Remove files from the working tree and from the index

examine the history and state (see also: git help revisions)
   bisect    Use binary search to find the commit that introduced a bug
   diff      Show changes between commits, commit and working tree, etc
   grep      Print lines matching a pattern
   log       Show commit logs
   show      Show various types of objects
   status    Show the working tree status

grow, mark and tweak your common history
   branch    List, create, or delete branches
   commit    Record changes to the repository
   merge     Join two or more development histories together
   rebase    Reapply commits on top of another base tip
   reset     Reset current HEAD to the specified state
   switch    Switch branches
   tag       Create, list, delete or verify a tag object signed with GPG

collaborate (see also: git help workflows)
   fetch     Download objects and refs from another repository
   pull      Fetch from and integrate with another repository or a local branch
   push      Update remote refs along with associated objects

'git help -a' and 'git help -g' list available subcommands and some
concept guides. See 'git help <command>' or 'git help <concept>'
to read about a specific subcommand or concept.
See 'git help git' for an overview of the system.`,
    "add": `usage: git add [<options>] [--] <pathspec>...

    -n, --[no-]dry-run    dry run
    -v, --[no-]verbose    be verbose

    -i, --[no-]interactive
                          interactive picking
    -p, --[no-]patch      select hunks interactively
    -e, --[no-]edit       edit current diff and apply
    -f, --[no-]force      allow adding otherwise ignored files
    -u, --[no-]update     update tracked files
    --[no-]renormalize    renormalize EOL of tracked files (implies -u)
    -N, --[no-]intent-to-add
                          record only the fact that the path will be added later
    -A, --[no-]all        add changes from all tracked and untracked files
    --[no-]ignore-removal ignore paths removed in the working tree (same as --no-all)
    --[no-]refresh        don't add, only refresh the index
    --[no-]ignore-errors  just skip files which cannot be added because of errors
    --[no-]ignore-missing check if - even missing - files are ignored in dry run
    --[no-]sparse         allow updating entries outside of the sparse-checkout cone
    --[no-]chmod (+|-)x   override the executable bit of the listed files
    --[no-]pathspec-from-file <file>
                          read pathspec from file
    --[no-]pathspec-file-nul
                          with --pathspec-from-file, pathspec elements are separated with NUL character`,
    "am": `usage: git am [<options>] [(<mbox> | <Maildir>)...]
   or: git am [<options>] (--continue | --skip | --abort)

    -i, --[no-]interactive
                          run interactively
    -n, --no-verify       bypass pre-applypatch and applypatch-msg hooks
    --verify              opposite of --no-verify
    -3, --[no-]3way       allow fall back on 3way merging if needed
    -q, --[no-]quiet      be quiet
    -s, --[no-]signoff    add a Signed-off-by trailer to the commit message
    -u, --[no-]utf8       recode into utf8 (default)
    -k, --[no-]keep       pass -k flag to git-mailinfo
    --[no-]keep-non-patch pass -b flag to git-mailinfo
    -m, --[no-]message-id pass -m flag to git-mailinfo
    --[no-]keep-cr        pass --keep-cr flag to git-mailsplit for mbox format
    -c, --[no-]scissors   strip everything before a scissors line
    --quoted-cr <action>  pass it through git-mailinfo
    --[no-]whitespace <action>
                          pass it through git-apply
    --[no-]ignore-space-change
                          pass it through git-apply
    --[no-]ignore-whitespace
                          pass it through git-apply
    --[no-]directory <root>
                          pass it through git-apply
    --[no-]exclude <path> pass it through git-apply
    --[no-]include <path> pass it through git-apply
    -C <n>                pass it through git-apply
    -p <num>              pass it through git-apply
    --[no-]patch-format <format>
                          format the patch(es) are in
    --[no-]reject         pass it through git-apply
    --[no-]resolvemsg ... override error message when patch failure occurs
    --continue            continue applying patches after resolving a conflict
    -r, --resolved        synonyms for --continue
    --skip                skip the current patch
    --abort               restore the original branch and abort the patching operation
    --quit                abort the patching operation but keep HEAD where it is
    --show-current-patch[=(diff|raw)]
                          show the patch being applied
    --allow-empty         record the empty patch as an empty commit
    --[no-]committer-date-is-author-date
                          lie about committer date
    --[no-]ignore-date    use current timestamp for author date
    --[no-]rerere-autoupdate
                          update the index with reused conflict resolution if possible
    -S, --[no-]gpg-sign[=<key-id>]
                          GPG-sign commits
    --empty (stop|drop|keep)
                          how to handle empty patches`,
    "annotate": `usage: git annotate [<options>] [<rev-opts>] [<rev>] [--] <file>

    <rev-opts> are documented in git-rev-list(1)

    --[no-]incremental    show blame entries as we find them, incrementally
    -b                    do not show object names of boundary commits (Default: off)
    --[no-]root           do not treat root commits as boundaries (Default: off)
    --[no-]show-stats     show work cost statistics
    --[no-]progress       force progress reporting
    --[no-]score-debug    show output score for blame entries
    -f, --[no-]show-name  show original filename (Default: auto)
    -n, --[no-]show-number
                          show original linenumber (Default: off)
    -p, --[no-]porcelain  show in a format designed for machine consumption
    --[no-]line-porcelain show porcelain format with per-line commit information
    -c                    use the same output mode as git-annotate (Default: off)
    -t                    show raw timestamp (Default: off)
    -l                    show long commit SHA1 (Default: off)
    -s                    suppress author name and timestamp (Default: off)
    -e, --[no-]show-email show author email instead of name (Default: off)
    -w                    ignore whitespace differences
    --[no-]ignore-rev <rev>
                          ignore <rev> when blaming
    --[no-]ignore-revs-file <file>
                          ignore revisions from <file>
    --[no-]color-lines    color redundant metadata from previous line differently
    --[no-]color-by-age   color lines by age
    --[no-]minimal        spend extra cycles to find better match
    -S <file>             use revisions from <file> instead of calling git-rev-list
    --[no-]contents <file>
                          use <file>'s contents as the final image
    -C[<score>]           find line copies within and across files
    -M[<score>]           find line movements within and across files
    -L <range>            process only line range <start>,<end> or function :<funcname>
    --[no-]abbrev[=<n>]   use <n> digits to display object names`,
    "apply": `usage: git apply [<options>] [<patch>...]

    --exclude <path>      don't apply changes matching the given path
    --include <path>      apply changes matching the given path
    -p <num>              remove <num> leading slashes from traditional diff paths
    --no-add              ignore additions made by the patch
    --add                 opposite of --no-add
    --[no-]stat           instead of applying the patch, output diffstat for the input
    --[no-]numstat        show number of added and deleted lines in decimal notation
    --[no-]summary        instead of applying the patch, output a summary for the input
    --[no-]check          instead of applying the patch, see if the patch is applicable
    --[no-]index          make sure the patch is applicable to the current index
    -N, --[no-]intent-to-add
                          mark new files with \`git add --intent-to-add\`
    --[no-]cached         apply a patch without touching the working tree
    --[no-]unsafe-paths   accept a patch that touches outside the working area
    --[no-]apply          also apply the patch (use with --stat/--summary/--check)
    -3, --[no-]3way       attempt three-way merge, fall back on normal patch if that fails
    --[no-]build-fake-ancestor <file>
                          build a temporary index based on embedded index information
    -z                    paths are separated with NUL character
    -C <n>                ensure at least <n> lines of context match
    --[no-]whitespace <action>
                          detect new or modified lines that have whitespace errors
    --[no-]ignore-space-change
                          ignore changes in whitespace when finding context
    --[no-]ignore-whitespace
                          ignore changes in whitespace when finding context
    -R, --[no-]reverse    apply the patch in reverse
    --[no-]unidiff-zero   don't expect at least one line of context
    --[no-]reject         leave the rejected hunks in corresponding *.rej files
    --[no-]allow-overlap  allow overlapping hunks
    -v, --[no-]verbose    be more verbose
    -q, --[no-]quiet      be more quiet
    --[no-]inaccurate-eof tolerate incorrectly detected missing new-line at the end of file
    --[no-]recount        do not trust the line counts in the hunk headers
    --[no-]directory <root>
                          prepend <root> to all filenames
    --[no-]allow-empty    don't return error for empty patches`,
    "archive": `usage: git archive [<options>] <tree-ish> [<path>...]
   or: git archive --list
   or: git archive --remote <repo> [--exec <cmd>] [<options>] <tree-ish> [<path>...]
   or: git archive --remote <repo> [--exec <cmd>] --list

    --[no-]format <fmt>   archive format
    --[no-]prefix <prefix>
                          prepend prefix to each pathname in the archive
    --[no-]add-file <file>
                          add untracked file to archive
    --[no-]add-virtual-file <path:content>
                          add untracked file to archive
    -o, --[no-]output <file>
                          write the archive to this file
    --[no-]worktree-attributes
                          read .gitattributes in working directory
    -v, --[no-]verbose    report archived files on stderr
    --mtime <time>        set modification time of archive entries
    -NUM                  set compression level

    -l, --[no-]list       list supported archive formats

    --[no-]remote <repo>  retrieve the archive from remote repository <repo>
    --[no-]exec <command> path to the remote git-upload-archive command`,
    "bisect": `usage: git bisect start [--term-(new|bad)=<term> --term-(old|good)=<term>]    [--no-checkout] [--first-parent] [<bad> [<good>...]] [--]    [<pathspec>...]
   or: git bisect (good|bad) [<rev>...]
   or: git bisect terms [--term-good | --term-bad]
   or: git bisect skip [(<rev>|<range>)...]
   or: git bisect next
   or: git bisect reset [<commit>]
   or: git bisect visualize
   or: git bisect replay <logfile>
   or: git bisect log
   or: git bisect run <cmd> [<arg>...]`,
    "blame": `usage: git blame [<options>] [<rev-opts>] [<rev>] [--] <file>

    <rev-opts> are documented in git-rev-list(1)

    --[no-]incremental    show blame entries as we find them, incrementally
    -b                    do not show object names of boundary commits (Default: off)
    --[no-]root           do not treat root commits as boundaries (Default: off)
    --[no-]show-stats     show work cost statistics
    --[no-]progress       force progress reporting
    --[no-]score-debug    show output score for blame entries
    -f, --[no-]show-name  show original filename (Default: auto)
    -n, --[no-]show-number
                          show original linenumber (Default: off)
    -p, --[no-]porcelain  show in a format designed for machine consumption
    --[no-]line-porcelain show porcelain format with per-line commit information
    -c                    use the same output mode as git-annotate (Default: off)
    -t                    show raw timestamp (Default: off)
    -l                    show long commit SHA1 (Default: off)
    -s                    suppress author name and timestamp (Default: off)
    -e, --[no-]show-email show author email instead of name (Default: off)
    -w                    ignore whitespace differences
    --[no-]ignore-rev <rev>
                          ignore <rev> when blaming
    --[no-]ignore-revs-file <file>
                          ignore revisions from <file>
    --[no-]color-lines    color redundant metadata from previous line differently
    --[no-]color-by-age   color lines by age
    --[no-]minimal        spend extra cycles to find better match
    -S <file>             use revisions from <file> instead of calling git-rev-list
    --[no-]contents <file>
                          use <file>'s contents as the final image
    -C[<score>]           find line copies within and across files
    -M[<score>]           find line movements within and across files
    -L <range>            process only line range <start>,<end> or function :<funcname>
    --[no-]abbrev[=<n>]   use <n> digits to display object names`,
    "branch": `usage: git branch [<options>] [-r | -a] [--merged] [--no-merged]
   or: git branch [<options>] [-f] [--recurse-submodules] <branch-name> [<start-point>]
   or: git branch [<options>] [-l] [<pattern>...]
   or: git branch [<options>] [-r] (-d | -D) <branch-name>...
   or: git branch [<options>] (-m | -M) [<old-branch>] <new-branch>
   or: git branch [<options>] (-c | -C) [<old-branch>] <new-branch>
   or: git branch [<options>] [-r | -a] [--points-at]
   or: git branch [<options>] [-r | -a] [--format]

Generic options
    -v, --[no-]verbose    show hash and subject, give twice for upstream branch
    -q, --[no-]quiet      suppress informational messages
    -t, --[no-]track[=(direct|inherit)]
                          set branch tracking configuration
    -u, --[no-]set-upstream-to <upstream>
                          change the upstream info
    --[no-]unset-upstream unset the upstream info
    --[no-]color[=<when>] use colored output
    -r, --remotes         act on remote-tracking branches
    --contains <commit>   print only branches that contain the commit
    --no-contains <commit>
                          print only branches that don't contain the commit
    --[no-]abbrev[=<n>]   use <n> digits to display object names

Specific git-branch actions:
    -a, --all             list both remote-tracking and local branches
    -d, --[no-]delete     delete fully merged branch
    -D                    delete branch (even if not merged)
    -m, --[no-]move       move/rename a branch and its reflog
    -M                    move/rename a branch, even if target exists
    --[no-]omit-empty     do not output a newline after empty formatted refs
    -c, --[no-]copy       copy a branch and its reflog
    -C                    copy a branch, even if target exists
    -l, --[no-]list       list branch names
    --[no-]show-current   show current branch name
    --[no-]create-reflog  create the branch's reflog
    --[no-]edit-description
                          edit the description for the branch
    -f, --[no-]force      force creation, move/rename, deletion
    --merged <commit>     print only branches that are merged
    --no-merged <commit>  print only branches that are not merged
    --[no-]column[=<style>]
                          list branches in columns
    --[no-]sort <key>     field name to sort on
    --[no-]points-at <object>
                          print only branches of the object
    -i, --[no-]ignore-case
                          sorting and filtering are case insensitive
    --[no-]recurse-submodules
                          recurse through submodules
    --[no-]format <format>
                          format to use for the output`,
    "bugreport": `usage: git bugreport [(-o | --output-directory) <path>] [(-s | --suffix) <format>]
                     [--diagnose[=<mode>]]

    --[no-]diagnose[=<mode>]
                          create an additional zip archive of detailed diagnostics (default 'stats')
    -o, --[no-]output-directory <path>
                          specify a destination for the bugreport file(s)
    -s, --[no-]suffix <format>
                          specify a strftime format suffix for the filename(s)`,
    "bundle": `usage: git bundle create [-q | --quiet | --progress]
                         [--version=<version>] <file> <git-rev-list-args>
   or: git bundle verify [-q | --quiet] <file>
   or: git bundle list-heads <file> [<refname>...]
   or: git bundle unbundle [--progress] <file> [<refname>...]`,
    "cat-file": `usage: git cat-file <type> <object>
   or: git cat-file (-e | -p) <object>
   or: git cat-file (-t | -s) [--allow-unknown-type] <object>
   or: git cat-file (--textconv | --filters)
                    [<rev>:<path|tree-ish> | --path=<path|tree-ish> <rev>]
   or: git cat-file (--batch | --batch-check | --batch-command) [--batch-all-objects]
                    [--buffer] [--follow-symlinks] [--unordered]
                    [--textconv | --filters] [-Z]

Check object existence or emit object contents
    -e                    check if <object> exists
    -p                    pretty-print <object> content

Emit [broken] object attributes
    -t                    show object type (one of 'blob', 'tree', 'commit', 'tag', ...)
    -s                    show object size
    --[no-]allow-unknown-type
                          allow -s and -t to work with broken/corrupt objects
    --[no-]use-mailmap    use mail map file
    --[no-]mailmap        alias of --use-mailmap

Batch objects requested on stdin (or --batch-all-objects)
    --batch[=<format>]    show full <object> or <rev> contents
    --batch-check[=<format>]
                          like --batch, but don't emit <contents>
    -Z                    stdin and stdout is NUL-terminated
    --batch-command[=<format>]
                          read commands from stdin
    --batch-all-objects   with --batch[-check]: ignores stdin, batches all known objects

Change or optimize batch output
    --[no-]buffer         buffer --batch output
    --[no-]follow-symlinks
                          follow in-tree symlinks
    --[no-]unordered      do not order objects before emitting them

Emit object (blob or tree) with conversion or filter (stand-alone, or with batch)
    --textconv            run textconv on object's content
    --filters             run filters on object's content
    --[no-]path blob|tree use a <path> for (--textconv | --filters); Not with 'batch'`,
    "check-attr": `usage: git check-attr [--source <tree-ish>] [-a | --all | <attr>...] [--] <pathname>...
   or: git check-attr --stdin [-z] [--source <tree-ish>] [-a | --all | <attr>...]

    -a, --[no-]all        report all attributes set on file
    --[no-]cached         use .gitattributes only from the index
    --[no-]stdin          read file names from stdin
    -z                    terminate input and output records by a NUL character
    --[no-]source <tree-ish>
                          which tree-ish to check attributes at`,
    "check-ignore": `usage: git check-ignore [<options>] <pathname>...
   or: git check-ignore [<options>] --stdin

    -q, --[no-]quiet      suppress progress reporting
    -v, --[no-]verbose    be verbose

    --[no-]stdin          read file names from stdin
    -z                    terminate input and output records by a NUL character
    -n, --[no-]non-matching
                          show non-matching input paths
    --no-index            ignore index when checking
    --index               opposite of --no-index`,
    "check-mailmap": `usage: git check-mailmap [<options>] <contact>...

    --[no-]stdin          also read contacts from stdin`,
    "check-ref-format": `usage: git check-ref-format [--normalize] [<options>] <refname>
   or: git check-ref-format --branch <branchname-shorthand>`,
    "checkout": `usage: git checkout [<options>] <branch>
   or: git checkout [<options>] [<branch>] -- <file>...

    -b <branch>           create and checkout a new branch
    -B <branch>           create/reset and checkout a branch
    -l                    create reflog for new branch
    --[no-]guess          second guess 'git checkout <no-such-branch>' (default)
    --[no-]overlay        use overlay mode (default)
    -q, --[no-]quiet      suppress progress reporting
    --[no-]recurse-submodules[=<checkout>]
                          control recursive updating of submodules
    --[no-]progress       force progress reporting
    -m, --[no-]merge      perform a 3-way merge with the new branch
    --[no-]conflict <style>
                          conflict style (merge, diff3, or zdiff3)
    -d, --[no-]detach     detach HEAD at named commit
    -t, --[no-]track[=(direct|inherit)]
                          set branch tracking configuration
    -f, --[no-]force      force checkout (throw away local modifications)
    --[no-]orphan <new-branch>
                          new unparented branch
    --[no-]overwrite-ignore
                          update ignored files (default)
    --[no-]ignore-other-worktrees
                          do not check if another worktree is holding the given ref
    -2, --ours            checkout our version for unmerged files
    -3, --theirs          checkout their version for unmerged files
    -p, --[no-]patch      select hunks interactively
    --[no-]ignore-skip-worktree-bits
                          do not limit pathspecs to sparse entries only
    --[no-]pathspec-from-file <file>
                          read pathspec from file
    --[no-]pathspec-file-nul
                          with --pathspec-from-file, pathspec elements are separated with NUL character`,
    "checkout-index": `usage: git checkout-index [<options>] [--] [<file>...]

    -a, --[no-]all        check out all files in the index
    --[no-]ignore-skip-worktree-bits
                          do not skip files with skip-worktree set
    -f, --[no-]force      force overwrite of existing files
    -q, --[no-]quiet      no warning for existing files and files not in index
    -n, --no-create       don't checkout new files
    --create              opposite of --no-create
    -u, --[no-]index      update stat information in the index file
    -z                    paths are separated with NUL character
    --[no-]stdin          read list of paths from the standard input
    --[no-]temp           write the content to temporary files
    --[no-]prefix <string>
                          when creating files, prepend <string>
    --stage (1|2|3|all)   copy out the files from named stage`,
    "cherry": `usage: git cherry [-v] [<upstream> [<head> [<limit>]]]

    --[no-]abbrev[=<n>]   use <n> digits to display object names
    -v, --[no-]verbose    be verbose`,
    "cherry-pick": `usage: git cherry-pick [--edit] [-n] [-m <parent-number>] [-s] [-x] [--ff]
                       [-S[<keyid>]] <commit>...
   or: git cherry-pick (--continue | --skip | --abort | --quit)

    --quit                end revert or cherry-pick sequence
    --continue            resume revert or cherry-pick sequence
    --abort               cancel revert or cherry-pick sequence
    --skip                skip current commit and continue
    --[no-]cleanup <mode> how to strip spaces and #comments from message
    -n, --no-commit       don't automatically commit
    --commit              opposite of --no-commit
    -e, --[no-]edit       edit the commit message
    -s, --[no-]signoff    add a Signed-off-by trailer
    -m, --[no-]mainline <parent-number>
                          select mainline parent
    --[no-]rerere-autoupdate
                          update the index with reused conflict resolution if possible
    --[no-]strategy <strategy>
                          merge strategy
    -X, --[no-]strategy-option <option>
                          option for merge strategy
    -S, --[no-]gpg-sign[=<key-id>]
                          GPG sign commit
    -x                    append commit name
    --[no-]ff             allow fast-forward
    --[no-]allow-empty    preserve initially empty commits
    --[no-]allow-empty-message
                          allow commits with empty messages
    --[no-]keep-redundant-commits
                          keep redundant, empty commits`,
    "clean": `usage: git clean [-d] [-f] [-i] [-n] [-q] [-e <pattern>] [-x | -X] [--] [<pathspec>...]

    -q, --[no-]quiet      do not print names of files removed
    -n, --[no-]dry-run    dry run
    -f, --[no-]force      force
    -i, --[no-]interactive
                          interactive cleaning
    -d                    remove whole directories
    -e, --exclude <pattern>
                          add <pattern> to ignore rules
    -x                    remove ignored files, too
    -X                    remove only ignored files`,
    "clone": `usage: git clone [<options>] [--] <repo> [<dir>]

    -v, --[no-]verbose    be more verbose
    -q, --[no-]quiet      be more quiet
    --[no-]progress       force progress reporting
    --[no-]reject-shallow don't clone shallow repository
    -n, --no-checkout     don't create a checkout
    --checkout            opposite of --no-checkout
    --[no-]bare           create a bare repository
    --[no-]mirror         create a mirror repository (implies bare)
    -l, --[no-]local      to clone from a local repository
    --no-hardlinks        don't use local hardlinks, always copy
    --hardlinks           opposite of --no-hardlinks
    -s, --[no-]shared     setup as shared repository
    --[no-]recurse-submodules[=<pathspec>]
                          initialize submodules in the clone
    --[no-]recursive[=<pathspec>]
                          alias of --recurse-submodules
    -j, --[no-]jobs <n>   number of submodules cloned in parallel
    --[no-]template <template-directory>
                          directory from which templates will be used
    --[no-]reference <repo>
                          reference repository
    --[no-]reference-if-able <repo>
                          reference repository
    --[no-]dissociate     use --reference only while cloning
    -o, --[no-]origin <name>
                          use <name> instead of 'origin' to track upstream
    -b, --[no-]branch <branch>
                          checkout <branch> instead of the remote's HEAD
    -u, --[no-]upload-pack <path>
                          path to git-upload-pack on the remote
    --[no-]depth <depth>  create a shallow clone of that depth
    --[no-]shallow-since <time>
                          create a shallow clone since a specific time
    --[no-]shallow-exclude <revision>
                          deepen history of shallow clone, excluding rev
    --[no-]single-branch  clone only one branch, HEAD or --branch
    --no-tags             don't clone any tags, and make later fetches not to follow them
    --tags                opposite of --no-tags
    --[no-]shallow-submodules
                          any cloned submodules will be shallow
    --[no-]separate-git-dir <gitdir>
                          separate git dir from working tree
    -c, --[no-]config <key=value>
                          set config inside the new repository
    --[no-]server-option <server-specific>
                          option to transmit
    -4, --ipv4            use IPv4 addresses only
    -6, --ipv6            use IPv6 addresses only
    --[no-]filter <args>  object filtering
    --[no-]also-filter-submodules
                          apply partial clone filters to submodules
    --[no-]remote-submodules
                          any cloned submodules will use their remote-tracking branch
    --[no-]sparse         initialize sparse-checkout file to include only files at root
    --[no-]bundle-uri <uri>
                          a URI for downloading bundles before fetching from origin remote`,
    "column": `usage: git column [<options>]

    --[no-]command <name> lookup config vars
    --[no-]mode[=<style>] layout to use
    --[no-]raw-mode <n>   layout to use
    --[no-]width <n>      maximum width
    --[no-]indent <string>
                          padding space on left border
    --[no-]nl <string>    padding space on right border
    --[no-]padding <n>    padding space between columns`,
    "commit": `usage: git commit [-a | --interactive | --patch] [-s] [-v] [-u<mode>] [--amend]
                  [--dry-run] [(-c | -C | --squash) <commit> | --fixup [(amend|reword):]<commit>)]
                  [-F <file> | -m <msg>] [--reset-author] [--allow-empty]
                  [--allow-empty-message] [--no-verify] [-e] [--author=<author>]
                  [--date=<date>] [--cleanup=<mode>] [--[no-]status]
                  [-i | -o] [--pathspec-from-file=<file> [--pathspec-file-nul]]
                  [(--trailer <token>[(=|:)<value>])...] [-S[<keyid>]]
                  [--] [<pathspec>...]

    -q, --[no-]quiet      suppress summary after successful commit
    -v, --[no-]verbose    show diff in commit message template

Commit message options
    -F, --[no-]file <file>
                          read message from file
    --[no-]author <author>
                          override author for commit
    --[no-]date <date>    override date for commit
    -m, --[no-]message <message>
                          commit message
    -c, --[no-]reedit-message <commit>
                          reuse and edit message from specified commit
    -C, --[no-]reuse-message <commit>
                          reuse message from specified commit
    --[no-]fixup [(amend|reword):]commit
                          use autosquash formatted message to fixup or amend/reword specified commit
    --[no-]squash <commit>
                          use autosquash formatted message to squash specified commit
    --[no-]reset-author   the commit is authored by me now (used with -C/-c/--amend)
    --trailer <trailer>   add custom trailer(s)
    -s, --[no-]signoff    add a Signed-off-by trailer
    -t, --[no-]template <file>
                          use specified template file
    -e, --[no-]edit       force edit of commit
    --[no-]cleanup <mode> how to strip spaces and #comments from message
    --[no-]status         include status in commit message template
    -S, --[no-]gpg-sign[=<key-id>]
                          GPG sign commit

Commit contents options
    -a, --[no-]all        commit all changed files
    -i, --[no-]include    add specified files to index for commit
    --[no-]interactive    interactively add files
    -p, --[no-]patch      interactively add changes
    -o, --[no-]only       commit only specified files
    -n, --no-verify       bypass pre-commit and commit-msg hooks
    --verify              opposite of --no-verify
    --[no-]dry-run        show what would be committed
    --[no-]short          show status concisely
    --[no-]branch         show branch information
    --[no-]ahead-behind   compute full ahead/behind values
    --[no-]porcelain      machine-readable output
    --[no-]long           show status in long format (default)
    -z, --[no-]null       terminate entries with NUL
    --[no-]amend          amend previous commit
    --no-post-rewrite     bypass post-rewrite hook
    --post-rewrite        opposite of --no-post-rewrite
    -u, --[no-]untracked-files[=<mode>]
                          show untracked files, optional modes: all, normal, no. (Default: all)
    --[no-]pathspec-from-file <file>
                          read pathspec from file
    --[no-]pathspec-file-nul
                          with --pathspec-from-file, pathspec elements are separated with NUL character`,
    "commit-graph": `usage: git commit-graph verify [--object-dir <dir>] [--shallow] [--[no-]progress]
   or: git commit-graph write [--object-dir <dir>] [--append]
                              [--split[=<strategy>]] [--reachable | --stdin-packs | --stdin-commits]
                              [--changed-paths] [--[no-]max-new-filters <n>] [--[no-]progress]
                              <split options>

    --[no-]object-dir <dir>
                          the object directory to store the graph`,
    "commit-tree": `usage: git commit-tree <tree> [(-p <parent>)...]
   or: git commit-tree [(-p <parent>)...] [-S[<keyid>]] [(-m <message>)...]
                       [(-F <file>)...] <tree>

    -p <parent>           id of a parent commit object
    -m <message>          commit message
    -F <file>             read commit log message from file
    -S, --[no-]gpg-sign[=<key-id>]
                          GPG sign commit`,
    "config": `usage: git config [<options>]

Config file location
    --[no-]global         use global config file
    --[no-]system         use system config file
    --[no-]local          use repository config file
    --[no-]worktree       use per-worktree config file
    -f, --[no-]file <file>
                          use given config file
    --[no-]blob <blob-id> read config from given blob object

Action
    --[no-]get            get value: name [value-pattern]
    --[no-]get-all        get all values: key [value-pattern]
    --[no-]get-regexp     get values for regexp: name-regex [value-pattern]
    --[no-]get-urlmatch   get value specific for the URL: section[.var] URL
    --[no-]replace-all    replace all matching variables: name value [value-pattern]
    --[no-]add            add a new variable: name value
    --[no-]unset          remove a variable: name [value-pattern]
    --[no-]unset-all      remove all matches: name [value-pattern]
    --[no-]rename-section rename section: old-name new-name
    --[no-]remove-section remove a section: name
    -l, --[no-]list       list all
    --[no-]fixed-value    use string equality when comparing values to 'value-pattern'
    -e, --[no-]edit       open an editor
    --[no-]get-color      find the color configured: slot [default]
    --[no-]get-colorbool  find the color setting: slot [stdout-is-tty]

Type
    -t, --[no-]type <type>
                          value is given this type
    --bool                value is "true" or "false"
    --int                 value is decimal number
    --bool-or-int         value is --bool or --int
    --bool-or-str         value is --bool or string
    --path                value is a path (file or directory name)
    --expiry-date         value is an expiry date

Other
    -z, --[no-]null       terminate values with NUL byte
    --[no-]name-only      show variable names only
    --[no-]includes       respect include directives on lookup
    --[no-]show-origin    show origin of config (file, standard input, blob, command line)
    --[no-]show-scope     show scope of config (worktree, local, global, system, command)
    --[no-]default <value>
                          with --get, use default value when missing entry`,
    "count-objects": `usage: git count-objects [-v] [-H | --human-readable]

    -v, --[no-]verbose    be verbose
    -H, --[no-]human-readable
                          print sizes in human readable format`,
    "credential": `usage: git credential (fill|approve|reject)`,
    "credential-cache": `usage: git credential-cache [<options>] <action>

    --[no-]timeout <n>    number of seconds to cache credentials
    --[no-]socket <path>  path of cache-daemon socket`,
    "credential-store": `usage: git credential-store [<options>] <action>

    --[no-]file <path>    fetch and store credentials in <path>`,
    "daemon": `usage: git daemon [--verbose] [--syslog] [--export-all]
           [--timeout=<n>] [--init-timeout=<n>] [--max-connections=<n>]
           [--strict-paths] [--base-path=<path>] [--base-path-relaxed]
           [--user-path | --user-path=<path>]
           [--interpolated-path=<path>]
           [--reuseaddr] [--pid-file=<file>]
           [--(enable|disable|allow-override|forbid-override)=<service>]
           [--access-hook=<path>]
           [--inetd | [--listen=<host_or_ipaddr>] [--port=<n>]
                      [--detach] [--user=<user> [--group=<group>]]
           [--log-destination=(stderr|syslog|none)]
           [<directory>...]`,
    "describe": `usage: git describe [--all] [--tags] [--contains] [--abbrev=<n>] [<commit-ish>...]
   or: git describe [--all] [--tags] [--contains] [--abbrev=<n>] --dirty[=<mark>]
   or: git describe <blob>

    --[no-]contains       find the tag that comes after the commit
    --[no-]debug          debug search strategy on stderr
    --[no-]all            use any ref
    --[no-]tags           use any tag, even unannotated
    --[no-]long           always use long format
    --[no-]first-parent   only follow first parent
    --[no-]abbrev[=<n>]   use <n> digits to display object names
    --[no-]exact-match    only output exact matches
    --[no-]candidates <n> consider <n> most recent tags (default: 10)
    --[no-]match <pattern>
                          only consider tags matching <pattern>
    --[no-]exclude <pattern>
                          do not consider tags matching <pattern>
    --[no-]always         show abbreviated commit object as fallback
    --[no-]dirty[=<mark>] append <mark> on dirty working tree (default: "-dirty")
    --[no-]broken[=<mark>]
                          append <mark> on broken working tree (default: "-broken")`,
    "diagnose": `usage: git diagnose [(-o | --output-directory) <path>] [(-s | --suffix) <format>]
                    [--mode=<mode>]

    -o, --[no-]output-directory <path>
                          specify a destination for the diagnostics archive
    -s, --[no-]suffix <format>
                          specify a strftime format suffix for the filename
    --mode (stats|all)    specify the content of the diagnostic archive`,
    "diff": `usage: git diff [<options>] [<commit>] [--] [<path>...]
   or: git diff [<options>] --cached [--merge-base] [<commit>] [--] [<path>...]
   or: git diff [<options>] [--merge-base] <commit> [<commit>...] <commit> [--] [<path>...]
   or: git diff [<options>] <commit>...<commit> [--] [<path>...]
   or: git diff [<options>] <blob> <blob>
   or: git diff [<options>] --no-index [--] <path> <path>

common diff options:
  -z            output diff-raw with lines terminated with NUL.
  -p            output patch format.
  -u            synonym for -p.
  --patch-with-raw
                output both a patch and the diff-raw format.
  --stat        show diffstat instead of patch.
  --numstat     show numeric diffstat instead of patch.
  --patch-with-stat
                output a patch and prepend its diffstat.
  --name-only   show only names of changed files.
  --name-status show names and status of changed files.
  --full-index  show full object name on index lines.
  --abbrev=<n>  abbreviate object names in diff-tree header and diff-raw.
  -R            swap input file pairs.
  -B            detect complete rewrites.
  -M            detect renames.
  -C            detect copies.
  --find-copies-harder
                try unchanged files as candidate for copy detection.
  -l<n>         limit rename attempts up to <n> paths.
  -O<file>      reorder diffs according to the <file>.
  -S<string>    find filepair whose only one side contains the string.
  --pickaxe-all
                show all files diff when -S is used and hit is found.
  -a  --text    treat all files as text.`,
    "diff-files": `usage: git diff-files [-q] [-0 | -1 | -2 | -3 | -c | --cc] [<common-diff-options>] [<path>...]

common diff options:
  -z            output diff-raw with lines terminated with NUL.
  -p            output patch format.
  -u            synonym for -p.
  --patch-with-raw
                output both a patch and the diff-raw format.
  --stat        show diffstat instead of patch.
  --numstat     show numeric diffstat instead of patch.
  --patch-with-stat
                output a patch and prepend its diffstat.
  --name-only   show only names of changed files.
  --name-status show names and status of changed files.
  --full-index  show full object name on index lines.
  --abbrev=<n>  abbreviate object names in diff-tree header and diff-raw.
  -R            swap input file pairs.
  -B            detect complete rewrites.
  -M            detect renames.
  -C            detect copies.
  --find-copies-harder
                try unchanged files as candidate for copy detection.
  -l<n>         limit rename attempts up to <n> paths.
  -O<file>      reorder diffs according to the <file>.
  -S<string>    find filepair whose only one side contains the string.
  --pickaxe-all
                show all files diff when -S is used and hit is found.
  -a  --text    treat all files as text.`,
    "diff-index": `usage: git diff-index [-m] [--cached] [--merge-base] [<common-diff-options>] <tree-ish> [<path>...]

common diff options:
  -z            output diff-raw with lines terminated with NUL.
  -p            output patch format.
  -u            synonym for -p.
  --patch-with-raw
                output both a patch and the diff-raw format.
  --stat        show diffstat instead of patch.
  --numstat     show numeric diffstat instead of patch.
  --patch-with-stat
                output a patch and prepend its diffstat.
  --name-only   show only names of changed files.
  --name-status show names and status of changed files.
  --full-index  show full object name on index lines.
  --abbrev=<n>  abbreviate object names in diff-tree header and diff-raw.
  -R            swap input file pairs.
  -B            detect complete rewrites.
  -M            detect renames.
  -C            detect copies.
  --find-copies-harder
                try unchanged files as candidate for copy detection.
  -l<n>         limit rename attempts up to <n> paths.
  -O<file>      reorder diffs according to the <file>.
  -S<string>    find filepair whose only one side contains the string.
  --pickaxe-all
                show all files diff when -S is used and hit is found.
  -a  --text    treat all files as text.`,
    "diff-tree": `usage: git diff-tree [--stdin] [-m] [-s] [-v] [--no-commit-id] [--pretty]
              [-t] [-r] [-c | --cc] [--combined-all-paths] [--root] [--merge-base]
              [<common-diff-options>] <tree-ish> [<tree-ish>] [<path>...]

  -r            diff recursively
  -c            show combined diff for merge commits
  --cc          show combined diff for merge commits removing uninteresting hunks
  --combined-all-paths
                show name of file in all parents for combined diffs
  --root        include the initial commit as diff against /dev/null

common diff options:
  -z            output diff-raw with lines terminated with NUL.
  -p            output patch format.
  -u            synonym for -p.
  --patch-with-raw
                output both a patch and the diff-raw format.
  --stat        show diffstat instead of patch.
  --numstat     show numeric diffstat instead of patch.
  --patch-with-stat
                output a patch and prepend its diffstat.
  --name-only   show only names of changed files.
  --name-status show names and status of changed files.
  --full-index  show full object name on index lines.
  --abbrev=<n>  abbreviate object names in diff-tree header and diff-raw.
  -R            swap input file pairs.
  -B            detect complete rewrites.
  -M            detect renames.
  -C            detect copies.
  --find-copies-harder
                try unchanged files as candidate for copy detection.
  -l<n>         limit rename attempts up to <n> paths.
  -O<file>      reorder diffs according to the <file>.
  -S<string>    find filepair whose only one side contains the string.
  --pickaxe-all
                show all files diff when -S is used and hit is found.
  -a  --text    treat all files as text.`,
    "difftool": `usage: git difftool [<options>] [<commit> [<commit>]] [--] [<path>...]

    -g, --[no-]gui        use \`diff.guitool\` instead of \`diff.tool\`
    -d, --[no-]dir-diff   perform a full-directory diff
    -y, --no-prompt       do not prompt before launching a diff tool
    --[no-]symlinks       use symlinks in dir-diff mode
    -t, --[no-]tool <tool>
                          use the specified diff tool
    --[no-]tool-help      print a list of diff tools that may be used with \`--tool\`
    --[no-]trust-exit-code
                          make 'git-difftool' exit when an invoked diff tool returns a non-zero exit code
    -x, --[no-]extcmd <command>
                          specify a custom command for viewing diffs
    --no-index            passed to \`diff\`
    --index               opposite of --no-index`,
    "fast-export": `usage: git fast-export [<rev-list-opts>]

    --[no-]progress <n>   show progress after <n> objects
    --[no-]signed-tags <mode>
                          select handling of signed tags
    --[no-]tag-of-filtered-object <mode>
                          select handling of tags that tag filtered objects
    --[no-]reencode <mode>
                          select handling of commit messages in an alternate encoding
    --[no-]export-marks <file>
                          dump marks to this file
    --[no-]import-marks <file>
                          import marks from this file
    --[no-]import-marks-if-exists <file>
                          import marks from this file if it exists
    --[no-]fake-missing-tagger
                          fake a tagger when tags lack one
    --[no-]full-tree      output full tree for each commit
    --[no-]use-done-feature
                          use the done feature to terminate the stream
    --no-data             skip output of blob data
    --data                opposite of --no-data
    --[no-]refspec <refspec>
                          apply refspec to exported refs
    --[no-]anonymize      anonymize output
    --anonymize-map <from:to>
                          convert <from> to <to> in anonymized output
    --[no-]reference-excluded-parents
                          reference parents which are not in fast-export stream by object id
    --[no-]show-original-ids
                          show original object ids of blobs/commits
    --[no-]mark-tags      label tags with mark ids`,
    "fast-import": `usage: git fast-import [--date-format=<f>] [--max-pack-size=<n>] [--big-file-threshold=<n>] [--depth=<n>] [--active-branches=<n>] [--export-marks=<marks.file>]`,
    "fetch": `usage: git fetch [<options>] [<repository> [<refspec>...]]
   or: git fetch [<options>] <group>
   or: git fetch --multiple [<options>] [(<repository> | <group>)...]
   or: git fetch --all [<options>]

    -v, --[no-]verbose    be more verbose
    -q, --[no-]quiet      be more quiet
    --[no-]all            fetch from all remotes
    --[no-]set-upstream   set upstream for git pull/fetch
    -a, --[no-]append     append to .git/FETCH_HEAD instead of overwriting
    --[no-]atomic         use atomic transaction to update references
    --[no-]upload-pack <path>
                          path to upload pack on remote end
    -f, --[no-]force      force overwrite of local reference
    -m, --[no-]multiple   fetch from multiple remotes
    -t, --[no-]tags       fetch all tags and associated objects
    -n                    do not fetch all tags (--no-tags)
    -j, --[no-]jobs <n>   number of submodules fetched in parallel
    --[no-]prefetch       modify the refspec to place all refs within refs/prefetch/
    -p, --[no-]prune      prune remote-tracking branches no longer on remote
    -P, --[no-]prune-tags prune local tags no longer on remote and clobber changed tags
    --[no-]recurse-submodules[=<on-demand>]
                          control recursive fetching of submodules
    --[no-]dry-run        dry run
    --[no-]porcelain      machine-readable output
    --[no-]write-fetch-head
                          write fetched references to the FETCH_HEAD file
    -k, --[no-]keep       keep downloaded pack
    -u, --[no-]update-head-ok
                          allow updating of HEAD ref
    --[no-]progress       force progress reporting
    --[no-]depth <depth>  deepen history of shallow clone
    --[no-]shallow-since <time>
                          deepen history of shallow repository based on time
    --[no-]shallow-exclude <revision>
                          deepen history of shallow clone, excluding rev
    --[no-]deepen <n>     deepen history of shallow clone
    --unshallow           convert to a complete repository
    --refetch             re-fetch without negotiating common commits
    --[no-]update-shallow accept refs that update .git/shallow
    --refmap <refmap>     specify fetch refmap
    -o, --[no-]server-option <server-specific>
                          option to transmit
    -4, --ipv4            use IPv4 addresses only
    -6, --ipv6            use IPv6 addresses only
    --[no-]negotiation-tip <revision>
                          report that we have only objects reachable from this object
    --[no-]negotiate-only do not fetch a packfile; instead, print ancestors of negotiation tips
    --[no-]filter <args>  object filtering
    --[no-]auto-maintenance
                          run 'maintenance --auto' after fetching
    --[no-]auto-gc        run 'maintenance --auto' after fetching
    --[no-]show-forced-updates
                          check for forced-updates on all updated branches
    --[no-]write-commit-graph
                          write the commit-graph after fetching
    --[no-]stdin          accept refspecs from stdin`,
    "fetch-pack": `usage: git fetch-pack [--all] [--stdin] [--quiet | -q] [--keep | -k] [--thin] [--include-tag] [--upload-pack=<git-upload-pack>] [--depth=<n>] [--no-progress] [--diag-url] [-v] [<host>:]<directory> [<refs>...]`,
    "fmt-merge-msg": `usage: git fmt-merge-msg [-m <message>] [--log[=<n>] | --no-log] [--file <file>]

    --[no-]log[=<n>]      populate log with at most <n> entries from shortlog
    -m, --[no-]message <text>
                          use <text> as start of message
    --[no-]into-name <name>
                          use <name> instead of the real target branch
    -F, --[no-]file <file>
                          file to read from`,
    "for-each-ref": `usage: git for-each-ref [<options>] [<pattern>]
   or: git for-each-ref [--points-at <object>]
   or: git for-each-ref [--merged [<commit>]] [--no-merged [<commit>]]
   or: git for-each-ref [--contains [<commit>]] [--no-contains [<commit>]]

    -s, --[no-]shell      quote placeholders suitably for shells
    -p, --[no-]perl       quote placeholders suitably for perl
    --[no-]python         quote placeholders suitably for python
    --[no-]tcl            quote placeholders suitably for Tcl
    --[no-]omit-empty     do not output a newline after empty formatted refs

    --[no-]count <n>      show only <n> matched refs
    --[no-]format <format>
                          format to use for the output
    --[no-]color[=<when>] respect format colors
    --[no-]exclude <pattern>
                          exclude refs which match pattern
    --[no-]sort <key>     field name to sort on
    --[no-]points-at <object>
                          print only refs which points at the given object
    --merged <commit>     print only refs that are merged
    --no-merged <commit>  print only refs that are not merged
    --contains <commit>   print only refs which contain the commit
    --no-contains <commit>
                          print only refs which don't contain the commit
    --[no-]ignore-case    sorting and filtering are case insensitive
    --[no-]stdin          read reference patterns from stdin`,
    "for-each-repo": `usage: git for-each-repo --config=<config> [--] <arguments>

    --[no-]config <config>
                          config key storing a list of repository paths`,
    "format-patch": `usage: git format-patch [<options>] [<since> | <revision-range>]

    -n, --[no-]numbered   use [PATCH n/m] even with a single patch
    -N, --no-numbered     use [PATCH] even with multiple patches
    -s, --[no-]signoff    add a Signed-off-by trailer
    --[no-]stdout         print patches to standard out
    --[no-]cover-letter   generate a cover letter
    --[no-]numbered-files use simple number sequence for output file names
    --[no-]suffix <sfx>   use <sfx> instead of '.patch'
    --[no-]start-number <n>
                          start numbering patches at <n> instead of 1
    -v, --[no-]reroll-count <reroll-count>
                          mark the series as Nth re-roll
    --[no-]filename-max-length <n>
                          max length of output filename
    --[no-]rfc            use [RFC PATCH] instead of [PATCH]
    --[no-]cover-from-description <cover-from-description-mode>
                          generate parts of a cover letter based on a branch's description
    --[no-]description-file <file>
                          use branch description from file
    --subject-prefix <prefix>
                          use [<prefix>] instead of [PATCH]
    -o, --output-directory <dir>
                          store resulting files in <dir>
    -k, --keep-subject    don't strip/add [PATCH]
    --no-binary           don't output binary diffs
    --binary              opposite of --no-binary
    --[no-]zero-commit    output all-zero hash in From header
    --[no-]ignore-if-in-upstream
                          don't include a patch matching a commit upstream
    -p, --no-stat         show patch format instead of default (patch + stat)

Messaging
    --[no-]add-header <header>
                          add email header
    --[no-]to <email>     add To: header
    --[no-]cc <email>     add Cc: header
    --[no-]from[=<ident>] set From address to <ident> (or committer ident if absent)
    --[no-]in-reply-to <message-id>
                          make first mail a reply to <message-id>
    --[no-]attach[=<boundary>]
                          attach the patch
    --inline[=<boundary>] inline the patch
    --[no-]thread[=<style>]
                          enable message threading, styles: shallow, deep
    --[no-]signature <signature>
                          add a signature
    --[no-]base <base-commit>
                          add prerequisite tree info to the patch series
    --[no-]signature-file <file>
                          add a signature from a file
    -q, --[no-]quiet      don't print the patch filenames
    --[no-]progress       show progress while generating patches
    --[no-]interdiff <rev>
                          show changes against <rev> in cover letter or single patch
    --[no-]range-diff <refspec>
                          show changes against <refspec> in cover letter or single patch
    --[no-]creation-factor <n>
                          percentage by which creation is weighted
    --[no-]force-in-body-from
                          show in-body From: even if identical to the e-mail header`,
    "fsck": `usage: git fsck [--tags] [--root] [--unreachable] [--cache] [--no-reflogs]
                [--[no-]full] [--strict] [--verbose] [--lost-found]
                [--[no-]dangling] [--[no-]progress] [--connectivity-only]
                [--[no-]name-objects] [<object>...]

    -v, --[no-]verbose    be verbose
    --[no-]unreachable    show unreachable objects
    --[no-]dangling       show dangling objects
    --[no-]tags           report tags
    --[no-]root           report root nodes
    --[no-]cache          make index objects head nodes
    --[no-]reflogs        make reflogs head nodes (default)
    --[no-]full           also consider packs and alternate objects
    --[no-]connectivity-only
                          check only connectivity
    --[no-]strict         enable more strict checking
    --[no-]lost-found     write dangling objects in .git/lost-found
    --[no-]progress       show progress
    --[no-]name-objects   show verbose names for reachable objects`,
    "gc": `usage: git gc [<options>]

    -q, --[no-]quiet      suppress progress reporting
    --[no-]prune[=<date>] prune unreferenced objects
    --[no-]cruft          pack unreferenced objects separately
    --max-cruft-size <n>  with --cruft, limit the size of new cruft packs
    --[no-]aggressive     be more thorough (increased runtime)
    --[no-]auto           enable auto-gc mode
    --[no-]force          force running gc even if there may be another gc running
    --[no-]keep-largest-pack
                          repack all other packs except the largest pack`,
    "get-tar-commit-id": `usage: git get-tar-commit-id`,
    "grep": `usage: git grep [<options>] [-e] <pattern> [<rev>...] [[--] <path>...]

    --[no-]cached         search in index instead of in the work tree
    --no-index            find in contents not managed by git
    --index               opposite of --no-index
    --[no-]untracked      search in both tracked and untracked files
    --[no-]exclude-standard
                          ignore files specified via '.gitignore'
    --[no-]recurse-submodules
                          recursively search in each submodule

    -v, --[no-]invert-match
                          show non-matching lines
    -i, --[no-]ignore-case
                          case insensitive matching
    -w, --[no-]word-regexp
                          match patterns only at word boundaries
    -a, --[no-]text       process binary files as text
    -I                    don't match patterns in binary files
    --[no-]textconv       process binary files with textconv filters
    -r, --[no-]recursive  search in subdirectories (default)
    --max-depth <n>       descend at most <n> levels

    -E, --[no-]extended-regexp
                          use extended POSIX regular expressions
    -G, --[no-]basic-regexp
                          use basic POSIX regular expressions (default)
    -F, --[no-]fixed-strings
                          interpret patterns as fixed strings
    -P, --[no-]perl-regexp
                          use Perl-compatible regular expressions

    -n, --[no-]line-number
                          show line numbers
    --[no-]column         show column number of first match
    -h                    don't show filenames
    -H                    show filenames
    --[no-]full-name      show filenames relative to top directory
    -l, --[no-]files-with-matches
                          show only filenames instead of matching lines
    --[no-]name-only      synonym for --files-with-matches
    -L, --[no-]files-without-match
                          show only the names of files without match
    -z, --[no-]null       print NUL after filenames
    -o, --[no-]only-matching
                          show only matching parts of a line
    -c, --[no-]count      show the number of matches instead of matching lines
    --[no-]color[=<when>] highlight matches
    --[no-]break          print empty line between matches from different files
    --[no-]heading        show filename only once above matches from same file

    -C, --[no-]context <n>
                          show <n> context lines before and after matches
    -B, --[no-]before-context <n>
                          show <n> context lines before matches
    -A, --[no-]after-context <n>
                          show <n> context lines after matches
    --[no-]threads <n>    use <n> worker threads
    -NUM                  shortcut for -C NUM
    -p, --[no-]show-function
                          show a line with the function name before matches
    -W, --[no-]function-context
                          show the surrounding function

    -f <file>             read patterns from file
    -e <pattern>          match <pattern>
    --and                 combine patterns specified with -e
    --or
    --not
    (
    )
    -q, --[no-]quiet      indicate hit with exit status without output
    --[no-]all-match      show only matches from files that match all patterns

    -O, --[no-]open-files-in-pager[=<pager>]
                          show matching files in the pager
    --[no-]ext-grep       allow calling of grep(1) (ignored by this build)
    -m, --[no-]max-count <n>
                          maximum number of results per file`,
    "hash-object": `usage: git hash-object [-t <type>] [-w] [--path=<file> | --no-filters]
                       [--stdin [--literally]] [--] <file>...
   or: git hash-object [-t <type>] [-w] --stdin-paths [--no-filters]

    -t <type>             object type
    -w                    write the object into the object database
    --[no-]stdin          read the object from stdin
    --[no-]stdin-paths    read file names from stdin
    --no-filters          store file as is without filters
    --filters             opposite of --no-filters
    --[no-]literally      just hash any random garbage to create corrupt objects for debugging Git
    --[no-]path <file>    process file as it were from this path`,
    "help": `usage: git help [-a|--all] [--[no-]verbose] [--[no-]external-commands] [--[no-]aliases]
   or: git help [[-i|--info] [-m|--man] [-w|--web]] [<command>|<doc>]
   or: git help [-g|--guides]
   or: git help [-c|--config]
   or: git help [--user-interfaces]
   or: git help [--developer-interfaces]

    -a, --all             print all available commands
    --[no-]external-commands
                          show external commands in --all
    --[no-]aliases        show aliases in --all
    -m, --[no-]man        show man page
    -w, --[no-]web        show manual in web browser
    -i, --[no-]info       show info page
    -v, --[no-]verbose    print command description
    -g, --guides          print list of useful guides
    --user-interfaces     print list of user-facing repository, command and file interfaces
    --developer-interfaces
                          print list of file formats, protocols and other developer interfaces
    -c, --config          print all configuration variable names`,
    "hook": `usage: git hook run [--ignore-missing] [--to-stdin=<path>] <hook-name> [-- <hook-args>]`,
    "imap-send": `usage: git imap-send [-v] [-q] [--[no-]curl] < <mbox>

    -v, --[no-]verbose    be more verbose
    -q, --[no-]quiet      be more quiet
    --[no-]curl           use libcurl to communicate with the IMAP server`,
    "index-pack": `usage: git index-pack [-v] [-o <index-file>] [--keep | --keep=<msg>] [--[no-]rev-index] [--verify] [--strict] (<pack-file> | --stdin [--fix-thin] [<pack-file>])`,
    "init": `usage: git init [-q | --quiet] [--bare] [--template=<template-directory>]
                [--separate-git-dir <git-dir>] [--object-format=<format>]
                [-b <branch-name> | --initial-branch=<branch-name>]
                [--shared[=<permissions>]] [<directory>]

    --[no-]template <template-directory>
                          directory from which templates will be used
    --[no-]bare           create a bare repository
    --shared[=<permissions>]
                          specify that the git repository is to be shared amongst several users
    -q, --[no-]quiet      be quiet
    --[no-]separate-git-dir <gitdir>
                          separate git dir from working tree
    -b, --[no-]initial-branch <name>
                          override the name of the initial branch
    --[no-]object-format <hash>
                          specify the hash algorithm to use`,
    "instaweb": `usage: git instaweb [options] (--start | --stop | --restart)

    -l, --[no-]local      only bind on 127.0.0.1
    -p, --[no-]port ...   the port to bind to
    -d, --[no-]httpd ...  the command to launch
    -b, --[no-]browser ...
                          the browser to launch
    -m, --[no-]module-path ...
                          the module path (only needed for apache2)

Action
    --[no-]stop           stop the web server
    --[no-]start          start the web server
    --[no-]restart        restart the web server`,
    "interpret-trailers": `usage: git interpret-trailers [--in-place] [--trim-empty]
                              [(--trailer (<key>|<keyAlias>)[(=|:)<value>])...]
                              [--parse] [<file>...]

    --[no-]in-place       edit files in place
    --[no-]trim-empty     trim empty trailers
    --[no-]where <placement>
                          where to place the new trailer
    --[no-]if-exists <action>
                          action if trailer already exists
    --[no-]if-missing <action>
                          action if trailer is missing
    --[no-]only-trailers  output only the trailers
    --[no-]only-input     do not apply trailer.* configuration variables
    --[no-]unfold         reformat multiline trailer values as single-line values
    --parse               alias for --only-trailers --only-input --unfold
    --no-divider          do not treat "---" as the end of input
    --divider             opposite of --no-divider
    --[no-]trailer <trailer>
                          trailer(s) to add`,
    "log": `usage: git log [<options>] [<revision-range>] [[--] <path>...]
   or: git show [<options>] <object>...

    -q, --[no-]quiet      suppress diff output
    --[no-]source         show source
    --[no-]use-mailmap    use mail map file
    --[no-]mailmap        alias of --use-mailmap
    --clear-decorations   clear all previously-defined decoration filters
    --[no-]decorate-refs <pattern>
                          only decorate refs that match <pattern>
    --[no-]decorate-refs-exclude <pattern>
                          do not decorate refs that match <pattern>
    --[no-]decorate[=...] decorate options
    -L <range:file>       trace the evolution of line range <start>,<end> or function :<funcname> in <file>`,
    "ls-files": `usage: git ls-files [<options>] [<file>...]

    -z                    separate paths with the NUL character
    -t                    identify the file status with tags
    -v                    use lowercase letters for 'assume unchanged' files
    -f                    use lowercase letters for 'fsmonitor clean' files
    -c, --[no-]cached     show cached files in the output (default)
    -d, --[no-]deleted    show deleted files in the output
    -m, --[no-]modified   show modified files in the output
    -o, --[no-]others     show other files in the output
    -i, --[no-]ignored    show ignored files in the output
    -s, --[no-]stage      show staged contents' object name in the output
    -k, --[no-]killed     show files on the filesystem that need to be removed
    --[no-]directory      show 'other' directories' names only
    --[no-]eol            show line endings of files
    --[no-]empty-directory
                          don't show empty directories
    -u, --[no-]unmerged   show unmerged files in the output
    --[no-]resolve-undo   show resolve-undo information
    -x, --exclude <pattern>
                          skip files matching pattern
    -X, --exclude-from <file>
                          read exclude patterns from <file>
    --[no-]exclude-per-directory <file>
                          read additional per-directory exclude patterns in <file>
    --exclude-standard    add the standard git exclusions
    --full-name           make the output relative to the project top directory
    --[no-]recurse-submodules
                          recurse through submodules
    --[no-]error-unmatch  if any <file> is not in the index, treat this as an error
    --[no-]with-tree <tree-ish>
                          pretend that paths removed since <tree-ish> are still present
    --[no-]abbrev[=<n>]   use <n> digits to display object names
    --[no-]debug          show debugging data
    --[no-]deduplicate    suppress duplicate entries
    --[no-]sparse         show sparse directories in the presence of a sparse index
    --format <format>     format to use for the output`,
    "ls-remote": `usage: git ls-remote [--heads] [--tags] [--refs] [--upload-pack=<exec>]
                     [-q | --quiet] [--exit-code] [--get-url] [--sort=<key>]
                     [--symref] [<repository> [<patterns>...]]

    -q, --[no-]quiet      do not print remote URL
    --[no-]upload-pack <exec>
                          path of git-upload-pack on the remote host
    -t, --[no-]tags       limit to tags
    -h, --[no-]heads      limit to heads
    --[no-]refs           do not show peeled tags
    --[no-]get-url        take url.<base>.insteadOf into account
    --[no-]sort <key>     field name to sort on
    --[no-]exit-code      exit with exit code 2 if no matching refs are found
    --[no-]symref         show underlying ref in addition to the object pointed by it
    -o, --[no-]server-option <server-specific>
                          option to transmit`,
    "ls-tree": `usage: git ls-tree [<options>] <tree-ish> [<path>...]

    -d                    only show trees
    -r                    recurse into subtrees
    -t                    show trees when recursing
    -z                    terminate entries with NUL byte
    -l, --long            include object size
    --name-only           list only filenames
    --name-status         list only filenames
    --object-only         list only objects
    --[no-]full-name      use full path names
    --[no-]full-tree      list entire tree; not just current directory (implies --full-name)
    --format <format>     format to use for the output
    --[no-]abbrev[=<n>]   use <n> digits to display object names`,
    "mailinfo": `usage: git mailinfo [<options>] <msg> <patch> < mail >info

    -k                    keep subject
    -b                    keep non patch brackets in subject
    -m, --[no-]message-id copy Message-ID to the end of commit message
    -u                    re-code metadata to i18n.commitEncoding
    -n                    disable charset re-coding of metadata
    --encoding <encoding> re-code metadata to this encoding
    --[no-]scissors       use scissors
    --quoted-cr <action>  action when quoted CR is found`,
    "mailsplit": `usage: git mailsplit [-d<prec>] [-f<n>] [-b] [--keep-cr] -o<directory> [(<mbox>|<Maildir>)...]`,
    "maintenance": `usage: git maintenance <subcommand> [<options>]`,
    "merge": `usage: git merge [<options>] [<commit>...]
   or: git merge --abort
   or: git merge --continue

    -n                    do not show a diffstat at the end of the merge
    --[no-]stat           show a diffstat at the end of the merge
    --[no-]summary        (synonym to --stat)
    --[no-]log[=<n>]      add (at most <n>) entries from shortlog to merge commit message
    --[no-]squash         create a single commit instead of doing a merge
    --[no-]commit         perform a commit if the merge succeeds (default)
    -e, --[no-]edit       edit message before committing
    --[no-]cleanup <mode> how to strip spaces and #comments from message
    --[no-]ff             allow fast-forward (default)
    --ff-only             abort if fast-forward is not possible
    --[no-]rerere-autoupdate
                          update the index with reused conflict resolution if possible
    --[no-]verify-signatures
                          verify that the named commit has a valid GPG signature
    -s, --[no-]strategy <strategy>
                          merge strategy to use
    -X, --[no-]strategy-option <option=value>
                          option for selected merge strategy
    -m, --[no-]message <message>
                          merge commit message (for a non-fast-forward merge)
    -F, --file <path>     read message from file
    --[no-]into-name <name>
                          use <name> instead of the real target
    -v, --[no-]verbose    be more verbose
    -q, --[no-]quiet      be more quiet
    --[no-]abort          abort the current in-progress merge
    --[no-]quit           --abort but leave index and working tree alone
    --[no-]continue       continue the current in-progress merge
    --[no-]allow-unrelated-histories
                          allow merging unrelated histories
    --[no-]progress       force progress reporting
    -S, --[no-]gpg-sign[=<key-id>]
                          GPG sign commit
    --[no-]autostash      automatically stash/stash pop before and after
    --[no-]overwrite-ignore
                          update ignored files (default)
    --[no-]signoff        add a Signed-off-by trailer
    --no-verify           bypass pre-merge-commit and commit-msg hooks
    --verify              opposite of --no-verify`,
    "merge-base": `usage: git merge-base [-a | --all] <commit> <commit>...
   or: git merge-base [-a | --all] --octopus <commit>...
   or: git merge-base --is-ancestor <commit> <commit>
   or: git merge-base --independent <commit>...
   or: git merge-base --fork-point <ref> [<commit>]

    -a, --[no-]all        output all common ancestors
    --octopus             find ancestors for a single n-way merge
    --independent         list revs not reachable from others
    --is-ancestor         is the first one ancestor of the other?
    --fork-point          find where <commit> forked from reflog of <ref>`,
    "merge-file": `usage: git merge-file [<options>] [-L <name1> [-L <orig> [-L <name2>]]] <file1> <orig-file> <file2>

    -p, --[no-]stdout     send results to standard output
    --[no-]object-id      use object IDs instead of filenames
    --[no-]diff3          use a diff3 based merge
    --[no-]zdiff3         use a zealous diff3 based merge
    --[no-]ours           for conflicts, use our version
    --[no-]theirs         for conflicts, use their version
    --[no-]union          for conflicts, use a union version
    --[no-]marker-size <n>
                          for conflicts, use this marker size
    -q, --[no-]quiet      do not warn about conflicts
    -L <name>             set labels for file1/orig-file/file2`,
    "merge-index": `usage: git merge-index [-o] [-q] <merge-program> (-a | [--] [<filename>...])`,
    "merge-one-file": `usage: git merge-one-file <orig blob> <our blob> <their blob> <path> <orig mode> <our mode> <their mode>

usage: git merge-one-file <orig blob> <our blob> <their blob> <path> <orig mode> <our mode> <their mode>

Blob ids and modes should be empty for missing files.`,
    "merge-tree": `usage: git merge-tree [--write-tree] [<options>] <branch1> <branch2>
   or: git merge-tree [--trivial-merge] <base-tree> <branch1> <branch2>

    --write-tree          do a real merge instead of a trivial merge
    --trivial-merge       do a trivial merge only
    --[no-]messages       also show informational/conflict messages
    -z                    separate paths with the NUL character
    --name-only           list filenames without modes/oids/stages
    --allow-unrelated-histories
                          allow merging unrelated histories
    --stdin               perform multiple merges, one per line of input
    --[no-]merge-base <commit>
                          specify a merge-base for the merge
    -X, --[no-]strategy-option <option=value>
                          option for selected merge strategy`,
    "mergetool": `usage: git mergetool [--tool=tool] [--tool-help] [-y|--no-prompt|--prompt] [-g|--gui|--no-gui] [-O<orderfile>] [file to merge] ...`,
    "mktag": `usage: git mktag

    --[no-]strict         enable more strict checking`,
    "mktree": `usage: git mktree [-z] [--missing] [--batch]

    -z                    input is NUL terminated
    --[no-]missing        allow missing objects
    --[no-]batch          allow creation of more than one tree`,
    "multi-pack-index": `usage: git multi-pack-index [<options>] write [--preferred-pack=<pack>][--refs-snapshot=<path>]
   or: git multi-pack-index [<options>] verify
   or: git multi-pack-index [<options>] expire
   or: git multi-pack-index [<options>] repack [--batch-size=<size>]

    --[no-]object-dir <directory>
                          object directory containing set of packfile and pack-index pairs`,
    "mv": `usage: git mv [<options>] <source>... <destination>

    -v, --[no-]verbose    be verbose
    -n, --[no-]dry-run    dry run
    -f, --[no-]force      force move/rename even if target exists
    -k                    skip move/rename errors
    --[no-]sparse         allow updating entries outside of the sparse-checkout cone`,
    "name-rev": `usage: git name-rev [<options>] <commit>...
   or: git name-rev [<options>] --all
   or: git name-rev [<options>] --annotate-stdin

    --[no-]name-only      print only ref-based names (no object names)
    --[no-]tags           only use tags to name the commits
    --[no-]refs <pattern> only use refs matching <pattern>
    --[no-]exclude <pattern>
                          ignore refs matching <pattern>

    --[no-]all            list all commits reachable from all refs
    --[no-]annotate-stdin annotate text from stdin
    --[no-]undefined      allow to print \`undefined\` names (default)
    --[no-]always         show abbreviated commit object as fallback`,
    "notes": `usage: git notes [--ref <notes-ref>] [list [<object>]]
   or: git notes [--ref <notes-ref>] add [-f] [--allow-empty] [--[no-]separator|--separator=<paragraph-break>] [--[no-]stripspace] [-m <msg> | -F <file> | (-c | -C) <object>] [<object>]
   or: git notes [--ref <notes-ref>] copy [-f] <from-object> <to-object>
   or: git notes [--ref <notes-ref>] append [--allow-empty] [--[no-]separator|--separator=<paragraph-break>] [--[no-]stripspace] [-m <msg> | -F <file> | (-c | -C) <object>] [<object>]
   or: git notes [--ref <notes-ref>] edit [--allow-empty] [<object>]
   or: git notes [--ref <notes-ref>] show [<object>]
   or: git notes [--ref <notes-ref>] merge [-v | -q] [-s <strategy>] <notes-ref>
   or: git notes merge --commit [-v | -q]
   or: git notes merge --abort [-v | -q]
   or: git notes [--ref <notes-ref>] remove [<object>...]
   or: git notes [--ref <notes-ref>] prune [-n] [-v]
   or: git notes [--ref <notes-ref>] get-ref

    --[no-]ref <notes-ref>
                          use notes from <notes-ref>`,
    "pack-objects": `usage: git pack-objects --stdout [<options>] [< <ref-list> | < <object-list>]
   or: git pack-objects [<options>] <base-name> [< <ref-list> | < <object-list>]

    -q, --[no-]quiet      do not show progress meter
    --[no-]progress       show progress meter
    --[no-]all-progress   show progress meter during object writing phase
    --[no-]all-progress-implied
                          similar to --all-progress when progress meter is shown
    --index-version <version>[,<offset>]
                          write the pack index file in the specified idx format version
    --max-pack-size <n>   maximum size of each output pack file
    --[no-]local          ignore borrowed objects from alternate object store
    --[no-]incremental    ignore packed objects
    --[no-]window <n>     limit pack window by objects
    --window-memory <n>   limit pack window by memory in addition to object limit
    --[no-]depth <n>      maximum length of delta chain allowed in the resulting pack
    --[no-]reuse-delta    reuse existing deltas
    --[no-]reuse-object   reuse existing objects
    --[no-]delta-base-offset
                          use OFS_DELTA objects
    --[no-]threads <n>    use threads when searching for best delta matches
    --[no-]non-empty      do not create an empty pack output
    --[no-]revs           read revision arguments from standard input
    --unpacked            limit the objects to those that are not yet packed
    --all                 include objects reachable from any reference
    --reflog              include objects referred by reflog entries
    --indexed-objects     include objects referred to by the index
    --[no-]stdin-packs    read packs from stdin
    --[no-]stdout         output pack to stdout
    --[no-]include-tag    include tag objects that refer to objects to be packed
    --[no-]keep-unreachable
                          keep unreachable objects
    --[no-]pack-loose-unreachable
                          pack loose unreachable objects
    --[no-]unpack-unreachable[=<time>]
                          unpack unreachable objects newer than <time>
    --[no-]cruft          create a cruft pack
    --[no-]cruft-expiration[=<time>]
                          expire cruft objects older than <time>
    --[no-]sparse         use the sparse reachability algorithm
    --[no-]thin           create thin packs
    --[no-]shallow        create packs suitable for shallow fetches
    --[no-]honor-pack-keep
                          ignore packs that have companion .keep file
    --[no-]keep-pack <name>
                          ignore this pack
    --[no-]compression <n>
                          pack compression level
    --[no-]keep-true-parents
                          do not hide commits by grafts
    --[no-]use-bitmap-index
                          use a bitmap index if available to speed up counting objects
    --[no-]write-bitmap-index
                          write a bitmap index together with the pack index
    --[no-]filter <args>  object filtering
    --missing <action>    handling for missing objects
    --[no-]exclude-promisor-objects
                          do not pack objects in promisor packfiles
    --[no-]delta-islands  respect islands during delta compression
    --[no-]uri-protocol <protocol>
                          exclude any configured uploadpack.blobpackfileuri with this protocol`,
    "pack-redundant": `usage: git pack-redundant [--verbose] [--alt-odb] (--all | <pack-filename>...)`,
    "pack-refs": `usage: git pack-refs [--all] [--no-prune] [--include <pattern>] [--exclude <pattern>]

    --[no-]all            pack everything
    --[no-]prune          prune loose refs (default)
    --[no-]include <pattern>
                          references to include
    --[no-]exclude <pattern>
                          references to exclude`,
    "patch-id": `usage: git patch-id [--stable | --unstable | --verbatim]

    --unstable            use the unstable patch-id algorithm
    --stable              use the stable patch-id algorithm
    --verbatim            don't strip whitespace from the patch`,
    "prune": `usage: git prune [-n] [-v] [--progress] [--expire <time>] [--] [<head>...]

    -n, --[no-]dry-run    do not remove, show only
    -v, --[no-]verbose    report pruned objects
    --[no-]progress       show progress
    --[no-]expire <expiry-date>
                          expire objects older than <time>
    --[no-]exclude-promisor-objects
                          limit traversal to objects outside promisor packfiles`,
    "prune-packed": `usage: git prune-packed [-n | --dry-run] [-q | --quiet]

    -n, --[no-]dry-run    dry run
    -q, --[no-]quiet      be quiet`,
    "pull": `usage: git pull [<options>] [<repository> [<refspec>...]]

    -v, --[no-]verbose    be more verbose
    -q, --[no-]quiet      be more quiet
    --[no-]progress       force progress reporting
    --[no-]recurse-submodules[=<on-demand>]
                          control for recursive fetching of submodules

Options related to merging
    -r, --[no-]rebase[=(false|true|merges|interactive)]
                          incorporate changes by rebasing rather than merging
    -n                    do not show a diffstat at the end of the merge
    --[no-]stat           show a diffstat at the end of the merge
    --[no-]log[=<n>]      add (at most <n>) entries from shortlog to merge commit message
    --[no-]signoff[=...]  add a Signed-off-by trailer
    --[no-]squash         create a single commit instead of doing a merge
    --[no-]commit         perform a commit if the merge succeeds (default)
    --[no-]edit           edit message before committing
    --[no-]cleanup <mode> how to strip spaces and #comments from message
    --[no-]ff             allow fast-forward
    --ff-only             abort if fast-forward is not possible
    --[no-]verify         control use of pre-merge-commit and commit-msg hooks
    --[no-]verify-signatures
                          verify that the named commit has a valid GPG signature
    --[no-]autostash      automatically stash/stash pop before and after
    -s, --[no-]strategy <strategy>
                          merge strategy to use
    -X, --[no-]strategy-option <option=value>
                          option for selected merge strategy
    -S, --[no-]gpg-sign[=<key-id>]
                          GPG sign commit
    --[no-]allow-unrelated-histories
                          allow merging unrelated histories

Options related to fetching
    --[no-]all            fetch from all remotes
    -a, --[no-]append     append to .git/FETCH_HEAD instead of overwriting
    --[no-]upload-pack <path>
                          path to upload pack on remote end
    -f, --[no-]force      force overwrite of local branch
    -t, --[no-]tags       fetch all tags and associated objects
    -p, --[no-]prune      prune remote-tracking branches no longer on remote
    -j, --[no-]jobs[=<n>] number of submodules pulled in parallel
    --[no-]dry-run        dry run
    -k, --[no-]keep       keep downloaded pack
    --[no-]depth <depth>  deepen history of shallow clone
    --[no-]shallow-since <time>
                          deepen history of shallow repository based on time
    --[no-]shallow-exclude <revision>
                          deepen history of shallow clone, excluding rev
    --[no-]deepen <n>     deepen history of shallow clone
    --unshallow           convert to a complete repository
    --[no-]update-shallow accept refs that update .git/shallow
    --refmap <refmap>     specify fetch refmap
    -o, --[no-]server-option <server-specific>
                          option to transmit
    -4, --[no-]ipv4       use IPv4 addresses only
    -6, --[no-]ipv6       use IPv6 addresses only
    --[no-]negotiation-tip <revision>
                          report that we have only objects reachable from this object
    --[no-]show-forced-updates
                          check for forced-updates on all updated branches
    --[no-]set-upstream   set upstream for git pull/fetch`,
    "push": `usage: git push [<options>] [<repository> [<refspec>...]]

    -v, --[no-]verbose    be more verbose
    -q, --[no-]quiet      be more quiet
    --[no-]repo <repository>
                          repository
    --[no-]all            push all branches
    --[no-]branches       alias of --all
    --[no-]mirror         mirror all refs
    -d, --[no-]delete     delete refs
    --[no-]tags           push tags (can't be used with --all or --branches or --mirror)
    -n, --[no-]dry-run    dry run
    --[no-]porcelain      machine-readable output
    -f, --[no-]force      force updates
    --[no-]force-with-lease[=<refname>:<expect>]
                          require old value of ref to be at this value
    --[no-]force-if-includes
                          require remote updates to be integrated locally
    --[no-]recurse-submodules (check|on-demand|no)
                          control recursive pushing of submodules
    --[no-]thin           use thin pack
    --[no-]receive-pack <receive-pack>
                          receive pack program
    --[no-]exec <receive-pack>
                          receive pack program
    -u, --[no-]set-upstream
                          set upstream for git pull/status
    --[no-]progress       force progress reporting
    --[no-]prune          prune locally removed refs
    --no-verify           bypass pre-push hook
    --verify              opposite of --no-verify
    --[no-]follow-tags    push missing but relevant tags
    --[no-]signed[=(yes|no|if-asked)]
                          GPG sign the push
    --[no-]atomic         request atomic transaction on remote side
    -o, --[no-]push-option <server-specific>
                          option to transmit
    -4, --ipv4            use IPv4 addresses only
    -6, --ipv6            use IPv6 addresses only`,
    "quiltimport": `usage: git quiltimport [options]

    -n, --[no-]dry-run    dry run
    --[no-]author ...     author name and email address for patches without any
    --[no-]patches ...    path to the quilt patches
    --[no-]series ...     path to the quilt series file
    --[no-]keep-non-patch Pass -b to git mailinfo`,
    "range-diff": `usage: git range-diff [<options>] <old-base>..<old-tip> <new-base>..<new-tip>
   or: git range-diff [<options>] <old-tip>...<new-tip>
   or: git range-diff [<options>] <base> <old-tip> <new-tip>

    --[no-]creation-factor <n>
                          percentage by which creation is weighted
    --no-dual-color       use simple diff colors
    --dual-color          opposite of --no-dual-color
    --[no-]notes[=<notes>]
                          passed to 'git log'
    --[no-]left-only      only emit output related to the first range
    --[no-]right-only     only emit output related to the second range

Diff output format options
    -p, --patch           generate patch
    -s, --no-patch        suppress diff output
    -u                    generate patch
    -U, --unified[=<n>]   generate diffs with <n> lines context
    -W, --[no-]function-context
                          generate diffs with <n> lines context
    --raw                 generate the diff in raw format
    --patch-with-raw      synonym for '-p --raw'
    --patch-with-stat     synonym for '-p --stat'
    --numstat             machine friendly --stat
    --shortstat           output only the last line of --stat
    -X, --dirstat[=<param1,param2>...]
                          output the distribution of relative amount of changes for each sub-directory
    --cumulative          synonym for --dirstat=cumulative
    --dirstat-by-file[=<param1,param2>...]
                          synonym for --dirstat=files,param1,param2...
    --check               warn if changes introduce conflict markers or whitespace errors
    --summary             condensed summary such as creations, renames and mode changes
    --name-only           show only names of changed files
    --name-status         show only names and status of changed files
    --stat[=<width>[,<name-width>[,<count>]]]
                          generate diffstat
    --stat-width <width>  generate diffstat with a given width
    --stat-name-width <width>
                          generate diffstat with a given name width
    --stat-graph-width <width>
                          generate diffstat with a given graph width
    --stat-count <count>  generate diffstat with limited lines
    --[no-]compact-summary
                          generate compact summary in diffstat
    --binary              output a binary diff that can be applied
    --[no-]full-index     show full pre- and post-image object names on the "index" lines
    --[no-]color[=<when>] show colored diff
    --ws-error-highlight <kind>
                          highlight whitespace errors in the 'context', 'old' or 'new' lines in the diff
    -z                    do not munge pathnames and use NULs as output field terminators in --raw or --numstat
    --[no-]abbrev[=<n>]   use <n> digits to display object names
    --src-prefix <prefix> show the given source prefix instead of "a/"
    --dst-prefix <prefix> show the given destination prefix instead of "b/"
    --line-prefix <prefix>
                          prepend an additional prefix to every line of output
    --no-prefix           do not show any source or destination prefix
    --default-prefix      use default prefixes a/ and b/
    --inter-hunk-context <n>
                          show context between diff hunks up to the specified number of lines
    --output-indicator-new <char>
                          specify the character to indicate a new line instead of '+'
    --output-indicator-old <char>
                          specify the character to indicate an old line instead of '-'
    --output-indicator-context <char>
                          specify the character to indicate a context instead of ' '

Diff rename options
    -B, --break-rewrites[=<n>[/<m>]]
                          break complete rewrite changes into pairs of delete and create
    -M, --find-renames[=<n>]
                          detect renames
    -D, --irreversible-delete
                          omit the preimage for deletes
    -C, --find-copies[=<n>]
                          detect copies
    --[no-]find-copies-harder
                          use unmodified files as source to find copies
    --no-renames          disable rename detection
    --[no-]rename-empty   use empty blobs as rename source
    --[no-]follow         continue listing the history of a file beyond renames
    -l <n>                prevent rename/copy detection if the number of rename/copy targets exceeds given limit

Diff algorithm options
    --minimal             produce the smallest possible diff
    -w, --ignore-all-space
                          ignore whitespace when comparing lines
    -b, --ignore-space-change
                          ignore changes in amount of whitespace
    --ignore-space-at-eol ignore changes in whitespace at EOL
    --ignore-cr-at-eol    ignore carrier-return at the end of line
    --ignore-blank-lines  ignore changes whose lines are all blank
    -I, --[no-]ignore-matching-lines <regex>
                          ignore changes whose all lines match <regex>
    --[no-]indent-heuristic
                          heuristic to shift diff hunk boundaries for easy reading
    --patience            generate diff using the "patience diff" algorithm
    --histogram           generate diff using the "histogram diff" algorithm
    --diff-algorithm <algorithm>
                          choose a diff algorithm
    --anchored <text>     generate diff using the "anchored diff" algorithm
    --word-diff[=<mode>]  show word diff, using <mode> to delimit changed words
    --word-diff-regex <regex>
                          use <regex> to decide what a word is
    --color-words[=<regex>]
                          equivalent to --word-diff=color --word-diff-regex=<regex>
    --[no-]color-moved[=<mode>]
                          moved lines of code are colored differently
    --[no-]color-moved-ws <mode>
                          how white spaces are ignored in --color-moved

Other diff options
    --[no-]relative[=<prefix>]
                          when run from subdir, exclude changes outside and show relative paths
    -a, --[no-]text       treat all files as text
    -R                    swap two inputs, reverse the diff
    --[no-]exit-code      exit with 1 if there were differences, 0 otherwise
    --[no-]quiet          disable all output of the program
    --[no-]ext-diff       allow an external diff helper to be executed
    --[no-]textconv       run external text conversion filters when comparing binary files
    --ignore-submodules[=<when>]
                          ignore changes to submodules in the diff generation
    --submodule[=<format>]
                          specify how differences in submodules are shown
    --ita-invisible-in-index
                          hide 'git add -N' entries from the index
    --ita-visible-in-index
                          treat 'git add -N' entries as real in the index
    -S <string>           look for differences that change the number of occurrences of the specified string
    -G <regex>            look for differences that change the number of occurrences of the specified regex
    --pickaxe-all         show all changes in the changeset with -S or -G
    --pickaxe-regex       treat <string> in -S as extended POSIX regular expression
    -O <file>             control the order in which files appear in the output
    --rotate-to <path>    show the change in the specified path first
    --skip-to <path>      skip the output to the specified path
    --find-object <object-id>
                          look for differences that change the number of occurrences of the specified object
    --diff-filter [(A|C|D|M|R|T|U|X|B)...[*]]
                          select files by diff type
    --output <file>       output to a specific file`,
    "read-tree": `usage: git read-tree [(-m [--trivial] [--aggressive] | --reset | --prefix=<prefix>)
                     [-u | -i]] [--index-output=<file>] [--no-sparse-checkout]
                     (--empty | <tree-ish1> [<tree-ish2> [<tree-ish3>]])

    --index-output <file> write resulting index to <file>
    --[no-]empty          only empty the index
    -v, --[no-]verbose    be verbose

Merging
    -m                    perform a merge in addition to a read
    --[no-]trivial        3-way merge if no file level merging required
    --[no-]aggressive     3-way merge in presence of adds and removes
    --[no-]reset          same as -m, but discard unmerged entries
    --prefix <subdirectory>/
                          read the tree into the index under <subdirectory>/
    -u                    update working tree with merge result
    --exclude-per-directory <gitignore>
                          allow explicitly ignored files to be overwritten
    -i                    don't check the working tree after merging
    -n, --[no-]dry-run    don't update the index or the work tree
    --no-sparse-checkout  skip applying sparse checkout filter
    --sparse-checkout     opposite of --no-sparse-checkout
    --[no-]debug-unpack   debug unpack-trees
    --[no-]recurse-submodules[=<checkout>]
                          control recursive updating of submodules
    -q, --[no-]quiet      suppress feedback messages`,
    "rebase": `usage: git rebase [-i] [options] [--exec <cmd>] [--onto <newbase> | --keep-base] [<upstream> [<branch>]]
   or: git rebase [-i] [options] [--exec <cmd>] [--onto <newbase>] --root [<branch>]
   or: git rebase --continue | --abort | --skip | --edit-todo

    --[no-]onto <revision>
                          rebase onto given branch instead of upstream
    --[no-]keep-base      use the merge-base of upstream and branch as the current base
    --no-verify           allow pre-rebase hook to run
    --verify              opposite of --no-verify
    -q, --[no-]quiet      be quiet. implies --no-stat
    -v, --[no-]verbose    display a diffstat of what changed upstream
    -n, --no-stat         do not show diffstat of what changed upstream
    --stat                opposite of --no-stat
    --[no-]signoff        add a Signed-off-by trailer to each commit
    --[no-]committer-date-is-author-date
                          make committer date match author date
    --[no-]reset-author-date
                          ignore author date and use current date
    -C <n>                passed to 'git apply'
    --[no-]ignore-whitespace
                          ignore changes in whitespace
    --[no-]whitespace <action>
                          passed to 'git apply'
    -f, --[no-]force-rebase
                          cherry-pick all commits, even if unchanged
    --no-ff               cherry-pick all commits, even if unchanged
    --ff                  opposite of --no-ff
    --continue            continue
    --skip                skip current patch and continue
    --abort               abort and check out the original branch
    --quit                abort but keep HEAD where it is
    --edit-todo           edit the todo list during an interactive rebase
    --show-current-patch  show the patch file being applied or merged
    --apply               use apply strategies to rebase
    -m, --merge           use merging strategies to rebase
    -i, --interactive     let the user edit the list of commits to rebase
    --[no-]rerere-autoupdate
                          update the index with reused conflict resolution if possible
    --empty (drop|keep|ask)
                          how to handle commits that become empty
    --[no-]autosquash     move commits that begin with squash!/fixup! under -i
    --[no-]update-refs    update branches that point to commits that are being rebased
    -S, --[no-]gpg-sign[=<key-id>]
                          GPG-sign commits
    --[no-]autostash      automatically stash/stash pop before and after
    -x, --[no-]exec <exec>
                          add exec lines after each commit of the editable list
    -r, --[no-]rebase-merges[=<mode>]
                          try to rebase merges instead of skipping them
    --[no-]fork-point     use 'merge-base --fork-point' to refine upstream
    -s, --[no-]strategy <strategy>
                          use the given merge strategy
    -X, --[no-]strategy-option <option>
                          pass the argument through to the merge strategy
    --[no-]root           rebase all reachable commits up to the root(s)
    --[no-]reschedule-failed-exec
                          automatically re-schedule any \`exec\` that fails
    --[no-]reapply-cherry-picks
                          apply all changes, even those already present upstream`,
    "reflog": `usage: git reflog [show] [<log-options>] [<ref>]
   or: git reflog expire [--expire=<time>] [--expire-unreachable=<time>]
                         [--rewrite] [--updateref] [--stale-fix]
                         [--dry-run | -n] [--verbose] [--all [--single-worktree] | <refs>...]
   or: git reflog delete [--rewrite] [--updateref]
                         [--dry-run | -n] [--verbose] <ref>@{<specifier>}...
   or: git reflog exists <ref>`,
    "remote": `usage: git remote [-v | --verbose]
   or: git remote add [-t <branch>] [-m <master>] [-f] [--tags | --no-tags] [--mirror=<fetch|push>] <name> <url>
   or: git remote rename [--[no-]progress] <old> <new>
   or: git remote remove <name>
   or: git remote set-head <name> (-a | --auto | -d | --delete | <branch>)
   or: git remote [-v | --verbose] show [-n] <name>
   or: git remote prune [-n | --dry-run] <name>
   or: git remote [-v | --verbose] update [-p | --prune] [(<group> | <remote>)...]
   or: git remote set-branches [--add] <name> <branch>...
   or: git remote get-url [--push] [--all] <name>
   or: git remote set-url [--push] <name> <newurl> [<oldurl>]
   or: git remote set-url --add <name> <newurl>
   or: git remote set-url --delete <name> <url>

    -v, --[no-]verbose    be verbose; must be placed before a subcommand`,
    "repack": `usage: git repack [<options>]

    -a                    pack everything in a single pack
    -A                    same as -a, and turn unreachable objects loose
    --[no-]cruft          same as -a, pack unreachable cruft objects separately
    --[no-]cruft-expiration <approxidate>
                          with --cruft, expire objects older than this
    --max-cruft-size <n>  with --cruft, limit the size of new cruft packs
    -d                    remove redundant packs, and run git-prune-packed
    -f                    pass --no-reuse-delta to git-pack-objects
    -F                    pass --no-reuse-object to git-pack-objects
    -n                    do not run git-update-server-info
    -q, --[no-]quiet      be quiet
    -l, --[no-]local      pass --local to git-pack-objects
    -b, --[no-]write-bitmap-index
                          write bitmap index
    -i, --[no-]delta-islands
                          pass --delta-islands to git-pack-objects
    --[no-]unpack-unreachable <approxidate>
                          with -A, do not loosen objects older than this
    -k, --[no-]keep-unreachable
                          with -a, repack unreachable objects
    --[no-]window <n>     size of the window used for delta compression
    --[no-]window-memory <bytes>
                          same as the above, but limit memory size instead of entries count
    --[no-]depth <n>      limits the maximum delta depth
    --[no-]threads <n>    limits the maximum number of threads
    --max-pack-size <n>   maximum size of each packfile
    --[no-]filter <args>  object filtering
    --[no-]pack-kept-objects
                          repack objects in packs marked with .keep
    --[no-]keep-pack <name>
                          do not repack this pack
    -g, --[no-]geometric <n>
                          find a geometric progression with factor <N>
    -m, --[no-]write-midx write a multi-pack index of the resulting packs
    --[no-]expire-to <dir>
                          pack prefix to store a pack containing pruned objects
    --[no-]filter-to <dir>
                          pack prefix to store a pack containing filtered out objects`,
    "replace": `usage: git replace [-f] <object> <replacement>
   or: git replace [-f] --edit <object>
   or: git replace [-f] --graft <commit> [<parent>...]
   or: git replace [-f] --convert-graft-file
   or: git replace -d <object>...
   or: git replace [--format=<format>] [-l [<pattern>]]

    -l, --list            list replace refs
    -d, --delete          delete replace refs
    -e, --edit            edit existing object
    -g, --graft           change a commit's parents
    --convert-graft-file  convert existing graft file
    -f, --[no-]force      replace the ref if it exists
    --[no-]raw            do not pretty-print contents for --edit
    --[no-]format <format>
                          use this format`,
    "request-pull": `usage: git request-pull [options] start url [end]

    -p                    show patch text as well`,
    "rerere": `usage: git rerere [clear | forget <pathspec>... | diff | status | remaining | gc]

    --[no-]rerere-autoupdate
                          register clean resolutions in index`,
    "reset": `usage: git reset [--mixed | --soft | --hard | --merge | --keep] [-q] [<commit>]
   or: git reset [-q] [<tree-ish>] [--] <pathspec>...
   or: git reset [-q] [--pathspec-from-file [--pathspec-file-nul]] [<tree-ish>]
   or: git reset --patch [<tree-ish>] [--] [<pathspec>...]

    -q, --[no-]quiet      be quiet, only report errors
    --no-refresh          skip refreshing the index after reset
    --refresh             opposite of --no-refresh
    --mixed               reset HEAD and index
    --soft                reset only HEAD
    --hard                reset HEAD, index and working tree
    --merge               reset HEAD, index and working tree
    --keep                reset HEAD but keep local changes
    --[no-]recurse-submodules[=<reset>]
                          control recursive updating of submodules
    -p, --[no-]patch      select hunks interactively
    -N, --[no-]intent-to-add
                          record only the fact that removed paths will be added later
    --[no-]pathspec-from-file <file>
                          read pathspec from file
    --[no-]pathspec-file-nul
                          with --pathspec-from-file, pathspec elements are separated with NUL character`,
    "restore": `usage: git restore [<options>] [--source=<branch>] <file>...

    -s, --[no-]source <tree-ish>
                          which tree-ish to checkout from
    -S, --[no-]staged     restore the index
    -W, --[no-]worktree   restore the working tree (default)
    --[no-]ignore-unmerged
                          ignore unmerged entries
    --[no-]overlay        use overlay mode
    -q, --[no-]quiet      suppress progress reporting
    --[no-]recurse-submodules[=<checkout>]
                          control recursive updating of submodules
    --[no-]progress       force progress reporting
    -m, --[no-]merge      perform a 3-way merge with the new branch
    --[no-]conflict <style>
                          conflict style (merge, diff3, or zdiff3)
    -2, --ours            checkout our version for unmerged files
    -3, --theirs          checkout their version for unmerged files
    -p, --[no-]patch      select hunks interactively
    --[no-]ignore-skip-worktree-bits
                          do not limit pathspecs to sparse entries only
    --[no-]pathspec-from-file <file>
                          read pathspec from file
    --[no-]pathspec-file-nul
                          with --pathspec-from-file, pathspec elements are separated with NUL character`,
    "rev-list": `usage: git rev-list [<options>] <commit>... [--] [<path>...]

  limiting output:
    --max-count=<n>
    --max-age=<epoch>
    --min-age=<epoch>
    --sparse
    --no-merges
    --min-parents=<n>
    --no-min-parents
    --max-parents=<n>
    --no-max-parents
    --remove-empty
    --all
    --branches
    --tags
    --remotes
    --stdin
    --exclude-hidden=[fetch|receive|uploadpack]
    --quiet
  ordering output:
    --topo-order
    --date-order
    --reverse
  formatting output:
    --parents
    --children
    --objects | --objects-edge
    --disk-usage[=human]
    --unpacked
    --header | --pretty
    --[no-]object-names
    --abbrev=<n> | --no-abbrev
    --abbrev-commit
    --left-right
    --count
  special purpose:
    --bisect
    --bisect-vars
    --bisect-all`,
    "rev-parse": `usage: git rev-parse --parseopt [<options>] -- [<args>...]
   or: git rev-parse --sq-quote [<arg>...]
   or: git rev-parse [<options>] [<arg>...]

Run "git rev-parse --parseopt -h" for more information on the first usage.`,
    "revert": `usage: git revert [--[no-]edit] [-n] [-m <parent-number>] [-s] [-S[<keyid>]] <commit>...
   or: git revert (--continue | --skip | --abort | --quit)

    --quit                end revert or cherry-pick sequence
    --continue            resume revert or cherry-pick sequence
    --abort               cancel revert or cherry-pick sequence
    --skip                skip current commit and continue
    --[no-]cleanup <mode> how to strip spaces and #comments from message
    -n, --no-commit       don't automatically commit
    --commit              opposite of --no-commit
    -e, --[no-]edit       edit the commit message
    -s, --[no-]signoff    add a Signed-off-by trailer
    -m, --[no-]mainline <parent-number>
                          select mainline parent
    --[no-]rerere-autoupdate
                          update the index with reused conflict resolution if possible
    --[no-]strategy <strategy>
                          merge strategy
    -X, --[no-]strategy-option <option>
                          option for merge strategy
    -S, --[no-]gpg-sign[=<key-id>]
                          GPG sign commit
    --[no-]reference      use the 'reference' format to refer to commits`,
    "rm": `usage: git rm [-f | --force] [-n] [-r] [--cached] [--ignore-unmatch]
              [--quiet] [--pathspec-from-file=<file> [--pathspec-file-nul]]
              [--] [<pathspec>...]

    -n, --[no-]dry-run    dry run
    -q, --[no-]quiet      do not list removed files
    --[no-]cached         only remove from the index
    -f, --[no-]force      override the up-to-date check
    -r                    allow recursive removal
    --[no-]ignore-unmatch exit with a zero status even if nothing matched
    --[no-]sparse         allow updating entries outside of the sparse-checkout cone
    --[no-]pathspec-from-file <file>
                          read pathspec from file
    --[no-]pathspec-file-nul
                          with --pathspec-from-file, pathspec elements are separated with NUL character`,
    "send-pack": `usage: git send-pack [--mirror] [--dry-run] [--force]
                     [--receive-pack=<git-receive-pack>]
                     [--verbose] [--thin] [--atomic]
                     [--[no-]signed | --signed=(true|false|if-asked)]
                     [<host>:]<directory> (--all | <ref>...)

    -v, --[no-]verbose    be more verbose
    -q, --[no-]quiet      be more quiet
    --[no-]receive-pack <receive-pack>
                          receive pack program
    --[no-]exec <receive-pack>
                          receive pack program
    --[no-]remote <remote>
                          remote name
    --[no-]all            push all refs
    -n, --[no-]dry-run    dry run
    --[no-]mirror         mirror all refs
    -f, --[no-]force      force updates
    --[no-]signed[=(yes|no|if-asked)]
                          GPG sign the push
    --[no-]push-option <server-specific>
                          option to transmit
    --[no-]progress       force progress reporting
    --[no-]thin           use thin pack
    --[no-]atomic         request atomic transaction on remote side
    --[no-]stateless-rpc  use stateless RPC protocol
    --[no-]stdin          read refs from stdin
    --[no-]helper-status  print status from remote helper
    --[no-]force-with-lease[=<refname>:<expect>]
                          require old value of ref to be at this value
    --[no-]force-if-includes
                          require remote updates to be integrated locally`,
    "shortlog": `usage: git shortlog [<options>] [<revision-range>] [[--] <path>...]
   or: git log --pretty=short | git shortlog [<options>]

    -c, --[no-]committer  group by committer rather than author
    -n, --[no-]numbered   sort output according to the number of commits per author
    -s, --[no-]summary    suppress commit descriptions, only provides commit count
    -e, --[no-]email      show the email address of each author
    -w[<w>[,<i1>[,<i2>]]] linewrap output
    --[no-]group <field>  group by field`,
    "show": `usage: git log [<options>] [<revision-range>] [[--] <path>...]
   or: git show [<options>] <object>...

    -q, --[no-]quiet      suppress diff output
    --[no-]source         show source
    --[no-]use-mailmap    use mail map file
    --[no-]mailmap        alias of --use-mailmap
    --clear-decorations   clear all previously-defined decoration filters
    --[no-]decorate-refs <pattern>
                          only decorate refs that match <pattern>
    --[no-]decorate-refs-exclude <pattern>
                          do not decorate refs that match <pattern>
    --[no-]decorate[=...] decorate options
    -L <range:file>       trace the evolution of line range <start>,<end> or function :<funcname> in <file>`,
    "show-branch": `usage: git show-branch [-a | --all] [-r | --remotes] [--topo-order | --date-order]
                       [--current] [--color[=<when>] | --no-color] [--sparse]
                       [--more=<n> | --list | --independent | --merge-base]
                       [--no-name | --sha1-name] [--topics]
                       [(<rev> | <glob>)...]
   or: git show-branch (-g | --reflog)[=<n>[,<base>]] [--list] [<ref>]

    -a, --[no-]all        show remote-tracking and local branches
    -r, --[no-]remotes    show remote-tracking branches
    --[no-]color[=<when>] color '*!+-' corresponding to the branch
    --[no-]more[=<n>]     show <n> more commits after the common ancestor
    --[no-]list           synonym to more=-1
    --no-name             suppress naming strings
    --name                opposite of --no-name
    --[no-]current        include the current branch
    --[no-]sha1-name      name commits with their object names
    --[no-]merge-base     show possible merge bases
    --[no-]independent    show refs unreachable from any other ref
    --topo-order          show commits in topological order
    --[no-]topics         show only commits not on the first branch
    --[no-]sparse         show merges reachable from only one tip
    --date-order          topologically sort, maintaining date order where possible
    -g, --reflog[=<n>[,<base>]]
                          show <n> most recent ref-log entries starting at base`,
    "show-index": `usage: git show-index [--object-format=<hash-algorithm>]

    --[no-]object-format <hash-algorithm>
                          specify the hash algorithm to use`,
    "show-ref": `usage: git show-ref [--head] [-d | --dereference]
                    [-s | --hash[=<n>]] [--abbrev[=<n>]] [--tags]
                    [--heads] [--] [<pattern>...]
   or: git show-ref --verify [-q | --quiet] [-d | --dereference]
                    [-s | --hash[=<n>]] [--abbrev[=<n>]]
                    [--] [<ref>...]
   or: git show-ref --exclude-existing[=<pattern>]
   or: git show-ref --exists <ref>

    --[no-]tags           only show tags (can be combined with heads)
    --[no-]heads          only show heads (can be combined with tags)
    --[no-]exists         check for reference existence without resolving
    --[no-]verify         stricter reference checking, requires exact ref path
    --[no-]head           show the HEAD reference, even if it would be filtered out
    -d, --[no-]dereference
                          dereference tags into object IDs
    -s, --[no-]hash[=<n>] only show SHA1 hash using <n> digits
    --[no-]abbrev[=<n>]   use <n> digits to display object names
    -q, --[no-]quiet      do not print results to stdout (useful with --verify)
    --exclude-existing[=<pattern>]
                          show refs from stdin that aren't in local repository`,
    "sparse-checkout": `usage: git sparse-checkout (init | list | set | add | reapply | disable | check-rules) [<options>]`,
    "stash": `usage: git stash list [<log-options>]
   or: git stash show [-u | --include-untracked | --only-untracked] [<diff-options>] [<stash>]
   or: git stash drop [-q | --quiet] [<stash>]
   or: git stash pop [--index] [-q | --quiet] [<stash>]
   or: git stash apply [--index] [-q | --quiet] [<stash>]
   or: git stash branch <branchname> [<stash>]
   or: git stash [push [-p | --patch] [-S | --staged] [-k | --[no-]keep-index] [-q | --quiet]
                 [-u | --include-untracked] [-a | --all] [(-m | --message) <message>]
                 [--pathspec-from-file=<file> [--pathspec-file-nul]]
                 [--] [<pathspec>...]]
   or: git stash save [-p | --patch] [-S | --staged] [-k | --[no-]keep-index] [-q | --quiet]
                 [-u | --include-untracked] [-a | --all] [<message>]
   or: git stash clear
   or: git stash create [<message>]
   or: git stash store [(-m | --message) <message>] [-q | --quiet] <commit>`,
    "status": `usage: git status [<options>] [--] [<pathspec>...]

    -v, --[no-]verbose    be verbose
    -s, --[no-]short      show status concisely
    -b, --[no-]branch     show branch information
    --[no-]show-stash     show stash information
    --[no-]ahead-behind   compute full ahead/behind values
    --[no-]porcelain[=<version>]
                          machine-readable output
    --[no-]long           show status in long format (default)
    -z, --[no-]null       terminate entries with NUL
    -u, --[no-]untracked-files[=<mode>]
                          show untracked files, optional modes: all, normal, no. (Default: all)
    --[no-]ignored[=<mode>]
                          show ignored files, optional modes: traditional, matching, no. (Default: traditional)
    --[no-]ignore-submodules[=<when>]
                          ignore changes to submodules, optional when: all, dirty, untracked. (Default: all)
    --[no-]column[=<style>]
                          list untracked files in columns
    --no-renames          do not detect renames
    --renames             opposite of --no-renames
    -M, --find-renames[=<n>]
                          detect renames, optionally set similarity index`,
    "stripspace": `usage: git stripspace [-s | --strip-comments]
   or: git stripspace [-c | --comment-lines]

    -s, --strip-comments  skip and remove all lines starting with comment character
    -c, --comment-lines   prepend comment character and space to each line`,
    "submodule": `usage: git submodule [--quiet] [--cached]
   or: git submodule [--quiet] add [-b <branch>] [-f|--force] [--name <name>] [--reference <repository>] [--] <repository> [<path>]
   or: git submodule [--quiet] status [--cached] [--recursive] [--] [<path>...]
   or: git submodule [--quiet] init [--] [<path>...]
   or: git submodule [--quiet] deinit [-f|--force] (--all| [--] <path>...)
   or: git submodule [--quiet] update [--init [--filter=<filter-spec>]] [--remote] [-N|--no-fetch] [-f|--force] [--checkout|--merge|--rebase] [--[no-]recommend-shallow] [--reference <repository>] [--recursive] [--[no-]single-branch] [--] [<path>...]
   or: git submodule [--quiet] set-branch (--default|--branch <branch>) [--] <path>
   or: git submodule [--quiet] set-url [--] <path> <newurl>
   or: git submodule [--quiet] summary [--cached|--files] [--summary-limit <n>] [commit] [--] [<path>...]
   or: git submodule [--quiet] foreach [--recursive] <command>
   or: git submodule [--quiet] sync [--recursive] [--] [<path>...]
   or: git submodule [--quiet] absorbgitdirs [--] [<path>...]`,
    "switch": `usage: git switch [<options>] [<branch>]

    -c, --[no-]create <branch>
                          create and switch to a new branch
    -C, --[no-]force-create <branch>
                          create/reset and switch to a branch
    --[no-]guess          second guess 'git switch <no-such-branch>'
    --[no-]discard-changes
                          throw away local modifications
    -q, --[no-]quiet      suppress progress reporting
    --[no-]recurse-submodules[=<checkout>]
                          control recursive updating of submodules
    --[no-]progress       force progress reporting
    -m, --[no-]merge      perform a 3-way merge with the new branch
    --[no-]conflict <style>
                          conflict style (merge, diff3, or zdiff3)
    -d, --[no-]detach     detach HEAD at named commit
    -t, --[no-]track[=(direct|inherit)]
                          set branch tracking configuration
    -f, --[no-]force      force checkout (throw away local modifications)
    --[no-]orphan <new-branch>
                          new unparented branch
    --[no-]overwrite-ignore
                          update ignored files (default)
    --[no-]ignore-other-worktrees
                          do not check if another worktree is holding the given ref`,
    "symbolic-ref": `usage: git symbolic-ref [-m <reason>] <name> <ref>
   or: git symbolic-ref [-q] [--short] [--no-recurse] <name>
   or: git symbolic-ref --delete [-q] <name>

    -q, --[no-]quiet      suppress error message for non-symbolic (detached) refs
    -d, --[no-]delete     delete symbolic ref
    --[no-]short          shorten ref output
    --[no-]recurse        recursively dereference (default)
    -m <reason>           reason of the update`,
    "tag": `usage: git tag [-a | -s | -u <key-id>] [-f] [-m <msg> | -F <file>] [-e]
               <tagname> [<commit> | <object>]
   or: git tag -d <tagname>...
   or: git tag [-n[<num>]] -l [--contains <commit>] [--no-contains <commit>]
               [--points-at <object>] [--column[=<options>] | --no-column]
               [--create-reflog] [--sort=<key>] [--format=<format>]
               [--merged <commit>] [--no-merged <commit>] [<pattern>...]
   or: git tag -v [--format=<format>] <tagname>...

    -l, --list            list tag names
    -n[<n>]               print <n> lines of each tag message
    -d, --delete          delete tags
    -v, --verify          verify tags

Tag creation options
    -a, --[no-]annotate   annotated tag, needs a message
    -m, --message <message>
                          tag message
    -F, --[no-]file <file>
                          read message from file
    -e, --[no-]edit       force edit of tag message
    -s, --[no-]sign       annotated and GPG-signed tag
    --[no-]cleanup <mode> how to strip spaces and #comments from message
    -u, --[no-]local-user <key-id>
                          use another key to sign the tag
    -f, --[no-]force      replace the tag if exists
    --[no-]create-reflog  create a reflog

Tag listing options
    --[no-]column[=<style>]
                          show tag list in columns
    --contains <commit>   print only tags that contain the commit
    --no-contains <commit>
                          print only tags that don't contain the commit
    --merged <commit>     print only tags that are merged
    --no-merged <commit>  print only tags that are not merged
    --[no-]omit-empty     do not output a newline after empty formatted refs
    --[no-]sort <key>     field name to sort on
    --[no-]points-at <object>
                          print only tags of the object
    --[no-]format <format>
                          format to use for the output
    --[no-]color[=<when>] respect format colors
    -i, --[no-]ignore-case
                          sorting and filtering are case insensitive`,
    "unpack-file": `usage: git unpack-file <blob>`,
    "unpack-objects": `usage: git unpack-objects [-n] [-q] [-r] [--strict]`,
    "update-index": `usage: git update-index [<options>] [--] [<file>...]

    -q                    continue refresh even when index needs update
    --[no-]ignore-submodules
                          refresh: ignore submodules
    --[no-]add            do not ignore new files
    --[no-]replace        let files replace directories and vice-versa
    --[no-]remove         notice files missing from worktree
    --[no-]unmerged       refresh even if index contains unmerged entries
    --refresh             refresh stat information
    --really-refresh      like --refresh, but ignore assume-unchanged setting
    --cacheinfo <mode>,<object>,<path>
                          add the specified entry to the index
    --chmod (+|-)x        override the executable bit of the listed files
    --assume-unchanged    mark files as "not changing"
    --no-assume-unchanged clear assumed-unchanged bit
    --skip-worktree       mark files as "index-only"
    --no-skip-worktree    clear skip-worktree bit
    --[no-]ignore-skip-worktree-entries
                          do not touch index-only entries
    --[no-]info-only      add to index only; do not add content to object database
    --[no-]force-remove   remove named paths even if present in worktree
    -z                    with --stdin: input lines are terminated by null bytes
    --stdin               read list of paths to be updated from standard input
    --index-info          add entries from standard input to the index
    --unresolve           repopulate stages #2 and #3 for the listed paths
    -g, --again           only update entries that differ from HEAD
    --[no-]ignore-missing ignore files missing from worktree
    --[no-]verbose        report actions to standard output
    --clear-resolve-undo  (for porcelains) forget saved unresolved conflicts
    --[no-]index-version <n>
                          write index in this format
    --[no-]show-index-version
                          report on-disk index format version
    --[no-]split-index    enable or disable split index
    --[no-]untracked-cache
                          enable/disable untracked cache
    --[no-]test-untracked-cache
                          test if the filesystem supports untracked cache
    --[no-]force-untracked-cache
                          enable untracked cache without testing the filesystem
    --[no-]force-write-index
                          write out the index even if is not flagged as changed
    --[no-]fsmonitor      enable or disable file system monitor
    --fsmonitor-valid     mark files as fsmonitor valid
    --no-fsmonitor-valid  clear fsmonitor valid bit`,
    "update-ref": `usage: git update-ref [<options>] -d <refname> [<old-val>]
   or: git update-ref [<options>]    <refname> <new-val> [<old-val>]
   or: git update-ref [<options>] --stdin [-z]

    -m <reason>           reason of the update
    -d                    delete the reference
    --no-deref            update <refname> not the one it points to
    --deref               opposite of --no-deref
    -z                    stdin has NUL-terminated arguments
    --[no-]stdin          read updates from stdin
    --[no-]create-reflog  create a reflog`,
    "update-server-info": `usage: git update-server-info [-f | --force]

    -f, --[no-]force      update the info files from scratch`,
    "var": `usage: git var (-l | <variable>)`,
    "verify-commit": `usage: git verify-commit [-v | --verbose] [--raw] <commit>...

    -v, --[no-]verbose    print commit contents
    --[no-]raw            print raw gpg status output`,
    "verify-pack": `usage: git verify-pack [-v | --verbose] [-s | --stat-only] [--] <pack>.idx...

    -v, --[no-]verbose    verbose
    -s, --[no-]stat-only  show statistics only
    --[no-]object-format <hash>
                          specify the hash algorithm to use`,
    "verify-tag": `usage: git verify-tag [-v | --verbose] [--format=<format>] [--raw] <tag>...

    -v, --[no-]verbose    print tag contents
    --[no-]raw            print raw gpg status output
    --[no-]format <format>
                          format to use for the output`,
    "version": `usage: git version [--build-options]

    --[no-]build-options  also print build options`,
    "whatchanged": `usage: git log [<options>] [<revision-range>] [[--] <path>...]
   or: git show [<options>] <object>...

    -q, --[no-]quiet      suppress diff output
    --[no-]source         show source
    --[no-]use-mailmap    use mail map file
    --[no-]mailmap        alias of --use-mailmap
    --clear-decorations   clear all previously-defined decoration filters
    --[no-]decorate-refs <pattern>
                          only decorate refs that match <pattern>
    --[no-]decorate-refs-exclude <pattern>
                          do not decorate refs that match <pattern>
    --[no-]decorate[=...] decorate options
    -L <range:file>       trace the evolution of line range <start>,<end> or function :<funcname> in <file>`,
    "worktree": `usage: git worktree add [-f] [--detach] [--checkout] [--lock [--reason <string>]]
                        [--orphan] [(-b | -B) <new-branch>] <path> [<commit-ish>]
   or: git worktree list [-v | --porcelain [-z]]
   or: git worktree lock [--reason <string>] <worktree>
   or: git worktree move <worktree> <new-path>
   or: git worktree prune [-n] [-v] [--expire <expire>]
   or: git worktree remove [-f] <worktree>
   or: git worktree repair [<path>...]
   or: git worktree unlock <worktree>`,
    "write-tree": `usage: git write-tree [--missing-ok] [--prefix=<prefix>/]

    --[no-]missing-ok     allow missing objects
    --[no-]prefix <prefix>/
                          write tree object for a subdirectory <prefix>`,
  };
  const CODE = {"merge-one-file":0,"mergetool":0,"submodule":0};      // git <指令> -h 的結束代碼，沒列的都是 129
  const ABOUT = {
    "add": `Add file contents to the index`,
    "am": `Apply a series of patches from a mailbox`,
    "archive": `Create an archive of files from a named tree`,
    "bisect": `Use binary search to find the commit that introduced a bug`,
    "branch": `List, create, or delete branches`,
    "bundle": `Move objects and refs by archive`,
    "checkout": `Switch branches or restore working tree files`,
    "cherry-pick": `Apply the changes introduced by some existing commits`,
    "citool": `Graphical alternative to git-commit`,
    "clean": `Remove untracked files from the working tree`,
    "clone": `Clone a repository into a new directory`,
    "commit": `Record changes to the repository`,
    "describe": `Give an object a human readable name based on an available ref`,
    "diff": `Show changes between commits, commit and working tree, etc`,
    "fetch": `Download objects and refs from another repository`,
    "format-patch": `Prepare patches for e-mail submission`,
    "gc": `Cleanup unnecessary files and optimize the local repository`,
    "gitk": `The Git repository browser`,
    "grep": `Print lines matching a pattern`,
    "gui": `A portable graphical interface to Git`,
    "init": `Create an empty Git repository or reinitialize an existing one`,
    "log": `Show commit logs`,
    "maintenance": `Run tasks to optimize Git repository data`,
    "merge": `Join two or more development histories together`,
    "mv": `Move or rename a file, a directory, or a symlink`,
    "notes": `Add or inspect object notes`,
    "pull": `Fetch from and integrate with another repository or a local branch`,
    "push": `Update remote refs along with associated objects`,
    "range-diff": `Compare two commit ranges (e.g. two versions of a branch)`,
    "rebase": `Reapply commits on top of another base tip`,
    "reset": `Reset current HEAD to the specified state`,
    "restore": `Restore working tree files`,
    "revert": `Revert some existing commits`,
    "rm": `Remove files from the working tree and from the index`,
    "scalar": `A tool for managing large Git repositories`,
    "shortlog": `Summarize 'git log' output`,
    "show": `Show various types of objects`,
    "sparse-checkout": `Reduce your working tree to a subset of tracked files`,
    "stash": `Stash the changes in a dirty working directory away`,
    "status": `Show the working tree status`,
    "submodule": `Initialize, update or inspect submodules`,
    "switch": `Switch branches`,
    "tag": `Create, list, delete or verify a tag object signed with GPG`,
    "worktree": `Manage multiple working trees`,
    "config": `Get and set repository or global options`,
    "fast-export": `Git data exporter`,
    "fast-import": `Backend for fast Git data importers`,
    "filter-branch": `Rewrite branches`,
    "mergetool": `Run merge conflict resolution tools to resolve merge conflicts`,
    "pack-refs": `Pack heads and tags for efficient repository access`,
    "prune": `Prune all unreachable objects from the object database`,
    "reflog": `Manage reflog information`,
    "remote": `Manage set of tracked repositories`,
    "repack": `Pack unpacked objects in a repository`,
    "replace": `Create, list, delete refs to replace objects`,
    "annotate": `Annotate file lines with commit information`,
    "blame": `Show what revision and author last modified each line of a file`,
    "bugreport": `Collect information for user to file a bug report`,
    "count-objects": `Count unpacked number of objects and their disk consumption`,
    "diagnose": `Generate a zip archive of diagnostic information`,
    "difftool": `Show changes using common diff tools`,
    "fsck": `Verifies the connectivity and validity of the objects in the database`,
    "gitweb": `Git web interface (web frontend to Git repositories)`,
    "help": `Display help information about Git`,
    "instaweb": `Instantly browse your working repository in gitweb`,
    "merge-tree": `Perform merge without touching index or working tree`,
    "rerere": `Reuse recorded resolution of conflicted merges`,
    "show-branch": `Show branches and their commits`,
    "verify-commit": `Check the GPG signature of commits`,
    "verify-tag": `Check the GPG signature of tags`,
    "version": `Display version information about Git`,
    "whatchanged": `Show logs with differences each commit introduces`,
    "archimport": `Import a GNU Arch repository into Git`,
    "cvsexportcommit": `Export a single commit to a CVS checkout`,
    "cvsimport": `Salvage your data out of another SCM people love to hate`,
    "cvsserver": `A CVS server emulator for Git`,
    "imap-send": `Send a collection of patches from stdin to an IMAP folder`,
    "p4": `Import from and submit to Perforce repositories`,
    "quiltimport": `Applies a quilt patchset onto the current branch`,
    "request-pull": `Generates a summary of pending changes`,
    "send-email": `Send a collection of patches as emails`,
    "svn": `Bidirectional operation between a Subversion repository and Git`,
    "apply": `Apply a patch to files and/or to the index`,
    "checkout-index": `Copy files from the index to the working tree`,
    "commit-graph": `Write and verify Git commit-graph files`,
    "commit-tree": `Create a new commit object`,
    "hash-object": `Compute object ID and optionally create an object from a file`,
    "index-pack": `Build pack index file for an existing packed archive`,
    "merge-file": `Run a three-way file merge`,
    "merge-index": `Run a merge for files needing merging`,
    "mktag": `Creates a tag object with extra validation`,
    "mktree": `Build a tree-object from ls-tree formatted text`,
    "multi-pack-index": `Write and verify multi-pack-indexes`,
    "pack-objects": `Create a packed archive of objects`,
    "prune-packed": `Remove extra objects that are already in pack files`,
    "read-tree": `Reads tree information into the index`,
    "symbolic-ref": `Read, modify and delete symbolic refs`,
    "unpack-objects": `Unpack objects from a packed archive`,
    "update-index": `Register file contents in the working tree to the index`,
    "update-ref": `Update the object name stored in a ref safely`,
    "write-tree": `Create a tree object from the current index`,
    "cat-file": `Provide contents or details of repository objects`,
    "cherry": `Find commits yet to be applied to upstream`,
    "diff-files": `Compares files in the working tree and the index`,
    "diff-index": `Compare a tree to the working tree or index`,
    "diff-tree": `Compares the content and mode of blobs found via two tree objects`,
    "for-each-ref": `Output information on each ref`,
    "for-each-repo": `Run a Git command on a list of repositories`,
    "get-tar-commit-id": `Extract commit ID from an archive created using git-archive`,
    "ls-files": `Show information about files in the index and the working tree`,
    "ls-remote": `List references in a remote repository`,
    "ls-tree": `List the contents of a tree object`,
    "merge-base": `Find as good common ancestors as possible for a merge`,
    "name-rev": `Find symbolic names for given revs`,
    "pack-redundant": `Find redundant pack files`,
    "rev-list": `Lists commit objects in reverse chronological order`,
    "rev-parse": `Pick out and massage parameters`,
    "show-index": `Show packed archive index`,
    "show-ref": `List references in a local repository`,
    "unpack-file": `Creates a temporary file with a blob's contents`,
    "var": `Show a Git logical variable`,
    "verify-pack": `Validate packed Git archive files`,
    "daemon": `A really simple server for Git repositories`,
    "fetch-pack": `Receive missing objects from another repository`,
    "http-backend": `Server side implementation of Git over HTTP`,
    "send-pack": `Push objects over Git protocol to another repository`,
    "update-server-info": `Update auxiliary info file to help dumb servers`,
    "check-attr": `Display gitattributes information`,
    "check-ignore": `Debug gitignore / exclude files`,
    "check-mailmap": `Show canonical names and email addresses of contacts`,
    "check-ref-format": `Ensures that a reference name is well formed`,
    "column": `Display data in columns`,
    "credential": `Retrieve and store user credentials`,
    "credential-cache": `Helper to temporarily store passwords in memory`,
    "credential-store": `Helper to store credentials on disk`,
    "fmt-merge-msg": `Produce a merge commit message`,
    "hook": `Run git hooks`,
    "interpret-trailers": `Add or parse structured information in commit messages`,
    "mailinfo": `Extracts patch and authorship from a single e-mail message`,
    "mailsplit": `Simple UNIX mbox splitter program`,
    "merge-one-file": `The standard helper program to use with git-merge-index`,
    "patch-id": `Compute unique ID for a patch`,
    "sh-i18n": `Git's i18n setup code for shell scripts`,
    "sh-setup": `Common Git shell script setup code`,
    "stripspace": `Remove unnecessary whitespace`,
    "attributes": `Defining attributes per path`,
    "cli": `Git command-line interface and conventions`,
    "hooks": `Hooks used by Git`,
    "ignore": `Specifies intentionally untracked files to ignore`,
    "mailmap": `Map author/committer names and/or E-Mail addresses`,
    "modules": `Defining submodule properties`,
    "repository-layout": `Git Repository Layout`,
    "revisions": `Specifying revisions and ranges for Git`,
    "format-bundle": `The bundle file format`,
    "format-chunk": `Chunk-based file formats`,
    "format-commit-graph": `Git commit-graph format`,
    "format-index": `Git index format`,
    "format-pack": `Git pack format`,
    "format-signature": `Git cryptographic signature formats`,
    "protocol-capabilities": `Protocol v0 and v1 capabilities`,
    "protocol-common": `Things common to various protocols`,
    "protocol-http": `Git HTTP-based protocols`,
    "protocol-pack": `How packs are transferred over-the-wire`,
    "protocol-v2": `Git Wire Protocol, Version 2`,
  };
  const ALL = `See 'git help <command>' to read about a specific subcommand

Main Porcelain Commands
   add                     Add file contents to the index
   am                      Apply a series of patches from a mailbox
   archive                 Create an archive of files from a named tree
   bisect                  Use binary search to find the commit that introduced a bug
   branch                  List, create, or delete branches
   bundle                  Move objects and refs by archive
   checkout                Switch branches or restore working tree files
   cherry-pick             Apply the changes introduced by some existing commits
   citool                  Graphical alternative to git-commit
   clean                   Remove untracked files from the working tree
   clone                   Clone a repository into a new directory
   commit                  Record changes to the repository
   describe                Give an object a human readable name based on an available ref
   diff                    Show changes between commits, commit and working tree, etc
   fetch                   Download objects and refs from another repository
   format-patch            Prepare patches for e-mail submission
   gc                      Cleanup unnecessary files and optimize the local repository
   gitk                    The Git repository browser
   grep                    Print lines matching a pattern
   gui                     A portable graphical interface to Git
   init                    Create an empty Git repository or reinitialize an existing one
   log                     Show commit logs
   maintenance             Run tasks to optimize Git repository data
   merge                   Join two or more development histories together
   mv                      Move or rename a file, a directory, or a symlink
   notes                   Add or inspect object notes
   pull                    Fetch from and integrate with another repository or a local branch
   push                    Update remote refs along with associated objects
   range-diff              Compare two commit ranges (e.g. two versions of a branch)
   rebase                  Reapply commits on top of another base tip
   reset                   Reset current HEAD to the specified state
   restore                 Restore working tree files
   revert                  Revert some existing commits
   rm                      Remove files from the working tree and from the index
   scalar                  A tool for managing large Git repositories
   shortlog                Summarize 'git log' output
   show                    Show various types of objects
   sparse-checkout         Reduce your working tree to a subset of tracked files
   stash                   Stash the changes in a dirty working directory away
   status                  Show the working tree status
   submodule               Initialize, update or inspect submodules
   switch                  Switch branches
   tag                     Create, list, delete or verify a tag object signed with GPG
   worktree                Manage multiple working trees

Ancillary Commands / Manipulators
   config                  Get and set repository or global options
   fast-export             Git data exporter
   fast-import             Backend for fast Git data importers
   filter-branch           Rewrite branches
   mergetool               Run merge conflict resolution tools to resolve merge conflicts
   pack-refs               Pack heads and tags for efficient repository access
   prune                   Prune all unreachable objects from the object database
   reflog                  Manage reflog information
   remote                  Manage set of tracked repositories
   repack                  Pack unpacked objects in a repository
   replace                 Create, list, delete refs to replace objects

Ancillary Commands / Interrogators
   annotate                Annotate file lines with commit information
   blame                   Show what revision and author last modified each line of a file
   bugreport               Collect information for user to file a bug report
   count-objects           Count unpacked number of objects and their disk consumption
   diagnose                Generate a zip archive of diagnostic information
   difftool                Show changes using common diff tools
   fsck                    Verifies the connectivity and validity of the objects in the database
   gitweb                  Git web interface (web frontend to Git repositories)
   help                    Display help information about Git
   instaweb                Instantly browse your working repository in gitweb
   merge-tree              Perform merge without touching index or working tree
   rerere                  Reuse recorded resolution of conflicted merges
   show-branch             Show branches and their commits
   verify-commit           Check the GPG signature of commits
   verify-tag              Check the GPG signature of tags
   version                 Display version information about Git
   whatchanged             Show logs with differences each commit introduces

Interacting with Others
   archimport              Import a GNU Arch repository into Git
   cvsexportcommit         Export a single commit to a CVS checkout
   cvsimport               Salvage your data out of another SCM people love to hate
   cvsserver               A CVS server emulator for Git
   imap-send               Send a collection of patches from stdin to an IMAP folder
   p4                      Import from and submit to Perforce repositories
   quiltimport             Applies a quilt patchset onto the current branch
   request-pull            Generates a summary of pending changes
   send-email              Send a collection of patches as emails
   svn                     Bidirectional operation between a Subversion repository and Git

Low-level Commands / Manipulators
   apply                   Apply a patch to files and/or to the index
   checkout-index          Copy files from the index to the working tree
   commit-graph            Write and verify Git commit-graph files
   commit-tree             Create a new commit object
   hash-object             Compute object ID and optionally create an object from a file
   index-pack              Build pack index file for an existing packed archive
   merge-file              Run a three-way file merge
   merge-index             Run a merge for files needing merging
   mktag                   Creates a tag object with extra validation
   mktree                  Build a tree-object from ls-tree formatted text
   multi-pack-index        Write and verify multi-pack-indexes
   pack-objects            Create a packed archive of objects
   prune-packed            Remove extra objects that are already in pack files
   read-tree               Reads tree information into the index
   symbolic-ref            Read, modify and delete symbolic refs
   unpack-objects          Unpack objects from a packed archive
   update-index            Register file contents in the working tree to the index
   update-ref              Update the object name stored in a ref safely
   write-tree              Create a tree object from the current index

Low-level Commands / Interrogators
   cat-file                Provide contents or details of repository objects
   cherry                  Find commits yet to be applied to upstream
   diff-files              Compares files in the working tree and the index
   diff-index              Compare a tree to the working tree or index
   diff-tree               Compares the content and mode of blobs found via two tree objects
   for-each-ref            Output information on each ref
   for-each-repo           Run a Git command on a list of repositories
   get-tar-commit-id       Extract commit ID from an archive created using git-archive
   ls-files                Show information about files in the index and the working tree
   ls-remote               List references in a remote repository
   ls-tree                 List the contents of a tree object
   merge-base              Find as good common ancestors as possible for a merge
   name-rev                Find symbolic names for given revs
   pack-redundant          Find redundant pack files
   rev-list                Lists commit objects in reverse chronological order
   rev-parse               Pick out and massage parameters
   show-index              Show packed archive index
   show-ref                List references in a local repository
   unpack-file             Creates a temporary file with a blob's contents
   var                     Show a Git logical variable
   verify-pack             Validate packed Git archive files

Low-level Commands / Syncing Repositories
   daemon                  A really simple server for Git repositories
   fetch-pack              Receive missing objects from another repository
   http-backend            Server side implementation of Git over HTTP
   send-pack               Push objects over Git protocol to another repository
   update-server-info      Update auxiliary info file to help dumb servers

Low-level Commands / Internal Helpers
   check-attr              Display gitattributes information
   check-ignore            Debug gitignore / exclude files
   check-mailmap           Show canonical names and email addresses of contacts
   check-ref-format        Ensures that a reference name is well formed
   column                  Display data in columns
   credential              Retrieve and store user credentials
   credential-cache        Helper to temporarily store passwords in memory
   credential-store        Helper to store credentials on disk
   fmt-merge-msg           Produce a merge commit message
   hook                    Run git hooks
   interpret-trailers      Add or parse structured information in commit messages
   mailinfo                Extracts patch and authorship from a single e-mail message
   mailsplit               Simple UNIX mbox splitter program
   merge-one-file          The standard helper program to use with git-merge-index
   patch-id                Compute unique ID for a patch
   sh-i18n                 Git's i18n setup code for shell scripts
   sh-setup                Common Git shell script setup code
   stripspace              Remove unnecessary whitespace

User-facing repository, command and file interfaces
   attributes              Defining attributes per path
   cli                     Git command-line interface and conventions
   hooks                   Hooks used by Git
   ignore                  Specifies intentionally untracked files to ignore
   mailmap                 Map author/committer names and/or E-Mail addresses
   modules                 Defining submodule properties
   repository-layout       Git Repository Layout
   revisions               Specifying revisions and ranges for Git

Developer-facing file formats, protocols and other interfaces
   format-bundle           The bundle file format
   format-chunk            Chunk-based file formats
   format-commit-graph     Git commit-graph format
   format-index            Git index format
   format-pack             Git pack format
   format-signature        Git cryptographic signature formats
   protocol-capabilities   Protocol v0 and v1 capabilities
   protocol-common         Things common to various protocols
   protocol-http           Git HTTP-based protocols
   protocol-pack           How packs are transferred over-the-wire
   protocol-v2             Git Wire Protocol, Version 2`;
  const GUIDES = {
    "core-tutorial": `A Git core tutorial for developers`,
    "credentials": `Providing usernames and passwords to Git`,
    "cvs-migration": `Git for CVS users`,
    "diffcore": `Tweaking diff output`,
    "everyday": `A useful minimum set of commands for Everyday Git`,
    "faq": `Frequently asked questions about using Git`,
    "glossary": `A Git Glossary`,
    "namespaces": `Git namespaces`,
    "remote-helpers": `Helper programs to interact with remote repositories`,
    "submodules": `Mounting one repository inside another`,
    "tutorial": `A tutorial introduction to Git`,
    "tutorial-2": `A tutorial introduction to Git: part two`,
    "workflows": `An overview of recommended workflows with Git`,
  };
  const TOPICS = `The Git concept guides are:
   core-tutorial    A Git core tutorial for developers
   credentials      Providing usernames and passwords to Git
   cvs-migration    Git for CVS users
   diffcore         Tweaking diff output
   everyday         A useful minimum set of commands for Everyday Git
   faq              Frequently asked questions about using Git
   glossary         A Git Glossary
   namespaces       Git namespaces
   remote-helpers   Helper programs to interact with remote repositories
   submodules       Mounting one repository inside another
   tutorial         A tutorial introduction to Git
   tutorial-2       A tutorial introduction to Git: part two
   workflows        An overview of recommended workflows with Git

'git help -a' and 'git help -g' list available subcommands and some
concept guides. See 'git help <command>' or 'git help <concept>'
to read about a specific subcommand or concept.
See 'git help git' for an overview of the system.`;
  const GH = {
    "": `Work seamlessly with GitHub from the command line.

USAGE
  gh <command> <subcommand> [flags]

CORE COMMANDS
  auth:          Authenticate gh and git with GitHub
  browse:        Open repositories, issues, pull requests, and more in the browser
  codespace:     Connect to and manage codespaces
  gist:          Manage gists
  issue:         Manage issues
  org:           Manage organizations
  pr:            Manage pull requests
  project:       Work with GitHub Projects.
  release:       Manage releases
  repo:          Manage repositories

GITHUB ACTIONS COMMANDS
  cache:         Manage GitHub Actions caches
  run:           View details about workflow runs
  workflow:      View details about GitHub Actions workflows

ALIAS COMMANDS
  co:            Alias for "pr checkout"

ADDITIONAL COMMANDS
  agent-task:    Work with agent tasks (preview)
  alias:         Create command shortcuts
  api:           Make an authenticated GitHub API request
  attestation:   Work with artifact attestations
  completion:    Generate shell completion scripts
  config:        Manage configuration for gh
  copilot:       Run the GitHub Copilot CLI (preview)
  extension:     Manage gh extensions
  gpg-key:       Manage GPG keys
  label:         Manage labels
  licenses:      View third-party license information
  preview:       Execute previews for gh features
  ruleset:       View info about repo rulesets
  search:        Search for repositories, issues, and pull requests
  secret:        Manage GitHub secrets
  ssh-key:       Manage SSH keys
  status:        Print information about relevant issues, pull requests, and notifications across repositories
  variable:      Manage GitHub Actions variables

HELP TOPICS
  accessibility: Learn about GitHub CLI's accessibility experiences
  actions:       Learn about working with GitHub Actions
  environment:   Environment variables that can be used with gh
  exit-codes:    Exit codes used by gh
  formatting:    Formatting options for JSON data exported from gh
  mintty:        Information about using gh with MinTTY
  reference:     A comprehensive reference of all gh commands

FLAGS
  --help      Show help for command
  --version   Show gh version

EXAMPLES
  $ gh issue create
  $ gh repo clone cli/cli
  $ gh pr checkout 321

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "auth": `Authenticate gh and git with GitHub

USAGE
  gh auth <command> [flags]

AVAILABLE COMMANDS
  login:         Log in to a GitHub account
  logout:        Log out of a GitHub account
  refresh:       Refresh stored authentication credentials
  setup-git:     Setup git with GitHub CLI
  status:        Display active account and authentication state on each known GitHub host
  switch:        Switch active GitHub account
  token:         Print the authentication token gh uses for a hostname and account

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "auth login": `Authenticate with a GitHub host.

The default hostname is \`github.com\`. This can be overridden using the \`--hostname\`
flag.

The default authentication mode is a web-based browser flow. After completion, an
authentication token will be stored securely in the system credential store.
If a credential store is not found or there is an issue using it gh will fallback
to writing the token to a plain text file. See \`gh auth status\` for its
stored location.

Alternatively, use \`--with-token\` to pass in a personal access token (classic) on standard input.
The minimum required scopes for the token are: \`repo\`, \`read:org\`, and \`gist\`.
Take care when passing a fine-grained personal access token to \`--with-token\`
as the inherent scoping to certain resources may cause confusing behaviour when interacting with other
resources. Favour setting \`GH_TOKEN\` for fine-grained personal access token usage.

Alternatively, gh will use the authentication token found in environment variables.
This method is most suitable for "headless" use of gh such as in automation. See
\`gh help environment\` for more info.

To use gh in GitHub Actions, add \`GH_TOKEN: \${{ github.token }}\` to \`env\`.

The git protocol to use for git operations on this host can be set with \`--git-protocol\`,
or during the interactive prompting. Although login is for a single account on a host, setting
the git protocol will take effect for all users on the host.

Specifying \`ssh\` for the git protocol will detect existing SSH keys to upload,
prompting to create and upload a new key if one is not found. This can be skipped with
\`--skip-ssh-key\` flag.

For more information on OAuth scopes, see
<https://docs.github.com/en/developers/apps/building-oauth-apps/scopes-for-oauth-apps/>.


USAGE
  gh auth login [flags]

FLAGS
  -c, --clipboard             Copy one-time OAuth device code to clipboard
  -p, --git-protocol string   The protocol to use for git operations on this host: {ssh|https}
  -h, --hostname string       The hostname of the GitHub instance to authenticate with
      --insecure-storage      Save authentication credentials in plain text instead of credential store
  -s, --scopes strings        Additional authentication scopes to request
      --skip-ssh-key          Skip generate/upload SSH key prompt
  -w, --web                   Open a browser to authenticate
      --with-token            Read token from standard input

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  # Start interactive setup
  $ gh auth login

  # Open a browser to authenticate and copy one-time OAuth code to clipboard
  $ gh auth login --web --clipboard

  # Authenticate against github.com by reading the token from a file
  $ gh auth login --with-token < mytoken.txt

  # Authenticate with specific host
  $ gh auth login --hostname enterprise.internal

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "auth logout": `Remove authentication for a GitHub account.

This command removes the stored authentication configuration
for an account. The authentication configuration is only
removed locally.

This command does not revoke authentication tokens.

To revoke all authentication tokens generated by the GitHub CLI:

1. Visit <https://github.com/settings/applications>
2. Select the "GitHub CLI" application
3. Select "Revoke Access"
4. Select "I understand, revoke access"

Note: this procedure will revoke all authentication tokens ever
generated by the GitHub CLI across all your devices.

For more information about revoking OAuth application tokens, see:
<https://docs.github.com/en/apps/oauth-apps/using-oauth-apps/reviewing-your-authorized-oauth-apps>


USAGE
  gh auth logout [flags]

FLAGS
  -h, --hostname string   The hostname of the GitHub instance to log out of
  -u, --user string       The account to log out of

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  # Select what host and account to log out of via a prompt
  $ gh auth logout

  # Log out of a specific host and specific account
  $ gh auth logout --hostname enterprise.internal --user monalisa

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "auth refresh": `Expand or fix the permission scopes for stored credentials for active account.

The \`--scopes\` flag accepts a comma separated list of scopes you want
your gh credentials to have. If no scopes are provided, the command
maintains previously added scopes.

The \`--remove-scopes\` flag accepts a comma separated list of scopes you
want to remove from your gh credentials. Scope removal is idempotent.
The minimum set of scopes (\`repo\`, \`read:org\`, and \`gist\`) cannot be removed.

The \`--reset-scopes\` flag resets the scopes for your gh credentials to
the default set of scopes for your auth flow.

If you have multiple accounts in \`gh auth status\` and want to refresh the credentials for an
inactive account, you will have to use \`gh auth switch\` to that account first before using
this command, and then switch back when you are done.

For more information on OAuth scopes, see
<https://docs.github.com/en/developers/apps/building-oauth-apps/scopes-for-oauth-apps/>.


USAGE
  gh auth refresh [flags]

FLAGS
  -c, --clipboard               Copy one-time OAuth device code to clipboard
  -h, --hostname string         The GitHub host to use for authentication
      --insecure-storage        Save authentication credentials in plain text instead of credential store
  -r, --remove-scopes strings   Authentication scopes to remove from gh
      --reset-scopes            Reset authentication scopes to the default minimum set of scopes
  -s, --scopes strings          Additional authentication scopes for gh to have

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  # Open a browser to add write:org and read:public_key scopes
  $ gh auth refresh --scopes write:org,read:public_key

  # Open a browser to ensure your authentication credentials have the correct minimum scopes
  $ gh auth refresh

  # Open a browser to idempotently remove the delete_repo scope
  $ gh auth refresh --remove-scopes delete_repo

  # Open a browser to re-authenticate with the default minimum scopes
  $ gh auth refresh --reset-scopes

  # Open a browser to re-authenticate and copy one-time OAuth code to clipboard
  $ gh auth refresh --clipboard

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "auth setup-git": `This command configures \`git\` to use GitHub CLI as a credential helper.
For more information on git credential helpers please reference:
<https://git-scm.com/docs/gitcredentials>.

By default, GitHub CLI will be set as the credential helper for all authenticated hosts.
If there is no authenticated hosts the command fails with an error.

Alternatively, use the \`--hostname\` flag to specify a single host to be configured.
If the host is not authenticated with, the command fails with an error.


USAGE
  gh auth setup-git [flags]

FLAGS
  -f, --force --hostname   Force setup even if the host is not known. Must be used in conjunction with --hostname
  -h, --hostname string    The hostname to configure git for

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  # Configure git to use GitHub CLI as the credential helper for all authenticated hosts
  $ gh auth setup-git

  # Configure git to use GitHub CLI as the credential helper for enterprise.internal host
  $ gh auth setup-git --hostname enterprise.internal

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "auth status": `Display active account and authentication state on each known GitHub host.

For each host, the authentication state of each known account is tested and any issues are included in the output.
Each host section will indicate the active account, which will be used when targeting that host.

If an account on any host (or only the one given via \`--hostname\`) has authentication issues,
the command will exit with 1 and output to stderr. Note that when using the \`--json\` option, the command
will always exit with zero regardless of any authentication issues, unless there is a fatal error.

To change the active account for a host, see \`gh auth switch\`.

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh auth status [flags]

FLAGS
  -a, --active            Display the active account only
  -h, --hostname string   Check only a specific hostname's auth status
      --jq expression     Filter JSON output using a jq expression
      --json fields       Output JSON with the specified fields
  -t, --show-token        Display the auth token
      --template string   Format JSON output using a Go template; see "gh help formatting"

INHERITED FLAGS
  --help   Show help for command

JSON FIELDS
  hosts

EXAMPLES
  # Display authentication status for all accounts on all hosts
  $ gh auth status

  # Display authentication status for the active account on a specific host
  $ gh auth status --active --hostname github.example.com

  # Display tokens in plain text
  $ gh auth status --show-token

  # Format authentication status as JSON
  $ gh auth status --json hosts

  # Include plain text token in JSON output
  $ gh auth status --json hosts --show-token

  # Format hosts as a flat JSON array
  $ gh auth status --json hosts --jq '.hosts | add'

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "auth switch": `Switch the active account for a GitHub host.

This command changes the authentication configuration that will
be used when running commands targeting the specified GitHub host.

If the specified host has two accounts, the active account will be switched
automatically. If there are more than two accounts, disambiguation will be
required either through the \`--user\` flag or an interactive prompt.

For a list of authenticated accounts you can run \`gh auth status\`.


USAGE
  gh auth switch [flags]

FLAGS
  -h, --hostname string   The hostname of the GitHub instance to switch account for
  -u, --user string       The account to switch to

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  # Select what host and account to switch to via a prompt
  $ gh auth switch

  # Switch the active account on a specific host to a specific user
  $ gh auth switch --hostname enterprise.internal --user monalisa

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "auth token": `This command outputs the authentication token for an account on a given GitHub host.

Without the \`--hostname\` flag, the default host is chosen.

Without the \`--user\` flag, the active account for the host is chosen.


USAGE
  gh auth token [flags]

FLAGS
  -h, --hostname string   The hostname of the GitHub instance authenticated with
  -u, --user string       The account to output the token for

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "browse": `Transition from the terminal to the web browser to view and interact with:

- Issues
- Pull requests
- Repository content
- Repository home page
- Repository settings


USAGE
  gh browse [<number> | <path> | <commit-sha>] [flags]

FLAGS
  -a, --actions                  Open repository actions
      --blame                    Open blame view for a file
  -b, --branch string            Select another branch by passing in the branch name
  -c, --commit string[="last"]   Select another commit by passing in the commit SHA, default is the last commit
  -n, --no-browser               Print destination URL instead of opening the browser
  -p, --projects                 Open repository projects
  -r, --releases                 Open repository releases
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format
  -s, --settings                 Open repository settings
  -w, --wiki                     Open repository wiki

INHERITED FLAGS
  --help   Show help for command

ARGUMENTS
  A browser location can be specified using arguments in the following format:
  - by number for issue or pull request, e.g. "123"; or
  - by path for opening folders and files, e.g. "cmd/gh/main.go"; or
  - by commit SHA

EXAMPLES
  # Open the home page of the current repository
  $ gh browse

  # Open the script directory of the current repository
  $ gh browse script/

  # Open issue or pull request 217
  $ gh browse 217

  # Open commit page
  $ gh browse 77507cd94ccafcf568f8560cfecde965fcfa63

  # Open repository settings
  $ gh browse --settings

  # Open main.go at line 312
  $ gh browse main.go:312

  # Open blame view for main.go at line 312
  $ gh browse main.go:312 --blame

  # Open main.go with the repository at head of bug-fix branch
  $ gh browse main.go --branch bug-fix

  # Open main.go with the repository at commit 775007cd
  $ gh browse main.go --commit=77507cd94ccafcf568f8560cfecde965fcfa63

ENVIRONMENT VARIABLES
  To configure a web browser other than the default, use the BROWSER environment variable.

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "codespace": `Connect to and manage codespaces

USAGE
  gh codespace [flags]

ALIASES
  gh cs

AVAILABLE COMMANDS
  code:          Open a codespace in Visual Studio Code
  cp:            Copy files between local and remote file systems
  create:        Create a codespace
  delete:        Delete codespaces
  edit:          Edit a codespace
  jupyter:       Open a codespace in JupyterLab
  list:          List codespaces
  logs:          Access codespace logs
  ports:         List ports in a codespace
  rebuild:       Rebuild a codespace
  ssh:           SSH into a codespace
  stop:          Stop a running codespace
  view:          View details about a codespace

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "codespace code": `Open a codespace in Visual Studio Code

USAGE
  gh codespace code [flags]

FLAGS
  -c, --codespace string    Name of the codespace
      --insiders            Use the insiders version of Visual Studio Code
  -R, --repo string         Filter codespace selection by repository name (user/repo)
      --repo-owner string   Filter codespace selection by repository owner (username or org)
  -w, --web                 Use the web version of Visual Studio Code

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "codespace cp": `The \`cp\` command copies files between the local and remote file systems.

As with the UNIX \`cp\` command, the first argument specifies the source and the last
specifies the destination; additional sources may be specified after the first,
if the destination is a directory.

The \`--recursive\` flag is required if any source is a directory.

A \`remote:\` prefix on any file name argument indicates that it refers to
the file system of the remote (Codespace) machine. It is resolved relative
to the home directory of the remote user.

By default, remote file names are interpreted literally. With the \`--expand\` flag,
each such argument is treated in the manner of \`scp\`, as a Bash expression to
be evaluated on the remote machine, subject to expansion of tildes, braces, globs,
environment variables, and backticks. For security, do not use this flag with arguments
provided by untrusted users; see <https://lwn.net/Articles/835962/> for discussion.

By default, the \`cp\` command will create a public/private ssh key pair to authenticate with
the codespace inside the \`~/.ssh directory\`.


USAGE
  gh codespace cp [-e] [-r] [-- [<scp flags>...]] <sources>... <dest>

FLAGS
  -c, --codespace string    Name of the codespace
  -e, --expand              Expand remote file names on remote shell
  -p, --profile string      Name of the SSH profile to use
  -r, --recursive           Recursively copy directories
  -R, --repo string         Filter codespace selection by repository name (user/repo)
      --repo-owner string   Filter codespace selection by repository owner (username or org)

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  $ gh codespace cp -e README.md 'remote:/workspaces/$RepositoryName/'
  $ gh codespace cp -e 'remote:~/*.go' ./gofiles/
  $ gh codespace cp -e 'remote:/workspaces/myproj/go.{mod,sum}' ./gofiles/
  $ gh codespace cp -e -- -F ~/.ssh/codespaces_config 'remote:~/*.go' ./gofiles/

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "codespace create": `Create a codespace

USAGE
  gh codespace create [flags]

FLAGS
  -b, --branch string               Repository branch
      --default-permissions         Do not prompt to accept additional permissions requested by the codespace
      --devcontainer-path string    Path to the devcontainer.json file to use when creating codespace
  -d, --display-name string         Display name for the codespace (48 characters or less)
      --idle-timeout duration       Allowed inactivity before codespace is stopped, e.g. "10m", "1h"
  -l, --location string             Location: {EastUs|SouthEastAsia|WestEurope|WestUs2} (determined automatically if not provided)
  -m, --machine string              Hardware specifications for the VM
  -R, --repo string                 Repository name with owner: user/repo
      --retention-period duration   Allowed time after shutting down before the codespace is automatically deleted (maximum 30 days), e.g. "1h", "72h"
  -s, --status                      Show status of post-create command and dotfiles
  -w, --web                         Create codespace from browser, cannot be used with --display-name, --idle-timeout, or --retention-period

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "codespace delete": `Delete codespaces based on selection criteria.

All codespaces for the authenticated user can be deleted, as well as codespaces for a
specific repository. Alternatively, only codespaces older than N days can be deleted.

Organization administrators may delete any codespace billed to the organization.


USAGE
  gh codespace delete [flags]

FLAGS
      --all                 Delete all codespaces
  -c, --codespace string    Name of the codespace
      --days N              Delete codespaces older than N days
  -f, --force               Skip confirmation for codespaces that contain unsaved changes
  -o, --org login           The login handle of the organization (admin-only)
  -R, --repo string         Filter codespace selection by repository name (user/repo)
      --repo-owner string   Filter codespace selection by repository owner (username or org)
  -u, --user username       The username to delete codespaces for (used with --org)

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "codespace edit": `Edit a codespace

USAGE
  gh codespace edit [flags]

FLAGS
  -c, --codespace string      Name of the codespace
  -d, --display-name string   Set the display name
  -m, --machine string        Set hardware specifications for the VM
  -R, --repo string           Filter codespace selection by repository name (user/repo)
      --repo-owner string     Filter codespace selection by repository owner (username or org)

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "codespace jupyter": `Open a codespace in JupyterLab

USAGE
  gh codespace jupyter [flags]

FLAGS
  -c, --codespace string    Name of the codespace
  -R, --repo string         Filter codespace selection by repository name (user/repo)
      --repo-owner string   Filter codespace selection by repository owner (username or org)

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "codespace list": `List codespaces of the authenticated user.

Alternatively, organization administrators may list all codespaces billed to the organization.

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh codespace list [flags]

ALIASES
  gh codespace ls, gh cs ls

FLAGS
  -q, --jq expression     Filter JSON output using a jq expression
      --json fields       Output JSON with the specified fields
  -L, --limit int         Maximum number of codespaces to list (default 30)
  -o, --org login         The login handle of the organization to list codespaces for (admin-only)
  -R, --repo string       Repository name with owner: user/repo
  -t, --template string   Format JSON output using a Go template; see "gh help formatting"
  -u, --user username     The username to list codespaces for (used with --org)
  -w, --web               List codespaces in the web browser, cannot be used with --user or --org

INHERITED FLAGS
  --help   Show help for command

JSON FIELDS
  createdAt, displayName, gitStatus, lastUsedAt, machineName, name, owner,
  repository, state, vscsTarget

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "codespace logs": `Access codespace logs

USAGE
  gh codespace logs [flags]

FLAGS
  -c, --codespace string    Name of the codespace
  -f, --follow              Tail and follow the logs
  -R, --repo string         Filter codespace selection by repository name (user/repo)
      --repo-owner string   Filter codespace selection by repository owner (username or org)

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "codespace ports": `List ports in a codespace

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh codespace ports [flags]

AVAILABLE COMMANDS
  forward:       Forward ports
  visibility:    Change the visibility of the forwarded port

FLAGS
  -c, --codespace string    Name of the codespace
  -q, --jq expression       Filter JSON output using a jq expression
      --json fields         Output JSON with the specified fields
  -R, --repo string         Filter codespace selection by repository name (user/repo)
      --repo-owner string   Filter codespace selection by repository owner (username or org)
  -t, --template string     Format JSON output using a Go template; see "gh help formatting"

INHERITED FLAGS
  --help   Show help for command

JSON FIELDS
  browseUrl, label, sourcePort, visibility

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "codespace ports forward": `Forward ports

USAGE
  gh codespace ports forward <remote-port>:<local-port>... [flags]

INHERITED FLAGS
  -c, --codespace string    Name of the codespace
      --help                Show help for command
  -R, --repo string         Filter codespace selection by repository name (user/repo)
      --repo-owner string   Filter codespace selection by repository owner (username or org)

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "codespace ports visibility": `Change the visibility of the forwarded port

USAGE
  gh codespace ports visibility <port>:{public|private|org}... [flags]

INHERITED FLAGS
  -c, --codespace string    Name of the codespace
      --help                Show help for command
  -R, --repo string         Filter codespace selection by repository name (user/repo)
      --repo-owner string   Filter codespace selection by repository owner (username or org)

EXAMPLES
  $ gh codespace ports visibility 80:org 3000:private 8000:public

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "codespace rebuild": `Rebuilding recreates your codespace.

Your code and any current changes will be preserved. Your codespace will be rebuilt using
your working directory's dev container. A full rebuild also removes cached Docker images.


USAGE
  gh codespace rebuild [flags]

FLAGS
  -c, --codespace string    Name of the codespace
      --full                Perform a full rebuild
  -R, --repo string         Filter codespace selection by repository name (user/repo)
      --repo-owner string   Filter codespace selection by repository owner (username or org)

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "codespace ssh": `The \`ssh\` command is used to SSH into a codespace. In its simplest form, you can
run \`gh cs ssh\`, select a codespace interactively, and connect.

The \`ssh\` command will automatically create a public/private ssh key pair in the
\`~/.ssh\` directory if you do not have an existing valid key pair. When selecting the
key pair to use, the preferred order is:

1. Key specified by \`-i\` in \`<ssh-flags>\`
2. Automatic key, if it already exists
3. First valid key pair in ssh config (according to \`ssh -G\`)
4. Automatic key, newly created

The \`ssh\` command also supports deeper integration with OpenSSH using a \`--config\`
option that generates per-codespace ssh configuration in OpenSSH format.
Including this configuration in your \`~/.ssh/config\` improves the user experience
of tools that integrate with OpenSSH, such as Bash/Zsh completion of ssh hostnames,
remote path completion for \`scp/rsync/sshfs\`, \`git\` ssh remotes, and so on.

Once that is set up (see the second example below), you can ssh to codespaces as
if they were ordinary remote hosts (using \`ssh\`, not \`gh cs ssh\`).

Note that the codespace you are connecting to must have an SSH server pre-installed.
If the docker image being used for the codespace does not have an SSH server,
install it in your \`Dockerfile\` or, for codespaces that use Debian-based images,
you can add the following to your \`devcontainer.json\`:

	"features": {
		"ghcr.io/devcontainers/features/sshd:1": {
			"version": "latest"
		}
	}


USAGE
  gh codespace ssh [<flags>...] [-- <ssh-flags>...] [<command>]

FLAGS
  -c, --codespace string    Name of the codespace
      --config              Write OpenSSH configuration to stdout
  -d, --debug               Log debug data to a file
      --debug-file string   Path of the file log to
      --profile string      Name of the SSH profile to use
  -R, --repo string         Filter codespace selection by repository name (user/repo)
      --repo-owner string   Filter codespace selection by repository owner (username or org)
      --server-port int     SSH server port number (0 => pick unused)

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  $ gh codespace ssh

  $ gh codespace ssh --config > ~/.ssh/codespaces
  $ printf 'Match all\\nInclude ~/.ssh/codespaces\\n' >> ~/.ssh/config

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "codespace stop": `Stop a running codespace

USAGE
  gh codespace stop [flags]

FLAGS
  -c, --codespace string    Name of the codespace
  -o, --org login           The login handle of the organization (admin-only)
  -R, --repo string         Filter codespace selection by repository name (user/repo)
      --repo-owner string   Filter codespace selection by repository owner (username or org)
  -u, --user username       The username to stop codespace for (used with --org)

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "codespace view": `View details about a codespace

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh codespace view [flags]

FLAGS
  -c, --codespace string    Name of the codespace
  -q, --jq expression       Filter JSON output using a jq expression
      --json fields         Output JSON with the specified fields
  -R, --repo string         Filter codespace selection by repository name (user/repo)
      --repo-owner string   Filter codespace selection by repository owner (username or org)
  -t, --template string     Format JSON output using a Go template; see "gh help formatting"

INHERITED FLAGS
  --help   Show help for command

JSON FIELDS
  billableOwner, createdAt, devcontainerPath, displayName, environmentId,
  gitStatus, idleTimeoutMinutes, lastUsedAt, location, machineDisplayName,
  machineName, name, owner, prebuild, recentFolders, repository,
  retentionExpiresAt, retentionPeriodDays, state, vscsTarget

EXAMPLES
  # Select a codespace from a list of all codespaces you own
  $ gh cs view

  # View the details of a specific codespace
  $ gh cs view -c codespace-name-12345

  # View the list of all available fields for a codespace
  $ gh cs view --json

  # View specific fields for a codespace
  $ gh cs view --json displayName,machineDisplayName,state

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "gist": `Work with GitHub gists.

USAGE
  gh gist <command> [flags]

AVAILABLE COMMANDS
  clone:         Clone a gist locally
  create:        Create a new gist
  delete:        Delete a gist
  edit:          Edit one of your gists
  list:          List your gists
  rename:        Rename a file in a gist
  view:          View a gist

INHERITED FLAGS
  --help   Show help for command

ARGUMENTS
  A gist can be supplied as argument in either of the following formats:
  - by ID, e.g. 5b0e0062eb8e9654adad7bb1d81cc75f
  - by URL, e.g. "https://gist.github.com/OWNER/5b0e0062eb8e9654adad7bb1d81cc75f"

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "gist clone": `Clone a GitHub gist locally.

A gist can be supplied as argument in either of the following formats:
- by ID, e.g. \`5b0e0062eb8e9654adad7bb1d81cc75f\`
- by URL, e.g. \`https://gist.github.com/OWNER/5b0e0062eb8e9654adad7bb1d81cc75f\`

Pass additional \`git clone\` flags by listing them after \`--\`.


USAGE
  gh gist clone <gist> [<directory>] [-- <gitflags>...]

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "gist create": `Create a new GitHub gist with given contents.

Gists can be created from one or multiple files. Alternatively, pass \`-\` as
filename to read from standard input.

By default, gists are secret; use \`--public\` to make publicly listed ones.


USAGE
  gh gist create [<filename>... | <pattern>... | -] [flags]

ALIASES
  gh gist new

FLAGS
  -d, --desc string       A description for this gist
  -f, --filename string   Provide a filename to be used when reading from standard input
  -p, --public            List the gist publicly (default "secret")
  -w, --web               Open the web browser with created gist

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  # Publish file 'hello.py' as a public gist
  $ gh gist create --public hello.py

  # Create a gist with a description
  $ gh gist create hello.py -d "my Hello-World program in Python"

  # Create a gist containing several files
  $ gh gist create hello.py world.py cool.txt

  # Create a gist containing several files using patterns
  $ gh gist create *.md *.txt artifact.*

  # Read from standard input to create a gist
  $ gh gist create -

  # Create a gist from output piped from another command
  $ cat cool.txt | gh gist create

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "gist delete": `Delete a GitHub gist.

To delete a gist interactively, use \`gh gist delete\` with no arguments.

To delete a gist non-interactively, supply the gist id or url.


USAGE
  gh gist delete {<id> | <url>} [flags]

FLAGS
  --yes   Confirm deletion without prompting

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  # Delete a gist interactively
  $ gh gist delete

  # Delete a gist non-interactively
  $ gh gist delete 1234

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "gist edit": `Edit one of your gists

USAGE
  gh gist edit {<id> | <url>} [<filename>] [flags]

FLAGS
  -a, --add string        Add a new file to the gist
  -d, --desc string       New description for the gist
  -f, --filename string   Select a file to edit
  -r, --remove string     Remove a file from the gist

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  # Select a gist to edit interactively
  $ gh gist edit

  # Edit a gist file in the default editor
  $ gh gist edit 1234567890abcdef1234567890abcdef

  # Edit a specific file in the gist
  $ gh gist edit 1234567890abcdef1234567890abcdef --filename hello.py

  # Replace a gist file with content from a local file
  $ gh gist edit 1234567890abcdef1234567890abcdef --filename hello.py hello.py

  # Add a new file to the gist
  $ gh gist edit 1234567890abcdef1234567890abcdef --add newfile.py

  # Change the description of the gist
  $ gh gist edit 1234567890abcdef1234567890abcdef --desc "new description"

  # Remove a file from the gist
  $ gh gist edit 1234567890abcdef1234567890abcdef --remove hello.py

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "gist list": `List gists from your user account.

You can use a regular expression to filter the description, file names,
or even the content of files in the gist using \`--filter\`.

For supported regular expression syntax, see <https://pkg.go.dev/regexp/syntax>.

Use \`--include-content\` to include content of files, noting that
this will be slower and increase the rate limit used. Instead of printing a table,
code will be printed with highlights similar to \`gh search code\`:

	{{gist ID}} {{file name}}
	    {{description}}
	        {{matching lines from content}}

No highlights or other color is printed when output is redirected.


USAGE
  gh gist list [flags]

ALIASES
  gh gist ls

FLAGS
      --filter expression   Filter gists using a regular expression
      --include-content     Include gists' file content when filtering
  -L, --limit int           Maximum number of gists to fetch (default 10)
      --public              Show only public gists
      --secret              Show only secret gists

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  # List all secret gists from your user account
  $ gh gist list --secret

  # Find all gists from your user account mentioning "octo" anywhere
  $ gh gist list --filter octo --include-content

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "gist rename": `Rename a file in the given gist ID / URL.

USAGE
  gh gist rename {<id> | <url>} <old-filename> <new-filename> [flags]

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "gist view": `View the given gist or select from recent gists.

USAGE
  gh gist view [<id> | <url>] [flags]

FLAGS
  -f, --filename string   Display a single file from the gist
      --files             List file names from the gist
  -r, --raw               Print raw instead of rendered gist contents
  -w, --web               Open gist in the browser

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "issue": `Work with GitHub issues.

USAGE
  gh issue <command> [flags]

GENERAL COMMANDS
  create:        Create a new issue
  list:          List issues in a repository
  status:        Show status of relevant issues

TARGETED COMMANDS
  close:         Close issue
  comment:       Add a comment to an issue
  delete:        Delete issue
  develop:       Manage linked branches for an issue
  edit:          Edit issues
  lock:          Lock issue conversation
  pin:           Pin a issue
  reopen:        Reopen issue
  transfer:      Transfer issue to another repository
  unlock:        Unlock issue conversation
  unpin:         Unpin a issue
  view:          View an issue

FLAGS
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

INHERITED FLAGS
  --help   Show help for command

ARGUMENTS
  An issue can be supplied as argument in any of the following formats:
  - by number, e.g. "123"; or
  - by URL, e.g. "https://github.com/OWNER/REPO/issues/123".

EXAMPLES
  $ gh issue list
  $ gh issue create --label bug
  $ gh issue view 123 --web

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "issue create": `Create an issue on GitHub.

Adding an issue to projects requires authorization with the \`project\` scope.
To authorize, run \`gh auth refresh -s project\`.

The \`--assignee\` flag supports the following special values:
- \`@me\`: assign yourself
- \`@copilot\`: assign Copilot (not supported on GitHub Enterprise Server)


USAGE
  gh issue create [flags]

ALIASES
  gh issue new

FLAGS
  -a, --assignee login   Assign people by their login. Use "@me" to self-assign.
  -b, --body string      Supply a body. Will prompt for one otherwise.
  -F, --body-file file   Read body text from file (use "-" to read from standard input)
  -e, --editor           Skip prompts and open the text editor to write the title and body in. The first line is the title and the remaining text is the body.
  -l, --label name       Add labels by name
  -m, --milestone name   Add the issue to a milestone by name
  -p, --project title    Add the issue to projects by title
      --recover string   Recover input from a failed run of create
  -T, --template name    Template name to use as starting body text
  -t, --title string     Supply a title. Will prompt for one otherwise.
  -w, --web              Open the browser to create an issue

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

EXAMPLES
  $ gh issue create --title "I found a bug" --body "Nothing works"
  $ gh issue create --label "bug,help wanted"
  $ gh issue create --label bug --label "help wanted"
  $ gh issue create --assignee monalisa,hubot
  $ gh issue create --assignee "@me"
  $ gh issue create --assignee "@copilot"
  $ gh issue create --project "Roadmap"
  $ gh issue create --template "Bug Report"

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "issue list": `List issues in a GitHub repository. By default, this only lists open issues.

The search query syntax is documented here:
<https://docs.github.com/en/search-github/searching-on-github/searching-issues-and-pull-requests>

On supported GitHub hosts, advanced issue search syntax can be used in the
\`--search\` query. For more information about advanced issue search, see:
<https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/filtering-and-searching-issues-and-pull-requests#building-advanced-filters-for-issues>

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh issue list [flags]

ALIASES
  gh issue ls

FLAGS
      --app string         Filter by GitHub App author
  -a, --assignee string    Filter by assignee
  -A, --author string      Filter by author
  -q, --jq expression      Filter JSON output using a jq expression
      --json fields        Output JSON with the specified fields
  -l, --label strings      Filter by label
  -L, --limit int          Maximum number of issues to fetch (default 30)
      --mention string     Filter by mention
  -m, --milestone string   Filter by milestone number or title
  -S, --search query       Search issues with query
  -s, --state string       Filter by state: {open|closed|all} (default "open")
  -t, --template string    Format JSON output using a Go template; see "gh help formatting"
  -w, --web                List issues in the web browser

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

JSON FIELDS
  assignees, author, body, closed, closedAt, closedByPullRequestsReferences,
  comments, createdAt, id, isPinned, labels, milestone, number, projectCards,
  projectItems, reactionGroups, state, stateReason, title, updatedAt, url

EXAMPLES
  $ gh issue list --label "bug" --label "help wanted"
  $ gh issue list --author monalisa
  $ gh issue list --assignee "@me"
  $ gh issue list --milestone "The big 1.0"
  $ gh issue list --search "error no:assignee sort:created-asc"
  $ gh issue list --state all

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "issue status": `Show status of relevant issues

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh issue status [flags]

FLAGS
  -q, --jq expression     Filter JSON output using a jq expression
      --json fields       Output JSON with the specified fields
  -t, --template string   Format JSON output using a Go template; see "gh help formatting"

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

JSON FIELDS
  assignees, author, body, closed, closedAt, closedByPullRequestsReferences,
  comments, createdAt, id, isPinned, labels, milestone, number, projectCards,
  projectItems, reactionGroups, state, stateReason, title, updatedAt, url

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "issue close": `Close issue

USAGE
  gh issue close {<number> | <url>} [flags]

FLAGS
  -c, --comment string        Leave a closing comment
      --duplicate-of string   Mark as duplicate of another issue by number or URL
  -r, --reason string         Reason for closing: {completed|not planned|duplicate}

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

EXAMPLES
  # Close issue
  $ gh issue close 123

  # Close issue and add a closing comment
  $ gh issue close 123 --comment "Closing this issue"

  # Close issue as a duplicate of issue #456
  $ gh issue close 123 --duplicate-of 456

  # Close issue as not planned
  $ gh issue close 123 --reason "not planned"

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "issue comment": `Add a comment to a GitHub issue.

Without the body text supplied through flags, the command will interactively
prompt for the comment text.


USAGE
  gh issue comment {<number> | <url>} [flags]

FLAGS
  -b, --body text        The comment body text
  -F, --body-file file   Read body text from file (use "-" to read from standard input)
      --create-if-none   Create a new comment if no comments are found. Can be used only with --edit-last
      --delete-last      Delete the last comment of the current user
      --edit-last        Edit the last comment of the current user
  -e, --editor           Skip prompts and open the text editor to write the body in
  -w, --web              Open the web browser to write the comment
      --yes              Skip the delete confirmation prompt when --delete-last is provided

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

EXAMPLES
  $ gh issue comment 12 --body "Hi from GitHub CLI"

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "issue delete": `Delete issue

USAGE
  gh issue delete {<number> | <url>} [flags]

FLAGS
  --yes   Confirm deletion without prompting

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "issue develop": `Manage linked branches for an issue.

When using the \`--base\` flag, the new development branch will be created from the specified
remote branch. The new branch will be configured as the base branch for pull requests created using
\`gh pr create\`.


USAGE
  gh issue develop {<number> | <url>} [flags]

FLAGS
  -b, --base string          Name of the remote branch you want to make your new branch from
      --branch-repo string   Name or URL of the repository where you want to create your new branch
  -c, --checkout             Checkout the branch after creating it
  -l, --list                 List linked branches for the issue
  -n, --name string          Name of the branch to create

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

EXAMPLES
  # List branches for issue 123
  $ gh issue develop --list 123

  # List branches for issue 123 in repo cli/cli
  $ gh issue develop --list --repo cli/cli 123

  # Create a branch for issue 123 based on the my-feature branch
  $ gh issue develop 123 --base my-feature

  # Create a branch for issue 123 and check it out
  $ gh issue develop 123 --checkout

  # Create a branch in repo monalisa/cli for issue 123 in repo cli/cli
  $ gh issue develop 123 --repo cli/cli --branch-repo monalisa/cli

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "issue edit": `Edit one or more issues within the same repository.

Editing issues' projects requires authorization with the \`project\` scope.
To authorize, run \`gh auth refresh -s project\`.

The \`--add-assignee\` and \`--remove-assignee\` flags both support
the following special values:
- \`@me\`: assign or unassign yourself
- \`@copilot\`: assign or unassign Copilot (not supported on GitHub Enterprise Server)


USAGE
  gh issue edit {<numbers> | <urls>} [flags]

FLAGS
      --add-assignee login      Add assigned users by their login. Use "@me" to assign yourself, or "@copilot" to assign Copilot.
      --add-label name          Add labels by name
      --add-project title       Add the issue to projects by title
  -b, --body string             Set the new body.
  -F, --body-file file          Read body text from file (use "-" to read from standard input)
  -m, --milestone name          Edit the milestone the issue belongs to by name
      --remove-assignee login   Remove assigned users by their login. Use "@me" to unassign yourself, or "@copilot" to unassign Copilot.
      --remove-label name       Remove labels by name
      --remove-milestone        Remove the milestone association from the issue
      --remove-project title    Remove the issue from projects by title
  -t, --title string            Set the new title.

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

EXAMPLES
  $ gh issue edit 23 --title "I found a bug" --body "Nothing works"
  $ gh issue edit 23 --add-label "bug,help wanted" --remove-label "core"
  $ gh issue edit 23 --add-assignee "@me" --remove-assignee monalisa,hubot
  $ gh issue edit 23 --add-assignee "@copilot"
  $ gh issue edit 23 --add-project "Roadmap" --remove-project v1,v2
  $ gh issue edit 23 --milestone "Version 1"
  $ gh issue edit 23 --remove-milestone
  $ gh issue edit 23 --body-file body.txt
  $ gh issue edit 23 34 --add-label "help wanted"

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "issue lock": `Lock issue conversation

USAGE
  gh issue lock {<number> | <url>} [flags]

FLAGS
  -r, --reason string   Optional reason for locking conversation (off_topic, resolved, spam, too_heated).

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "issue pin": `Pin an issue to a repository.

The issue can be specified by issue number or URL.


USAGE
  gh issue pin {<number> | <url>} [flags]

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

EXAMPLES
  # Pin an issue to the current repository
  $ gh issue pin 23

  # Pin an issue by URL
  $ gh issue pin https://github.com/owner/repo/issues/23

  # Pin an issue to specific repository
  $ gh issue pin 23 --repo owner/repo

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "issue reopen": `Reopen issue

USAGE
  gh issue reopen {<number> | <url>} [flags]

FLAGS
  -c, --comment string   Add a reopening comment

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "issue transfer": `Transfer issue to another repository

USAGE
  gh issue transfer {<number> | <url>} <destination-repo> [flags]

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "issue unlock": `Unlock issue conversation

USAGE
  gh issue unlock {<number> | <url>} [flags]

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "issue unpin": `Unpin an issue from a repository.

The issue can be specified by issue number or URL.


USAGE
  gh issue unpin {<number> | <url>} [flags]

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

EXAMPLES
  # Unpin issue from the current repository
  $ gh issue unpin 23

  # Unpin issue by URL
  $ gh issue unpin https://github.com/owner/repo/issues/23

  # Unpin an issue from specific repository
  $ gh issue unpin 23 --repo owner/repo

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "issue view": `Display the title, body, and other information about an issue.

With \`--web\` flag, open the issue in a web browser instead.

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh issue view {<number> | <url>} [flags]

FLAGS
  -c, --comments          View issue comments
  -q, --jq expression     Filter JSON output using a jq expression
      --json fields       Output JSON with the specified fields
  -t, --template string   Format JSON output using a Go template; see "gh help formatting"
  -w, --web               Open an issue in the browser

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

JSON FIELDS
  assignees, author, body, closed, closedAt, closedByPullRequestsReferences,
  comments, createdAt, id, isPinned, labels, milestone, number, projectCards,
  projectItems, reactionGroups, state, stateReason, title, updatedAt, url

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "org": `Work with GitHub organizations.

USAGE
  gh org <command> [flags]

GENERAL COMMANDS
  list:          List organizations for the authenticated user.

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  $ gh org list

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "org list": `List organizations for the authenticated user.

USAGE
  gh org list [flags]

ALIASES
  gh org ls

FLAGS
  -L, --limit int   Maximum number of organizations to list (default 30)

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  # List the first 30 organizations
  $ gh org list

  # List more organizations
  $ gh org list --limit 100

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "pr": `Work with GitHub pull requests.

USAGE
  gh pr <command> [flags]

GENERAL COMMANDS
  create:        Create a pull request
  list:          List pull requests in a repository
  status:        Show status of relevant pull requests

TARGETED COMMANDS
  checkout:      Check out a pull request in git
  checks:        Show CI status for a single pull request
  close:         Close a pull request
  comment:       Add a comment to a pull request
  diff:          View changes in a pull request
  edit:          Edit a pull request
  lock:          Lock pull request conversation
  merge:         Merge a pull request
  ready:         Mark a pull request as ready for review
  reopen:        Reopen a pull request
  revert:        Revert a pull request
  review:        Add a review to a pull request
  unlock:        Unlock pull request conversation
  update-branch: Update a pull request branch
  view:          View a pull request

FLAGS
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

INHERITED FLAGS
  --help   Show help for command

ARGUMENTS
  A pull request can be supplied as argument in any of the following formats:
  - by number, e.g. "123";
  - by URL, e.g. "https://github.com/OWNER/REPO/pull/123"; or
  - by the name of its head branch, e.g. "patch-1" or "OWNER:patch-1".

EXAMPLES
  $ gh pr checkout 353
  $ gh pr create --fill
  $ gh pr view --web

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "pr create": `Create a pull request on GitHub.

Upon success, the URL of the created pull request will be printed.

When the current branch isn't fully pushed to a git remote, a prompt will ask where
to push the branch and offer an option to fork the base repository. Any fork created this
way will only have the default branch of the upstream repository. Use \`--head\` to
explicitly skip any forking or pushing behavior.

\`--head\` supports \`<user>:<branch>\` syntax to select a head repo owned by \`<user>\`.
Using an organization as the \`<user>\` is currently not supported.
For more information, see <https://github.com/cli/cli/issues/10093>

A prompt will also ask for the title and the body of the pull request. Use \`--title\` and
\`--body\` to skip this, or use \`--fill\` to autofill these values from git commits.
It's important to notice that if the \`--title\` and/or \`--body\` are also provided
alongside \`--fill\`, the values specified by \`--title\` and/or \`--body\` will
take precedence and overwrite any autofilled content.

The base branch for the created PR can be specified using the \`--base\` flag. If not provided,
the value of \`gh-merge-base\` git branch config will be used. If not configured, the repository's
default branch will be used. Run \`git config branch.{current}.gh-merge-base {base}\` to configure
the current branch to use the specified merge base.

Link an issue to the pull request by referencing the issue in the body of the pull
request. If the body text mentions \`Fixes #123\` or \`Closes #123\`, the referenced issue
will automatically get closed when the pull request gets merged.

By default, users with write access to the base repository can push new commits to the
head branch of the pull request. Disable this with \`--no-maintainer-edit\`.

Adding a pull request to projects requires authorization with the \`project\` scope.
To authorize, run \`gh auth refresh -s project\`.


USAGE
  gh pr create [flags]

ALIASES
  gh pr new

FLAGS
  -a, --assignee login       Assign people by their login. Use "@me" to self-assign.
  -B, --base branch          The branch into which you want your code merged
  -b, --body string          Body for the pull request
  -F, --body-file file       Read body text from file (use "-" to read from standard input)
  -d, --draft                Mark pull request as a draft
      --dry-run              Print details instead of creating the PR. May still push git changes.
  -e, --editor               Skip prompts and open the text editor to write the title and body in. The first line is the title and the remaining text is the body.
  -f, --fill                 Use commit info for title and body
      --fill-first           Use first commit info for title and body
      --fill-verbose         Use commits msg+body for description
  -H, --head branch          The branch that contains commits for your pull request (default [current branch])
  -l, --label name           Add labels by name
  -m, --milestone name       Add the pull request to a milestone by name
      --no-maintainer-edit   Disable maintainer's ability to modify pull request
  -p, --project title        Add the pull request to projects by title
      --recover string       Recover input from a failed run of create
  -r, --reviewer handle      Request reviews from people or teams by their handle
  -T, --template file        Template file to use as starting body text
  -t, --title string         Title for the pull request
  -w, --web                  Open the web browser to create a pull request

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

EXAMPLES
  $ gh pr create --title "The bug is fixed" --body "Everything works again"
  $ gh pr create --reviewer monalisa,hubot  --reviewer myorg/team-name
  $ gh pr create --project "Roadmap"
  $ gh pr create --base develop --head monalisa:feature
  $ gh pr create --template "pull_request_template.md"

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "pr list": `List pull requests in a GitHub repository. By default, this only lists open PRs.

The search query syntax is documented here:
<https://docs.github.com/en/search-github/searching-on-github/searching-issues-and-pull-requests>

On supported GitHub hosts, advanced issue search syntax can be used in the
\`--search\` query. For more information about advanced issue search, see:
<https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/filtering-and-searching-issues-and-pull-requests#building-advanced-filters-for-issues>

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh pr list [flags]

ALIASES
  gh pr ls

FLAGS
      --app string        Filter by GitHub App author
  -a, --assignee string   Filter by assignee
  -A, --author string     Filter by author
  -B, --base string       Filter by base branch
  -d, --draft             Filter by draft state
  -H, --head string       Filter by head branch ("<owner>:<branch>" syntax not supported)
  -q, --jq expression     Filter JSON output using a jq expression
      --json fields       Output JSON with the specified fields
  -l, --label strings     Filter by label
  -L, --limit int         Maximum number of items to fetch (default 30)
  -S, --search query      Search pull requests with query
  -s, --state string      Filter by state: {open|closed|merged|all} (default "open")
  -t, --template string   Format JSON output using a Go template; see "gh help formatting"
  -w, --web               List pull requests in the web browser

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

JSON FIELDS
  additions, assignees, author, autoMergeRequest, baseRefName, baseRefOid, body,
  changedFiles, closed, closedAt, closingIssuesReferences, comments, commits,
  createdAt, deletions, files, fullDatabaseId, headRefName, headRefOid,
  headRepository, headRepositoryOwner, id, isCrossRepository, isDraft, labels,
  latestReviews, maintainerCanModify, mergeCommit, mergeStateStatus, mergeable,
  mergedAt, mergedBy, milestone, number, potentialMergeCommit, projectCards,
  projectItems, reactionGroups, reviewDecision, reviewRequests, reviews, state,
  statusCheckRollup, title, updatedAt, url

EXAMPLES
  # List PRs authored by you
  $ gh pr list --author "@me"

  # List PRs with a specific head branch name
  $ gh pr list --head "typo"

  # List only PRs with all of the given labels
  $ gh pr list --label bug --label "priority 1"

  # Filter PRs using search syntax
  $ gh pr list --search "status:success review:required"

  # Find a PR that introduced a given commit
  $ gh pr list --search "<SHA>" --state merged

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "pr status": `Show status of relevant pull requests.

The status shows a summary of pull requests that includes information such as
pull request number, title, CI checks, reviews, etc.

To see more details of CI checks, run \`gh pr checks\`.

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh pr status [flags]

FLAGS
  -c, --conflict-status   Display the merge conflict status of each pull request
  -q, --jq expression     Filter JSON output using a jq expression
      --json fields       Output JSON with the specified fields
  -t, --template string   Format JSON output using a Go template; see "gh help formatting"

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

JSON FIELDS
  additions, assignees, author, autoMergeRequest, baseRefName, baseRefOid, body,
  changedFiles, closed, closedAt, closingIssuesReferences, comments, commits,
  createdAt, deletions, files, fullDatabaseId, headRefName, headRefOid,
  headRepository, headRepositoryOwner, id, isCrossRepository, isDraft, labels,
  latestReviews, maintainerCanModify, mergeCommit, mergeStateStatus, mergeable,
  mergedAt, mergedBy, milestone, number, potentialMergeCommit, projectCards,
  projectItems, reactionGroups, reviewDecision, reviewRequests, reviews, state,
  statusCheckRollup, title, updatedAt, url

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "pr checkout": `Check out a pull request in git

USAGE
  gh pr checkout [<number> | <url> | <branch>] [flags]

ALIASES
  gh pr co

FLAGS
  -b, --branch string        Local branch name to use (default [the name of the head branch])
      --detach               Checkout PR with a detached HEAD
  -f, --force                Reset the existing local branch to the latest state of the pull request
      --recurse-submodules   Update all submodules after checkout

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

EXAMPLES
  # Interactively select a PR from the 10 most recent to check out
  $ gh pr checkout

  # Checkout a specific PR
  $ gh pr checkout 32
  $ gh pr checkout https://github.com/OWNER/REPO/pull/32
  $ gh pr checkout feature

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "pr checks": `Show CI status for a single pull request.

Without an argument, the pull request that belongs to the current branch
is selected.

When the \`--json\` flag is used, it includes a \`bucket\` field, which categorizes
the \`state\` field into \`pass\`, \`fail\`, \`pending\`, \`skipping\`, or \`cancel\`.

Additional exit codes:
	8: Checks pending

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh pr checks [<number> | <url> | <branch>] [flags]

FLAGS
      --fail-fast         Exit watch mode on first check failure
  -i, --interval int      Refresh interval in seconds in watch mode (default 10)
  -q, --jq expression     Filter JSON output using a jq expression
      --json fields       Output JSON with the specified fields
      --required          Only show checks that are required
  -t, --template string   Format JSON output using a Go template; see "gh help formatting"
      --watch             Watch checks until they finish
  -w, --web               Open the web browser to show details about checks

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

JSON FIELDS
  bucket, completedAt, description, event, link, name, startedAt, state, workflow

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "pr close": `Close a pull request

USAGE
  gh pr close {<number> | <url> | <branch>} [flags]

FLAGS
  -c, --comment string   Leave a closing comment
  -d, --delete-branch    Delete the local and remote branch after close

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "pr comment": `Add a comment to a GitHub pull request.

Without the body text supplied through flags, the command will interactively
prompt for the comment text.


USAGE
  gh pr comment [<number> | <url> | <branch>] [flags]

FLAGS
  -b, --body text        The comment body text
  -F, --body-file file   Read body text from file (use "-" to read from standard input)
      --create-if-none   Create a new comment if no comments are found. Can be used only with --edit-last
      --delete-last      Delete the last comment of the current user
      --edit-last        Edit the last comment of the current user
  -e, --editor           Skip prompts and open the text editor to write the body in
  -w, --web              Open the web browser to write the comment
      --yes              Skip the delete confirmation prompt when --delete-last is provided

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

EXAMPLES
  $ gh pr comment 13 --body "Hi from GitHub CLI"

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "pr diff": `View changes in a pull request.

Without an argument, the pull request that belongs to the current branch
is selected.

With \`--web\` flag, open the pull request diff in a web browser instead.

Use \`--exclude\` to filter out files matching a glob pattern. The pattern
uses forward slashes as path separators on all platforms. You can repeat
the flag to exclude multiple patterns.


USAGE
  gh pr diff [<number> | <url> | <branch>] [flags]

FLAGS
      --color string       Use color in diff output: {always|never|auto} (default "auto")
  -e, --exclude patterns   Exclude files matching glob patterns from the diff
      --name-only          Display only names of changed files
      --patch              Display diff in patch format
  -w, --web                Open the pull request diff in the browser

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

EXAMPLES
  # See diff for current branch
  $ gh pr diff

  # See diff for a specific PR
  $ gh pr diff 123

  # Exclude files from diff output
  $ gh pr diff --exclude '*.yml' --exclude 'generated/*'

  # Exclude matching files by name
  $ gh pr diff --name-only --exclude '*.generated.*'

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "pr edit": `Edit a pull request.

Without an argument, the pull request that belongs to the current branch
is selected.

Editing a pull request's projects requires authorization with the \`project\` scope.
To authorize, run \`gh auth refresh -s project\`.

The \`--add-assignee\` and \`--remove-assignee\` flags both support
the following special values:
- \`@me\`: assign or unassign yourself
- \`@copilot\`: assign or unassign Copilot (not supported on GitHub Enterprise Server)

The \`--add-reviewer\` and \`--remove-reviewer\` flags support
the following special value:
- \`@copilot\`: request or remove review from Copilot (not supported on GitHub Enterprise Server)


USAGE
  gh pr edit [<number> | <url> | <branch>] [flags]

FLAGS
      --add-assignee login      Add assigned users by their login. Use "@me" to assign yourself, or "@copilot" to assign Copilot.
      --add-label name          Add labels by name
      --add-project title       Add the pull request to projects by title
      --add-reviewer login      Add or re-request reviewers by their login. Use "@copilot" to request review from Copilot.
  -B, --base branch             Change the base branch for this pull request
  -b, --body string             Set the new body.
  -F, --body-file file          Read body text from file (use "-" to read from standard input)
  -m, --milestone name          Edit the milestone the pull request belongs to by name
      --remove-assignee login   Remove assigned users by their login. Use "@me" to unassign yourself, or "@copilot" to unassign Copilot.
      --remove-label name       Remove labels by name
      --remove-milestone        Remove the milestone association from the pull request
      --remove-project title    Remove the pull request from projects by title
      --remove-reviewer login   Remove reviewers by their login. Use "@copilot" to remove review request from Copilot.
  -t, --title string            Set the new title.

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

EXAMPLES
  # Edit the title and body of a pull request
  $ gh pr edit 23 --title "I found a bug" --body "Nothing works"

  # Use a file as the body
  $ gh pr edit 23 --body-file body.txt

  # Manage labels
  $ gh pr edit 23 --add-label "bug,help wanted" --remove-label "core"

  # Manage reviewers
  $ gh pr edit 23 --add-reviewer monalisa,hubot --remove-reviewer myorg/team-name

  # Re-request review
  $ gh pr edit 23 --add-reviewer monalisa

  # Request a review from GitHub Copilot
  $ gh pr edit 23 --add-reviewer "@copilot"

  # Manage assignees
  $ gh pr edit 23 --add-assignee "@me" --remove-assignee monalisa,hubot

  # Assign GitHub Copilot
  $ gh pr edit 23 --add-assignee "@copilot"

  # Manage projects and milestones
  $ gh pr edit 23 --add-project "Roadmap" --remove-project v1,v2
  $ gh pr edit 23 --milestone "Version 1"
  $ gh pr edit 23 --remove-milestone

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "pr lock": `Lock pull request conversation

USAGE
  gh pr lock {<number> | <url>} [flags]

FLAGS
  -r, --reason string   Optional reason for locking conversation (off_topic, resolved, spam, too_heated).

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "pr merge": `Merge a pull request on GitHub.

Without an argument, the pull request that belongs to the current branch
is selected.

When targeting a branch that requires a merge queue, no merge strategy is required.
If required checks have not yet passed, auto-merge will be enabled.
If required checks have passed, the pull request will be added to the merge queue.
To bypass a merge queue and merge directly, pass the \`--admin\` flag.


USAGE
  gh pr merge [<number> | <url> | <branch>] [flags]

FLAGS
      --admin                   Use administrator privileges to merge a pull request that does not meet requirements
  -A, --author-email text       Email text for merge commit author
      --auto                    Automatically merge only after necessary requirements are met
  -b, --body text               Body text for the merge commit
  -F, --body-file file          Read body text from file (use "-" to read from standard input)
  -d, --delete-branch           Delete the local and remote branch after merge
      --disable-auto            Disable auto-merge for this pull request
      --match-head-commit SHA   Commit SHA that the pull request head must match to allow merge
  -m, --merge                   Merge the commits with the base branch
  -r, --rebase                  Rebase the commits onto the base branch
  -s, --squash                  Squash the commits into one commit and merge it into the base branch
  -t, --subject text            Subject text for the merge commit

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "pr ready": `Mark a pull request as ready for review.

Without an argument, the pull request that belongs to the current branch
is marked as ready.

If supported by your plan, convert to draft with \`--undo\`


USAGE
  gh pr ready [<number> | <url> | <branch>] [flags]

FLAGS
  --undo   Convert a pull request to "draft"

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "pr reopen": `Reopen a pull request

USAGE
  gh pr reopen {<number> | <url> | <branch>} [flags]

FLAGS
  -c, --comment string   Add a reopening comment

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "pr revert": `Revert a pull request

USAGE
  gh pr revert {<number> | <url> | <branch>} [flags]

FLAGS
  -b, --body string      Body for the revert pull request
  -F, --body-file file   Read body text from file (use "-" to read from standard input)
  -d, --draft            Mark revert pull request as a draft
  -t, --title string     Title for the revert pull request

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "pr review": `Add a review to a pull request.

Without an argument, the pull request that belongs to the current branch is reviewed.


USAGE
  gh pr review [<number> | <url> | <branch>] [flags]

FLAGS
  -a, --approve           Approve pull request
  -b, --body string       Specify the body of a review
  -F, --body-file file    Read body text from file (use "-" to read from standard input)
  -c, --comment           Comment on a pull request
  -r, --request-changes   Request changes on a pull request

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

EXAMPLES
  # Approve the pull request of the current branch
  $ gh pr review --approve

  # Leave a review comment for the current branch
  $ gh pr review --comment -b "interesting"

  # Add a review for a specific pull request
  $ gh pr review 123

  # Request changes on a specific pull request
  $ gh pr review 123 -r -b "needs more ASCII art"

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "pr unlock": `Unlock pull request conversation

USAGE
  gh pr unlock {<number> | <url>} [flags]

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "pr update-branch": `Update a pull request branch with latest changes of the base branch.

Without an argument, the pull request that belongs to the current branch is selected.

The default behavior is to update with a merge commit (i.e., merging the base branch
into the PR's branch). To reconcile the changes with rebasing on top of the base
branch, the \`--rebase\` option should be provided.


USAGE
  gh pr update-branch [<number> | <url> | <branch>] [flags]

FLAGS
  --rebase   Update PR branch by rebasing on top of latest base branch

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

EXAMPLES
  $ gh pr update-branch 23
  $ gh pr update-branch 23 --rebase
  $ gh pr update-branch 23 --repo owner/repo

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "pr view": `Display the title, body, and other information about a pull request.

Without an argument, the pull request that belongs to the current branch
is displayed.

With \`--web\` flag, open the pull request in a web browser instead.

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh pr view [<number> | <url> | <branch>] [flags]

FLAGS
  -c, --comments          View pull request comments
  -q, --jq expression     Filter JSON output using a jq expression
      --json fields       Output JSON with the specified fields
  -t, --template string   Format JSON output using a Go template; see "gh help formatting"
  -w, --web               Open a pull request in the browser

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

JSON FIELDS
  additions, assignees, author, autoMergeRequest, baseRefName, baseRefOid, body,
  changedFiles, closed, closedAt, closingIssuesReferences, comments, commits,
  createdAt, deletions, files, fullDatabaseId, headRefName, headRefOid,
  headRepository, headRepositoryOwner, id, isCrossRepository, isDraft, labels,
  latestReviews, maintainerCanModify, mergeCommit, mergeStateStatus, mergeable,
  mergedAt, mergedBy, milestone, number, potentialMergeCommit, projectCards,
  projectItems, reactionGroups, reviewDecision, reviewRequests, reviews, state,
  statusCheckRollup, title, updatedAt, url

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "project": `Work with GitHub Projects.

The minimum required scope for the token is: \`project\`.
You can verify your token scope by running \`gh auth status\` and
add the \`project\` scope by running \`gh auth refresh -s project\`.


USAGE
  gh project <command> [flags]

AVAILABLE COMMANDS
  close:         Close a project
  copy:          Copy a project
  create:        Create a project
  delete:        Delete a project
  edit:          Edit a project
  field-create:  Create a field in a project
  field-delete:  Delete a field in a project
  field-list:    List the fields in a project
  item-add:      Add a pull request or an issue to a project
  item-archive:  Archive an item in a project
  item-create:   Create a draft issue item in a project
  item-delete:   Delete an item from a project by ID
  item-edit:     Edit an item in a project
  item-list:     List the items in a project
  link:          Link a project to a repository or a team
  list:          List the projects for an owner
  mark-template: Mark a project as a template
  unlink:        Unlink a project from a repository or a team
  view:          View a project

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  $ gh project create --owner monalisa --title "Roadmap"
  $ gh project view 1 --owner cli --web
  $ gh project field-list 1 --owner cli
  $ gh project item-list 1 --owner cli

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "project close": `Close a project

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh project close [<number>] [flags]

FLAGS
      --format string     Output format: {json}
  -q, --jq expression     Filter JSON output using a jq expression
      --owner string      Login of the owner. Use "@me" for the current user.
  -t, --template string   Format JSON output using a Go template; see "gh help formatting"
      --undo              Reopen a closed project

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  # Close project "1" owned by monalisa
  $ gh project close 1 --owner monalisa

  # Reopen closed project "1" owned by github
  $ gh project close 1 --owner github --undo

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "project copy": `Copy a project

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh project copy [<number>] [flags]

FLAGS
      --drafts                Include draft issues when copying
      --format string         Output format: {json}
  -q, --jq expression         Filter JSON output using a jq expression
      --source-owner string   Login of the source owner. Use "@me" for the current user.
      --target-owner string   Login of the target owner. Use "@me" for the current user.
  -t, --template string       Format JSON output using a Go template; see "gh help formatting"
      --title string          Title for the new project

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  # Copy project "1" owned by monalisa to github
  $ gh project copy 1 --source-owner monalisa --target-owner github --title "a new project"

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "project create": `Create a project

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh project create [flags]

FLAGS
      --format string     Output format: {json}
  -q, --jq expression     Filter JSON output using a jq expression
      --owner string      Login of the owner. Use "@me" for the current user.
  -t, --template string   Format JSON output using a Go template; see "gh help formatting"
      --title string      Title for the project

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  # Create a new project owned by login monalisa
  $ gh project create --owner monalisa --title "a new project"

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "project delete": `Delete a project

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh project delete [<number>] [flags]

FLAGS
      --format string     Output format: {json}
  -q, --jq expression     Filter JSON output using a jq expression
      --owner string      Login of the owner. Use "@me" for the current user.
  -t, --template string   Format JSON output using a Go template; see "gh help formatting"

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  # Delete the current user's project "1"
  $ gh project delete 1 --owner "@me"

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "project edit": `Edit a project

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh project edit [<number>] [flags]

FLAGS
  -d, --description string   New description of the project
      --format string        Output format: {json}
  -q, --jq expression        Filter JSON output using a jq expression
      --owner string         Login of the owner. Use "@me" for the current user.
      --readme string        New readme for the project
  -t, --template string      Format JSON output using a Go template; see "gh help formatting"
      --title string         New title for the project
      --visibility string    Change project visibility: {PUBLIC|PRIVATE}

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  # Edit the title of monalisa's project "1"
  $ gh project edit 1 --owner monalisa --title "New title"

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "project field-create": `Create a field in a project

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh project field-create [<number>] [flags]

FLAGS
      --data-type string                DataType of the new field.: {TEXT|SINGLE_SELECT|DATE|NUMBER}
      --format string                   Output format: {json}
  -q, --jq expression                   Filter JSON output using a jq expression
      --name string                     Name of the new field
      --owner string                    Login of the owner. Use "@me" for the current user.
      --single-select-options strings   Options for SINGLE_SELECT data type
  -t, --template string                 Format JSON output using a Go template; see "gh help formatting"

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  # Create a field in the current user's project "1"
  $ gh project field-create 1 --owner "@me" --name "new field" --data-type "text"

  # Create a field with three options to select from for owner monalisa
  $ gh project field-create 1 --owner monalisa --name "new field" --data-type "SINGLE_SELECT" --single-select-options "one,two,three"

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "project field-delete": `Delete a field in a project

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh project field-delete [flags]

FLAGS
      --format string     Output format: {json}
      --id string         ID of the field to delete
  -q, --jq expression     Filter JSON output using a jq expression
  -t, --template string   Format JSON output using a Go template; see "gh help formatting"

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "project field-list": `List the fields in a project

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh project field-list [<number>] [flags]

FLAGS
      --format string     Output format: {json}
  -q, --jq expression     Filter JSON output using a jq expression
  -L, --limit int         Maximum number of fields to fetch (default 30)
      --owner string      Login of the owner. Use "@me" for the current user.
  -t, --template string   Format JSON output using a Go template; see "gh help formatting"

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  # List fields in the current user's project "1"
  $ gh project field-list 1 --owner "@me"

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "project item-add": `Add a pull request or an issue to a project

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh project item-add [<number>] [flags]

FLAGS
      --format string     Output format: {json}
  -q, --jq expression     Filter JSON output using a jq expression
      --owner string      Login of the owner. Use "@me" for the current user.
  -t, --template string   Format JSON output using a Go template; see "gh help formatting"
      --url string        URL of the issue or pull request to add to the project

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  # Add an item to monalisa's project "1"
  $ gh project item-add 1 --owner monalisa --url https://github.com/monalisa/myproject/issues/23

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "project item-archive": `Archive an item in a project

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh project item-archive [<number>] [flags]

FLAGS
      --format string     Output format: {json}
      --id string         ID of the item to archive
  -q, --jq expression     Filter JSON output using a jq expression
      --owner string      Login of the owner. Use "@me" for the current user.
  -t, --template string   Format JSON output using a Go template; see "gh help formatting"
      --undo              Unarchive an item

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  # Archive an item in the current user's project "1"
  $ gh project item-archive 1 --owner "@me" --id <item-ID>

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "project item-create": `Create a draft issue item in a project

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh project item-create [<number>] [flags]

FLAGS
      --body string       Body for the draft issue
      --format string     Output format: {json}
  -q, --jq expression     Filter JSON output using a jq expression
      --owner string      Login of the owner. Use "@me" for the current user.
  -t, --template string   Format JSON output using a Go template; see "gh help formatting"
      --title string      Title for the draft issue

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  # Create a draft issue in the current user's project "1"
  $ gh project item-create 1 --owner "@me" --title "new item" --body "new item body"

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "project item-delete": `Delete an item from a project by ID

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh project item-delete [<number>] [flags]

FLAGS
      --format string     Output format: {json}
      --id string         ID of the item to delete
  -q, --jq expression     Filter JSON output using a jq expression
      --owner string      Login of the owner. Use "@me" for the current user.
  -t, --template string   Format JSON output using a Go template; see "gh help formatting"

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  # Delete an item in the current user's project "1"
  $ gh project item-delete 1 --owner "@me" --id <item-id>

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "project item-edit": `Edit either a draft issue or a project item. Both usages require the ID of the item to edit.

For non-draft issues, the ID of the project is also required, and only a single field value can be updated per invocation.

Remove project item field value using \`--clear\` flag.

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh project item-edit [flags]

FLAGS
      --body string                      Body of the draft issue item
      --clear                            Remove field value
      --date string                      Date value for the field (YYYY-MM-DD)
      --field-id string                  ID of the field to update
      --format string                    Output format: {json}
      --id string                        ID of the item to edit
      --iteration-id string              ID of the iteration value to set on the field
  -q, --jq expression                    Filter JSON output using a jq expression
      --number float                     Number value for the field
      --project-id string                ID of the project to which the field belongs to
      --single-select-option-id string   ID of the single select option value to set on the field
  -t, --template string                  Format JSON output using a Go template; see "gh help formatting"
      --text string                      Text value for the field
      --title string                     Title of the draft issue item

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  # Edit an item's text field value
  $ gh project item-edit --id <item-id> --field-id <field-id> --project-id <project-id> --text "new text"

  # Clear an item's field value
  $ gh project item-edit --id <item-id> --field-id <field-id> --project-id <project-id> --clear

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "project item-list": `List the items in a project.

If supported by the API host (github.com and GHES 3.20+), the --query option can
be used to perform advanced search. For the full syntax, see:
https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project/filtering-projects

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh project item-list [<number>] [flags]

FLAGS
      --format string     Output format: {json}
  -q, --jq expression     Filter JSON output using a jq expression
  -L, --limit int         Maximum number of items to fetch (default 30)
      --owner string      Login of the owner. Use "@me" for the current user
      --query string      Filter items using the Projects filter syntax, e.g. "assignee:octocat -status:Done"
  -t, --template string   Format JSON output using a Go template; see "gh help formatting"

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  # List the items in the current users's project "1"
  $ gh project item-list 1 --owner "@me"

  # List items assigned to a specific user
  $ gh project item-list 1 --owner "@me" --query "assignee:monalisa"

  # List open issues assigned to yourself
  $ gh project item-list 1 --owner "@me" --query "assignee:@me is:issue is:open"

  # List items with the "bug" label that are not done
  $ gh project item-list 1 --owner "@me" --query "label:bug -status:Done"

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "project link": `Link a project to a repository or a team

USAGE
  gh project link [<number>] [flags]

FLAGS
      --owner string   Login of the owner. Use "@me" for the current user.
  -R, --repo string    The repository to be linked to this project
  -T, --team string    The team to be linked to this project

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  # Link monalisa's project 1 to her repository "my_repo"
  $ gh project link 1 --owner monalisa --repo my_repo

  # Link monalisa's organization's project 1 to her team "my_team"
  $ gh project link 1 --owner my_organization --team my_team

  # Link monalisa's project 1 to the repository of current directory if neither --repo nor --team is specified
  $ gh project link 1

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "project list": `List the projects for an owner

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh project list [flags]

ALIASES
  gh project ls

FLAGS
      --closed            Include closed projects
      --format string     Output format: {json}
  -q, --jq expression     Filter JSON output using a jq expression
  -L, --limit int         Maximum number of projects to fetch (default 30)
      --owner string      Login of the owner
  -t, --template string   Format JSON output using a Go template; see "gh help formatting"
  -w, --web               Open projects list in the browser

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  # List the current user's projects
  $ gh project list

  # List the projects for org github including closed projects
  $ gh project list --owner github --closed

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "project mark-template": `Mark a project as a template

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh project mark-template [<number>] [flags]

FLAGS
      --format string     Output format: {json}
  -q, --jq expression     Filter JSON output using a jq expression
      --owner string      Login of the org owner.
  -t, --template string   Format JSON output using a Go template; see "gh help formatting"
      --undo              Unmark the project as a template.

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  # Mark the github org's project "1" as a template
  $ gh project mark-template 1 --owner "github"

  # Unmark the github org's project "1" as a template
  $ gh project mark-template 1 --owner "github" --undo

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "project unlink": `Unlink a project from a repository or a team

USAGE
  gh project unlink [<number>] [flags]

FLAGS
      --owner string   Login of the owner. Use "@me" for the current user.
  -R, --repo string    The repository to be unlinked from this project
  -T, --team string    The team to be unlinked from this project

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  # Unlink monalisa's project 1 from her repository "my_repo"
  $ gh project unlink 1 --owner monalisa --repo my_repo

  # Unlink monalisa's organization's project 1 from her team "my_team"
  $ gh project unlink 1 --owner my_organization --team my_team

  # Unlink monalisa's project 1 from the repository of current directory if neither --repo nor --team is specified
  $ gh project unlink 1

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "project view": `View a project

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh project view [<number>] [flags]

FLAGS
      --format string     Output format: {json}
  -q, --jq expression     Filter JSON output using a jq expression
      --owner string      Login of the owner. Use "@me" for the current user.
  -t, --template string   Format JSON output using a Go template; see "gh help formatting"
  -w, --web               Open a project in the browser

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  # View the current user's project "1"
  $ gh project view 1

  # Open user monalisa's project "1" in the browser
  $ gh project view 1 --owner monalisa --web

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "release": `Manage releases

USAGE
  gh release <command> [flags]

GENERAL COMMANDS
  create:        Create a new release
  list:          List releases in a repository

TARGETED COMMANDS
  delete:        Delete a release
  delete-asset:  Delete an asset from a release
  download:      Download release assets
  edit:          Edit a release
  upload:        Upload assets to a release
  verify:        Verify the attestation for a release
  verify-asset:  Verify that a given asset originated from a release
  view:          View information about a release

FLAGS
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "release create": `Create a new GitHub Release for a repository.

A list of asset files may be given to upload to the new release. To define a
display label for an asset, append text starting with \`#\` after the file name.

If a matching git tag does not yet exist, one will automatically get created
from the latest state of the default branch.
Use \`--target\` to point to a different branch or commit for the automatic tag creation.
Use \`--verify-tag\` to abort the release if the tag doesn't already exist.
To fetch the new tag locally after the release, do \`git fetch --tags origin\`.

To create a release from an annotated git tag, first create one locally with
git, push the tag to GitHub, then run this command.
Use \`--notes-from-tag\` to get the release notes from the annotated git tag.
If the tag is not annotated, the commit message will be used instead.

Use \`--generate-notes\` to automatically generate notes using GitHub Release Notes API.
When using automatically generated release notes, a release title will also be automatically
generated unless a title was explicitly passed. Additional release notes can be prepended to
automatically generated notes by using the \`--notes\` flag.

By default, the release is created even if there are no new commits since the last release.
This may result in the same or duplicate release which may not be desirable in some cases.
Use \`--fail-on-no-commits\` to fail if no new commits are available. This flag has no
effect if there are no existing releases or this is the very first release.

## Immutable Releases

When release immutability is enabled for a repository, the following protections are enforced:
- Git tags associated with a release cannot be modified or deleted.
- Release assets cannot be modified or deleted.

Immutability is enforced only after a release is published. Draft releases can be modified
or deleted, and the associated git tags can be modified or deleted as well.

When using the \`create\` command to attach assets to a release, separate API calls
are made to create the release as a draft, upload the assets, and then publish the release.
Immutability protections will be enforced ONLY after the release is published.


USAGE
  gh release create [<tag>] [<filename>... | <pattern>...]

ALIASES
  gh release new

FLAGS
      --discussion-category string   Start a discussion in the specified category
  -d, --draft                        Save the release as a draft instead of publishing it
      --fail-on-no-commits           Fail if there are no commits since the last release (no impact on the first release)
      --generate-notes               Automatically generate title and notes for the release via GitHub Release Notes API
      --latest                       Mark this release as "Latest" (default [automatic based on date and version]). --latest=false to explicitly NOT set as latest
  -n, --notes string                 Release notes
  -F, --notes-file file              Read release notes from file (use "-" to read from standard input)
      --notes-from-tag               Fetch notes from the tag annotation or message of commit associated with tag
      --notes-start-tag string       Tag to use as the starting point for generating release notes
  -p, --prerelease                   Mark the release as a prerelease
      --target branch                Target branch or full commit SHA (default [main branch])
  -t, --title string                 Release title
      --verify-tag                   Abort in case the git tag doesn't already exist in the remote repository

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

EXAMPLES
  # Interactively create a release
  $ gh release create

  # Interactively create a release from specific tag
  $ gh release create v1.2.3

  # Non-interactively create a release
  $ gh release create v1.2.3 --notes "bugfix release"

  # Use automatically generated via GitHub Release Notes API release notes
  $ gh release create v1.2.3 --generate-notes

  # Use release notes from a file
  $ gh release create v1.2.3 -F release-notes.md

  # Use tag annotation or associated commit message as notes
  $ gh release create v1.2.3 --notes-from-tag

  # Don't mark the release as latest
  $ gh release create v1.2.3 --latest=false

  # Upload all tarballs in a directory as release assets
  $ gh release create v1.2.3 ./dist/*.tgz

  # Upload a release asset with a display label
  $ gh release create v1.2.3 '/path/to/asset.zip#My display label'

  # Create a release and start a discussion
  $ gh release create v1.2.3 --discussion-category "General"

  # Create a release only if there are new commits available since the last release
  $ gh release create v1.2.3 --fail-on-no-commits

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "release list": `List releases in a repository

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh release list [flags]

ALIASES
  gh release ls

FLAGS
      --exclude-drafts         Exclude draft releases
      --exclude-pre-releases   Exclude pre-releases
  -q, --jq expression          Filter JSON output using a jq expression
      --json fields            Output JSON with the specified fields
  -L, --limit int              Maximum number of items to fetch (default 30)
  -O, --order string           Order of releases returned: {asc|desc} (default "desc")
  -t, --template string        Format JSON output using a Go template; see "gh help formatting"

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

JSON FIELDS
  createdAt, isDraft, isImmutable, isLatest, isPrerelease, name, publishedAt,
  tagName

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "release delete": `Delete a release

USAGE
  gh release delete <tag> [flags]

FLAGS
      --cleanup-tag   Delete the specified tag in addition to its release
  -y, --yes           Skip the confirmation prompt

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "release delete-asset": `Delete an asset from a release

USAGE
  gh release delete-asset <tag> <asset-name> [flags]

FLAGS
  -y, --yes   Skip the confirmation prompt

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "release download": `Download assets from a GitHub release.

Without an explicit tag name argument, assets are downloaded from the
latest release in the project. In this case, \`--pattern\` or \`--archive\`
is required.


USAGE
  gh release download [<tag>] [flags]

FLAGS
  -A, --archive format        Download the source code archive in the specified format (zip or tar.gz)
      --clobber               Overwrite existing files of the same name
  -D, --dir directory         The directory to download files into (default ".")
  -O, --output file           The file to write a single asset to (use "-" to write to standard output)
  -p, --pattern stringArray   Download only assets that match a glob pattern
      --skip-existing         Skip downloading when files of the same name exist

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

EXAMPLES
  # Download all assets from a specific release
  $ gh release download v1.2.3

  # Download only Debian packages for the latest release
  $ gh release download --pattern '*.deb'

  # Specify multiple file patterns
  $ gh release download -p '*.deb' -p '*.rpm'

  # Download the archive of the source code for a release
  $ gh release download v1.2.3 --archive=zip

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "release edit": `Edit a release

USAGE
  gh release edit <tag>

FLAGS
      --discussion-category string   Start a discussion in the specified category when publishing a draft
      --draft                        Save the release as a draft instead of publishing it
      --latest                       Explicitly mark the release as "Latest"
  -n, --notes string                 Release notes
  -F, --notes-file file              Read release notes from file (use "-" to read from standard input)
      --prerelease                   Mark the release as a prerelease
      --tag string                   The name of the tag
      --target branch                Target branch or full commit SHA (default [main branch])
  -t, --title string                 Release title
      --verify-tag                   Abort in case the git tag doesn't already exist in the remote repository

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

EXAMPLES
  # Publish a release that was previously a draft
  $ gh release edit v1.0 --draft=false

  # Update the release notes from the content of a file
  $ gh release edit v1.0 --notes-file /path/to/release_notes.md

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "release upload": `Upload asset files to a GitHub Release.

To define a display label for an asset, append text starting with \`#\` after the
file name.

When using \`--clobber\`, existing assets are deleted before new assets are uploaded.
If the upload fails, the original assets will be lost.


USAGE
  gh release upload <tag> <files>... [flags]

FLAGS
  --clobber   Delete and re-upload existing assets of the same name

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "release verify": `Verify that a GitHub Release is accompanied by a valid cryptographically signed attestation.

An attestation is a claim made by GitHub regarding a release and its assets.

This command checks that the specified release (or the latest release, if no tag is given) has a valid attestation.
It fetches the attestation for the release and prints metadata about all assets referenced in the attestation, including their digests.

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh release verify [<tag>] [flags]

FLAGS
      --format string     Output format: {json}
  -q, --jq expression     Filter JSON output using a jq expression
  -t, --template string   Format JSON output using a Go template; see "gh help formatting"

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

EXAMPLES
  # Verify the latest release
  gh release verify

  # Verify a specific release by tag
  gh release verify v1.2.3

  # Verify a specific release by tag and output the attestation in JSON format
  gh release verify v1.2.3 --format json

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "release verify-asset": `Verify that a given asset file originated from a specific GitHub Release using cryptographically signed attestations.

An attestation is a claim made by GitHub regarding a release and its assets.

		This command checks that the asset you provide matches a valid attestation for the specified release (or the latest release, if no tag is given).
It ensures the asset's integrity by validating that the asset's digest matches the subject in the attestation and that the attestation is associated with the release.

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh release verify-asset [<tag>] <file-path> [flags]

FLAGS
      --format string     Output format: {json}
  -q, --jq expression     Filter JSON output using a jq expression
  -t, --template string   Format JSON output using a Go template; see "gh help formatting"

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

EXAMPLES
  # Verify an asset from the latest release
  $ gh release verify-asset ./dist/my-asset.zip

  # Verify an asset from a specific release tag
  $ gh release verify-asset v1.2.3 ./dist/my-asset.zip

  # Verify an asset from a specific release tag and output the attestation in JSON format
  $ gh release verify-asset v1.2.3 ./dist/my-asset.zip --format json

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "release view": `View information about a GitHub Release.

Without an explicit tag name argument, the latest release in the project
is shown.

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh release view [<tag>] [flags]

FLAGS
  -q, --jq expression     Filter JSON output using a jq expression
      --json fields       Output JSON with the specified fields
  -t, --template string   Format JSON output using a Go template; see "gh help formatting"
  -w, --web               Open the release in the browser

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

JSON FIELDS
  apiUrl, assets, author, body, createdAt, databaseId, id, isDraft, isImmutable,
  isPrerelease, name, publishedAt, tagName, tarballUrl, targetCommitish,
  uploadUrl, url, zipballUrl

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "repo": `Work with GitHub repositories.

USAGE
  gh repo <command> [flags]

GENERAL COMMANDS
  create:        Create a new repository
  list:          List repositories owned by user or organization

TARGETED COMMANDS
  archive:       Archive a repository
  autolink:      Manage autolink references
  clone:         Clone a repository locally
  delete:        Delete a repository
  deploy-key:    Manage deploy keys in a repository
  edit:          Edit repository settings
  fork:          Create a fork of a repository
  gitignore:     List and view available repository gitignore templates
  license:       Explore repository licenses
  rename:        Rename a repository
  set-default:   Configure default repository for this directory
  sync:          Sync a repository
  unarchive:     Unarchive a repository
  view:          View a repository

INHERITED FLAGS
  --help   Show help for command

ARGUMENTS
  A repository can be supplied as an argument in any of the following formats:
  - "OWNER/REPO"
  - by URL, e.g. "https://github.com/OWNER/REPO"

EXAMPLES
  $ gh repo create
  $ gh repo clone cli/cli
  $ gh repo view --web

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "repo create": `Create a new GitHub repository.

To create a repository interactively, use \`gh repo create\` with no arguments.

To create a remote repository non-interactively, supply the repository name and one of \`--public\`, \`--private\`, or \`--internal\`.
Pass \`--clone\` to clone the new repository locally.

If the \`OWNER/\` portion of the \`OWNER/REPO\` name argument is omitted, it
defaults to the name of the authenticating user.

To create a remote repository from an existing local repository, specify the source directory with \`--source\`.
By default, the remote repository name will be the name of the source directory.

Pass \`--push\` to push any local commits to the new repository. If the repo is bare, this will mirror all refs.

For language or platform .gitignore templates to use with \`--gitignore\`, <https://github.com/github/gitignore>.

For license keywords to use with \`--license\`, run \`gh repo license list\` or visit <https://choosealicense.com>.

The repo is created with the configured repository default branch, see <https://docs.github.com/en/account-and-profile/setting-up-and-managing-your-personal-account-on-github/managing-user-account-settings/managing-the-default-branch-name-for-your-repositories>.


USAGE
  gh repo create [<name>] [flags]

ALIASES
  gh repo new

FLAGS
      --add-readme             Add a README file to the new repository
  -c, --clone                  Clone the new repository to the current directory
  -d, --description string     Description of the repository
      --disable-issues         Disable issues in the new repository
      --disable-wiki           Disable wiki in the new repository
  -g, --gitignore string       Specify a gitignore template for the repository
  -h, --homepage URL           Repository home page URL
      --include-all-branches   Include all branches from template repository
      --internal               Make the new repository internal
  -l, --license string         Specify an Open Source License for the repository
      --private                Make the new repository private
      --public                 Make the new repository public
      --push                   Push local commits to the new repository
  -r, --remote string          Specify remote name for the new repository
  -s, --source string          Specify path to local repository to use as source
  -t, --team name              The name of the organization team to be granted access
  -p, --template repository    Make the new repository based on a template repository

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  # Create a repository interactively
  $ gh repo create

  # Create a new remote repository and clone it locally
  $ gh repo create my-project --public --clone

  # Create a new remote repository in a different organization
  $ gh repo create my-org/my-project --public

  # Create a remote repository from the current directory
  $ gh repo create my-project --private --source=. --remote=upstream

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "repo list": `List repositories owned by a user or organization.

Note that the list will only include repositories owned by the provided argument,
and the \`--fork\` or \`--source\` flags will not traverse ownership boundaries. For example,
when listing the forks in an organization, the output would not include those owned by individual users.

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh repo list [<owner>] [flags]

ALIASES
  gh repo ls

FLAGS
      --archived            Show only archived repositories
      --fork                Show only forks
  -q, --jq expression       Filter JSON output using a jq expression
      --json fields         Output JSON with the specified fields
  -l, --language string     Filter by primary coding language
  -L, --limit int           Maximum number of repositories to list (default 30)
      --no-archived         Omit archived repositories
      --source              Show only non-forks
  -t, --template string     Format JSON output using a Go template; see "gh help formatting"
      --topic strings       Filter by topic
      --visibility string   Filter by repository visibility: {public|private|internal}

INHERITED FLAGS
  --help   Show help for command

JSON FIELDS
  archivedAt, assignableUsers, codeOfConduct, contactLinks, createdAt,
  defaultBranchRef, deleteBranchOnMerge, description, diskUsage, forkCount,
  fundingLinks, hasDiscussionsEnabled, hasIssuesEnabled, hasProjectsEnabled,
  hasWikiEnabled, homepageUrl, id, isArchived, isBlankIssuesEnabled, isEmpty,
  isFork, isInOrganization, isMirror, isPrivate, isSecurityPolicyEnabled,
  isTemplate, isUserConfigurationRepository, issueTemplates, issues, labels,
  languages, latestRelease, licenseInfo, mentionableUsers, mergeCommitAllowed,
  milestones, mirrorUrl, name, nameWithOwner, openGraphImageUrl, owner, parent,
  primaryLanguage, projects, projectsV2, pullRequestTemplates, pullRequests,
  pushedAt, rebaseMergeAllowed, repositoryTopics, securityPolicyUrl,
  squashMergeAllowed, sshUrl, stargazerCount, templateRepository, updatedAt, url,
  usesCustomOpenGraphImage, viewerCanAdminister, viewerDefaultCommitEmail,
  viewerDefaultMergeMethod, viewerHasStarred, viewerPermission,
  viewerPossibleCommitEmails, viewerSubscription, visibility, watchers

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "repo archive": `Archive a GitHub repository.

With no argument, archives the current repository.

USAGE
  gh repo archive [<repository>] [flags]

FLAGS
  -y, --yes   Skip the confirmation prompt

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "repo autolink": `Autolinks link issues, pull requests, commit messages, and release descriptions to external third-party services.

Autolinks require \`admin\` role to view or manage.

For more information, see <https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/configuring-autolinks-to-reference-external-resources>


USAGE
  gh repo autolink <command> [flags]

AVAILABLE COMMANDS
  create:        Create a new autolink reference
  delete:        Delete an autolink reference
  list:          List autolink references for a GitHub repository
  view:          View an autolink reference

FLAGS
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "repo autolink create": `Create a new autolink reference for a repository.

The \`keyPrefix\` argument specifies the prefix that will generate a link when it is appended by certain characters.

The \`urlTemplate\` argument specifies the target URL that will be generated when the keyPrefix is found, which
must contain \`<num>\` variable for the reference number.

By default, autolinks are alphanumeric with \`--numeric\` flag used to create a numeric autolink.

The \`<num>\` variable behavior differs depending on whether the autolink is alphanumeric or numeric:

- alphanumeric: matches \`A-Z\` (case insensitive), \`0-9\`, and \`-\`
- numeric: matches \`0-9\`

If the template contains multiple instances of \`<num>\`, only the first will be replaced.


USAGE
  gh repo autolink create <keyPrefix> <urlTemplate> [flags]

ALIASES
  gh repo autolink new

FLAGS
  -n, --numeric   Mark autolink as numeric

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

EXAMPLES
  # Create an alphanumeric autolink to example.com for the key prefix "TICKET-".
  # Generates https://example.com/TICKET?query=123abc from "TICKET-123abc".
  $ gh repo autolink create TICKET- "https://example.com/TICKET?query=<num>"

  # Create a numeric autolink to example.com for the key prefix "STORY-".
  # Generates https://example.com/STORY?id=123 from "STORY-123".
  $ gh repo autolink create STORY- "https://example.com/STORY?id=<num>" --numeric

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "repo autolink delete": `Delete an autolink reference for a repository.

USAGE
  gh repo autolink delete <id> [flags]

FLAGS
  --yes   Confirm deletion without prompting

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "repo autolink list": `Gets all autolink references that are configured for a repository.

Information about autolinks is only available to repository administrators.

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh repo autolink list [flags]

ALIASES
  gh repo autolink ls

FLAGS
  -q, --jq expression     Filter JSON output using a jq expression
      --json fields       Output JSON with the specified fields
  -t, --template string   Format JSON output using a Go template; see "gh help formatting"
  -w, --web               List autolink references in the web browser

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

JSON FIELDS
  id, isAlphanumeric, keyPrefix, urlTemplate

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "repo autolink view": `View an autolink reference for a repository.

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh repo autolink view <id> [flags]

FLAGS
  -q, --jq expression     Filter JSON output using a jq expression
      --json fields       Output JSON with the specified fields
  -t, --template string   Format JSON output using a Go template; see "gh help formatting"

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

JSON FIELDS
  id, isAlphanumeric, keyPrefix, urlTemplate

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "repo clone": `Clone a GitHub repository locally. Pass additional \`git clone\` flags by listing
them after \`--\`.

If the \`OWNER/\` portion of the \`OWNER/REPO\` repository argument is omitted, it
defaults to the name of the authenticating user.

When a protocol scheme is not provided in the repository argument, the \`git_protocol\` will be
chosen from your configuration, which can be checked via \`gh config get git_protocol\`. If the protocol
scheme is provided, the repository will be cloned using the specified protocol.

If the repository is a fork, its parent repository will be added as an additional
git remote called \`upstream\`. The remote name can be configured using \`--upstream-remote-name\`.
The \`--upstream-remote-name\` option supports an \`@owner\` value which will name
the remote after the owner of the parent repository.

If the repository is a fork, its parent repository will be set as the default remote repository.
To skip this behavior, use \`--no-upstream\`.


USAGE
  gh repo clone <repository> [<directory>] [-- <gitflags>...]

FLAGS
      --no-upstream                   Do not add an upstream remote when cloning a fork
  -u, --upstream-remote-name string   Upstream remote name when cloning a fork (default "upstream")

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  # Clone a repository from a specific org
  $ gh repo clone cli/cli

  # Clone a repository from your own account
  $ gh repo clone myrepo

  # Clone a repo, overriding git protocol configuration
  $ gh repo clone https://github.com/cli/cli
  $ gh repo clone git@github.com:cli/cli.git

  # Clone a repository to a custom directory
  $ gh repo clone cli/cli workspace/cli

  # Clone a repository with additional git clone flags
  $ gh repo clone cli/cli -- --depth=1

  # Clone a fork without adding an upstream remote
  $ gh repo clone myfork --no-upstream

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "repo delete": `Delete a GitHub repository.

With no argument, deletes the current repository. Otherwise, deletes the specified repository.

For safety, when no repository argument is provided, the \`--yes\` flag is ignored
and you will be prompted for confirmation. To delete the current repository non-interactively,
specify it explicitly (e.g., \`gh repo delete owner/repo --yes\`).

Deletion requires authorization with the \`delete_repo\` scope.
To authorize, run \`gh auth refresh -s delete_repo\`


USAGE
  gh repo delete [<repository>] [flags]

FLAGS
  --yes   Confirm deletion without prompting

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "repo deploy-key": `Manage deploy keys in a repository

USAGE
  gh repo deploy-key <command> [flags]

AVAILABLE COMMANDS
  add:           Add a deploy key to a GitHub repository
  delete:        Delete a deploy key from a GitHub repository
  list:          List deploy keys in a GitHub repository

FLAGS
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "repo deploy-key add": `Add a deploy key to a GitHub repository.

Note that any key added by gh will be associated with the current authentication token.
If you de-authorize the GitHub CLI app or authentication token from your account, any
deploy keys added by GitHub CLI will be removed as well.


USAGE
  gh repo deploy-key add <key-file> [flags]

FLAGS
  -w, --allow-write    Allow write access for the key
  -t, --title string   Title of the new key

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

EXAMPLES
  # Generate a passwordless SSH key and add it as a deploy key to a repository
  $ ssh-keygen -t ed25519 -C "my description" -N "" -f ~/.ssh/gh-test
  $ gh repo deploy-key add ~/.ssh/gh-test.pub

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "repo deploy-key delete": `Delete a deploy key from a GitHub repository

USAGE
  gh repo deploy-key delete <key-id> [flags]

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "repo deploy-key list": `List deploy keys in a GitHub repository

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh repo deploy-key list [flags]

ALIASES
  gh repo deploy-key ls

FLAGS
  -q, --jq expression     Filter JSON output using a jq expression
      --json fields       Output JSON with the specified fields
  -t, --template string   Format JSON output using a Go template; see "gh help formatting"

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

JSON FIELDS
  createdAt, id, key, readOnly, title

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "repo edit": `Edit repository settings.

To toggle a setting off, use the \`--<flag>=false\` syntax.

Changing repository visibility can have unexpected consequences including but not limited to:

- Losing stars and watchers, affecting repository ranking
- Detaching public forks from the network
- Disabling push rulesets
- Allowing access to GitHub Actions history and logs

When the \`--visibility\` flag is used, \`--accept-visibility-change-consequences\` flag is required.

For information on all the potential consequences, see <https://gh.io/setting-repository-visibility>.

When the \`--enable-squash-merge\` flag is used, \`--squash-merge-commit-message\`
can be used to change the default squash merge commit message behavior:

- \`default\`: uses commit title and message for 1 commit, or pull request title and list of commits for 2 or more
- \`pr-title\`: uses pull request title
- \`pr-title-commits\`: uses pull request title and list of commits
- \`pr-title-description\`: uses pull request title and description


USAGE
  gh repo edit [<repository>] [flags]

FLAGS
      --accept-visibility-change-consequences    Accept the consequences of changing the repository visibility
      --add-topic strings                        Add repository topic
      --allow-forking                            Allow forking of an organization repository
      --allow-update-branch                      Allow a pull request head branch that is behind its base branch to be updated
      --default-branch name                      Set the default branch name for the repository
      --delete-branch-on-merge                   Delete head branch when pull requests are merged
  -d, --description string                       Description of the repository
      --enable-advanced-security                 Enable advanced security in the repository
      --enable-auto-merge                        Enable auto-merge functionality
      --enable-discussions                       Enable discussions in the repository
      --enable-issues                            Enable issues in the repository
      --enable-merge-commit                      Enable merging pull requests via merge commit
      --enable-projects                          Enable projects in the repository
      --enable-rebase-merge                      Enable merging pull requests via rebase
      --enable-secret-scanning                   Enable secret scanning in the repository
      --enable-secret-scanning-push-protection   Enable secret scanning push protection in the repository. Secret scanning must be enabled first
      --enable-squash-merge                      Enable merging pull requests via squashed commit
      --enable-wiki                              Enable wiki in the repository
  -h, --homepage URL                             Repository home page URL
      --remove-topic strings                     Remove repository topic
      --squash-merge-commit-message string       The default value for a squash merge commit message: {default|pr-title|pr-title-commits|pr-title-description}
      --template                                 Make the repository available as a template repository
      --visibility string                        Change the visibility of the repository to {public,private,internal}

INHERITED FLAGS
  --help   Show help for command

ARGUMENTS
  A repository can be supplied as an argument in any of the following formats:
  - "OWNER/REPO"
  - by URL, e.g. "https://github.com/OWNER/REPO"

EXAMPLES
  # Enable issues and wiki
  $ gh repo edit --enable-issues --enable-wiki

  # Disable projects
  $ gh repo edit --enable-projects=false

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "repo fork": `Create a fork of a repository.

With no argument, creates a fork of the current repository. Otherwise, forks
the specified repository.

By default, the new fork is set to be your \`origin\` remote and any existing
origin remote is renamed to \`upstream\`. To alter this behavior, you can set
a name for the new fork's remote with \`--remote-name\`.

The \`upstream\` remote will be set as the default remote repository.

Additional \`git clone\` flags can be passed after \`--\`.


USAGE
  gh repo fork [<repository>] [-- <gitflags>...] [flags]

FLAGS
  --clone                 Clone the fork
  --default-branch-only   Only include the default branch in the fork
  --fork-name string      Rename the forked repository
  --org string            Create the fork in an organization
  --remote                Add a git remote for the fork
  --remote-name string    Specify the name for the new remote (default "origin")

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "repo gitignore": `List and view available repository gitignore templates

USAGE
  gh repo gitignore <command> [flags]

AVAILABLE COMMANDS
  list:          List available repository gitignore templates
  view:          View an available repository gitignore template

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "repo gitignore list": `List available repository gitignore templates

USAGE
  gh repo gitignore list [flags]

ALIASES
  gh repo gitignore ls

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "repo gitignore view": `View an available repository \`.gitignore\` template.

\`<template>\` is a case-sensitive \`.gitignore\` template name.

For a list of available templates, run \`gh repo gitignore list\`.


USAGE
  gh repo gitignore view <template> [flags]

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  # View the Go gitignore template
  $ gh repo gitignore view Go

  # View the Python gitignore template
  $ gh repo gitignore view Python

  # Create a new .gitignore file using the Go template
  $ gh repo gitignore view Go > .gitignore

  # Create a new .gitignore file using the Python template
  $ gh repo gitignore view Python > .gitignore

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "repo license": `Explore repository licenses

USAGE
  gh repo license <command> [flags]

AVAILABLE COMMANDS
  list:          List common repository licenses
  view:          View a specific repository license

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "repo license list": `List common repository licenses.

For even more licenses, visit <https://choosealicense.com/appendix>


USAGE
  gh repo license list [flags]

ALIASES
  gh repo license ls

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "repo license view": `View a specific repository license by license key or SPDX ID.

Run \`gh repo license list\` to see available commonly used licenses. For even more licenses, visit <https://choosealicense.com/appendix>.


USAGE
  gh repo license view {<license-key> | <spdx-id>} [flags]

FLAGS
  -w, --web   Open https://choosealicense.com/ in the browser

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  # View the MIT license from SPDX ID
  $ gh repo license view MIT

  # View the MIT license from license key
  $ gh repo license view mit

  # View the GNU AGPL-3.0 license from SPDX ID
  $ gh repo license view AGPL-3.0

  # View the GNU AGPL-3.0 license from license key
  $ gh repo license view agpl-3.0

  # Create a LICENSE.md with the MIT license
  $ gh repo license view MIT > LICENSE.md

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "repo rename": `Rename a GitHub repository.

\`<new-name>\` is the desired repository name without the owner.

By default, the current repository is renamed. Otherwise, the repository specified
with \`--repo\` is renamed.

To transfer repository ownership to another user account or organization,
you must follow additional steps on \`github.com\`.

For more information on transferring repository ownership, see:
<https://docs.github.com/en/repositories/creating-and-managing-repositories/transferring-a-repository>


USAGE
  gh repo rename [<new-name>] [flags]

FLAGS
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format
  -y, --yes                      Skip the confirmation prompt

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  # Rename the current repository (foo/bar -> foo/baz)
  $ gh repo rename baz

  # Rename the specified repository (qux/quux -> qux/baz)
  $ gh repo rename -R qux/quux baz

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "repo set-default": `This command sets the default remote repository to use when querying the
GitHub API for the locally cloned repository.

gh uses the default repository for things like:

 - viewing and creating pull requests
 - viewing and creating issues
 - viewing and creating releases
 - working with GitHub Actions

### NOTE: gh does not use the default repository for managing repository and environment secrets.

USAGE
  gh repo set-default [<repository>] [flags]

FLAGS
  -u, --unset   Unset the current default repository
  -v, --view    View the current default repository

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  # Interactively select a default repository
  $ gh repo set-default

  # Set a repository explicitly
  $ gh repo set-default owner/repo

  # Set a repository using a git remote name
  $ gh repo set-default origin

  # View the current default repository
  $ gh repo set-default --view

  # Show more repository options in the interactive picker
  $ git remote add newrepo https://github.com/owner/repo
  $ gh repo set-default

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "repo sync": `Sync destination repository from source repository. Syncing uses the default branch
of the source repository to update the matching branch on the destination
repository so they are equal. A fast forward update will be used except when the
\`--force\` flag is specified, then the two branches will
be synced using a hard reset.

Without an argument, the local repository is selected as the destination repository.

The source repository is the parent of the destination repository by default.
This can be overridden with the \`--source\` flag.


USAGE
  gh repo sync [<destination-repository>] [flags]

FLAGS
  -b, --branch string   Branch to sync (default [default branch])
      --force           Hard reset the branch of the destination repository to match the source repository
  -s, --source string   Source repository

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  # Sync local repository from remote parent
  $ gh repo sync

  # Sync local repository from remote parent on specific branch
  $ gh repo sync --branch v1

  # Sync remote fork from its parent
  $ gh repo sync owner/cli-fork

  # Sync remote repository from another remote repository
  $ gh repo sync owner/repo --source owner2/repo2

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "repo unarchive": `Unarchive a GitHub repository.

With no argument, unarchives the current repository.

USAGE
  gh repo unarchive [<repository>] [flags]

FLAGS
  -y, --yes   Skip the confirmation prompt

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "repo view": `Display the description and the README of a GitHub repository.

With no argument, the repository for the current directory is displayed.

With \`--web\`, open the repository in a web browser instead.

With \`--branch\`, view a specific branch of the repository.

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh repo view [<repository>] [flags]

FLAGS
  -b, --branch string     View a specific branch of the repository
  -q, --jq expression     Filter JSON output using a jq expression
      --json fields       Output JSON with the specified fields
  -t, --template string   Format JSON output using a Go template; see "gh help formatting"
  -w, --web               Open a repository in the browser

INHERITED FLAGS
  --help   Show help for command

JSON FIELDS
  archivedAt, assignableUsers, codeOfConduct, contactLinks, createdAt,
  defaultBranchRef, deleteBranchOnMerge, description, diskUsage, forkCount,
  fundingLinks, hasDiscussionsEnabled, hasIssuesEnabled, hasProjectsEnabled,
  hasWikiEnabled, homepageUrl, id, isArchived, isBlankIssuesEnabled, isEmpty,
  isFork, isInOrganization, isMirror, isPrivate, isSecurityPolicyEnabled,
  isTemplate, isUserConfigurationRepository, issueTemplates, issues, labels,
  languages, latestRelease, licenseInfo, mentionableUsers, mergeCommitAllowed,
  milestones, mirrorUrl, name, nameWithOwner, openGraphImageUrl, owner, parent,
  primaryLanguage, projects, projectsV2, pullRequestTemplates, pullRequests,
  pushedAt, rebaseMergeAllowed, repositoryTopics, securityPolicyUrl,
  squashMergeAllowed, sshUrl, stargazerCount, templateRepository, updatedAt, url,
  usesCustomOpenGraphImage, viewerCanAdminister, viewerDefaultCommitEmail,
  viewerDefaultMergeMethod, viewerHasStarred, viewerPermission,
  viewerPossibleCommitEmails, viewerSubscription, visibility, watchers

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "cache": `Work with GitHub Actions caches.

USAGE
  gh cache <command> [flags]

AVAILABLE COMMANDS
  delete:        Delete GitHub Actions caches
  list:          List GitHub Actions caches

FLAGS
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  $ gh cache list
  $ gh cache delete --all

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "cache delete": `Delete GitHub Actions caches.

Deletion requires authorization with the \`repo\` scope.


USAGE
  gh cache delete [<cache-id> | <cache-key> | --all] [flags]

FLAGS
  -a, --all                          Delete all caches, can be used with --ref to delete all caches for a specific ref
  -r, --ref string                   Delete by cache key and ref, formatted as refs/heads/<branch name> or refs/pull/<number>/merge
      --succeed-on-no-caches --all   Return exit code 0 if no caches found. Must be used in conjunction with --all

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

EXAMPLES
  # Delete a cache by id
  $ gh cache delete 1234

  # Delete a cache by key
  $ gh cache delete cache-key

  # Delete a cache by id in a specific repo
  $ gh cache delete 1234 --repo cli/cli

  # Delete a cache by key and branch ref
  $ gh cache delete cache-key --ref refs/heads/feature-branch

  # Delete a cache by key and PR ref
  $ gh cache delete cache-key --ref refs/pull/<PR-number>/merge

  # Delete all caches (exit code 1 on no caches)
  $ gh cache delete --all

  # Delete all caches for a specific ref
  $ gh cache delete --all --ref refs/pull/<PR-number>/merge

  # Delete all caches (exit code 0 on no caches)
  $ gh cache delete --all --succeed-on-no-caches

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "cache list": `List GitHub Actions caches

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh cache list [flags]

ALIASES
  gh cache ls

FLAGS
  -q, --jq expression     Filter JSON output using a jq expression
      --json fields       Output JSON with the specified fields
  -k, --key string        Filter by cache key prefix
  -L, --limit int         Maximum number of caches to fetch (default 30)
  -O, --order string      Order of caches returned: {asc|desc} (default "desc")
  -r, --ref string        Filter by ref, formatted as refs/heads/<branch name> or refs/pull/<number>/merge
  -S, --sort string       Sort fetched caches: {created_at|last_accessed_at|size_in_bytes} (default "last_accessed_at")
  -t, --template string   Format JSON output using a Go template; see "gh help formatting"

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

JSON FIELDS
  createdAt, id, key, lastAccessedAt, ref, sizeInBytes, version

EXAMPLES
  # List caches for current repository
  $ gh cache list

  # List caches for specific repository
  $ gh cache list --repo cli/cli

  # List caches sorted by least recently accessed
  $ gh cache list --sort last_accessed_at --order asc

  # List caches that have keys matching a prefix (or that match exactly)
  $ gh cache list --key key-prefix

  # List caches for a specific branch, replace <branch-name> with the actual branch name
  $ gh cache list --ref refs/heads/<branch-name>

  # List caches for a specific pull request, replace <pr-number> with the actual pull request number
  $ gh cache list --ref refs/pull/<pr-number>/merge

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "run": `List, view, and watch recent workflow runs from GitHub Actions.

USAGE
  gh run <command> [flags]

AVAILABLE COMMANDS
  cancel:        Cancel a workflow run
  delete:        Delete a workflow run
  download:      Download artifacts generated by a workflow run
  list:          List recent workflow runs
  rerun:         Rerun a run
  view:          View a summary of a workflow run
  watch:         Watch a run until it completes, showing its progress

FLAGS
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "run cancel": `Cancel a workflow run

USAGE
  gh run cancel [<run-id>] [flags]

FLAGS
  --force   Force cancel a workflow run

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "run delete": `Delete a workflow run

USAGE
  gh run delete [<run-id>] [flags]

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

EXAMPLES
  # Interactively select a run to delete
  $ gh run delete

  # Delete a specific run
  $ gh run delete 12345

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "run download": `Download artifacts generated by a GitHub Actions workflow run.

The contents of each artifact will be extracted under separate directories based on
the artifact name. If only a single artifact is specified, it will be extracted into
the current directory.

By default, this command downloads the latest artifact created and uploaded through
GitHub Actions. Because workflows can delete or overwrite artifacts, \`<run-id>\`
must be used to select an artifact from a specific workflow run.


USAGE
  gh run download [<run-id>] [flags]

FLAGS
  -D, --dir string            The directory to download artifacts into (default ".")
  -n, --name stringArray      Download artifacts that match any of the given names
  -p, --pattern stringArray   Download artifacts that match a glob pattern

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

EXAMPLES
  # Download all artifacts generated by a workflow run
  $ gh run download <run-id>

  # Download a specific artifact within a run
  $ gh run download <run-id> -n <name>

  # Download specific artifacts across all runs in a repository
  $ gh run download -n <name1> -n <name2>

  # Select artifacts to download interactively
  $ gh run download

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "run list": `List recent workflow runs.

Note that providing the \`workflow_name\` to the \`-w\` flag will not fetch disabled workflows.
Also pass the \`-a\` flag to fetch disabled workflow runs using the \`workflow_name\` and the \`-w\` flag.

Runs created by organization and enterprise ruleset workflows will not display a workflow name due to GitHub API limitations.

To see runs associated with a pull request, users should run \`gh pr checks\`.

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh run list [flags]

ALIASES
  gh run ls

FLAGS
  -a, --all               Include disabled workflows
  -b, --branch string     Filter runs by branch
  -c, --commit SHA        Filter runs by the SHA of the commit
      --created date      Filter runs by the date it was created
  -e, --event event       Filter runs by which event triggered the run
  -q, --jq expression     Filter JSON output using a jq expression
      --json fields       Output JSON with the specified fields
  -L, --limit int         Maximum number of runs to fetch (default 20)
  -s, --status string     Filter runs by status: {queued|completed|in_progress|requested|waiting|pending|action_required|cancelled|failure|neutral|skipped|stale|startup_failure|success|timed_out}
  -t, --template string   Format JSON output using a Go template; see "gh help formatting"
  -u, --user string       Filter runs by user who triggered the run
  -w, --workflow string   Filter runs by workflow

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

JSON FIELDS
  attempt, conclusion, createdAt, databaseId, displayTitle, event, headBranch,
  headSha, name, number, startedAt, status, updatedAt, url, workflowDatabaseId,
  workflowName

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "run rerun": `Rerun an entire run, only failed jobs, or a specific job from a run.

Note that due to historical reasons, the \`--job\` flag may not take what you expect.
Specifically, when navigating to a job in the browser, the URL looks like this:
\`https://github.com/<owner>/<repo>/actions/runs/<run-id>/jobs/<number>\`.

However, this \`<number>\` should not be used with the \`--job\` flag and will result in the
API returning \`404 NOT FOUND\`. Instead, you can get the correct job IDs using the following command:

	gh run view <run-id> --json jobs --jq '.jobs[] | {name, databaseId}'

You will need to use databaseId field for triggering job re-runs.


USAGE
  gh run rerun [<run-id>] [flags]

FLAGS
  -d, --debug        Rerun with debug logging
      --failed       Rerun only failed jobs, including dependencies
  -j, --job string   Rerun a specific job ID from a run, including dependencies

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "run view": `View a summary of a workflow run.

Due to platform limitations, \`gh\` may not always be able to associate jobs with their
corresponding logs when using the primary method of fetching logs in zip format.

In such cases, \`gh\` will attempt to fetch logs for each job individually via the API.
This fallback is slower and more resource-intensive. If more than 25 job logs are missing,
the operation will fail with an error.

Additionally, due to similar platform constraints, some log lines may not be
associated with a specific step within a job. In these cases, the step name will
appear as \`UNKNOWN STEP\` in the log output.

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh run view [<run-id>] [flags]

FLAGS
  -a, --attempt uint      The attempt number of the workflow run
      --exit-status       Exit with non-zero status if run failed
  -j, --job string        View a specific job ID from a run
  -q, --jq expression     Filter JSON output using a jq expression
      --json fields       Output JSON with the specified fields
      --log               View full log for either a run or specific job
      --log-failed        View the log for any failed steps in a run or specific job
  -t, --template string   Format JSON output using a Go template; see "gh help formatting"
  -v, --verbose           Show job steps
  -w, --web               Open run in the browser

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

JSON FIELDS
  attempt, conclusion, createdAt, databaseId, displayTitle, event, headBranch,
  headSha, jobs, name, number, startedAt, status, updatedAt, url,
  workflowDatabaseId, workflowName

EXAMPLES
  # Interactively select a run to view, optionally selecting a single job
  $ gh run view

  # View a specific run
  $ gh run view 12345

  # View a specific run with specific attempt number
  $ gh run view 12345 --attempt 3

  # View a specific job within a run
  $ gh run view --job 456789

  # View the full log for a specific job
  $ gh run view --log --job 456789

  # Exit non-zero if a run failed
  $ gh run view 0451 --exit-status && echo "run pending or passed"

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "run watch": `Watch a run until it completes, showing its progress.

By default, all steps are displayed. The \`--compact\` option can be used to only
show the relevant/failed steps.

This command does not support authenticating via fine grained PATs
as it is not currently possible to create a PAT with the \`checks:read\` permission.


USAGE
  gh run watch <run-id> [flags]

FLAGS
      --compact        Show only relevant/failed steps
      --exit-status    Exit with non-zero status if run fails
  -i, --interval int   Refresh interval in seconds (default 3)

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

EXAMPLES
  # Watch a run until it's done
  $ gh run watch

  # Watch a run in compact mode
  $ gh run watch --compact

  # Run some other command when the run is finished
  $ gh run watch && notify-send 'run is done!'

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "workflow": `List, view, and run workflows in GitHub Actions.

USAGE
  gh workflow <command> [flags]

AVAILABLE COMMANDS
  disable:       Disable a workflow
  enable:        Enable a workflow
  list:          List workflows
  run:           Run a workflow by creating a workflow_dispatch event
  view:          View the summary of a workflow

FLAGS
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "workflow disable": `Disable a workflow, preventing it from running or showing up when listing workflows.

USAGE
  gh workflow disable [<workflow-id> | <workflow-name>] [flags]

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "workflow enable": `Enable a workflow, allowing it to be run and show up when listing workflows.

USAGE
  gh workflow enable [<workflow-id> | <workflow-name>] [flags]

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "workflow list": `List workflow files, hiding disabled workflows by default.

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh workflow list [flags]

ALIASES
  gh workflow ls

FLAGS
  -a, --all               Include disabled workflows
  -q, --jq expression     Filter JSON output using a jq expression
      --json fields       Output JSON with the specified fields
  -L, --limit int         Maximum number of workflows to fetch (default 50)
  -t, --template string   Format JSON output using a Go template; see "gh help formatting"

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

JSON FIELDS
  id, name, path, state

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "workflow run": `Create a \`workflow_dispatch\` event for a given workflow.

This command will trigger GitHub Actions to run a given workflow file. The given workflow file must
support an \`on.workflow_dispatch\` trigger in order to be run in this way.

If the workflow file supports inputs, they can be specified in a few ways:

- Interactively
- Via \`-f/--raw-field\` or \`-F/--field\` flags
- As JSON, via standard input

The created workflow run URL will be returned if available.


USAGE
  gh workflow run [<workflow-id> | <workflow-name>] [flags]

FLAGS
  -F, --field key=value       Add a string parameter in key=value format, respecting @ syntax (see "gh help api").
      --json                  Read workflow inputs as JSON via STDIN
  -f, --raw-field key=value   Add a string parameter in key=value format
  -r, --ref string            Branch or tag name which contains the version of the workflow file you'd like to run

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

EXAMPLES
  # Have gh prompt you for what workflow you'd like to run and interactively collect inputs
  $ gh workflow run

  # Run the workflow file 'triage.yml' at the remote's default branch
  $ gh workflow run triage.yml

  # Run the workflow file 'triage.yml' at a specified ref
  $ gh workflow run triage.yml --ref my-branch

  # Run the workflow file 'triage.yml' with command line inputs
  $ gh workflow run triage.yml -f name=scully -f greeting=hello

  # Run the workflow file 'triage.yml' with JSON via standard input
  $ echo '{"name":"scully", "greeting":"hello"}' | gh workflow run triage.yml --json

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "workflow view": `View the summary of a workflow

USAGE
  gh workflow view [<workflow-id> | <workflow-name> | <filename>] [flags]

FLAGS
  -r, --ref string   The branch or tag name which contains the version of the workflow file you'd like to view
  -w, --web          Open workflow in the browser
  -y, --yaml         View the workflow yaml file

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

EXAMPLES
  # Interactively select a workflow to view
  $ gh workflow view

  # View a specific workflow
  $ gh workflow view 0451

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "agent-task": `Working with agent tasks in the GitHub CLI is in preview and
subject to change without notice.


USAGE
  gh agent-task <command> [flags]

ALIASES
  gh agent-tasks, gh agent, gh agents

AVAILABLE COMMANDS
  create:        Create an agent task (preview)
  list:          List agent tasks (preview)
  view:          View an agent task session (preview)

INHERITED FLAGS
  --help   Show help for command

ARGUMENTS
  A task can be identified as argument in any of the following formats:
  - by pull request number, e.g. "123"; or
  - by session ID, e.g. "12345abc-12345-12345-12345-12345abc"; or
  - by URL, e.g. "https://github.com/OWNER/REPO/pull/123/agent-sessions/12345abc-12345-12345-12345-12345abc";

  Identifying tasks by pull request is not recommended for non-interactive use cases as
  there may be multiple tasks for a given pull request that require disambiguation.

EXAMPLES
  # List your most recent agent tasks
  $ gh agent-task list

  # Create a new agent task on the current repository
  $ gh agent-task create "Improve the performance of the data processing pipeline"

  # View details about agent tasks associated with a pull request
  $ gh agent-task view 123

  # View details about a specific agent task
  $ gh agent-task view 12345abc-12345-12345-12345-12345abc

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "agent-task create": `Create an agent task (preview)

USAGE
  gh agent-task create [<task description>] [flags]

FLAGS
  -b, --base string              Base branch for the pull request (use default branch if not provided)
  -a, --custom-agent string      Use a custom agent for the task. e.g., use 'my-agent' for the 'my-agent.md' agent
      --follow                   Follow agent session logs
  -F, --from-file file           Read task description from file (use "-" to read from standard input)
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  # Create a task from an inline description
  $ gh agent-task create "build me a new app"

  # Create a task from an inline description and follow logs
  $ gh agent-task create "build me a new app" --follow

  # Create a task from a file
  $ gh agent-task create -F task-desc.md

  # Create a task with problem statement from stdin
  $ echo "build me a new app" | gh agent-task create -F -

  # Create a task with an editor
  $ gh agent-task create

  # Create a task with an editor and a file as a template
  $ gh agent-task create -F task-desc.md

  # Select a different base branch for the PR
  $ gh agent-task create "fix errors" --base branch

  # Create a task using the custom agent defined in '.github/agents/my-agent.md'
  $ gh agent-task create "build me a new app" --custom-agent my-agent

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "agent-task list": `List agent tasks (preview)

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh agent-task list [flags]

FLAGS
  -q, --jq expression     Filter JSON output using a jq expression
      --json fields       Output JSON with the specified fields
  -L, --limit int         Maximum number of agent tasks to fetch (default 30)
  -t, --template string   Format JSON output using a Go template; see "gh help formatting"
  -w, --web               Open agent tasks in the browser

INHERITED FLAGS
  --help   Show help for command

JSON FIELDS
  completedAt, createdAt, id, name, pullRequestNumber, pullRequestState,
  pullRequestTitle, pullRequestUrl, repository, state, updatedAt, user

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "agent-task view": `View an agent task session.

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh agent-task view [<session-id> | <pr-number> | <pr-url> | <pr-branch>] [flags]

FLAGS
      --follow                   Follow agent session logs
  -q, --jq expression            Filter JSON output using a jq expression
      --json fields              Output JSON with the specified fields
      --log                      Show agent session logs
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format
  -t, --template string          Format JSON output using a Go template; see "gh help formatting"
  -w, --web                      Open agent task in the browser

INHERITED FLAGS
  --help   Show help for command

JSON FIELDS
  completedAt, createdAt, id, name, pullRequestNumber, pullRequestState,
  pullRequestTitle, pullRequestUrl, repository, state, updatedAt, user

EXAMPLES
  # View an agent task by session ID
  $ gh agent-task view e2fa49d2-f164-4a56-ab99-498090b8fcdf

  # View an agent task by pull request number in current repo
  $ gh agent-task view 12345

  # View an agent task by pull request number
  $ gh agent-task view --repo OWNER/REPO 12345

  # View an agent task by pull request reference
  $ gh agent-task view OWNER/REPO#12345

  # View a pull request agents tasks in the browser
  $ gh agent-task view 12345 --web

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "alias": `Aliases can be used to make shortcuts for gh commands or to compose multiple commands.

Run \`gh help alias set\` to learn more.


USAGE
  gh alias <command> [flags]

AVAILABLE COMMANDS
  delete:        Delete set aliases
  import:        Import aliases from a YAML file
  list:          List your aliases
  set:           Create a shortcut for a gh command

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "alias delete": `Delete set aliases

USAGE
  gh alias delete {<alias> | --all} [flags]

FLAGS
  --all   Delete all aliases

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "alias import": `Import aliases from the contents of a YAML file.

Aliases should be defined as a map in YAML, where the keys represent aliases and
the values represent the corresponding expansions. An example file should look like
the following:

    bugs: issue list --label=bug
    igrep: '!gh issue list --label="$1" | grep "$2"'
    features: |-
        issue list
        --label=enhancement

Use \`-\` to read aliases (in YAML format) from standard input.

The output from \`gh alias list\` can be used to produce a YAML file
containing your aliases, which you can use to import them from one machine to
another. Run \`gh help alias list\` to learn more.


USAGE
  gh alias import [<filename> | -] [flags]

FLAGS
  --clobber   Overwrite existing aliases of the same name

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  # Import aliases from a file
  $ gh alias import aliases.yml

  # Import aliases from standard input
  $ gh alias import -

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "alias list": `This command prints out all of the aliases gh is configured to use.


USAGE
  gh alias list [flags]

ALIASES
  gh alias ls

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "alias set": `Define a word that will expand to a full gh command when invoked.

The expansion may specify additional arguments and flags. If the expansion includes
positional placeholders such as \`$1\`, extra arguments that follow the alias will be
inserted appropriately. Otherwise, extra arguments will be appended to the expanded
command.

Use \`-\` as expansion argument to read the expansion string from standard input. This
is useful to avoid quoting issues when defining expansions.

If the expansion starts with \`!\` or if \`--shell\` was given, the expansion is a shell
expression that will be evaluated through the \`sh\` interpreter when the alias is
invoked. This allows for chaining multiple commands via piping and redirection.


USAGE
  gh alias set <alias> <expansion> [flags]

FLAGS
      --clobber   Overwrite existing aliases of the same name
  -s, --shell     Declare an alias to be passed through a shell interpreter

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  # Note: Command Prompt on Windows requires using double quotes for arguments
  $ gh alias set pv 'pr view'
  $ gh pv -w 123  #=> gh pr view -w 123

  $ gh alias set bugs 'issue list --label=bugs'
  $ gh bugs

  $ gh alias set homework 'issue list --assignee @me'
  $ gh homework

  $ gh alias set 'issue mine' 'issue list --mention @me'
  $ gh issue mine

  $ gh alias set epicsBy 'issue list --author="$1" --label="epic"'
  $ gh epicsBy vilmibm  #=> gh issue list --author="vilmibm" --label="epic"

  $ gh alias set --shell igrep 'gh issue list --label="$1" | grep "$2"'
  $ gh igrep epic foo  #=> gh issue list --label="epic" | grep "foo"

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "api": `Makes an authenticated HTTP request to the GitHub API and prints the response.

The endpoint argument should either be a path of a GitHub API v3 endpoint, or
\`graphql\` to access the GitHub API v4.

Placeholder values \`{owner}\`, \`{repo}\`, and \`{branch}\` in the endpoint
argument will get replaced with values from the repository of the current
directory or the repository specified in the \`GH_REPO\` environment variable.
Note that in some shells, for example PowerShell, you may need to enclose
any value that contains \`{...}\` in quotes to prevent the shell from
applying special meaning to curly braces.

The \`-p/--preview\` flag enables opting into previews, which are feature-flagged,
experimental API endpoints or behaviors. The API expects opt-in via the \`Accept\`
header with format \`application/vnd.github.<preview-name>-preview+json\` and this
command facilitates that via \`--preview <preview-name>\`. To send a request for
the corsair and scarlet witch previews, you could use \`-p corsair,scarlet-witch\`
or \`--preview corsair --preview scarlet-witch\`.

The default HTTP request method is \`GET\` normally and \`POST\` if any parameters
were added. Override the method with \`--method\`.

Pass one or more \`-f/--raw-field\` values in \`key=value\` format to add static string
parameters to the request payload. To add non-string or placeholder-determined values, see
\`-F/--field\` below. Note that adding request parameters will automatically switch the
request method to \`POST\`. To send the parameters as a \`GET\` query string instead, use
\`--method GET\`.

The \`-F/--field\` flag has magic type conversion based on the format of the value:

- literal values \`true\`, \`false\`, \`null\`, and integer numbers get converted to
  appropriate JSON types;
- placeholder values \`{owner}\`, \`{repo}\`, and \`{branch}\` get populated with values
  from the repository of the current directory;
- if the value starts with \`@\`, the rest of the value is interpreted as a
  filename to read the value from. Pass \`-\` to read from standard input.

For GraphQL requests, all fields other than \`query\` and \`operationName\` are
interpreted as GraphQL variables.

To pass nested parameters in the request payload, use \`key[subkey]=value\` syntax when
declaring fields. To pass nested values as arrays, declare multiple fields with the
syntax \`key[]=value1\`, \`key[]=value2\`. To pass an empty array, use \`key[]\` without a
value.

To pass pre-constructed JSON or payloads in other formats, a request body may be read
from file specified by \`--input\`. Use \`-\` to read from standard input. When passing the
request body this way, any parameters specified via field flags are added to the query
string of the endpoint URL.

In \`--paginate\` mode, all pages of results will sequentially be requested until
there are no more pages of results. For GraphQL requests, this requires that the
original query accepts an \`$endCursor: String\` variable and that it fetches the
\`pageInfo{ hasNextPage, endCursor }\` set of fields from a collection. Each page is a separate
JSON array or object. Pass \`--slurp\` to wrap all pages of JSON arrays or objects
into an outer JSON array.

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh api <endpoint> [flags]

FLAGS
      --cache duration        Cache the response, e.g. "3600s", "60m", "1h"
  -F, --field key=value       Add a typed parameter in key=value format (use "@<path>" or "@-" to read value from file or stdin)
  -H, --header key:value      Add a HTTP request header in key:value format
      --hostname string       The GitHub hostname for the request (default "github.com")
  -i, --include               Include HTTP response status line and headers in the output
      --input file            The file to use as body for the HTTP request (use "-" to read from standard input)
  -q, --jq string             Query to select values from the response using jq syntax
  -X, --method string         The HTTP method for the request (default "GET")
      --paginate              Make additional HTTP requests to fetch all pages of results
  -p, --preview strings       Opt into GitHub API previews (names should omit '-preview')
  -f, --raw-field key=value   Add a string parameter in key=value format
      --silent                Do not print the response body
      --slurp                 Use with "--paginate" to return an array of all pages of either JSON arrays or objects
  -t, --template string       Format JSON output using a Go template; see "gh help formatting"
      --verbose               Include full HTTP request and response in the output

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  # List releases in the current repository
  $ gh api repos/{owner}/{repo}/releases

  # Post an issue comment
  $ gh api repos/{owner}/{repo}/issues/123/comments -f body='Hi from CLI'

  # Post nested parameter read from a file
  $ gh api gists -F 'files[myfile.txt][content]=@myfile.txt'

  # Add parameters to a GET request
  $ gh api -X GET search/issues -f q='repo:cli/cli is:open remote'

  # Use a JSON file as request body
  $ gh api repos/{owner}/{repo}/rulesets --input file.json

  # Set a custom HTTP header
  $ gh api -H 'Accept: application/vnd.github.v3.raw+json' ...

  # Opt into GitHub API previews
  $ gh api --preview baptiste,nebula ...

  # Print only specific fields from the response
  $ gh api repos/{owner}/{repo}/issues --jq '.[].title'

  # Use a template for the output
  $ gh api repos/{owner}/{repo}/issues --template \\
    '{{range .}}{{.title}} ({{.labels | pluck "name" | join ", " | color "yellow"}}){{"\\n"}}{{end}}'

  # Update allowed values of the "environment" custom property in a deeply nested array
  $ gh api -X PATCH /orgs/{org}/properties/schema \\
     -F 'properties[][property_name]=environment' \\
     -F 'properties[][default_value]=production' \\
     -F 'properties[][allowed_values][]=staging' \\
     -F 'properties[][allowed_values][]=production'

  # List releases with GraphQL
  $ gh api graphql -F owner='{owner}' -F name='{repo}' -f query='
    query($name: String!, $owner: String!) {
      repository(owner: $owner, name: $name) {
        releases(last: 3) {
          nodes { tagName }
        }
      }
    }
  '

  # List all repositories for a user
  $ gh api graphql --paginate -f query='
    query($endCursor: String) {
      viewer {
        repositories(first: 100, after: $endCursor) {
          nodes { nameWithOwner }
          pageInfo {
            hasNextPage
            endCursor
          }
        }
      }
    }
  '

  # Get the percentage of forks for the current user
  $ gh api graphql --paginate --slurp -f query='
    query($endCursor: String) {
      viewer {
        repositories(first: 100, after: $endCursor) {
          nodes { isFork }
          pageInfo {
            hasNextPage
            endCursor
          }
        }
      }
    }
  ' | jq 'def count(e): reduce e as $_ (0;.+1);
  [.[].data.viewer.repositories.nodes[]] as $r | count(select($r[].isFork))/count($r[])'

ENVIRONMENT VARIABLES
  GH_TOKEN, GITHUB_TOKEN (in order of precedence): an authentication token for
  \`github.com\` API requests.

  GH_ENTERPRISE_TOKEN, GITHUB_ENTERPRISE_TOKEN (in order of precedence): an
  authentication token for API requests to GitHub Enterprise.

  GH_HOST: make the request to a GitHub host other than \`github.com\`.

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "attestation": `Download and verify artifact attestations.


USAGE
  gh attestation [subcommand] [flags]

ALIASES
  gh at

AVAILABLE COMMANDS
  download:      Download an artifact's attestations for offline use
  trusted-root:  Output trusted_root.jsonl contents, likely for offline verification
  verify:        Verify an artifact's integrity using attestations

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "attestation download": `### NOTE: This feature is currently in public preview, and subject to change.

Download attestations associated with an artifact for offline use.

The command requires either:
* a file path to an artifact, or
* a container image URI (e.g. \`oci://<image-uri>\`)
  * (note that if you provide an OCI URL, you must already be authenticated with
its container registry)

In addition, the command requires either:
* the \`--repo\` flag (e.g. --repo github/example).
* the \`--owner\` flag (e.g. --owner github), or

The \`--repo\` flag value must match the name of the GitHub repository
that the artifact is linked with.

The \`--owner\` flag value must match the name of the GitHub organization
that the artifact's linked repository belongs to.

Any associated bundle(s) will be written to a file in the
current directory named after the artifact's digest. For example, if the
digest is "sha256:1234", the file will be named "sha256:1234.jsonl".

Colons are special characters on Windows and cannot be used in
file names. To accommodate, a dash will be used to separate the algorithm
from the digest in the attestations file name. For example, if the digest
is "sha256:1234", the file will be named "sha256-1234.jsonl".


USAGE
  gh attestation download [<file-path> | oci://<image-uri>] [--owner | --repo] [flags]

FLAGS
  -d, --digest-alg string       The algorithm used to compute a digest of the artifact: {sha256|sha512} (default "sha256")
      --hostname string         Configure host to use
  -L, --limit int               Maximum number of attestations to fetch (default 30)
  -o, --owner string            GitHub organization to scope attestation lookup by
      --predicate-type string   Filter attestations by provided predicate type
  -R, --repo string             Repository name in the format <owner>/<repo>

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  # Download attestations for a local artifact linked with an organization
  $ gh attestation download example.bin -o github

  # Download attestations for a local artifact linked with a repository
  $ gh attestation download example.bin -R github/example

  # Download attestations for an OCI image linked with an organization
  $ gh attestation download oci://example.com/foo/bar:latest -o github

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "attestation trusted-root": `Output contents for a trusted_root.jsonl file, likely for offline verification.

When using \`gh attestation verify\`, if your machine is on the internet,
this will happen automatically. But to do offline verification, you need to
supply a trusted root file with \`--custom-trusted-root\`; this command
will help you fetch a \`trusted_root.jsonl\` file for that purpose.

You can call this command without any flags to get a trusted root file covering
the Sigstore Public Good Instance as well as GitHub's Sigstore instance.

Otherwise you can use \`--tuf-url\` to specify the URL of a custom TUF
repository mirror, and \`--tuf-root\` should be the path to the
\`root.json\` file that you securely obtained out-of-band.

If you just want to verify the integrity of your local TUF repository, and don't
want the contents of a trusted_root.jsonl file, use \`--verify-only\`.


USAGE
  gh attestation trusted-root [--tuf-url <url> --tuf-root <file-path>] [--verify-only] [flags]

FLAGS
  --hostname string   Configure host to use
  --tuf-root string   Path to the TUF root.json file on disk
  --tuf-url string    URL to the TUF repository mirror
  --verify-only       Don't output trusted_root.jsonl contents

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  # Get a trusted_root.jsonl for both Sigstore Public Good and GitHub's instance
  $ gh attestation trusted-root

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "attestation verify": `Verify the integrity and provenance of an artifact using its associated
cryptographically signed attestations.

## Understanding Verification

An attestation is a claim (i.e. a provenance statement) made by an actor
(i.e. a GitHub Actions workflow) regarding a subject (i.e. an artifact).

In order to verify an attestation, you must provide an artifact and validate:
* the identity of the actor that produced the attestation
* the expected attestation predicate type (the nature of the claim)

By default, this command enforces the \`https://slsa.dev/provenance/v1\`
predicate type. To verify other attestation predicate types use the
\`--predicate-type\` flag.

The "actor identity" consists of:
* the repository or the repository owner the artifact is linked with
* the Actions workflow that produced the attestation (a.k.a the
  signer workflow)

This identity is then validated against the attestation's certificate's
SourceRepository, SourceRepositoryOwner, and SubjectAlternativeName
(SAN) fields, among others.

It is up to you to decide how precisely you want to enforce this identity.

At a minimum, this command requires either:
* the \`--owner\` flag (e.g. --owner github), or
* the \`--repo\` flag (e.g. --repo github/example)

The more precisely you specify the identity, the more control you will
have over the security guarantees offered by the verification process.

Ideally, the path of the signer workflow is also validated using the
\`--signer-workflow\` or \`--cert-identity\` flags.

Please note: if your attestation was generated via a reusable workflow then
that reusable workflow is the signer whose identity needs to be validated.
In this situation, you must use either the \`--signer-workflow\` or
the \`--signer-repo\` flag.

For more options, see the other available flags.

## Loading Artifacts And Attestations

To specify the artifact, this command requires:
* a file path to an artifact, or
* a container image URI (e.g. \`oci://<image-uri>\`)
  * (note that if you provide an OCI URL, you must already be authenticated with
its container registry)

By default, this command will attempt to fetch relevant attestations via the
GitHub API using the values provided to \`--owner\` or  \`--repo\`.

To instead fetch attestations from your artifact's OCI registry, use the
\`--bundle-from-oci\` flag.

For offline verification using attestations stored on disk (c.f. the download command)
provide a path to the \`--bundle\` flag.

## Additional Policy Enforcement

Given the \`--format=json\` flag, upon successful verification this
command will output a JSON array containing one entry per verified attestation.

This output can then be used for additional policy enforcement, i.e. by being
piped into a policy engine.

Each object in the array contains two properties:
* an \`attestation\` object, which contains the bundle that was verified
* a \`verificationResult\` object, which is a parsed representation of the
  contents of the bundle that was verified.

Within the \`verificationResult\` object you will find:
* \`signature.certificate\`, which is a parsed representation of the X.509
  certificate embedded in the attestation,
* \`verifiedTimestamps\`, an array of objects denoting when the attestation
  was witnessed by a transparency log or a timestamp authority
* \`statement\`, which contains the \`subject\` array referencing artifacts,
  the \`predicateType\` field, and the \`predicate\` object which contains
  additional, often user-controllable, metadata

IMPORTANT: please note that only the \`signature.certificate\` and the
\`verifiedTimestamps\` properties contain values that cannot be
manipulated by the workflow that originated the attestation.

When dealing with attestations created within GitHub Actions, the contents of
\`signature.certificate\` are populated directly from the OpenID Connect
token that GitHub has generated. The contents of the \`verifiedTimestamps\`
array are populated from the signed timestamps originating from either a
transparency log or a timestamp authority – and likewise cannot be forged by users.

When designing policy enforcement using this output, special care must be taken
when examining the contents of the \`statement.predicate\` property:
should an attacker gain access to your workflow's execution context, they
could then falsify the contents of the \`statement.predicate\`.

To mitigate this attack vector, consider using a "trusted builder": when generating
an artifact, have the build and attestation signing occur within a reusable workflow
whose execution cannot be influenced by input provided through the caller workflow.

See above re: \`--signer-workflow\`.

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh attestation verify [<file-path> | oci://<image-uri>] [--owner | --repo] [flags]

FLAGS
  -b, --bundle string                Path to bundle on disk, either a single bundle in a JSON file or a JSON lines file with multiple bundles
      --bundle-from-oci              When verifying an OCI image, fetch the attestation bundle from the OCI registry instead of from GitHub
      --cert-identity string         Enforce that the certificate's SubjectAlternativeName matches the provided value exactly
  -i, --cert-identity-regex string   Enforce that the certificate's SubjectAlternativeName matches the provided regex
      --cert-oidc-issuer string      Enforce that the issuer of the OIDC token matches the provided value (default "https://token.actions.githubusercontent.com")
      --custom-trusted-root string   Path to a trusted_root.jsonl file; likely for offline verification
      --deny-self-hosted-runners     Fail verification for attestations generated on self-hosted runners
  -d, --digest-alg string            The algorithm used to compute a digest of the artifact: {sha256|sha512} (default "sha256")
      --format string                Output format: {json}
      --hostname string              Configure host to use
  -q, --jq expression                Filter JSON output using a jq expression
  -L, --limit int                    Maximum number of attestations to fetch (default 30)
      --no-public-good               Do not verify attestations signed with Sigstore public good instance
  -o, --owner string                 GitHub organization to scope attestation lookup by
      --predicate-type string        Enforce that verified attestations' predicate type matches the provided value (default "https://slsa.dev/provenance/v1")
  -R, --repo string                  Repository name in the format <owner>/<repo>
      --signer-digest string         Enforce that the digest associated with the signer workflow matches the provided value
      --signer-repo string           Enforce that the workflow that signed the attestation's repository matches the provided value (<owner>/<repo>)
      --signer-workflow string       Enforce that the workflow that signed the attestation matches the provided value ([host/]<owner>/<repo>/<path>/<to>/<workflow>)
      --source-digest string         Enforce that the digest associated with the source repository matches the provided value
      --source-ref string            Enforce that the git ref associated with the source repository matches the provided value
  -t, --template string              Format JSON output using a Go template; see "gh help formatting"

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  # Verify an artifact linked with a repository
  $ gh attestation verify example.bin --repo github/example

  # Verify an artifact linked with an organization
  $ gh attestation verify example.bin --owner github

  # Verify an artifact and output the full verification result
  $ gh attestation verify example.bin --owner github --format json

  # Verify an OCI image using attestations stored on disk
  $ gh attestation verify oci://<image-uri> --owner github --bundle sha256:foo.jsonl

  # Verify an artifact signed with a reusable workflow
  $ gh attestation verify example.bin --owner github --signer-repo actions/example

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "completion": `Generate shell completion scripts for GitHub CLI commands.

When installing GitHub CLI through a package manager, it's possible that
no additional shell configuration is necessary to gain completion support. For
Homebrew, see <https://docs.brew.sh/Shell-Completion>

If you need to set up completions manually, follow the instructions below. The exact
config file locations might vary based on your system. Make sure to restart your
shell before testing whether completions are working.

### bash

First, ensure that you install \`bash-completion\` using your package manager.

After, add this to your \`~/.bash_profile\`:

	eval "$(gh completion -s bash)"

### zsh

Generate a \`_gh\` completion script and put it somewhere in your \`$fpath\`:

	gh completion -s zsh > /usr/local/share/zsh/site-functions/_gh

Ensure that the following is present in your \`~/.zshrc\`:

	autoload -U compinit
	compinit -i

Zsh version 5.7 or later is recommended.

### fish

Generate a \`gh.fish\` completion script:

	gh completion -s fish > ~/.config/fish/completions/gh.fish

### PowerShell

Open your profile script with:

	mkdir -Path (Split-Path -Parent $profile) -ErrorAction SilentlyContinue
	notepad $profile

Add the line and save the file:

	Invoke-Expression -Command $(gh completion -s powershell | Out-String)


USAGE
  gh completion -s <shell>

FLAGS
  -s, --shell string   Shell type: {bash|zsh|fish|powershell}

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "config": `Display or change configuration settings for gh.

Current respected settings:
- \`git_protocol\`: the protocol to use for git clone and push operations \`{https | ssh}\` (default \`https\`)
- \`editor\`: the text editor program to use for authoring text
- \`prompt\`: toggle interactive prompting in the terminal \`{enabled | disabled}\` (default \`enabled\`)
- \`prefer_editor_prompt\`: toggle preference for editor-based interactive prompting in the terminal \`{enabled | disabled}\` (default \`disabled\`)
- \`pager\`: the terminal pager program to send standard output to
- \`http_unix_socket\`: the path to a Unix socket through which to make an HTTP connection
- \`browser\`: the web browser to use for opening URLs
- \`color_labels\`: whether to display labels using their RGB hex color codes in terminals that support truecolor \`{enabled | disabled}\` (default \`disabled\`)
- \`accessible_colors\`: whether customizable, 4-bit accessible colors should be used \`{enabled | disabled}\` (default \`disabled\`)
- \`accessible_prompter\`: whether an accessible prompter should be used \`{enabled | disabled}\` (default \`disabled\`)
- \`spinner\`: whether to use a animated spinner as a progress indicator \`{enabled | disabled}\` (default \`enabled\`)


USAGE
  gh config <command> [flags]

AVAILABLE COMMANDS
  clear-cache:   Clear the cli cache
  get:           Print the value of a given configuration key
  list:          Print a list of configuration keys and values
  set:           Update configuration with a value for the given key

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "config clear-cache": `Clear the cli cache

USAGE
  gh config clear-cache [flags]

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  # Clear the cli cache
  $ gh config clear-cache

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "config get": `Print the value of a given configuration key

USAGE
  gh config get <key> [flags]

FLAGS
  -h, --host string   Get per-host setting

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  $ gh config get git_protocol

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "config list": `Print a list of configuration keys and values

USAGE
  gh config list [flags]

ALIASES
  gh config ls

FLAGS
  -h, --host string   Get per-host configuration

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "config set": `Update configuration with a value for the given key

USAGE
  gh config set <key> <value> [flags]

FLAGS
  -h, --host string   Set per-host setting

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  $ gh config set editor vim
  $ gh config set editor "code --wait"
  $ gh config set git_protocol ssh --host github.com
  $ gh config set prompt disabled

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "extension": `GitHub CLI extensions are repositories that provide additional gh commands.

The name of the extension repository must start with \`gh-\` and it must contain an
executable of the same name. All arguments passed to the \`gh <extname>\` invocation
will be forwarded to the \`gh-<extname>\` executable of the extension.

An extension cannot override any of the core gh commands. If an extension name conflicts
with a core gh command, you can use \`gh extension exec <extname>\`.

When an extension is executed, gh will check for new versions once every 24 hours and display
an upgrade notice. See \`gh help environment\` for information on disabling extension notices.

For the list of available extensions, see <https://github.com/topics/gh-extension>.


USAGE
  gh extension [flags]

ALIASES
  gh extensions, gh ext

AVAILABLE COMMANDS
  browse:        Enter a UI for browsing, adding, and removing extensions
  create:        Create a new extension
  exec:          Execute an installed extension
  install:       Install a gh extension from a repository
  list:          List installed extension commands
  remove:        Remove an installed extension
  search:        Search extensions to the GitHub CLI
  upgrade:       Upgrade installed extensions

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "extension browse": `This command will take over your terminal and run a fully interactive
interface for browsing, adding, and removing gh extensions. A terminal
width greater than 100 columns is recommended.

To learn how to control this interface, press \`?\` after running to see
the help text.

Press \`q\` to quit.

Running this command with \`--single-column\` should make this command
more intelligible for users who rely on assistive technology like screen
readers or high zoom.

For a more traditional way to discover extensions, see:

	gh ext search

along with \`gh ext install\`, \`gh ext remove\`, and \`gh repo view\`.


USAGE
  gh extension browse [flags]

FLAGS
      --debug           Log to /tmp/extBrowse-*
  -s, --single-column   Render TUI with only one column of text

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "extension create": `Create a new extension

USAGE
  gh extension create [<name>] [flags]

FLAGS
  --precompiled string   Create a precompiled extension. Possible values: go, other

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  # Use interactively
  $ gh extension create

  # Create a script-based extension
  $ gh extension create foobar

  # Create a Go extension
  $ gh extension create --precompiled=go foobar

  # Create a non-Go precompiled extension
  $ gh extension create --precompiled=other foobar

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "extension exec": `To get started with GitHub CLI, please run:  gh auth login
Alternatively, populate the GH_TOKEN environment variable with a GitHub API authentication token.`,
    "extension install": `Install a GitHub CLI extension from a GitHub or local repository.

For GitHub repositories, the repository argument can be specified in
\`OWNER/REPO\` format or as a full repository URL.
The URL format is useful when the repository is not hosted on \`github.com\`.

For remote repositories, the GitHub CLI first looks for the release artifacts assuming
that it's a binary extension i.e. prebuilt binaries provided as part of the release.
In the absence of a release, the repository itself is cloned assuming that it's a
script extension i.e. prebuilt executable or script exists on its root.

The \`--pin\` flag may be used to specify a tag or commit for binary and script
extensions respectively, the latest version is used otherwise.

For local repositories, often used while developing extensions, use \`.\` as the
value of the repository argument. Note the following:

- After installing an extension from a locally cloned repository, the GitHub CLI will
manage this extension as a symbolic link (or equivalent mechanism on Windows) pointing
to an executable file with the same name as the repository in the repository's root.
For example, if the repository is named \`gh-foobar\`, the symbolic link will point
to \`gh-foobar\` in the extension repository's root.
- When executing the extension, the GitHub CLI will run the executable file found
by following the symbolic link. If no executable file is found, the extension
will fail to execute.
- If the extension is precompiled, the executable file must be built manually and placed
in the repository's root.

For the list of available extensions, see <https://github.com/topics/gh-extension>.


USAGE
  gh extension install <repository> [flags]

FLAGS
  --force        Force upgrade extension, or ignore if latest already installed
  --pin string   Pin extension to a release tag or commit ref

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  # Install an extension from a remote repository hosted on GitHub
  $ gh extension install owner/gh-extension

  # Install an extension from a remote repository via full URL
  $ gh extension install https://my.ghes.com/owner/gh-extension

  # Install an extension from a local repository in the current working directory
  $ gh extension install .

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "extension list": `List installed extension commands

USAGE
  gh extension list [flags]

ALIASES
  gh ext ls, gh extension ls, gh extensions ls

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "extension remove": `Remove an installed extension

USAGE
  gh extension remove <name> [flags]

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "extension search": `Search for gh extensions.

With no arguments, this command prints out the first 30 extensions
available to install sorted by number of stars. More extensions can
be fetched by specifying a higher limit with the \`--limit\` flag.

When connected to a terminal, this command prints out three columns.
The first has a ✓ if the extension is already installed locally. The
second is the full name of the extension repository in \`OWNER/REPO\`
format. The third is the extension's description.

When not connected to a terminal, the ✓ character is rendered as the
word "installed" but otherwise the order and content of the columns
are the same.

This command behaves similarly to \`gh search repos\` but does not
support as many search qualifiers. For a finer grained search of
extensions, try using:

	gh search repos --topic "gh-extension"

and adding qualifiers as needed. See \`gh help search repos\` to learn
more about repository search.

For listing just the extensions that are already installed locally,
see:

	gh ext list

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh extension search [<query>] [flags]

FLAGS
  -q, --jq expression     Filter JSON output using a jq expression
      --json fields       Output JSON with the specified fields
      --license strings   Filter based on license type
  -L, --limit int         Maximum number of extensions to fetch (default 30)
      --order string      Order of repositories returned, ignored unless '--sort' flag is specified: {asc|desc} (default "desc")
      --owner strings     Filter on owner
      --sort string       Sort fetched repositories: {forks|help-wanted-issues|stars|updated} (default "best-match")
  -t, --template string   Format JSON output using a Go template; see "gh help formatting"
  -w, --web               Open the search query in the web browser

INHERITED FLAGS
  --help   Show help for command

JSON FIELDS
  createdAt, defaultBranch, description, forksCount, fullName, hasDownloads,
  hasIssues, hasPages, hasProjects, hasWiki, homepage, id, isArchived, isDisabled,
  isFork, isPrivate, language, license, name, openIssuesCount, owner, pushedAt,
  size, stargazersCount, updatedAt, url, visibility, watchersCount

EXAMPLES
  # List the first 30 extensions sorted by star count, descending
  $ gh ext search

  # List more extensions
  $ gh ext search --limit 300

  # List extensions matching the term "branch"
  $ gh ext search branch

  # List extensions owned by organization "github"
  $ gh ext search --owner github

  # List extensions, sorting by recently updated, ascending
  $ gh ext search --sort updated --order asc

  # List extensions, filtering by license
  $ gh ext search --license MIT

  # Open search results in the browser
  $ gh ext search -w

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "extension upgrade": `Upgrade installed extensions

USAGE
  gh extension upgrade {<name> | --all} [flags]

FLAGS
  --all       Upgrade all extensions
  --dry-run   Only display upgrades
  --force     Force upgrade extension

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "gpg-key": `Manage GPG keys registered with your GitHub account.

USAGE
  gh gpg-key <command> [flags]

AVAILABLE COMMANDS
  add:           Add a GPG key to your GitHub account
  delete:        Delete a GPG key from your GitHub account
  list:          Lists GPG keys in your GitHub account

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "gpg-key add": `Add a GPG key to your GitHub account

USAGE
  gh gpg-key add [<key-file>] [flags]

FLAGS
  -t, --title string   Title for the new key

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "gpg-key delete": `Delete a GPG key from your GitHub account

USAGE
  gh gpg-key delete <key-id> [flags]

FLAGS
  -y, --yes   Skip the confirmation prompt

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "gpg-key list": `Lists GPG keys in your GitHub account

USAGE
  gh gpg-key list [flags]

ALIASES
  gh gpg-key ls

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "label": `Work with GitHub labels.

USAGE
  gh label <command> [flags]

AVAILABLE COMMANDS
  clone:         Clones labels from one repository to another
  create:        Create a new label
  delete:        Delete a label from a repository
  edit:          Edit a label
  list:          List labels in a repository

FLAGS
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "label clone": `Clones labels from a source repository to a destination repository on GitHub.
By default, the destination repository is the current repository.

All labels from the source repository will be copied to the destination
repository. Labels in the destination repository that are not in the source
repository will not be deleted or modified.

Labels from the source repository that already exist in the destination
repository will be skipped. You can overwrite existing labels in the
destination repository using the \`--force\` flag.


USAGE
  gh label clone <source-repository> [flags]

FLAGS
  -f, --force   Overwrite labels in the destination repository

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

EXAMPLES
  # Clone and overwrite labels from cli/cli repository into the current repository
  $ gh label clone cli/cli --force

  # Clone labels from cli/cli repository into a octocat/cli repository
  $ gh label clone cli/cli --repo octocat/cli

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "label create": `Create a new label on GitHub, or update an existing one with \`--force\`.

Must specify name for the label. The description and color are optional.
If a color isn't provided, a random one will be chosen.

The label color needs to be 6 character hex value.


USAGE
  gh label create <name> [flags]

FLAGS
  -c, --color string         Color of the label
  -d, --description string   Description of the label
  -f, --force                Update the label color and description if label already exists

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

EXAMPLES
  # Create new bug label
  $ gh label create bug --description "Something isn't working" --color E99695

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "label delete": `Delete a label from a repository

USAGE
  gh label delete <name> [flags]

FLAGS
  --yes   Confirm deletion without prompting

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "label edit": `Update a label on GitHub.

A label can be renamed using the \`--name\` flag.

The label color needs to be 6 character hex value.


USAGE
  gh label edit <name> [flags]

FLAGS
  -c, --color string         Color of the label
  -d, --description string   Description of the label
  -n, --name string          New name of the label

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

EXAMPLES
  # Update the color of the bug label
  $ gh label edit bug --color FF0000

  # Rename and edit the description of the bug label
  $ gh label edit bug --name big-bug --description "Bigger than normal bug"

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "label list": `Display labels in a GitHub repository.

When using the \`--search\` flag results are sorted by best match of the query.
This behavior cannot be configured with the \`--order\` or \`--sort\` flags.

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh label list [flags]

ALIASES
  gh label ls

FLAGS
  -q, --jq expression     Filter JSON output using a jq expression
      --json fields       Output JSON with the specified fields
  -L, --limit int         Maximum number of labels to fetch (default 30)
      --order string      Order of labels returned: {asc|desc} (default "asc")
  -S, --search string     Search label names and descriptions
      --sort string       Sort fetched labels: {created|name} (default "created")
  -t, --template string   Format JSON output using a Go template; see "gh help formatting"
  -w, --web               List labels in the web browser

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

JSON FIELDS
  color, createdAt, description, id, isDefault, name, updatedAt, url

EXAMPLES
  # Sort labels by name
  $ gh label list --sort name

  # Find labels with "bug" in the name or description
  $ gh label list --search bug

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "licenses": `View license information for third-party libraries used in this build of the GitHub CLI.

USAGE
  gh licenses [flags]

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "preview": `Preview commands are for testing, demonstrative, and development purposes only.
They should be considered unstable and can change at any time.


USAGE
  gh preview <command> [flags]

AVAILABLE COMMANDS
  prompter:      Execute a test program to preview the prompter

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "preview prompter": `Execute a test program to preview the prompter.
Without an argument, all prompts will be run.

Available prompt types:
- select
- multi-select
- multi-select-with-search
- input
- password
- confirm
- auth-token
- confirm-deletion
- input-hostname
- markdown-editor


USAGE
  gh preview prompter [prompt type] [flags]

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "ruleset": `Repository rulesets are a way to define a set of rules that apply to a repository.
These commands allow you to view information about them.


USAGE
  gh ruleset <command> [flags]

ALIASES
  gh rs

AVAILABLE COMMANDS
  check:         View rules that would apply to a given branch
  list:          List rulesets for a repository or organization
  view:          View information about a ruleset

FLAGS
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  $ gh ruleset list
  $ gh ruleset view --repo OWNER/REPO --web
  $ gh ruleset check branch-name

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "ruleset check": `View information about GitHub rules that apply to a given branch.

The provided branch name does not need to exist; rules will be displayed that would apply
to a branch with that name. All rules are returned regardless of where they are configured.

If no branch name is provided, then the current branch will be used.

The \`--default\` flag can be used to view rules that apply to the default branch of the
repository.


USAGE
  gh ruleset check [<branch>] [flags]

FLAGS
      --default   Check rules on default branch
  -w, --web       Open the branch rules page in a web browser

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

EXAMPLES
  # View all rules that apply to the current branch
  $ gh ruleset check

  # View all rules that apply to a branch named "my-branch" in a different repository
  $ gh ruleset check my-branch --repo owner/repo

  # View all rules that apply to the default branch in a different repository
  $ gh ruleset check --default --repo owner/repo

  # View a ruleset configured in a different repository or any of its parents
  $ gh ruleset view 23 --repo owner/repo

  # View an organization-level ruleset
  $ gh ruleset view 23 --org my-org

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "ruleset list": `List GitHub rulesets for a repository or organization.

If no options are provided, the current repository's rulesets are listed. You can query a different
repository's rulesets by using the \`--repo\` flag. You can also use the \`--org\` flag to list rulesets
configured for the provided organization.

Use the \`--parents\` flag to control whether rulesets configured at higher levels that also apply to the provided
repository or organization should be returned. The default is \`true\`.

Your access token must have the \`admin:org\` scope to use the \`--org\` flag, which can be granted by running \`gh auth refresh -s admin:org\`.


USAGE
  gh ruleset list [flags]

ALIASES
  gh rs ls, gh ruleset ls

FLAGS
  -L, --limit int    Maximum number of rulesets to list (default 30)
  -o, --org string   List organization-wide rulesets for the provided organization
  -p, --parents      Whether to include rulesets configured at higher levels that also apply (default true)
  -w, --web          Open the list of rulesets in the web browser

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

EXAMPLES
  # List rulesets in the current repository
  $ gh ruleset list

  # List rulesets in a different repository, including those configured at higher levels
  $ gh ruleset list --repo owner/repo --parents

  # List rulesets in an organization
  $ gh ruleset list --org org-name

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "ruleset view": `View information about a GitHub ruleset.

If no ID is provided, an interactive prompt will be used to choose
the ruleset to view.

Use the \`--parents\` flag to control whether rulesets configured at higher
levels that also apply to the provided repository or organization should
be returned. The default is \`true\`.


USAGE
  gh ruleset view [<ruleset-id>] [flags]

FLAGS
  -o, --org string   Organization name if the provided ID is an organization-level ruleset
  -p, --parents      Whether to include rulesets configured at higher levels that also apply (default true)
  -w, --web          Open the ruleset in the browser

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

EXAMPLES
  # Interactively choose a ruleset to view from all rulesets that apply to the current repository
  $ gh ruleset view

  # Interactively choose a ruleset to view from only rulesets configured in the current repository
  $ gh ruleset view --no-parents

  # View a ruleset configured in the current repository or any of its parents
  $ gh ruleset view 43

  # View a ruleset configured in a different repository or any of its parents
  $ gh ruleset view 23 --repo owner/repo

  # View an organization-level ruleset
  $ gh ruleset view 23 --org my-org

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "search": `Search across all of GitHub.

Excluding search results that match a qualifier

In a browser, the GitHub search syntax supports excluding results that match a search qualifier
by prefixing the qualifier with a hyphen. For example, to search for issues that
do not have the label "bug", you would use \`-label:bug\` as a search qualifier.

\`gh\` supports this syntax in \`gh search\` as well, but it requires extra
command line arguments to avoid the hyphen being interpreted as a command line flag because it begins with a hyphen.

On Unix-like systems, you can use the \`--\` argument to indicate that
the arguments that follow are not a flag, but rather a query string. For example:

$ gh search issues -- "my-search-query -label:bug"

On PowerShell, you must use both the \`--%\` argument and the \`--\` argument to
produce the same effect. For example:

$ gh --% search issues -- "my search query -label:bug"

See the following for more information:
- GitHub search syntax: <https://docs.github.com/en/search-github/getting-started-with-searching-on-github/understanding-the-search-syntax#exclude-results-that-match-a-qualifier>
- The PowerShell stop parse flag \`--%\`: <https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_parsing?view=powershell-7.5#the-stop-parsing-token>
- The Unix-like \`--\` argument: <https://www.gnu.org/software/bash/manual/bash.html#Shell-Builtin-Commands-1>


USAGE
  gh search <command> [flags]

AVAILABLE COMMANDS
  code:          Search within code
  commits:       Search for commits
  issues:        Search for issues
  prs:           Search for pull requests
  repos:         Search for repositories

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "search code": `Search within code in GitHub repositories.

The search syntax is documented at:
<https://docs.github.com/search-github/searching-on-github/searching-code>

Note that these search results are powered by what is now a legacy GitHub code search engine.
The results might not match what is seen on \`github.com\`, and new features like regex search
are not yet available via the GitHub API.

For more information on handling search queries containing a hyphen, run \`gh search --help\`.

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh search code <query> [flags]

FLAGS
      --extension string   Filter on file extension
      --filename string    Filter on filename
  -q, --jq expression      Filter JSON output using a jq expression
      --json fields        Output JSON with the specified fields
      --language string    Filter results by language
  -L, --limit int          Maximum number of code results to fetch (default 30)
      --match strings      Restrict search to file contents or file path: {file|path}
      --owner strings      Filter on owner
  -R, --repo strings       Filter on repository
      --size string        Filter on size range, in kilobytes
  -t, --template string    Format JSON output using a Go template; see "gh help formatting"
  -w, --web                Open the search query in the web browser

INHERITED FLAGS
  --help   Show help for command

JSON FIELDS
  path, repository, sha, textMatches, url

EXAMPLES
  # Search code matching "react" and "lifecycle"
  $ gh search code react lifecycle

  # Search code matching "error handling"
  $ gh search code "error handling"

  # Search code matching "deque" in Python files
  $ gh search code deque --language=python

  # Search code matching "cli" in repositories owned by microsoft organization
  $ gh search code cli --owner=microsoft

  # Search code matching "panic" in the GitHub CLI repository
  $ gh search code panic --repo cli/cli

  # Search code matching keyword "lint" in package.json files
  $ gh search code lint --filename package.json

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "search commits": `Search for commits on GitHub.

The command supports constructing queries using the GitHub search syntax,
using the parameter and qualifier flags, or a combination of the two.

GitHub search syntax is documented at:
<https://docs.github.com/search-github/searching-on-github/searching-commits>

For more information on handling search queries containing a hyphen, run \`gh search --help\`.

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh search commits [<query>] [flags]

FLAGS
      --author string            Filter by author
      --author-date date         Filter based on authored date
      --author-email string      Filter on author email
      --author-name string       Filter on author name
      --committer string         Filter by committer
      --committer-date date      Filter based on committed date
      --committer-email string   Filter on committer email
      --committer-name string    Filter on committer name
      --hash string              Filter by commit hash
  -q, --jq expression            Filter JSON output using a jq expression
      --json fields              Output JSON with the specified fields
  -L, --limit int                Maximum number of commits to fetch (default 30)
      --merge                    Filter on merge commits
      --order string             Order of commits returned, ignored unless '--sort' flag is specified: {asc|desc} (default "desc")
      --owner strings            Filter on repository owner
      --parent string            Filter by parent hash
  -R, --repo strings             Filter on repository
      --sort string              Sort fetched commits: {author-date|committer-date} (default "best-match")
  -t, --template string          Format JSON output using a Go template; see "gh help formatting"
      --tree string              Filter by tree hash
      --visibility strings       Filter based on repository visibility: {public|private|internal}
  -w, --web                      Open the search query in the web browser

INHERITED FLAGS
  --help   Show help for command

JSON FIELDS
  author, commit, committer, id, parents, repository, sha, url

EXAMPLES
  # Search commits matching set of keywords "readme" and "typo"
  $ gh search commits readme typo

  # Search commits matching phrase "bug fix"
  $ gh search commits "bug fix"

  # Search commits committed by user "monalisa"
  $ gh search commits --committer=monalisa

  # Search commits authored by users with name "Jane Doe"
  $ gh search commits --author-name="Jane Doe"

  # Search commits matching hash "8dd03144ffdc6c0d486d6b705f9c7fba871ee7c3"
  $ gh search commits --hash=8dd03144ffdc6c0d486d6b705f9c7fba871ee7c3

  # Search commits authored before February 1st, 2022
  $ gh search commits --author-date="<2022-02-01"

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "search issues": `Search for issues on GitHub.

The command supports constructing queries using the GitHub search syntax,
using the parameter and qualifier flags, or a combination of the two.

GitHub search syntax is documented at:
<https://docs.github.com/search-github/searching-on-github/searching-issues-and-pull-requests>

On supported GitHub hosts, advanced issue search syntax can be used in the
\`--search\` query. For more information about advanced issue search, see:
<https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/filtering-and-searching-issues-and-pull-requests#building-advanced-filters-for-issues>

For more information on handling search queries containing a hyphen, run \`gh search --help\`.

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh search issues [<query>] [flags]

FLAGS
      --app string             Filter by GitHub App author
      --archived               Filter based on the repository archived state {true|false}
      --assignee string        Filter by assignee
      --author string          Filter by author
      --closed date            Filter on closed at date
      --commenter user         Filter based on comments by user
      --comments number        Filter on number of comments
      --created date           Filter based on created at date
      --include-prs            Include pull requests in results
      --interactions number    Filter on number of reactions and comments
      --involves user          Filter based on involvement of user
  -q, --jq expression          Filter JSON output using a jq expression
      --json fields            Output JSON with the specified fields
      --label strings          Filter on label
      --language string        Filter based on the coding language
  -L, --limit int              Maximum number of results to fetch (default 30)
      --locked                 Filter on locked conversation status
      --match strings          Restrict search to specific field of issue: {title|body|comments}
      --mentions user          Filter based on user mentions
      --milestone title        Filter by milestone title
      --no-assignee            Filter on missing assignee
      --no-label               Filter on missing label
      --no-milestone           Filter on missing milestone
      --no-project             Filter on missing project
      --order string           Order of results returned, ignored unless '--sort' flag is specified: {asc|desc} (default "desc")
      --owner strings          Filter on repository owner
      --project owner/number   Filter on project board owner/number
      --reactions number       Filter on number of reactions
  -R, --repo strings           Filter on repository
      --sort string            Sort fetched results: {comments|created|interactions|reactions|reactions-+1|reactions--1|reactions-heart|reactions-smile|reactions-tada|reactions-thinking_face|updated} (default "best-match")
      --state string           Filter based on state: {open|closed}
      --team-mentions string   Filter based on team mentions
  -t, --template string        Format JSON output using a Go template; see "gh help formatting"
      --updated date           Filter on last updated at date
      --visibility strings     Filter based on repository visibility: {public|private|internal}
  -w, --web                    Open the search query in the web browser

INHERITED FLAGS
  --help   Show help for command

JSON FIELDS
  assignees, author, authorAssociation, body, closedAt, commentsCount, createdAt,
  id, isLocked, isPullRequest, labels, number, repository, state, title,
  updatedAt, url

EXAMPLES
  # Search issues matching set of keywords "readme" and "typo"
  $ gh search issues readme typo

  # Search issues matching phrase "broken feature"
  $ gh search issues "broken feature"

  # Search issues and pull requests in cli organization
  $ gh search issues --include-prs --owner=cli

  # Search open issues assigned to yourself
  $ gh search issues --assignee=@me --state=open

  # Search issues with numerous comments
  $ gh search issues --comments=">100"

  # Search issues without label "bug"
  $ gh search issues -- -label:bug

  # Search issues only from un-archived repositories (default is all repositories)
  $ gh search issues --owner github --archived=false

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "search prs": `Search for pull requests on GitHub.

The command supports constructing queries using the GitHub search syntax,
using the parameter and qualifier flags, or a combination of the two.

GitHub search syntax is documented at:
<https://docs.github.com/search-github/searching-on-github/searching-issues-and-pull-requests>

On supported GitHub hosts, advanced issue search syntax can be used in the
\`--search\` query. For more information about advanced issue search, see:
<https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/filtering-and-searching-issues-and-pull-requests#building-advanced-filters-for-issues>

For more information on handling search queries containing a hyphen, run \`gh search --help\`.

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh search prs [<query>] [flags]

FLAGS
      --app string              Filter by GitHub App author
      --archived                Filter based on the repository archived state {true|false}
      --assignee string         Filter by assignee
      --author string           Filter by author
  -B, --base string             Filter on base branch name
      --checks string           Filter based on status of the checks: {pending|success|failure}
      --closed date             Filter on closed at date
      --commenter user          Filter based on comments by user
      --comments number         Filter on number of comments
      --created date            Filter based on created at date
      --draft                   Filter based on draft state
  -H, --head string             Filter on head branch name
      --interactions number     Filter on number of reactions and comments
      --involves user           Filter based on involvement of user
  -q, --jq expression           Filter JSON output using a jq expression
      --json fields             Output JSON with the specified fields
      --label strings           Filter on label
      --language string         Filter based on the coding language
  -L, --limit int               Maximum number of results to fetch (default 30)
      --locked                  Filter on locked conversation status
      --match strings           Restrict search to specific field of issue: {title|body|comments}
      --mentions user           Filter based on user mentions
      --merged                  Filter based on merged state
      --merged-at date          Filter on merged at date
      --milestone title         Filter by milestone title
      --no-assignee             Filter on missing assignee
      --no-label                Filter on missing label
      --no-milestone            Filter on missing milestone
      --no-project              Filter on missing project
      --order string            Order of results returned, ignored unless '--sort' flag is specified: {asc|desc} (default "desc")
      --owner strings           Filter on repository owner
      --project owner/number    Filter on project board owner/number
      --reactions number        Filter on number of reactions
  -R, --repo strings            Filter on repository
      --review string           Filter based on review status: {none|required|approved|changes_requested}
      --review-requested user   Filter on user or team requested to review
      --reviewed-by user        Filter on user who reviewed
      --sort string             Sort fetched results: {comments|reactions|reactions-+1|reactions--1|reactions-smile|reactions-thinking_face|reactions-heart|reactions-tada|interactions|created|updated} (default "best-match")
      --state string            Filter based on state: {open|closed}
      --team-mentions string    Filter based on team mentions
  -t, --template string         Format JSON output using a Go template; see "gh help formatting"
      --updated date            Filter on last updated at date
      --visibility strings      Filter based on repository visibility: {public|private|internal}
  -w, --web                     Open the search query in the web browser

INHERITED FLAGS
  --help   Show help for command

JSON FIELDS
  assignees, author, authorAssociation, body, closedAt, commentsCount, createdAt,
  id, isDraft, isLocked, isPullRequest, labels, number, repository, state, title,
  updatedAt, url

EXAMPLES
  # Search pull requests matching set of keywords "fix" and "bug"
  $ gh search prs fix bug

  # Search draft pull requests in cli repository
  $ gh search prs --repo=cli/cli --draft

  # Search open pull requests requesting your review
  $ gh search prs --review-requested=@me --state=open

  # Search merged pull requests assigned to yourself
  $ gh search prs --assignee=@me --merged

  # Search pull requests with numerous reactions
  $ gh search prs --reactions=">100"

  # Search pull requests without label "bug"
  $ gh search prs -- -label:bug

  # Search pull requests only from un-archived repositories (default is all repositories)
  $ gh search prs --owner github --archived=false

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "search repos": `Search for repositories on GitHub.

The command supports constructing queries using the GitHub search syntax,
using the parameter and qualifier flags, or a combination of the two.

GitHub search syntax is documented at:
<https://docs.github.com/search-github/searching-on-github/searching-for-repositories>

For more information on handling search queries containing a hyphen, run \`gh search --help\`.

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh search repos [<query>] [flags]

FLAGS
      --archived                    Filter based on the repository archived state {true|false}
      --created date                Filter based on created at date
      --followers number            Filter based on number of followers
      --forks number                Filter on number of forks
      --good-first-issues number    Filter on number of issues with the 'good first issue' label
      --help-wanted-issues number   Filter on number of issues with the 'help wanted' label
      --include-forks string        Include forks in fetched repositories: {false|true|only}
  -q, --jq expression               Filter JSON output using a jq expression
      --json fields                 Output JSON with the specified fields
      --language string             Filter based on the coding language
      --license strings             Filter based on license type
  -L, --limit int                   Maximum number of repositories to fetch (default 30)
      --match strings               Restrict search to specific field of repository: {name|description|readme}
      --number-topics number        Filter on number of topics
      --order string                Order of repositories returned, ignored unless '--sort' flag is specified: {asc|desc} (default "desc")
      --owner strings               Filter on owner
      --size string                 Filter on a size range, in kilobytes
      --sort string                 Sort fetched repositories: {forks|help-wanted-issues|stars|updated} (default "best-match")
      --stars number                Filter on number of stars
  -t, --template string             Format JSON output using a Go template; see "gh help formatting"
      --topic strings               Filter on topic
      --updated date                Filter on last updated at date
      --visibility strings          Filter based on visibility: {public|private|internal}
  -w, --web                         Open the search query in the web browser

INHERITED FLAGS
  --help   Show help for command

JSON FIELDS
  createdAt, defaultBranch, description, forksCount, fullName, hasDownloads,
  hasIssues, hasPages, hasProjects, hasWiki, homepage, id, isArchived, isDisabled,
  isFork, isPrivate, language, license, name, openIssuesCount, owner, pushedAt,
  size, stargazersCount, updatedAt, url, visibility, watchersCount

EXAMPLES
  # Search repositories matching set of keywords "cli" and "shell"
  $ gh search repos cli shell

  # Search repositories matching phrase "vim plugin"
  $ gh search repos "vim plugin"

  # Search repositories public repos in the microsoft organization
  $ gh search repos --owner=microsoft --visibility=public

  # Search repositories with a set of topics
  $ gh search repos --topic=unix,terminal

  # Search repositories by coding language and number of good first issues
  $ gh search repos --language=go --good-first-issues=">=10"

  # Search repositories without topic "linux"
  $ gh search repos -- -topic:linux

  # Search repositories excluding archived repositories
  $ gh search repos --archived=false

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "secret": `Secrets can be set at the repository, or organization level for use in
GitHub Actions or Dependabot. User, organization, and repository secrets can be set for
use in GitHub Codespaces. Environment secrets can be set for use in
GitHub Actions. Run \`gh help secret set\` to learn how to get started.


USAGE
  gh secret <command> [flags]

AVAILABLE COMMANDS
  delete:        Delete secrets
  list:          List secrets
  set:           Create or update secrets

FLAGS
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "secret delete": `Delete a secret on one of the following levels:
- repository (default): available to GitHub Actions runs or Dependabot in a repository
- environment: available to GitHub Actions runs for a deployment environment in a repository
- organization: available to GitHub Actions runs, Dependabot, or Codespaces within an organization
- user: available to Codespaces for your user


USAGE
  gh secret delete <secret-name> [flags]

ALIASES
  gh secret remove

FLAGS
  -a, --app string   Delete a secret for a specific application: {actions|codespaces|dependabot}
  -e, --env string   Delete a secret for an environment
  -o, --org string   Delete a secret for an organization
  -u, --user         Delete a secret for your user

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "secret list": `List secrets on one of the following levels:
- repository (default): available to GitHub Actions runs or Dependabot in a repository
- environment: available to GitHub Actions runs for a deployment environment in a repository
- organization: available to GitHub Actions runs, Dependabot, or Codespaces within an organization
- user: available to Codespaces for your user

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh secret list [flags]

ALIASES
  gh secret ls

FLAGS
  -a, --app string        List secrets for a specific application: {actions|codespaces|dependabot}
  -e, --env string        List secrets for an environment
  -q, --jq expression     Filter JSON output using a jq expression
      --json fields       Output JSON with the specified fields
  -o, --org string        List secrets for an organization
  -t, --template string   Format JSON output using a Go template; see "gh help formatting"
  -u, --user              List a secret for your user

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

JSON FIELDS
  name, numSelectedRepos, selectedReposURL, updatedAt, visibility

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "secret set": `Set a value for a secret on one of the following levels:
- repository (default): available to GitHub Actions runs or Dependabot in a repository
- environment: available to GitHub Actions runs for a deployment environment in a repository
- organization: available to GitHub Actions runs, Dependabot, or Codespaces within an organization
- user: available to Codespaces for your user

Organization and user secrets can optionally be restricted to only be available to
specific repositories.

Secret values are locally encrypted before being sent to GitHub.


USAGE
  gh secret set <secret-name> [flags]

FLAGS
  -a, --app string           Set the application for a secret: {actions|codespaces|dependabot}
  -b, --body string          The value for the secret (reads from standard input if not specified)
  -e, --env environment      Set deployment environment secret
  -f, --env-file file        Load secret names and values from a dotenv-formatted file
      --no-repos-selected    No repositories can access the organization secret
      --no-store             Print the encrypted, base64-encoded value instead of storing it on GitHub
  -o, --org organization     Set organization secret
  -r, --repos repositories   List of repositories that can access an organization or user secret
  -u, --user                 Set a secret for your user
  -v, --visibility string    Set visibility for an organization secret: {all|private|selected} (default "private")

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

EXAMPLES
  # Paste secret value for the current repository in an interactive prompt
  $ gh secret set MYSECRET

  # Read secret value from an environment variable
  $ gh secret set MYSECRET --body "$ENV_VALUE"

  # Set secret for a specific remote repository
  $ gh secret set MYSECRET --repo origin/repo --body "$ENV_VALUE"

  # Read secret value from a file
  $ gh secret set MYSECRET < myfile.txt

  # Set secret for a deployment environment in the current repository
  $ gh secret set MYSECRET --env myenvironment

  # Set organization-level secret visible to both public and private repositories
  $ gh secret set MYSECRET --org myOrg --visibility all

  # Set organization-level secret visible to specific repositories
  $ gh secret set MYSECRET --org myOrg --repos repo1,repo2,repo3

  # Set organization-level secret visible to no repositories
  $ gh secret set MYSECRET --org myOrg --no-repos-selected

  # Set user-level secret for Codespaces
  $ gh secret set MYSECRET --user

  # Set repository-level secret for Dependabot
  $ gh secret set MYSECRET --app dependabot

  # Set multiple secrets imported from the ".env" file
  $ gh secret set -f .env

  # Set multiple secrets from stdin
  $ gh secret set -f - < myfile.txt

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "ssh-key": `Manage SSH keys registered with your GitHub account.

USAGE
  gh ssh-key <command> [flags]

AVAILABLE COMMANDS
  add:           Add an SSH key to your GitHub account
  delete:        Delete an SSH key from your GitHub account
  list:          Lists SSH keys in your GitHub account

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "ssh-key add": `Add an SSH key to your GitHub account

USAGE
  gh ssh-key add [<key-file>] [flags]

FLAGS
  -t, --title string   Title for the new key
      --type string    Type of the ssh key: {authentication|signing} (default "authentication")

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "ssh-key delete": `Delete an SSH key from your GitHub account

USAGE
  gh ssh-key delete <id> [flags]

FLAGS
  -y, --yes   Skip the confirmation prompt

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "ssh-key list": `Lists SSH keys in your GitHub account

USAGE
  gh ssh-key list [flags]

ALIASES
  gh ssh-key ls

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "status": `The status command prints information about your work on GitHub across all the repositories you're subscribed to, including:

- Assigned Issues
- Assigned Pull Requests
- Review Requests
- Mentions
- Repository Activity (new issues/pull requests, comments)


USAGE
  gh status [flags]

FLAGS
  -e, --exclude strings   Comma separated list of repos to exclude in owner/name format
  -o, --org string        Report status within an organization

INHERITED FLAGS
  --help   Show help for command

EXAMPLES
  $ gh status -e cli/cli -e cli/go-gh # Exclude multiple repositories
  $ gh status -o cli # Limit results to a single organization

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "variable": `Variables can be set at the repository, environment or organization level for use in
GitHub Actions or Dependabot. Run \`gh help variable set\` to learn how to get started.


USAGE
  gh variable <command> [flags]

AVAILABLE COMMANDS
  delete:        Delete variables
  get:           Get variables
  list:          List variables
  set:           Create or update variables

FLAGS
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

INHERITED FLAGS
  --help   Show help for command

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "variable delete": `Delete a variable on one of the following levels:
- repository (default): available to GitHub Actions runs or Dependabot in a repository
- environment: available to GitHub Actions runs for a deployment environment in a repository
- organization: available to GitHub Actions runs or Dependabot within an organization


USAGE
  gh variable delete <variable-name> [flags]

ALIASES
  gh variable remove

FLAGS
  -e, --env string   Delete a variable for an environment
  -o, --org string   Delete a variable for an organization

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "variable get": `Get a variable on one of the following levels:
- repository (default): available to GitHub Actions runs or Dependabot in a repository
- environment: available to GitHub Actions runs for a deployment environment in a repository
- organization: available to GitHub Actions runs or Dependabot within an organization

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh variable get <variable-name> [flags]

FLAGS
  -e, --env string        Get a variable for an environment
  -q, --jq expression     Filter JSON output using a jq expression
      --json fields       Output JSON with the specified fields
  -o, --org string        Get a variable for an organization
  -t, --template string   Format JSON output using a Go template; see "gh help formatting"

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

JSON FIELDS
  createdAt, name, numSelectedRepos, selectedReposURL, updatedAt, value,
  visibility

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "variable list": `List variables on one of the following levels:
- repository (default): available to GitHub Actions runs or Dependabot in a repository
- environment: available to GitHub Actions runs for a deployment environment in a repository
- organization: available to GitHub Actions runs or Dependabot within an organization

For more information about output formatting flags, see \`gh help formatting\`.

USAGE
  gh variable list [flags]

ALIASES
  gh variable ls

FLAGS
  -e, --env string        List variables for an environment
  -q, --jq expression     Filter JSON output using a jq expression
      --json fields       Output JSON with the specified fields
  -o, --org string        List variables for an organization
  -t, --template string   Format JSON output using a Go template; see "gh help formatting"

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

JSON FIELDS
  createdAt, name, numSelectedRepos, selectedReposURL, updatedAt, value,
  visibility

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
    "variable set": `Set a value for a variable on one of the following levels:
- repository (default): available to GitHub Actions runs or Dependabot in a repository
- environment: available to GitHub Actions runs for a deployment environment in a repository
- organization: available to GitHub Actions runs or Dependabot within an organization

Organization variable can optionally be restricted to only be available to
specific repositories.


USAGE
  gh variable set <variable-name> [flags]

FLAGS
  -b, --body string          The value for the variable (reads from standard input if not specified)
  -e, --env environment      Set deployment environment variable
  -f, --env-file file        Load variable names and values from a dotenv-formatted file
  -o, --org organization     Set organization variable
  -r, --repos repositories   List of repositories that can access an organization variable
  -v, --visibility string    Set visibility for an organization variable: {all|private|selected} (default "private")

INHERITED FLAGS
      --help                     Show help for command
  -R, --repo [HOST/]OWNER/REPO   Select another repository using the [HOST/]OWNER/REPO format

EXAMPLES
  # Add variable value for the current repository in an interactive prompt
  $ gh variable set MYVARIABLE

  # Read variable value from an environment variable
  $ gh variable set MYVARIABLE --body "$ENV_VALUE"

  # Read variable value from a file
  $ gh variable set MYVARIABLE < myfile.txt

  # Set variable for a deployment environment in the current repository
  $ gh variable set MYVARIABLE --env myenvironment

  # Set organization-level variable visible to both public and private repositories
  $ gh variable set MYVARIABLE --org myOrg --visibility all

  # Set organization-level variable visible to specific repositories
  $ gh variable set MYVARIABLE --org myOrg --repos repo1,repo2,repo3

  # Set multiple variables imported from the ".env" file
  $ gh variable set -f .env

LEARN MORE
  Use \`gh <command> <subcommand> --help\` for more information about a command.
  Read the manual at https://cli.github.com/manual
  Learn about exit codes using \`gh help exit-codes\`
  Learn about accessibility experiences using \`gh help accessibility\``,
  };
  root.Usage = { GIT, CODE, ABOUT, ALL, GUIDES, TOPICS, GH };
})(typeof window === 'undefined' ? globalThis : window);
