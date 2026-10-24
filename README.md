# This is Leo.

Astro 靜態個人網站：VHS 首頁、Side B 錄影帶收藏架，以及獨立的文章閱讀頁。

這個資料夾就是網站 repo 的範圍，只包含網站程式、文章、首頁文案和圖片。本機編輯器是另外的應用程式，不包含在此 repo 內，網站也不需要編輯器就能獨立建置。

## 網站開發與建置

使用 Node.js 24 LTS（最低版本限制見 package.json）。

```sh
npm ci
npm run dev
```

開啟 http://localhost:4321。本機預覽會包含草稿；修改內容後會自動更新。

```sh
npm run check
npm run build
npm test
```

`dist/` 是完整靜態網站，可部署到 GitHub Pages 等靜態主機。正式建置只包含 `status: published` 的文章，文章正文與目錄都已在 HTML 中，閱讀不依賴 JavaScript。`npm run preview` 可檢視建置結果。

## 專案內容

| 位置 | 用途 |
| --- | --- |
| `content/posts/*.mdoc` | 每篇文章一個 Markdoc 檔案，含文章欄位與正文 |
| `content/site/homepage.json` | 首頁與收藏架文案 |
| `public/uploads/` | 文章及封面圖片 |
| `public/assets/` | 網站視覺素材 |
| `src/pages/` | 首頁、文章頁、404 與舊網址轉址 |
| `src/components/` | 共用錄影帶、文章卡與內容圖片 |
| `src/scripts/` | 收藏篩選、VHS 動畫、閱讀進度 |
| `tests/` | 靜態內容、草稿排除與輸出邊界檢查 |

文章路徑為 `/articles/<slug>/`。舊的 `article.html?post=<slug>` 連結會轉向新頁面。收藏入口為 `/#library`，分類例如 `/#library/camera`。

## 內容編寫

文章欄位為 `title`、`number`、`channel`、`subtitle`、`excerpt`、`date`、`status`、`demo`、`cover`、`coverAlt`；網址由檔名決定。二級標題（`##`）會自動形成文章目錄。

- `channel`：`code`、`camera` 或 `drums`。
- `status`：`draft` 或 `published`，新文章預設草稿。
- `demo: true`：顯示示範標記並加上 `noindex`。目前六篇文章都是示範內容。
- 正文支援段落、標題、清單、引言、連結、程式碼與圖片。
- `date` 是文章日期，沒有自動排程發佈功能。

草稿不會輸出到 `dist/`，但文章來源檔仍在 `content/posts/`；若將來源 repo 公開，來源中的草稿也會公開。

## 部署路徑

預設支援根目錄部署。GitHub 專案 Pages 可設定：

```sh
SITE_URL=https://your-name.github.io BASE_PATH=/your-repo/ npm run build
BASE_PATH=/your-repo/ npm test
```

自訂網域通常維持 `BASE_PATH=/`。不設定 `SITE_URL` 時，不會輸出猜測的 canonical 網址。

## 本機編輯環境

同層的 `../this-is-leo-studio/` 是獨立本機工作區，提供 Docker 啟動、停止與網站建置捷徑。完整操作方式在該資料夾的 README。只將目前這個 `this-is-leo-website/` 資料夾放上網站 repo。
