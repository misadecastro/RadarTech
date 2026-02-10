# API Contract: Lançamento da Avaliação Mensal

**Feature**: `001-monthly-evaluation`
**Date**: 2026-02-10
**Base URL**: `/api/evaluations`

## Endpoints Overview

| Method | Path | Description | Spec Ref |
|--------|------|-------------|----------|
| POST | `/api/evaluations` | Create new evaluation | FR-001 |
| GET | `/api/evaluations` | List all evaluations | FR-006 |
| GET | `/api/evaluations/:id` | Get evaluation by ID | US-2 |
| PUT | `/api/evaluations/:id` | Update evaluation | FR-007 |
| DELETE | `/api/evaluations/:id` | Delete evaluation | FR-008 |

---

## POST /api/evaluations

**Create a new monthly evaluation.**

### Request

```json
{
  "month": 1,
  "year": 2026,
  "costReductionScore": 8,
  "peopleCareScore": 6,
  "innovationScore": 3,
  "positivePoints": "Time entregou todas as sprints no prazo.",
  "negativePoints": "Falta de documentação em novas funcionalidades."
}
```

| Field | Type | Required | Constraints |
|-------|------|----------|-------------|
| month | number | Yes | Integer 1-12 |
| year | number | Yes | Integer 2020-2100 |
| costReductionScore | number | Yes | Integer 0-10 |
| peopleCareScore | number | Yes | Integer 0-10 |
| innovationScore | number | Yes | Integer 0-10 |
| positivePoints | string | No | Max 5000 chars |
| negativePoints | string | No | Max 5000 chars |

### Responses

**201 Created**
```json
{
  "id": "65a1b2c3d4e5f6a7b8c9d0e1",
  "month": 1,
  "year": 2026,
  "costReductionScore": 8,
  "peopleCareScore": 6,
  "innovationScore": 3,
  "positivePoints": "Time entregou todas as sprints no prazo.",
  "negativePoints": "Falta de documentação em novas funcionalidades.",
  "createdAt": "2026-02-10T14:30:00.000Z",
  "updatedAt": "2026-02-10T14:30:00.000Z"
}
```

**400 Bad Request** (validation error)
```json
{
  "error": "ValidationError",
  "message": "A competência (mês/ano) é obrigatória.",
  "details": [
    { "field": "month", "message": "Mês é obrigatório e deve ser entre 1 e 12." }
  ]
}
```

**409 Conflict** (duplicate competency)
```json
{
  "error": "DuplicateCompetencyError",
  "message": "Já existe uma avaliação para Janeiro/2026."
}
```

---

## GET /api/evaluations

**List all evaluations, ordered by competency (most recent first).**

### Request

No parameters required.

### Response

**200 OK**
```json
{
  "data": [
    {
      "id": "65a1b2c3d4e5f6a7b8c9d0e1",
      "month": 2,
      "year": 2026,
      "costReductionScore": 7,
      "peopleCareScore": 9,
      "innovationScore": 5,
      "positivePoints": "Excelente colaboração entre squads.",
      "negativePoints": "",
      "createdAt": "2026-02-10T14:30:00.000Z",
      "updatedAt": "2026-02-10T14:30:00.000Z"
    },
    {
      "id": "65a1b2c3d4e5f6a7b8c9d0e2",
      "month": 1,
      "year": 2026,
      "costReductionScore": 8,
      "peopleCareScore": 6,
      "innovationScore": 3,
      "positivePoints": "Time entregou todas as sprints no prazo.",
      "negativePoints": "Falta de documentação.",
      "createdAt": "2026-01-15T10:00:00.000Z",
      "updatedAt": "2026-01-15T10:00:00.000Z"
    }
  ],
  "total": 2
}
```

**200 OK** (empty list)
```json
{
  "data": [],
  "total": 0
}
```

---

## GET /api/evaluations/:id

**Get a single evaluation by its ID.**

