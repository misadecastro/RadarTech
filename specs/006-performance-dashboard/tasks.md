# Tasks: Dashboard de Performance

**Input**: Design documents from `/specs/006-performance-dashboard/`
**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, contracts/dashboard-api.md, quickstart.md

**Tests**: TDD approach per Constitution Principle V — tests written first, must fail before implementation.

**Organization**: Backend is foundational (single `GET /api/dashboard` endpoint returns all data). Frontend tasks organized by user story for incremental rendering.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Foundational (Backend — Full Dashboard Endpoint)

**Purpose**: Implement the complete `GET /api/dashboard` backend — single use case, controller, route, and wiring. All 3 sections (evaluationSummary, evolution, okrIndicators) are computed by the same use case, so the backend is foundational for all user stories.

### Tests

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [x] T001 [P] Write unit tests for GetDashboard use case in backend/tests/unit/application/dashboard/GetDashboard.test.js — test: evaluationSummary with latest + ratings + averages, evolution chronological order + labels, okrIndicators with overall progress + byPillar + counters + initiative distribution, empty states (no evaluations → null latest/averages, no objectives → zero counters), partial data (evaluations only, objectives only)
- [x] T002 [P] Write integration tests for GET /api/dashboard in backend/tests/integration/api/dashboard.test.js — test: returns 200 with full data, returns 200 with empty state, evaluation summary matches expected calculations, OKR indicators match expected progress, partial data (only evaluations, only objectives)

### Implementation

- [x] T003 Create GetDashboard use case in backend/src/application/use-cases/dashboard/GetDashboard.js — inject evaluationRepository, objectiveRepository, keyResultRepository, initiativeRepository; compute evaluationSummary (latest + ratings via PerformanceRating + averages rounded to 1 decimal), evolution (sorted chronologically with month labels), okrIndicators (progress via calculateProgress helpers, byPillar with ProgressClassification, counters, initiative status distribution with percentages); run evaluation and OKR queries in parallel via Promise.all
- [x] T004 Create DashboardController in backend/src/interfaces/controllers/DashboardController.js — getSummary method that calls getDashboard.execute() and returns res.json(result)
- [x] T005 Create dashboardRoutes in backend/src/infrastructure/web/routes/dashboardRoutes.js — wire MongoEvaluationRepository, MongoObjectiveRepository, MongoKeyResultRepository, MongoInitiativeRepository → GetDashboard → DashboardController; register GET /dashboard route
- [x] T006 Wire dashboard routes in backend/src/infrastructure/web/server.js — import createDashboardRoutes, pass to createApp
- [x] T007 Register dashboard routes in backend/src/infrastructure/web/app.js — app.use('/api', dashboardRoutes)
- [x] T008 Run T001 and T002 tests to verify they pass (npx jest --testPathPatterns dashboard --no-coverage)

**Checkpoint**: `GET /api/dashboard` endpoint works, returns full computed data. All backend tests pass. Frontend has no dashboard yet.

---

## Phase 2: User Story 1 - Resumo das Avaliações (Priority: P1) 🎯 MVP

**Goal**: Dashboard tab appears as first tab. Shows latest evaluation with ratings and pillar averages. Empty state when no evaluations.

**Independent Test**: Create 3 evaluations via API → open browser → click Dashboard tab → verify latest evaluation card with colored ratings + averages are displayed.

### Implementation for User Story 1

- [x] T009 [P] [US1] Create dashboard-api-client.js in frontend/public/js/services/dashboard-api-client.js — export fetchDashboard() function that calls GET /api/dashboard and returns JSON
- [x] T010 [US1] Add Dashboard tab and section to frontend/public/index.html — add "Dashboard" tab button (id="tab-dashboard") as first tab before "Avaliação Mensal" and "OKRs"; add section#section-dashboard with containers for evaluation summary (id="dashboard-eval-summary"), chart (id="dashboard-chart-container" with canvas#evolution-chart), and OKR indicators (id="dashboard-okr-indicators"); add Chart.js CDN script tag; add dashboard.js and dashboard-api-client.js script tags
- [x] T011 [US1] Create dashboard.js component in frontend/public/js/components/dashboard.js — export loadDashboard() function that fetches data and renders evaluation summary section: latest evaluation card with 3 score badges (colored via PerformanceRating colors), pillar averages display, empty state message when no evaluations; add placeholder containers for chart and OKR sections (to be filled in US2/US3)
- [x] T012 [US1] Wire Dashboard tab in frontend/public/js/app.js — add tab-dashboard click handler, section switching logic (dashboard/evaluations/okrs), make Dashboard the default active tab on load, call loadDashboard() when tab is activated
- [x] T013 [US1] Rebuild Tailwind CSS from frontend/ directory (npx tailwindcss -i ./public/css/input.css -o ./public/css/output.css)

**Checkpoint**: Dashboard tab visible as first tab. Evaluation summary renders with latest evaluation + ratings + averages. Empty state shows when no evaluations. Chart area and OKR area are placeholder containers.

