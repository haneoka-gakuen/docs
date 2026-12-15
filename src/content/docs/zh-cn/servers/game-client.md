---
title: 游戏文件
description: 查卡牌、乐曲和数值可以直接用数据目录。需要原始游戏表时，再从文件列表里选择。
---

查卡牌、乐曲和数值可以直接用数据目录。需要原始游戏表时，再从文件列表里选择。

```http
GET /api/v1/catalog
GET /game-client/{server}/manifest.json
GET /game-client/{server}/master/{filename}
GET /game-client/{server}/asset/{platform}/{filename}
```

游戏数据版本在 `master.systemVersion`。文件名从 `master.tables` 读取，平台从 `addressables.platform` 读取。各区服提供的文件可能不同。

```js
const base = new URL("https://haneoka.org/game-client/intl/");
const response = await fetch(new URL("manifest.json", base));
if (!response.ok) throw new Error("HTTP " + response.status);
const { master } = await response.json();
console.log(master.systemVersion);
for (const table of master.tables) console.log(table.file, table.bytes);
```