### Request

| Parameter | Type | Location | Description |
|-----------|------|----------|-------------|
| id | string | Path | MongoDB ObjectId |

### Responses

**200 OK**
```json
{
  "id": "65a1b2c3d4e5f6a7b8c9d0e1",
  "month": 1,
  "year": 2026,
  "costReductionScore": 8,
  "peopleCareScore": 6,
  "innovationScore": 3,
  "positivePoints": "Time entregou todas as sprints no prazo.",
  "negativePoints": "Falta de documentação em novas funcionalidades.",
  "createdAt": "2026-02-10T14:30:00.000Z",
  "updatedAt": "2026-02-10T14:30:00.000Z"
}
```

**404 Not Found**
```json
{
  "error": "EvaluationNotFoundError",
  "message": "Avaliação não encontrada."
}
```

---

## PUT /api/evaluations/:id

**Update an existing evaluation.**

### Request

| Parameter | Type | Location | Description |
|-----------|------|----------|-------------|
| id | string | Path | MongoDB ObjectId |

```json
{
  "month": 1,
  "year": 2026,
  "costReductionScore": 9,
  "peopleCareScore": 6,
  "innovationScore": 8,
  "positivePoints": "Time entregou todas as sprints no prazo. Inovação melhorou.",
  "negativePoints": ""
}
```

All fields are required in the request body (full replacement).

### Responses

**200 OK**
```json
{
  "id": "65a1b2c3d4e5f6a7b8c9d0e1",
  "month": 1,
  "year": 2026,
  "costReductionScore": 9,
  "peopleCareScore": 6,
  "innovationScore": 8,
  "positivePoints": "Time entregou todas as sprints no prazo. Inovação melhorou.",
  "negativePoints": "",
  "createdAt": "2026-02-10T14:30:00.000Z",
  "updatedAt": "2026-02-10T15:45:00.000Z"
}
```

**400 Bad Request** (validation error)
```json
{
  "error": "ValidationError",
  "message": "Pontuação deve ser um número inteiro entre 0 e 10.",
  "details": [
    { "field": "innovationScore", "message": "Valor deve ser entre 0 e 10." }
  ]
}
```

**404 Not Found**
```json
{
  "error": "EvaluationNotFoundError",
  "message": "Avaliação não encontrada."
}
```

**409 Conflict** (competency changed to existing one)
```json
{
  "error": "DuplicateCompetencyError",
  "message": "Já existe uma avaliação para Fevereiro/2026."
}
```

---

## DELETE /api/evaluations/:id

**Delete an evaluation permanently.**

### Request

| Parameter | Type | Location | Description |
|-----------|------|----------|-------------|
| id | string | Path | MongoDB ObjectId |

### Responses

**204 No Content**

Empty body on successful deletion.

**404 Not Found**
```json
{
  "error": "EvaluationNotFoundError",
  "message": "Avaliação não encontrada."
}
```

---

## Error Response Format

All error responses follow this structure:

```json
{
  "error": "ErrorClassName",
  "message": "Mensagem amigável em português.",
  "details": [
    { "field": "fieldName", "message": "Detalhe do erro." }
  ]
}
```

| HTTP Status | Error Type | When |
|-------------|------------|------|
| 400 | ValidationError | Invalid field values or missing required fields |
| 404 | EvaluationNotFoundError | ID not found in database |
| 409 | DuplicateCompetencyError | Competency (month/year) already exists |
| 500 | InternalError | Unexpected server error |

## Month Names Mapping

For display in error messages and frontend:

| Month | PT-BR |
|-------|-------|
| 1 | Janeiro |
| 2 | Fevereiro |
| 3 | Março |
| 4 | Abril |
| 5 | Maio |
| 6 | Junho |
| 7 | Julho |
| 8 | Agosto |
| 9 | Setembro |
| 10 | Outubro |
| 11 | Novembro |
| 12 | Dezembro |
