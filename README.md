# 消失的雜訊

**[直接開始玩](https://samklin33.github.io/git-detective/)**

在瀏覽器裡玩的單機 git 偵探遊戲。二十六關，從第一個 commit 一路到 submodule，再到版本控制的習慣，以及用 issue 和 PR 和別人一起改。

| 章 | 關卡 | 練什麼 |
|---|---|---|
| 一、記錄 | 第一天上班 | `status`、`add`、`commit` |
| | 不該進來的檔案 | `.gitignore`，把加錯的檔案拿出來 |
| | 東門幾點關 | `log`、`show`、`diff` |
| | 三種反悔 | `restore`、`commit --amend`、`revert` 各用在什麼時候 |
| 二、分頭行動 | 西門蓋不蓋 | `branch`、`switch`、`merge` |
| | 兩個版本的規則 | 解決 merge conflict |
| | 推不上去 | `fetch`、`pull`、`push`，推送被拒絕時怎麼辦 |
| | 做到一半被叫走 | `stash` |
| 三、查案 | 消失的那一行 | `log -S`，找出已經不在檔案裡的東西 |
| | 兩個現場 | `worktree`，同時打開兩個版本 |
| | 四十個嫌疑人 | `bisect`，在 40 個 commit 裡找出弄壞程式的那一個 |
| 四、收拾善後 | 消失的報告 | `reset`，以及用 `reflog` 救回 commit |
| | 交出去之前 | `cherry-pick`、`rebase -i` |
| | 空的證物箱 | submodule 是什麼，為什麼 clone 完是空的 |
| | 真正的修好 | 改 submodule、推送、更新主專案的指標 |
| 五、三個月後的你 | 一次只做一件事 | 怎麼切 commit，`add -p`、`revert` |
| | 為什麼有這一行 | commit 訊息寫原因，`blame` |
| | 每一步都能跑 | 每個 commit 都是好的，`bisect skip` |
| | 放了三週的 branch | 每週合併和最後一次合併差在哪裡 |
| | 這個數字是哪一版算的 | 結果追溯到版本，`tag`，在舊版本上修正 |
| 六、和別人一起改 | 把問題說清楚 | `gh issue create`、`list`、`view` |
| | 第一個 PR | `gh pr create`，連到 issue |
| | 太大的 PR | 拆成小的再送 |
| | 換你審查 | `gh pr checkout`、`diff`、`review` |
| | 檢查沒過 | `gh pr checks`、`gh run view`、`gh pr merge` |
| | 專案交給你 | 從 issue 到合併，再回頭查自己的歷史 |

前四章的順序參考 [Pro Git](https://git-scm.com/book)。第五章每一關都先讓你照自己的意思做，
再快轉三個月，用自己留下的歷史解決問題，結局會隨你的做法不同。關卡沒有上鎖，會的可以跳過。
「四十個嫌疑人」破案後可以換一個兇手再玩，兇手的位置和手法都會變。

## 怎麼玩

打開上面的連結就能玩。想離線玩，就把 repo 下載下來，用瀏覽器打開 `index.html`，不用安裝（離線時改用系統字型）。
終端機是模擬的，不會動到你的電腦。進度存在瀏覽器裡。

## 模擬的範圍

沙盒算出的 commit SHA 和真 git 相同。測試會用真的 git 和 Python 建出同一份歷史，
執行同一串指令，再逐字比對輸出和 exit code（比對時用 git 2.43）。

每個指令只支援常用的選項。遇到不支援的，會以「【沙盒】」開頭說明，不會假裝是 git 的錯誤訊息。
和真 git 不同的地方：

- commit 訊息和改檔案都用網頁上的編輯器，不是 vim。改檔案的指令是 `edit <檔案>`。
- 時間不是真的。每個指令固定走一分鐘，所以重播同一串指令會得到同樣的 commit 編號。
- `rebase -i` 只支援 pick、squash、fixup、drop 和調整順序，清單的說明改寫成中文。
- `add -p` 不能用 g、/ 和 e。
- `git <指令> --help` 印的是官方用法摘要（真 git 的 `-h`）、沙盒支援的寫法和手冊連結，不是整本手冊。
  `git help -a` 列出的指令都查得到；沒有 `-h` 摘要的，只有官方的一句說明和手冊連結。
- 查得到用法，不代表能執行。41 個指令能執行，其他的會直接說這裡不能執行。
- `python3` 是迷你的直譯器，只夠跑 repo 裡的小程式，不能寫檔案，也沒有 `sys` 以外的模組。

### GitHub 和 gh

第六章的 GitHub 是模擬的，不連網、不登入，不會碰到你的帳號。`gh <指令> --help` 是 gh 2.89.0 的官方原文。
執行時的輸出是照 gh 的原始碼寫的，排版有簡化，**沒有和真的 GitHub 比對過**。
真的 gh 有互動選單，這裡沒有，要自己寫出選項。自動檢查只有一個，跑的是 repo 裡的 `test.py`。

## 測試

需要 Node.js 22、git 2.43、Python 3，沒有其他相依套件。

```bash
npm test
```

## 檔案

| 檔案 | 內容 |
|---|---|
| `src/git.js` | git 的底層：物件、diff、三方合併、repo 狀態 |
| `src/graph.js` | `git log --graph` 的畫線 |
| `src/commands.js` | 各個 git 指令 |
| `src/look.js` | 只看不改的指令，例如 `log`、`show`、`blame`、`describe` |
| `src/add-patch.js` | `git add -p` |
| `src/usage.js` | git 和 gh 的官方用法原文，由 `tools/build-usage.js` 產生 |
| `src/help.js` | `git <指令> --help`，以及沙盒支援的寫法 |
| `src/python.js` | 迷你 Python |
| `src/gh.js` | 模擬的 GitHub 和 `gh` 指令 |
| `src/shell.js` | 路徑、檔案、管線 |
| `src/story.js`、`src/story-later.js` | 虛構 repo 的歷史 |
| `src/levels.js` | 前四章的文字、提示、判定 |
| `src/levels-later.js` | 第五章 |
| `src/levels-github.js` | 第六章 |
| `src/ui.js` | 畫面、編輯器、旁白、存檔 |

加關卡從 `src/levels.js` 的 `LEVELS` 開始，場景圖在 `src/ui.js`。
改動歷史會讓 commit 編號改變，舊存檔就接不起來；`FIRST_VERSION` 是處理這件事的例子。
別人的動作（留言、審查、快轉三個月）寫在關卡的 `step`，玩家每做完一步就會執行一次。

## 授權

`src/usage.js` 裡的用法文字來自 git（GPL-2.0）和 GitHub CLI（MIT，全文在 `licenses/github-cli.txt`）。
