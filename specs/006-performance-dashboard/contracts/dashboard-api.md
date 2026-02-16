# API Contract: Dashboard

**Feature Branch**: `006-performance-dashboard`
**Date**: 2026-02-14

---

## GET /api/dashboard

Returns consolidated dashboard data including evaluation summary, evolution data, and OKR indicators.

### Request

```
GET /api/dashboard
```

No query parameters. No request body.

### Response: 200 OK (with data)

```json
{
  "evaluationSummary": {
    "total": 5,
    "latest": {
      "id": "6789abc",
      "month": 3,
      "year": 2026,
      "costReductionScore": 7,
      "peopleCareScore": 8,
      "innovationScore": 6,
      "ratings": {
        "costReduction": {
          "level": "WITHIN_EXPECTED",
          "label": "Dentro do Esperado",
          "color": "#EAB308"
        },
        "peopleCare": {
          "level": "ABOVE_EXPECTED",
          "label": "Acima do Esperado",
          "color": "#22C55E"
        },
        "innovation": {
          "level": "WITHIN_EXPECTED",
          "label": "Dentro do Esperado",
          "color": "#EAB308"
        }
      }
    },
    "averages": {
      "costReduction": 6.4,
      "peopleCare": 7.2,
      "innovation": 5.8
    }
  },
  "evolution": [
    {
      "month": 1,
      "year": 2026,
      "label": "Jan/2026",
      "costReductionScore": 5,
      "peopleCareScore": 6,
      "innovationScore": 4
    },
    {
      "month": 2,
      "year": 2026,
      "label": "Fev/2026",
      "costReductionScore": 6,
      "peopleCareScore": 7,
      "innovationScore": 5
    },
    {
      "month": 3,
      "year": 2026,
      "label": "Mar/2026",
      "costReductionScore": 7,
      "peopleCareScore": 8,
      "innovationScore": 6
    }
  ],
  "okrIndicators": {
    "overallProgress": 53,
    "progressClassification": {
      "level": "MEDIUM",
      "label": "Progresso Moderado",
      "color": "#EAB308"
    },
    "byPillar": [
      {
        "pillar": "COST_REDUCTION",
        "label": "Redução de Custo",
        "progress": 70,
        "classification": {
          "level": "HIGH",
          "label": "Bom Progresso",
          "color": "#22C55E"
        },
        "objectiveCount": 2
      },
      {
        "pillar": "PEOPLE_CARE",
        "label": "Cuidamos das Pessoas",
        "progress": 45,
        "classification": {
          "level": "MEDIUM",
          "label": "Progresso Moderado",
          "color": "#EAB308"
        },
        "objectiveCount": 1
      },
      {
        "pillar": "INNOVATION",
        "label": "Inovação",
        "progress": 30,
        "classification": {
          "level": "LOW",
          "label": "Baixo Progresso",
          "color": "#EF4444"
        },
        "objectiveCount": 2
      }
    ],
    "counters": {
      "objectives": 5,
      "keyResults": 12,
      "initiatives": 28
    },
    "initiativeDistribution": {
      "inProgress": {
        "count": 15,
        "percentage": 53.6
      },
      "completed": {
        "count": 10,
        "percentage": 35.7
      },
      "cancelled": {
        "count": 3,
        "percentage": 10.7
      }
    }
  }
}
```

### Response: 200 OK (empty state — no evaluations, no objectives)

```json
{
  "evaluationSummary": {
    "total": 0,
    "latest": null,
    "averages": null
  },
  "evolution": [],
  "okrIndicators": {
    "overallProgress": 0,
    "progressClassification": {
      "level": "LOW",
      "label": "Baixo Progresso",
      "color": "#EF4444"
    },
    "byPillar": [],
    "counters": {
      "objectives": 0,
      "keyResults": 0,
      "initiatives": 0
    },
    "initiativeDistribution": {
      "inProgress": { "count": 0, "percentage": 0 },
      "completed": { "count": 0, "percentage": 0 },
      "cancelled": { "count": 0, "percentage": 0 }
    }
  }
}
```

### Response: 200 OK (partial — evaluations only, no objectives)

```json
{
  "evaluationSummary": {
    "total": 3,
    "latest": { "...": "evaluation data with ratings" },
    "averages": { "costReduction": 6.0, "peopleCare": 7.0, "innovation": 5.0 }
  },
  "evolution": [ "...chronological entries..." ],
  "okrIndicators": {
    "overallProgress": 0,
    "progressClassification": { "level": "LOW", "label": "Baixo Progresso", "color": "#EF4444" },
    "byPillar": [],
    "counters": { "objectives": 0, "keyResults": 0, "initiatives": 0 },
    "initiativeDistribution": {
      "inProgress": { "count": 0, "percentage": 0 },
      "completed": { "count": 0, "percentage": 0 },
      "cancelled": { "count": 0, "percentage": 0 }
    }
  }
}
```

### Error Responses

| Status | Condition | Body |
|--------|-----------|------|
| 500 | Internal server error (DB connection failure, etc.) | `{ "error": "Internal server error" }` |

Note: This endpoint has no 400 or 404 cases — it always returns 200 with appropriate empty/partial data.

---

## Field Definitions

### evaluationSummary

| Field | Type | Description |
|-------|------|-------------|
| `total` | integer | Total number of evaluations |
| `latest` | object \| null | Most recent evaluation (by year/month) with performance ratings |
| `latest.ratings` | object | PerformanceRating classification for each pillar score |
| `averages` | object \| null | Average score per pillar across all evaluations (1 decimal) |

### evolution

| Field | Type | Description |
|-------|------|-------------|
| Array of objects | - | All evaluations sorted chronologically (year ASC, month ASC) |
| `month` | integer | Month number (1-12) |
| `year` | integer | Year (2020-2100) |
| `label` | string | Formatted label for chart axis (e.g., "Jan/2026") |
| `costReductionScore` | integer | Cost reduction score (0-10) |
| `peopleCareScore` | integer | People care score (0-10) |
| `innovationScore` | integer | Innovation score (0-10) |

### okrIndicators

| Field | Type | Description |
|-------|------|-------------|
| `overallProgress` | integer | Average progress across all objectives (0-100) |
| `progressClassification` | object | ProgressClassification for overall progress |
| `byPillar` | array | Progress breakdown per pillar |
| `byPillar[].pillar` | string | Pillar enum value |
| `byPillar[].label` | string | Portuguese display label |
| `byPillar[].progress` | integer | Average progress of objectives in this pillar |
| `byPillar[].classification` | object | ProgressClassification for this pillar |
| `byPillar[].objectiveCount` | integer | Number of objectives in this pillar |
| `counters` | object | Total counts of OKR entities |
| `initiativeDistribution` | object | Initiative counts and percentages grouped by status |
