# API Contract Changes: Objectives

## Modified Endpoint: GET /api/objectives

**Change**: Response now includes computed `progress` field for each objective.

### Before (current)

```json
{
  "data": [
    {
      "id": "abc123",
      "title": "Reduzir custos em 20%",
      "pillar": "COST_REDUCTION",
      "createdAt": "2026-01-15T10:00:00Z",
      "updatedAt": "2026-01-15T10:00:00Z"
    }
  ],
  "total": 1
}
```

### After (new)

```json
{
  "data": [
    {
      "id": "abc123",
      "title": "Reduzir custos em 20%",
      "pillar": "COST_REDUCTION",
      "progress": 65,
      "createdAt": "2026-01-15T10:00:00Z",
      "updatedAt": "2026-01-15T10:00:00Z"
    }
  ],
  "total": 1
}
```

**New field**:
| Field | Type | Description |
|-------|------|-------------|
| progress | Integer (0-100) | Average of key result progress values. 0 if no key results. |

## Unchanged Endpoints

- `GET /api/objectives/:id` — already returns `progress` (computed in GetObjective use case)
- `PUT /api/initiatives/:id` — no response change needed; frontend triggers tree refresh
- All other OKR endpoints remain unchanged
