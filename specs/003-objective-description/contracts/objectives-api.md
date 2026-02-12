# API Contract Changes: Objectives

**Feature**: `003-objective-description`
**Date**: 2026-02-12

## Modified Endpoints

All existing Objective endpoints are modified to support the new optional `description` field. No new endpoints are added.

---

### POST /api/objectives

Creates a new objective. Now accepts an optional `description` field.

**Request Body**:
```json
{
  "title": "Reduzir custos de infraestrutura em 20%",
  "pillar": "COST_REDUCTION",
  "description": "Focar na migração de serviços on-premise para cloud computing, priorizando os de maior custo operacional."
}
```

| Field       | Type   | Required | Constraints          |
|-------------|--------|----------|----------------------|
| title       | string | Yes      | 1-200 chars          |
| pillar      | string | Yes      | COST_REDUCTION, INNOVATION, PEOPLE_CARE |
| description | string | No       | 0-1000 chars         |

**Response 201**:
```json
{
  "id": "665a1b2c3d4e5f6a7b8c9d0e",
  "title": "Reduzir custos de infraestrutura em 20%",
  "pillar": "COST_REDUCTION",
  "description": "Focar na migração de serviços on-premise para cloud computing, priorizando os de maior custo operacional.",
  "createdAt": "2026-02-12T10:00:00.000Z",
  "updatedAt": "2026-02-12T10:00:00.000Z"
}
```

**Response 400** (description too long):
```json
{
  "error": "ValidationError",
  "message": "Dados inválidos no objetivo.",
  "details": [
    { "field": "description", "message": "Descrição não pode exceder 1000 caracteres." }
  ]
}
```

---

### PUT /api/objectives/:id

Updates an existing objective. Now accepts an optional `description` field.

**Request Body** (partial update supported):
```json
{
  "description": "Nova descrição atualizada."
}
```

| Field       | Type   | Required | Notes                                  |
|-------------|--------|----------|----------------------------------------|
| title       | string | No       | Keeps existing if not provided         |
| pillar      | string | No       | Keeps existing if not provided         |
| description | string | No       | Set to empty string or null to remove  |

**Response 200**: Same shape as POST response with updated fields.

**Removing description**:
```json
{
  "description": ""
}
```
Results in `description` being stored as `null`/`undefined` (not returned or returned as `null`).

---

### GET /api/objectives

List objectives. Response now includes `description` when present.

**Response 200**:
```json
{
  "data": [
    {
      "id": "665a1b2c3d4e5f6a7b8c9d0e",
      "title": "Reduzir custos de infraestrutura em 20%",
      "pillar": "COST_REDUCTION",
      "description": "Focar na migração...",
      "createdAt": "2026-02-12T10:00:00.000Z",
      "updatedAt": "2026-02-12T10:00:00.000Z"
    },
    {
      "id": "665a1b2c3d4e5f6a7b8c9d0f",
      "title": "Outro objetivo",
      "pillar": "INNOVATION",
      "createdAt": "2026-02-12T11:00:00.000Z",
      "updatedAt": "2026-02-12T11:00:00.000Z"
    }
  ],
  "total": 2
}
```

Note: Objectives without description will not have the `description` field in the response (or will have it as `null`).

---

### GET /api/objectives/:id

Get objective detail with computed progress. Response now includes `description`.

**Response 200**:
```json
{
  "id": "665a1b2c3d4e5f6a7b8c9d0e",
  "title": "Reduzir custos de infraestrutura em 20%",
  "pillar": "COST_REDUCTION",
  "description": "Focar na migração de serviços on-premise para cloud computing.",
  "keyResults": [...],
  "progress": 40,
  "createdAt": "2026-02-12T10:00:00.000Z",
  "updatedAt": "2026-02-12T10:00:00.000Z"
}
```

---

### DELETE /api/objectives/:id

No changes. Description is deleted along with the objective.
