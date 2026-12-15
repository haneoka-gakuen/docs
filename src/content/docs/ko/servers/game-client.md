---
title: 게임 파일
description: 카드, 곡, 능력치 조회에는 카탈로그를 사용하세요. 원본 게임 테이블이 필요하다면 파일 목록을 확인하세요.
---

카드, 곡, 능력치 조회에는 카탈로그를 사용하세요. 원본 게임 테이블이 필요하다면 파일 목록을 확인하세요.

```http
GET /api/v1/catalog
GET /game-client/{server}/manifest.json
GET /game-client/{server}/master/{filename}
GET /game-client/{server}/asset/{platform}/{filename}
```

게임 데이터 버전은 `master.systemVersion`입니다. 파일 이름은 `master.tables`에서, 플랫폼은 `addressables.platform`에서 확인하세요. 서버마다 제공되는 파일이 다를 수 있습니다.

```js
const base = new URL("https://haneoka.org/game-client/intl/");
const response = await fetch(new URL("manifest.json", base));
if (!response.ok) throw new Error("HTTP " + response.status);
const { master } = await response.json();
console.log(master.systemVersion);
for (const table of master.tables) console.log(table.file, table.bytes);
```
