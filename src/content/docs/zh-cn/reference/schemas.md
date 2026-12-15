---
title: 共享 schemas
description: API 使用的稳定响应 envelope 和标识符规则。
---

## 当前 resource 响应

直接 resource 路由默认使用当前 `intl` catalog；添加 `?server=<slug>` 后选择指定 server。Collection index 通常是以 entity ID 为键的 object，值保留 resource 自己的 DTO shape。同一 resource 的 index、entity、view 和 relation 可以有不同 shape。Catalog 页面提供真实的歌曲响应和调用方需要的字段语义。

## Error

```json
{
  "error": {
    "code": "stable_machine_code",
    "message": "Human-readable diagnostic",
    "requestId": "optional-request-correlation-id"
  }
}
```

`code` 是用于分支处理的值。`message` 可能为了清晰度而改变。`requestId` 是可选的，存在时应包含在支持报告中。

## GET /api/v1/catalog

用 index 读取列表，用 entity 指定的地址模板读取单条数据。views 和 relations 列出可用名称。单个文档可能没有 entity。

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

## Catalog batch

```json
{
  "items": { "entity-key-from-index": {} },
  "missing": ["entity-key-not-present"]
}
```

`items` 的值保留 resource 定义的 entity shape；API 不会强制所有资源都有通用的 `id` 或 `title` 字段。两个 map 都使用服务提供的 ID。缺失的键会出现在 `missing` 中。

## Community pagination

社区列表响应使用 `nextCursor: string | null`。当 `nextCursor` 为 `null` 时，该页已完成。请将每个游标原样发送回去。

## Timestamps and media

社区时间戳是 Unix epoch milliseconds。Catalog/provider 时间戳遵循来源 DTO 合约，可能是数字或本地化 provider 值。Media 字段包括 `mediaType`、`size`、`width`、`height`，以及在对象就绪/获准时存在的 URL。请保留 `null` 值；它们表示来源当前没有提供该属性。
