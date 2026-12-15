---
title: 共通スキーマ
description: API 全体で使う安定したレスポンスのエンベロープと識別子の規則。
---

## 現在のリソースのレスポンス

直接のリソースルートは、`?server=<slug>` がなければ現在の `intl` カタログを使います。コレクションの索引は通常エンティティ ID をキーにしたオブジェクトで、値はリソースが定める DTO の形を保ちます。リソースは形の異なる索引、エンティティ、ビュー、リレーションを公開できます。カタログのページに実際の楽曲のレスポンスと、利用側が使うフィールドの意味があります。

## エラー

```json
{
  "error": {
    "code": "stable_machine_code",
    "message": "Human-readable diagnostic",
    "requestId": "optional-request-correlation-id"
  }
}
```

分岐に使う値は `code` です。`message` はわかりやすさのために変わることがあります。`requestId` は任意で、あればサポートへの報告に含めてください。

## GET /api/v1/catalog

一覧には index の URL、詳細には entity の URL テンプレートを使います。views と relations は利用できる名前の一覧です。単独のドキュメントには entity がない場合があります。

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

## カタログのバッチ

```json
{
  "items": { "entity-key-from-index": {} },
  "missing": ["entity-key-not-present"]
}
```

`items` の値はリソースが定めるエンティティの形を保ち、API は共通の `id` や `title` フィールドを加えません。どちらのマップもサービスが返す ID を使います。見つからないキーは `missing` に入ります。

## コミュニティのページ分割

コミュニティの一覧レスポンスは `nextCursor: string | null` を使います。`nextCursor` が `null` ならページは終わりです。各カーソルは変更せずに送り返してください。

## タイムスタンプとメディア

コミュニティのタイムスタンプは Unix エポックからのミリ秒です。カタログやプロバイダーのタイムスタンプは元の DTO の契約に従い、数値の場合もプロバイダーの地域別の値の場合もあります。メディアのフィールドには、準備済みかつ許可済みのオブジェクトがある場合に `mediaType`、`size`、`width`、`height`、URL が含まれます。`null` の値は保持してください。元データが現在その値を提供していないことを示します。
