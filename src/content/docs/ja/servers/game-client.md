---
title: ゲームファイル
description: カードや楽曲、数値の検索にはデータ一覧を使います。元のゲームテーブルが必要な場合に限り、ファイル一覧を参照してください。
---

カードや楽曲、数値の検索にはデータ一覧を使います。元のゲームテーブルが必要な場合に限り、ファイル一覧を参照してください。

```http
GET /api/v1/catalog
GET /game-client/{server}/manifest.json
GET /game-client/{server}/master/{filename}
GET /game-client/{server}/asset/{platform}/{filename}
```

ゲームのデータバージョンは `master.systemVersion` です。ファイル名は `master.tables`、プラットフォームは `addressables.platform` で確認できます。取得できるファイルはサーバーによって異なります。

```js
const base = new URL("https://haneoka.org/game-client/intl/");
const response = await fetch(new URL("manifest.json", base));
if (!response.ok) throw new Error("HTTP " + response.status);
const { master } = await response.json();
console.log(master.systemVersion);
for (const table of master.tables) console.log(table.file, table.bytes);
```
