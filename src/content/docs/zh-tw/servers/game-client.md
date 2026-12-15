---
title: 遊戲檔案
description: 查詢卡片、樂曲及數值可直接使用資料目錄。需要遊戲原始資料表時，再從檔案清單中選擇。
---

查詢卡片、樂曲及數值可直接使用資料目錄。需要遊戲原始資料表時，再從檔案清單中選擇。

```http
GET /api/v1/catalog
GET /game-client/{server}/manifest.json
GET /game-client/{server}/master/{filename}
GET /game-client/{server}/asset/{platform}/{filename}
```

遊戲資料版本見 `master.systemVersion`。檔名請從 `master.tables` 讀取，平台請從 `addressables.platform` 讀取。各伺服器提供的檔案可能不同。

```js
const base = new URL("https://haneoka.org/game-client/intl/");
const response = await fetch(new URL("manifest.json", base));
if (!response.ok) throw new Error("HTTP " + response.status);
const { master } = await response.json();
console.log(master.systemVersion);
for (const table of master.tables) console.log(table.file, table.bytes);
```
