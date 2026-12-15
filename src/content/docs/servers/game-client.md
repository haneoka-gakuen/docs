---
title: Game files
description: The game catalog is enough for looking up cards, songs and statistics. Use the file list only when you need the original game tables.
---

The game catalog is enough for looking up cards, songs and statistics. Use the file list only when you need the original game tables.

```http
GET /api/v1/catalog
GET /game-client/{server}/manifest.json
GET /game-client/{server}/master/{filename}
GET /game-client/{server}/asset/{platform}/{filename}
```

Read `master.systemVersion` for the game's data version. Take file names from `master.tables` and the platform from `addressables.platform`. A server may not offer every file.

```js
const base = new URL("https://haneoka.org/game-client/intl/");
const response = await fetch(new URL("manifest.json", base));
if (!response.ok) throw new Error("HTTP " + response.status);
const { master } = await response.json();
console.log(master.systemVersion);
for (const table of master.tables) console.log(table.file, table.bytes);
```
