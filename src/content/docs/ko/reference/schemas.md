---
title: 공통 스키마
description: API 전체에서 쓰는 안정된 응답 엔벌로프와 식별자 규칙.
---

## 현재 리소스 응답

직접 리소스 라우트는 `?server=<slug>`가 없으면 현재 `intl` 카탈로그를 씁니다. 컬렉션 색인은 보통 엔티티 ID를 키로 하는 객체이며, 값은 리소스가 정한 DTO 형태를 유지합니다. 리소스는 형태가 다른 색인, 엔티티, 뷰, 관계를 노출할 수 있습니다. 카탈로그 페이지에 실제 곡 응답과 사용하는 쪽이 쓰는 필드 의미가 있습니다.

## 오류

```json
{
  "error": {
    "code": "stable_machine_code",
    "message": "Human-readable diagnostic",
    "requestId": "optional-request-correlation-id"
  }
}
```

분기에 쓸 값은 `code`입니다. `message`는 명확성을 위해 바뀔 수 있습니다. `requestId`는 선택이며, 있으면 지원 요청에 포함하세요.

## GET /api/v1/catalog

목록은 index 주소를, 한 항목은 entity 주소 형식을 사용하세요. views와 relations는 지원하는 이름의 목록입니다. 단일 문서에는 entity가 없을 수 있습니다.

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

## 카탈로그 배치

```json
{
  "items": { "entity-key-from-index": {} },
  "missing": ["entity-key-not-present"]
}
```

`items` 값은 리소스가 정한 엔티티 형태를 유지하며, API는 공통 `id`나 `title` 필드를 더하지 않습니다. 두 맵 모두 서비스가 제공한 ID를 씁니다. 없는 키는 `missing`에 나옵니다.

## 커뮤니티 페이지 나누기

커뮤니티 목록 응답은 `nextCursor: string | null`을 씁니다. `nextCursor`가 `null`이면 페이지가 끝난 것입니다. 각 커서는 그대로 다시 보내세요.

## 타임스탬프와 미디어

커뮤니티 타임스탬프는 Unix 기원 이후 밀리초입니다. 카탈로그·프로바이더 타임스탬프는 원래 DTO 계약을 따르며 숫자일 수도, 프로바이더의 지역별 값일 수도 있습니다. 미디어 필드에는 준비되고 허용된 객체가 있을 때 `mediaType`, `size`, `width`, `height`, URL이 들어 있습니다. `null` 값은 보존하세요. 원본이 현재 그 속성을 제공하지 않는다는 뜻입니다.
