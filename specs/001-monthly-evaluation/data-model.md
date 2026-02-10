# Data Model: Lançamento da Avaliação Mensal

**Feature**: `001-monthly-evaluation`
**Date**: 2026-02-10

## Entities

### MonthlyEvaluation (Avaliação Mensal)

Represents a single monthly performance evaluation for the development team.

| Field | Type | Required | Constraints | Description |
|-------|------|----------|-------------|-------------|
| id | String (ObjectId) | Auto | MongoDB generated | Unique identifier |
| month | Number | Yes | 1-12 | Month of the competency period |
| year | Number | Yes | 2020-2100 | Year of the competency period |
| costReductionScore | Number | Yes | Integer 0-10 | Redução de Custos pillar score |
| peopleCareScore | Number | Yes | Integer 0-10 | Cuidamos das Pessoas pillar score |
| innovationScore | Number | Yes | Integer 0-10 | Inovação pillar score |
| positivePoints | String | No | Max 5000 chars | Pontos Positivos free text |
| negativePoints | String | No | Max 5000 chars | Pontos Negativos free text |
| createdAt | Date | Auto | ISO 8601 | Record creation timestamp |
| updatedAt | Date | Auto | ISO 8601 | Last update timestamp |

**Uniqueness Constraint**: Compound unique index on `{ year, month }`.
Only one evaluation per competency period is allowed (FR-005).

**Default Values**:
- `costReductionScore`: 0
- `peopleCareScore`: 0
- `innovationScore`: 0
- `positivePoints`: "" (empty string)
- `negativePoints`: "" (empty string)

### Indexes

| Index | Fields | Type | Purpose |
|-------|--------|------|---------|
| Primary | `_id` | Unique | Default MongoDB primary key |
| Competency | `{ year: -1, month: -1 }` | Unique, Compound | Prevent duplicates, enable sorted listing (most recent first) |

## Value Objects

### PerformanceRating (Classificação de Desempenho)

Derived classification based on a pillar score. NOT stored in database.
Calculated at display time.

| Score Range | Rating | Label (PT-BR) | Color Code |
|-------------|--------|---------------|------------|
| 0 - 4 | BELOW_EXPECTED | Abaixo do Esperado | Red (#EF4444) |
| 5 - 7 | WITHIN_EXPECTED | Dentro do Esperado | Yellow (#EAB308) |
| 8 - 10 | ABOVE_EXPECTED | Acima do Esperado | Green (#22C55E) |

**Business Rules**:
- Score MUST be an integer between 0 and 10 (inclusive).
- Classification boundaries are exact: 4 is "Abaixo", 5 is "Dentro", 7 is "Dentro", 8 is "Acima".
- Classification is a pure function: `classify(score) → { rating, label, color }`.

## Relationships

```text
MonthlyEvaluation (1) ──uses──> PerformanceRating (value object, x3)
                                  ├── costReductionScore → PerformanceRating
                                  ├── peopleCareScore → PerformanceRating
                                  └── innovationScore → PerformanceRating
```

No foreign key relationships. Single-entity model for this feature.

## State Transitions

```text
[New] ──create──> [Saved] ──edit──> [Updated] ──delete──> [Deleted]
                     │                  │
                     └──── view ────────┘
```

- **Create**: Validates all fields, checks uniqueness, persists.
- **Edit**: Loads existing, validates changes, checks uniqueness
  (if competency changed), persists.
- **Delete**: Confirms, removes permanently. No soft delete.

## Validation Rules

### Domain Entity Validation (MonthlyEvaluation)

1. `month` MUST be integer between 1 and 12.
2. `year` MUST be integer between 2020 and 2100.
3. `costReductionScore` MUST be integer between 0 and 10.
4. `peopleCareScore` MUST be integer between 0 and 10.
5. `innovationScore` MUST be integer between 0 and 10.
6. `positivePoints` MUST be string with max 5000 characters (if provided).
7. `negativePoints` MUST be string with max 5000 characters (if provided).

### Application-Level Validation

8. Competency `{ month, year }` MUST be unique across all evaluations.
9. On update: if competency changes, new competency MUST NOT conflict.

## MongoDB Collection

**Collection Name**: `evaluations`

**Sample Document**:
```json
{
  "_id": "ObjectId('...')",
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
