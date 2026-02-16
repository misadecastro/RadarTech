# Data Model: Dashboard de Performance

**Feature Branch**: `006-performance-dashboard`
**Date**: 2026-02-14

---

## Overview

The dashboard feature introduces **no new database collections or schema changes**. All dashboard data is computed on-the-fly from existing entities. This document describes the computed response shape returned by the dashboard endpoint.

---

## Existing Entities Used (Read-Only)

### MonthlyEvaluation (existing)
- `id`: string
- `month`: integer (1-12)
- `year`: integer (2020-2100)
- `costReductionScore`: integer (0-10)
- `peopleCareScore`: integer (0-10)
- `innovationScore`: integer (0-10)

### Objective (existing)
- `id`: string
- `title`: string
- `pillar`: enum (COST_REDUCTION, INNOVATION, PEOPLE_CARE)

### KeyResult (existing)
- `id`: string
- `objectiveId`: string (ref → Objective)

### Initiative (existing)
- `id`: string
- `keyResultId`: string (ref → KeyResult)
- `status`: enum (IN_PROGRESS, COMPLETED, CANCELLED)
- `progress`: integer (0-100)

---

## Computed Response Shape: DashboardSummary

The `GET /api/dashboard` endpoint returns this structure:

```json
{
  "evaluationSummary": {
    "total": 5,
    "latest": {
      "id": "abc123",
      "month": 3,
      "year": 2026,
      "costReductionScore": 7,
      "peopleCareScore": 8,
      "innovationScore": 6,
      "ratings": {
        "costReduction": { "level": "WITHIN_EXPECTED", "label": "Dentro do Esperado", "color": "#EAB308" },
        "peopleCare": { "level": "ABOVE_EXPECTED", "label": "Acima do Esperado", "color": "#22C55E" },
        "innovation": { "level": "WITHIN_EXPECTED", "label": "Dentro do Esperado", "color": "#EAB308" }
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
    }
  ],
  "okrIndicators": {
    "overallProgress": 53,
    "progressClassification": { "level": "MEDIUM", "label": "Progresso Moderado", "color": "#EAB308" },
    "byPillar": [
      {
        "pillar": "COST_REDUCTION",
        "label": "Redução de Custo",
        "progress": 70,
        "classification": { "level": "HIGH", "label": "Bom Progresso", "color": "#22C55E" },
        "objectiveCount": 2
      }
    ],
    "counters": {
      "objectives": 5,
      "keyResults": 12,
      "initiatives": 28
    },
    "initiativeDistribution": {
      "inProgress": { "count": 15, "percentage": 53.6 },
      "completed": { "count": 10, "percentage": 35.7 },
      "cancelled": { "count": 3, "percentage": 10.7 }
    }
  }
}
```

---

## Computation Rules

### Evaluation Summary

| Field | Rule |
|-------|------|
| `total` | Count of all evaluations |
| `latest` | Evaluation with highest (year, month) — sorted by year DESC, month DESC, take first |
| `ratings` | Apply `PerformanceRating.classify(score)` to each of the 3 scores |
| `averages.costReduction` | `sum(costReductionScore) / total`, rounded to 1 decimal |
| `averages.peopleCare` | `sum(peopleCareScore) / total`, rounded to 1 decimal |
| `averages.innovation` | `sum(innovationScore) / total`, rounded to 1 decimal |

### Evolution

| Field | Rule |
|-------|------|
| Array | All evaluations sorted by (year ASC, month ASC) |
| `label` | Formatted as `"Mmm/YYYY"` (e.g., "Jan/2026") |

### OKR Indicators

| Field | Rule |
|-------|------|
| `overallProgress` | `calculateObjectiveProgress(allObjectivesWithProgress)` — avg of all objective progresses |
| `progressClassification` | `ProgressClassification.classify(overallProgress)` |
| `byPillar[].progress` | Average progress of objectives in that pillar |
| `byPillar[].classification` | `ProgressClassification.classify(pillarProgress)` |
| `counters.objectives` | Total count of objectives |
| `counters.keyResults` | Total count of key results across all objectives |
| `counters.initiatives` | Total count of initiatives across all key results |
| `initiativeDistribution` | Group initiatives by status, count each, compute percentages |

### Empty States

| Condition | Result |
|-----------|--------|
| No evaluations | `evaluationSummary: { total: 0, latest: null, averages: null }`, `evolution: []` |
| No objectives | `okrIndicators: { overallProgress: 0, progressClassification: {...}, byPillar: [], counters: { objectives: 0, keyResults: 0, initiatives: 0 }, initiativeDistribution: { inProgress: { count: 0, percentage: 0 }, completed: { count: 0, percentage: 0 }, cancelled: { count: 0, percentage: 0 } } }` |

---

## Relationships Diagram

```
MonthlyEvaluation ──→ evaluationSummary (latest + averages)
                  ──→ evolution (chronological series)

Objective ──→ KeyResult ──→ Initiative
    │              │              │
    └──→ byPillar  └──→ counters  └──→ initiativeDistribution
         progress        keyResults      status grouping
```

No new collections. No schema migrations. Pure computation.
