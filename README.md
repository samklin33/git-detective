# 消失的雜訊

在瀏覽器裡玩的單機 git 偵探遊戲。用 git 指令查案，順便學會兩件事：

- **空的證物箱**：submodule 是什麼，為什麼 clone 完是空的，什麼時候才該用它
- **四十個嫌疑人**：用 `git bisect` 在 40 個 commit 裡找出弄壞程式的那一個

破案後可以換一個兇手再玩，兇手的位置和手法都會變。

## 怎麼玩

用瀏覽器打開 `index.html` 就行，不用安裝，也不用連線（離線時改用系統字型）。
終端機是模擬的，不會動到你的電腦。進度存在瀏覽器裡。

## 模擬的範圍

沙盒算出的 commit SHA 和真 git 相同。測試會用真的 git 和 Python 建出同一份歷史，
執行同一串指令，再逐字比對輸出和 exit code（比對時用 git 2.43）。

沙盒裡不能編輯檔案，所以沒有 `add`、`commit`、`push`、`merge` 這類指令。
遇到不支援的指令，會以「【沙盒】」開頭說明，不會假裝是 git 的錯誤訊息。

## 測試

需要 Node.js 22、git、Python 3，沒有其他相依套件。

```bash
npm test
```

## 檔案

| 檔案 | 內容 |
|---|---|
| `src/git.js` | git 物件、diff 和各個 git 指令 |
| `src/shell.js` | 路徑、檔案、管線，以及跑 `check.py` 的迷你 Python |
| `src/story.js` | 兩個 repo 的歷史、兇手、關卡文字與提示 |
| `src/ui.js` | 畫面、旁白、存檔 |

加關卡從 `src/story.js` 的 `LEVELS` 開始。還沒做的兩關：`git worktree` 和 `git log -S`。
