---
title: Shared schemas
description: Stable response envelopes and identifier rules used across the API.
---

## Current resource responses

Direct resource routes use the current `intl` catalog unless `?server=<slug>` is present. Collection indexes are usually objects keyed by entity ID, and values retain their resource-defined DTO shape. A resource can expose an index, entity, view, and relation with different shapes. The catalog page includes a real song response and the field meanings used by consumers.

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

`code` is the value to branch on. `message` can change for clarity. `requestId` is optional and should be included in support reports when present.

## GET /api/v1/catalog

Use the index URL for a list. The entity URL is a template for one item. Views and relations are lists of names. A document can omit the entity template.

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

The `items` values retain the resource-defined entity shape; the API does not impose a universal `id` or `title` field. Both maps use IDs supplied by the service. Missing keys appear in `missing`.

## Community pagination

Community list responses use `nextCursor: string | null`. When `nextCursor` is `null`, the page is complete. Send each cursor back unchanged.

## Timestamps and media

Community timestamps are Unix epoch milliseconds. Catalog/provider timestamps follow their source DTO contract and may be numbers or localized provider values. Media fields include `mediaType`, `size`, `width`, `height`, and URLs where a ready/allowed object exists. Preserve `null` values; they mean the source does not currently provide that property.
