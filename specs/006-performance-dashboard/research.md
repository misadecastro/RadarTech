# Research: Dashboard de Performance

**Feature Branch**: `006-performance-dashboard`
**Date**: 2026-02-14

---

## Decision 1: Chart Library for Evolution Graph

**Decision**: Chart.js v4.5.1 via CDN

**Rationale**:
- ~65 KB gzipped — well under 100 KB limit
- Works via single CDN `<script>` tag — no build step needed
- Built-in responsiveness (`responsive: true` is default)
- Declarative API maps cleanly to our use case (3 line datasets)
- Largest community (~64K GitHub stars), excellent documentation
- MIT license, actively maintained
- Canvas-based rendering with smooth animations

**Alternatives considered**:

| Library | Size (gzip) | Verdict |
|---------|-------------|---------|
| ApexCharts 5.3.6 | ~112 KB | Exceeds 100 KB limit; dual licensing |
| uPlot 1.6.32 | ~17 KB | Low-level API, no built-in responsiveness, workarounds for category labels |
| Frappe Charts 2.0 | ~18 KB | Stuck in RC phase (v2.0.0-rc26), risky for production |

**CDN tag**:
```html
<script src="https://cdn.jsdelivr.net/npm/chart.js@4.5.1/dist/chart.umd.min.js"></script>
```

---

## Decision 2: Dashboard API Pattern — Single Endpoint

**Decision**: Single `GET /api/dashboard` endpoint returning all dashboard data

**Rationale**:
- Dashboard loads all sections simultaneously — one request is simpler and faster than 3 separate calls
- Reduces frontend complexity (one fetch, one loading state)
- Backend can optimize by running queries in parallel (`Promise.all`)
- Dashboard data is read-only and computed — no CRUD operations needed
- Follows the BFF (Backend For Frontend) pattern for dashboard views

**Alternatives considered**:
- **Multiple endpoints** (`/api/dashboard/evaluations`, `/api/dashboard/okrs`): Would allow partial loading but adds complexity for a simple dashboard. Over-engineering for current scale.
- **Reuse existing endpoints** (`GET /api/evaluations` + `GET /api/objectives`): Would require frontend to compute aggregations (averages, distributions). Violates separation of concerns — business logic belongs on backend.

---

## Decision 3: Dashboard Use Case Architecture

**Decision**: Single `GetDashboard` use case that composes data from existing repositories

**Rationale**:
- Follows Clean Architecture — use case orchestrates business logic
- Reuses existing repositories (EvaluationRepository, ObjectiveRepository, KeyResultRepository, InitiativeRepository) via dependency injection
- Reuses existing helpers (`calculateProgress`) and value objects (`PerformanceRating`, `ProgressClassification`, `Pillar`)
- No new entities or database models needed — dashboard data is a computed view
- Pure aggregation logic is easily unit-testable with mocked repositories

**Architecture**:
```
DashboardController.getSummary()
  → GetDashboard.execute()
    → evaluationRepository.findAll()         → evaluation summary + evolution data
    → objectiveRepository.findAll()          → OKR counters
    → keyResultRepository.findByObjectiveId() → per-objective KRs
    → initiativeRepository.findByKeyResultId() → per-KR initiatives
    → calculateProgress helpers              → progress computation
    → PerformanceRating.classify()           → score classifications
    → ProgressClassification.classify()      → progress classifications
```

---

## Decision 4: Frontend Dashboard Component Structure

**Decision**: Single `dashboard.js` component file loaded in `index.html`

**Rationale**:
- Consistent with existing component pattern (`evaluation-list.js`, `okr-tree.js`)
- Dashboard is read-only — no forms, modals, or complex interactions needed
- Single file keeps it simple: fetch data, render sections, handle empty states
- Chart.js initialization happens inside this component
- New tab "Dashboard" added to existing tab navigation as first tab

**Component responsibilities**:
- Fetch `GET /api/dashboard` on tab activation
- Render evaluation summary section (latest eval + pillar averages)
- Render evolution chart (Chart.js line chart)
- Render OKR indicators (progress bars, counters, status distribution)
- Handle empty states per section

---

## Decision 5: Dashboard API Service

**Decision**: Add `dashboard-api-client.js` to `frontend/public/js/services/`

**Rationale**:
- Follows existing pattern: `api-client.js` (evaluations), `okr-api-client.js` (OKRs)
- Single function: `fetchDashboard()` → `GET /api/dashboard`
- Keeps API call logic separate from rendering (separation of concerns)
