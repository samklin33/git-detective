# 消失的雜訊

**[直接開始玩](https://samklin33.github.io/git-detective/)**

在瀏覽器裡玩的單機 git 偵探遊戲。十五關，從第一個 commit 一路到 submodule。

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

順序參考 [Pro Git](https://git-scm.com/book)。關卡沒有上鎖，會的可以跳過。
「四十個嫌疑人」破案後可以換一個兇手再玩，兇手的位置和手法都會變。

## 怎麼玩

打開上面的連結就能玩。想離線玩，就把 repo 下載下來，用瀏覽器打開 `index.html`，不用安裝（離線時改用系統字型）。
終端機是模擬的，不會動到你的電腦。進度存在瀏覽器裡。

## 模擬的範圍

沙盒算出的 commit SHA 和真 git 相同。測試會用真的 git 和 Python 建出同一份歷史，
執行同一串指令，再逐字比對輸出和 exit code（比對時用 git 2.43）。

每個指令只支援常用的選項。遇到不支援的，會以「【沙盒】」開頭說明，不會假裝是 git 的錯誤訊息。
和真 git 不同的地方：

- 沒有文字編輯器可以寫 commit 訊息，要用 `git commit -m`。改檔案用 `edit <檔案>`。
- 時間不是真的。每個指令固定走一分鐘，所以重播同一串指令會得到同樣的 commit 編號。
- `rebase -i` 只支援 pick、squash、fixup、drop 和調整順序，清單的說明改寫成中文。
- `git <指令> --help` 印的是官方用法摘要（真 git 的 `-h`）、沙盒支援的寫法和手冊連結，不是整本手冊。
- `python3` 只跑得動 `check.py` 和 `report.py`。

## 測試

需要 Node.js 22、git、Python 3，沒有其他相依套件。

```bash
npm test
```

## 檔案

| 檔案 | 內容 |
|---|---|
| `src/git.js` | git 的底層：物件、diff、三方合併、repo 狀態 |
| `src/graph.js` | `git log --graph` 的畫線 |
| `src/commands.js` | 各個 git 指令 |
| `src/help.js` | `git <指令> --help` 的官方用法原文（取自 git 2.43，GPL-2.0），以及沙盒支援的寫法 |
| `src/shell.js` | 路徑、檔案、管線，以及跑 `check.py` 的迷你 Python |
| `src/story.js` | 三個虛構 repo 的歷史 |
| `src/levels.js` | 十五關的文字、提示、判定 |
| `src/ui.js` | 畫面、編輯器、旁白、存檔 |

加關卡從 `src/levels.js` 的 `LEVELS` 開始，場景圖在 `src/ui.js`。
改動歷史會讓 commit 編號改變，舊存檔就接不起來；`FIRST_VERSION` 是處理這件事的例子。
