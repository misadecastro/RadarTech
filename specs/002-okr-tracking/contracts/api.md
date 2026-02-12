# API Contracts: Gestão de OKRs

**Feature**: `002-okr-tracking`
**Base URL**: `/api`
**Date**: 2026-02-10

---

## Objectives

### POST /api/objectives

Create a new objective.

**Request Body**:
```json
{
  "title": "Reduzir custos de infraestrutura em 20%",
  "pillar": "COST_REDUCTION"
}
```

| Field  | Type   | Required | Constraints                                          |
|--------|--------|----------|------------------------------------------------------|
| title  | string | yes      | 1-200 chars, trimmed                                 |
| pillar | string | yes      | One of: COST_REDUCTION, INNOVATION, PEOPLE_CARE      |

**Response 201**:
```json
{
  "id": "664a1b2c3d4e5f6a7b8c9d0e",
  "title": "Reduzir custos de infraestrutura em 20%",
  "pillar": "COST_REDUCTION",
  "progress": 0,
  "createdAt": "2026-02-10T10:00:00.000Z",
  "updatedAt": "2026-02-10T10:00:00.000Z"
}
```

**Response 400**:
```json
{
  "error": "ValidationError",
  "message": "Título é obrigatório.",
  "details": []
}
```

---

### GET /api/objectives

List all objectives with computed progress.

**Response 200**:
```json
{
  "data": [
    {
      "id": "664a1b2c3d4e5f6a7b8c9d0e",
      "title": "Reduzir custos de infraestrutura em 20%",
      "pillar": "COST_REDUCTION",
      "progress": 45,
      "keyResultCount": 3,
      "createdAt": "2026-02-10T10:00:00.000Z",
      "updatedAt": "2026-02-10T10:00:00.000Z"
    }
  ],
  "total": 1
}
```

---

### GET /api/objectives/:id

Get a single objective with its key results and computed progress.

**Response 200**:
```json
{
  "id": "664a1b2c3d4e5f6a7b8c9d0e",
  "title": "Reduzir custos de infraestrutura em 20%",
  "pillar": "COST_REDUCTION",
  "progress": 45,
  "keyResults": [
    {
      "id": "664a1b2c3d4e5f6a7b8c9d1f",
      "title": "Migrar 3 serviços para cloud até Q2",
      "progress": 60,
      "initiativeCount": 2
    }
  ],
  "createdAt": "2026-02-10T10:00:00.000Z",
  "updatedAt": "2026-02-10T10:00:00.000Z"
}
```

**Response 404**:
```json
{
  "error": "ObjectiveNotFoundError",
  "message": "Objetivo não encontrado."
}
```

---

### PUT /api/objectives/:id

Update an existing objective.

**Request Body**:
```json
{
  "title": "Reduzir custos de infraestrutura em 30%",
  "pillar": "COST_REDUCTION"
}
```

**Response 200**: Same as GET /api/objectives/:id

**Response 404**: Same as GET 404

**Response 400**: Same as POST 400

---

### DELETE /api/objectives/:id

Delete an objective and cascade delete all its key results and initiatives.

**Response 204**: No content

**Response 404**: Same as GET 404

---

## Key Results

### POST /api/objectives/:objectiveId/key-results

Create a new key result under an objective.

**Request Body**:
```json
{
  "title": "Migrar 3 serviços para cloud até Q2"
}
```

| Field | Type   | Required | Constraints          |
|-------|--------|----------|----------------------|
| title | string | yes      | 1-200 chars, trimmed |

**Response 201**:
```json
{
  "id": "664a1b2c3d4e5f6a7b8c9d1f",
  "objectiveId": "664a1b2c3d4e5f6a7b8c9d0e",
  "title": "Migrar 3 serviços para cloud até Q2",
  "progress": 0,
  "createdAt": "2026-02-10T10:30:00.000Z",
  "updatedAt": "2026-02-10T10:30:00.000Z"
}
```

**Response 400**:
```json
{
  "error": "ValidationError",
  "message": "Título é obrigatório.",
  "details": []
}
```

**Response 404**:
```json
{
  "error": "ObjectiveNotFoundError",
  "message": "Objetivo não encontrado."
}
```

---

### GET /api/objectives/:objectiveId/key-results

List key results for an objective with computed progress.

**Response 200**:
```json
{
  "data": [
    {
      "id": "664a1b2c3d4e5f6a7b8c9d1f",
      "objectiveId": "664a1b2c3d4e5f6a7b8c9d0e",
      "title": "Migrar 3 serviços para cloud até Q2",
      "progress": 60,
      "initiativeCount": 2,
      "createdAt": "2026-02-10T10:30:00.000Z",
      "updatedAt": "2026-02-10T10:30:00.000Z"
    }
  ],
  "total": 1
}
```

---

### GET /api/key-results/:id

Get a single key result with its initiatives and computed progress.