---

## Phase 3: User Story 2 - Gráfico de Evolução (Priority: P2)

**Goal**: Evolution chart renders inside the dashboard with 3 colored lines (one per pillar) showing score progression over months.

**Independent Test**: Create 4+ evaluations in consecutive months → open Dashboard → verify line chart with 3 lines, correct labels, and data points.

### Implementation for User Story 2

- [x] T014 [US2] Add evolution chart rendering to frontend/public/js/components/dashboard.js — create renderEvolutionChart(evolution) function using Chart.js: 3 line datasets (Pessoas=#3B82F6, Custos=#EF4444, Inovação=#22C55E), X-axis labels from evolution[].label, Y-axis 0-10, responsive, smooth tension; handle empty state (hide canvas, show message); handle single data point (dots without connecting lines); destroy previous chart instance before re-rendering

**Checkpoint**: Chart renders with 3 colored lines. Handles 0, 1, and many data points. Non-consecutive months display correctly without interpolation.

---

## Phase 4: User Story 3 - Indicadores OKR (Priority: P3)

**Goal**: OKR indicators section shows overall progress, progress by pillar with classification colors, entity counters, and initiative status distribution.

**Independent Test**: Create 2 objectives with KRs and initiatives at various progress/status → open Dashboard → verify overall progress bar, per-pillar progress bars, counters, and distribution percentages.

### Implementation for User Story 3

- [x] T015 [US3] Add OKR indicators rendering to frontend/public/js/components/dashboard.js — create renderOkrIndicators(okrIndicators) function: overall progress bar with classification color and label, per-pillar progress bars (using existing progress-bar component pattern) with pillar labels and objective counts, entity counters (objectives/key results/initiatives), initiative status distribution with counts and percentages; handle empty state (no objectives → show message)

**Checkpoint**: OKR indicators section fully rendered. Handles empty state. Colors match ProgressClassification.

---

## Phase 5: Polish & Validation

**Purpose**: Ensure full test coverage, no regressions, and quickstart validation

- [x] T016 Run full backend test suite with coverage (npx jest --coverage) — verify 80%+ threshold maintained
- [x] T017 Validate quickstart.md scenarios manually or via curl commands
- [x] T018 Run full test suite (backend + frontend) to confirm no regressions (npx jest --no-coverage)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Foundational (Phase 1)**: No dependencies — start immediately. Backend must be complete before any frontend work.
- **User Story 1 (Phase 2)**: Depends on Phase 1 (needs working endpoint). Creates the dashboard tab and evaluation summary.
- **User Story 2 (Phase 3)**: Depends on Phase 2 (dashboard tab and component must exist). Adds chart to existing component.
- **User Story 3 (Phase 4)**: Depends on Phase 2 (dashboard component must exist). Adds OKR section. Independent of US2.
- **Polish (Phase 5)**: Depends on all phases completion.

### User Story Dependencies

- **User Story 1 (P1)**: Depends on Phase 1. Creates the base dashboard infrastructure (tab, component, API client).
- **User Story 2 (P2)**: Depends on US1 (extends dashboard.js component with chart). Requires Chart.js CDN from T010.
- **User Story 3 (P3)**: Depends on US1 (extends dashboard.js component with OKR section). Independent of US2.

### Within Each Phase

- Tests MUST be written and FAIL before implementation
- Use case before controller
- Controller before routes
- Routes before wiring
- Verify tests pass after implementation

### Parallel Opportunities

- T001 and T002 can run in parallel (different test files)
- T009 can run in parallel with T010 (different files)
- After US1, US2 and US3 can proceed in parallel (different sections of dashboard.js, but same file — sequential recommended)

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Full backend endpoint
2. Complete Phase 2: US1 — Dashboard tab + evaluation summary
3. **STOP and VALIDATE**: Dashboard shows evaluation data correctly
4. This already delivers the core user request (dashboard with evaluation summary)

### Incremental Delivery

1. Phase 1: Backend endpoint → Full API ready
2. Phase 2: US1 evaluation summary → MVP dashboard with tab + summary (MVP!)
3. Phase 3: US2 evolution chart → Visual trend analysis added
4. Phase 4: US3 OKR indicators → Complete dashboard experience
5. Phase 5: Polish → Coverage + validation

---

## Notes

- Total: 18 tasks across 5 phases
- Foundational: 8 tasks (full backend with tests)
- US1: 5 tasks (frontend MVP — tab, api client, component, wiring, Tailwind)
- US2: 1 task (Chart.js line chart rendering)
- US3: 1 task (OKR indicators rendering)
- Polish: 3 tasks (coverage, validation, regressions)
- No new database collections or schema changes
- Chart.js v4.5.1 loaded via CDN — no npm dependency
- Backend is a single endpoint returning all data — not split by user story
- Frontend rendering is incrementally added per user story
