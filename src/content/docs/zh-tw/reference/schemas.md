---
title: 共用結構描述
description: 整個 API 共用的穩定回應封裝與識別碼規則。
---

## 目前資源的回應

直接資源路由在沒有 `?server=<slug>` 時使用目前的 `intl` 目錄。集合索引通常是以實體 ID 為鍵的物件，值保留資源定義的 DTO 形態。一個資源可以公開形態各異的索引、實體、檢視與關聯。目錄頁面有實際的歌曲回應，以及使用端會用到的欄位語意。

## 錯誤

```json
{
  "error": {
    "code": "stable_machine_code",
    "message": "Human-readable diagnostic",
    "requestId": "optional-request-correlation-id"
  }
}
```

用來分支判斷的是 `code`。`message` 可能為了更清楚而改變。`requestId` 為選用，若有請附在支援回報中。

## GET /api/v1/catalog

使用 index 讀取列表，以 entity 指定的網址範本查詢單筆資料。views 和 relations 列出可用的名稱。單一文件可能沒有 entity。

```json
{
  "server": "intl",
  "resources": {
    "songs": {
      "kind": "collection",
      "count": 84,
      "index": "/api/v1/songs",
      "entity": "/api/v1/songs/{id}",
      "views": [],
      "relations": ["band"]
    }
  }
}
```

## GET /api/v1/songs?limit=1

```json
{
  "items": [{ "id": "100001", "value": { "musicId": 100001 } }],
  "total": 84,
  "limit": 1,
  "nextCursor": "…"
}
```

## 目錄批次

```json
{
  "items": { "entity-key-from-index": {} },
  "missing": ["entity-key-not-present"]
}
```

`items` 的值保留資源定義的實體形態，API 不會加上通用的 `id` 或 `title` 欄位。兩個對應表都使用服務提供的 ID。找不到的鍵會列在 `missing`。

## 社群分頁

社群列表回應使用 `nextCursor: string | null`。`nextCursor` 為 `null` 時代表分頁結束。每個游標都請原樣送回。

## 時間戳與媒體

社群時間戳是 Unix 紀元起算的毫秒。目錄與供應者的時間戳依循各自來源 DTO 的契約，可能是數字，也可能是供應者的地區化值。媒體欄位在物件已就緒且允許時含有 `mediaType`、`size`、`width`、`height` 與 URL。請保留 `null` 值，它表示來源目前沒有提供該屬性。