**Response 200**:
```json
{
  "id": "664a1b2c3d4e5f6a7b8c9d1f",
  "objectiveId": "664a1b2c3d4e5f6a7b8c9d0e",
  "title": "Migrar 3 serviços para cloud até Q2",
  "progress": 60,
  "initiatives": [
    {
      "id": "664a1b2c3d4e5f6a7b8c9d2a",
      "title": "Migrar serviço de autenticação",
      "status": "IN_PROGRESS",
      "progress": 80
    },
    {
      "id": "664a1b2c3d4e5f6a7b8c9d2b",
      "title": "Migrar serviço de notificações",
      "status": "IN_PROGRESS",
      "progress": 40
    }
  ],
  "createdAt": "2026-02-10T10:30:00.000Z",
  "updatedAt": "2026-02-10T10:30:00.000Z"
}
```

**Response 404**:
```json
{
  "error": "KeyResultNotFoundError",
  "message": "Resultado Chave não encontrado."
}
```

---

### PUT /api/key-results/:id

Update a key result title.

**Request Body**:
```json
{
  "title": "Migrar 5 serviços para cloud até Q3"
}
```

**Response 200**: Same as GET /api/key-results/:id

**Response 404**: Same as GET 404

**Response 400**: Same as POST 400

---

### DELETE /api/key-results/:id

Delete a key result and cascade delete all its initiatives.

**Response 204**: No content

**Response 404**: Same as GET 404

---

## Initiatives

### POST /api/key-results/:keyResultId/initiatives

Create a new initiative under a key result.

**Request Body**:
```json
{
  "title": "Migrar serviço de autenticação"
}
```

| Field | Type   | Required | Constraints          |
|-------|--------|----------|----------------------|
| title | string | yes      | 1-500 chars, trimmed |

**Response 201**:
```json
{
  "id": "664a1b2c3d4e5f6a7b8c9d2a",
  "keyResultId": "664a1b2c3d4e5f6a7b8c9d1f",
  "title": "Migrar serviço de autenticação",
  "status": "IN_PROGRESS",
  "progress": 0,
  "createdAt": "2026-02-10T11:00:00.000Z",
  "updatedAt": "2026-02-10T11:00:00.000Z"
}
```

**Response 400**:
```json
{
  "error": "ValidationError",
  "message": "Título é obrigatório.",
  "details": []
}
```

**Response 404**:
```json
{
  "error": "KeyResultNotFoundError",
  "message": "Resultado Chave não encontrado."
}
```

---

### GET /api/key-results/:keyResultId/initiatives

List initiatives for a key result.

**Response 200**:
```json
{
  "data": [
    {
      "id": "664a1b2c3d4e5f6a7b8c9d2a",
      "keyResultId": "664a1b2c3d4e5f6a7b8c9d1f",
      "title": "Migrar serviço de autenticação",
      "status": "IN_PROGRESS",
      "progress": 80,
      "createdAt": "2026-02-10T11:00:00.000Z",
      "updatedAt": "2026-02-10T11:00:00.000Z"
    }
  ],
  "total": 1
}
```

---

### GET /api/initiatives/:id

Get a single initiative.

**Response 200**:
```json
{
  "id": "664a1b2c3d4e5f6a7b8c9d2a",
  "keyResultId": "664a1b2c3d4e5f6a7b8c9d1f",
  "title": "Migrar serviço de autenticação",
  "status": "IN_PROGRESS",
  "progress": 80,
  "createdAt": "2026-02-10T11:00:00.000Z",
  "updatedAt": "2026-02-10T11:00:00.000Z"
}
```

**Response 404**:
```json
{
  "error": "InitiativeNotFoundError",
  "message": "Iniciativa não encontrada."
}
```

---

### PUT /api/initiatives/:id

Update an initiative (title, status, progress).

**Request Body**:
```json
{
  "title": "Migrar serviço de autenticação",
  "status": "COMPLETED",
  "progress": 80
}
```

| Field    | Type    | Required | Constraints                                             |
|----------|---------|----------|---------------------------------------------------------|
| title    | string  | no       | 1-500 chars if provided                                 |
| status   | string  | no       | One of: IN_PROGRESS, COMPLETED, CANCELLED               |
| progress | integer | no       | 0-100. Ignored if status is COMPLETED (auto-set to 100) |

**Business rules applied**:
- If `status` changes to `COMPLETED` → `progress` is set to 100 regardless of provided value
- If `status` is `COMPLETED` and only `progress` is sent → rejected (cannot edit progress when completed)
- If `status` changes to `CANCELLED` → `progress` remains unchanged
- If `status` changes from `COMPLETED`/`CANCELLED` to `IN_PROGRESS` → progress remains at current value, editable again

**Response 200**: Same as GET /api/initiatives/:id

**Response 404**: Same as GET 404

**Response 400**:
```json
{
  "error": "ValidationError",
  "message": "Não é possível alterar o progresso de uma iniciativa concluída.",
  "details": []
}
```

---

### DELETE /api/initiatives/:id

Delete an initiative.

**Response 204**: No content

**Response 404**: Same as GET 404

---

## Error Response Format

All error responses follow the same structure:

```json
{
  "error": "ErrorClassName",
  "message": "Mensagem em português.",
  "details": []
}
```

| HTTP Status | Error Class                | When                            |
|-------------|----------------------------|---------------------------------|
| 400         | ValidationError            | Invalid input data              |
| 404         | ObjectiveNotFoundError     | Objective ID not found          |
| 404         | KeyResultNotFoundError     | Key Result ID not found         |
| 404         | InitiativeNotFoundError    | Initiative ID not found         |
| 500         | InternalError              | Unexpected server error         |
