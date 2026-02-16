# Quickstart: Dashboard de Performance

**Feature Branch**: `006-performance-dashboard`
**Date**: 2026-02-14

---

## Prerequisites

1. MongoDB running locally (default: `mongodb://localhost:27017/radartech`)
2. Backend running: `cd backend && npm start` (port 3000)
3. Some test data (evaluations + objectives with KRs and initiatives)

---

## Scenario 1: Dashboard with Full Data

### Setup Data

```bash
# Create 3 monthly evaluations
curl -s -X POST http://localhost:3000/api/evaluations \
  -H "Content-Type: application/json" \
  -d '{"month":1,"year":2026,"costReductionScore":5,"peopleCareScore":6,"innovationScore":4}'

curl -s -X POST http://localhost:3000/api/evaluations \
  -H "Content-Type: application/json" \
  -d '{"month":2,"year":2026,"costReductionScore":6,"peopleCareScore":7,"innovationScore":5}'

curl -s -X POST http://localhost:3000/api/evaluations \
  -H "Content-Type: application/json" \
  -d '{"month":3,"year":2026,"costReductionScore":8,"peopleCareScore":9,"innovationScore":7}'

# Create an objective
OBJ_ID=$(curl -s -X POST http://localhost:3000/api/objectives \
  -H "Content-Type: application/json" \
  -d '{"title":"Reduzir custos de infra","pillar":"COST_REDUCTION"}' | python -c "import sys,json;print(json.load(sys.stdin)['id'])")

# Create a key result
KR_ID=$(curl -s -X POST http://localhost:3000/api/objectives/$OBJ_ID/key-results \
  -H "Content-Type: application/json" \
  -d '{"title":"Migrar 3 serviços para serverless"}' | python -c "import sys,json;print(json.load(sys.stdin)['id'])")

# Create initiatives with different statuses
curl -s -X POST http://localhost:3000/api/key-results/$KR_ID/initiatives \
  -H "Content-Type: application/json" \
  -d '{"title":"Migrar auth service","status":"COMPLETED","progress":100}'

curl -s -X POST http://localhost:3000/api/key-results/$KR_ID/initiatives \
  -H "Content-Type: application/json" \
  -d '{"title":"Migrar billing service","status":"IN_PROGRESS","progress":60}'

curl -s -X POST http://localhost:3000/api/key-results/$KR_ID/initiatives \
  -H "Content-Type: application/json" \
  -d '{"title":"Migrar notification service","status":"IN_PROGRESS","progress":20}'
```

### Verify Dashboard Endpoint

```bash
curl -s http://localhost:3000/api/dashboard | python -m json.tool
```

### Expected Response

```json
{
  "evaluationSummary": {
    "total": 3,
    "latest": {
      "month": 3,
      "year": 2026,
      "costReductionScore": 8,
      "peopleCareScore": 9,
      "innovationScore": 7,
      "ratings": {
        "costReduction": { "level": "ABOVE_EXPECTED", "label": "Acima do Esperado", "color": "#22C55E" },
        "peopleCare": { "level": "ABOVE_EXPECTED", "label": "Acima do Esperado", "color": "#22C55E" },
        "innovation": { "level": "WITHIN_EXPECTED", "label": "Dentro do Esperado", "color": "#EAB308" }
      }
    },
    "averages": {
      "costReduction": 6.3,
      "peopleCare": 7.3,
      "innovation": 5.3
    }
  },
  "evolution": [
    { "month": 1, "year": 2026, "label": "Jan/2026", "costReductionScore": 5, "peopleCareScore": 6, "innovationScore": 4 },
    { "month": 2, "year": 2026, "label": "Fev/2026", "costReductionScore": 6, "peopleCareScore": 7, "innovationScore": 5 },
    { "month": 3, "year": 2026, "label": "Mar/2026", "costReductionScore": 8, "peopleCareScore": 9, "innovationScore": 7 }
  ],
  "okrIndicators": {
    "overallProgress": 60,
    "counters": { "objectives": 1, "keyResults": 1, "initiatives": 3 },
    "initiativeDistribution": {
      "inProgress": { "count": 2, "percentage": 66.7 },
      "completed": { "count": 1, "percentage": 33.3 },
      "cancelled": { "count": 0, "percentage": 0 }
    }
  }
}
```

### Verify Frontend

1. Open `http://localhost:3000` in browser
2. Dashboard tab should be active by default (first tab)
3. Verify:
   - Latest evaluation card shows Mar/2026 with scores 8, 9, 7
   - Ratings show green/green/yellow badges
   - Averages show 6.3, 7.3, 5.3
   - Line chart shows 3 lines with 3 points each
   - OKR section shows 60% overall progress
   - Initiative distribution shows 2 in progress, 1 completed

---

## Scenario 2: Empty Dashboard

### Setup

Use a clean database (no evaluations, no objectives).

### Verify

```bash
curl -s http://localhost:3000/api/dashboard | python -m json.tool
```

### Expected

```json
{
  "evaluationSummary": { "total": 0, "latest": null, "averages": null },
  "evolution": [],
  "okrIndicators": {
    "overallProgress": 0,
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

### Frontend Verification

- Dashboard shows empty state messages:
  - "Nenhuma avaliação registrada" with suggestion to create one
  - Chart area hidden
  - "Nenhum objetivo cadastrado" with suggestion to create one

---

## Scenario 3: Partial Data (Evaluations Only)

### Setup

Create evaluations but no objectives.

### Expected

- `evaluationSummary` has data (latest + averages)
- `evolution` has data points
- `okrIndicators` shows all zeros with empty `byPillar`

### Frontend

- Evaluation summary and chart render normally
- OKR section shows empty state message

---

## Scenario 4: Non-Consecutive Months

### Setup

Create evaluations for Jan, Mar, Jun (skipping Feb, Apr, May).

### Expected

- `evolution` array has 3 entries (not 6)
- Labels show "Jan/2026", "Mar/2026", "Jun/2026"
- Chart connects only existing points (no interpolation)

### Frontend

- Chart shows 3 points per line, connected directly
- No gaps or placeholder points for missing months
