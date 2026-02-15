# Tasks: Sincronização de Progresso do Objetivo

**Input**: Design documents from `/specs/005-objective-progress-sync/`
**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, contracts/objectives-api.md

**Tests**: TDD approach per Constitution Principle V — tests written first, must fail before implementation.

**Organization**: Tasks grouped by user story. US1 and US2 share a foundational helper function.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2)
- Include exact file paths in descriptions

---

## Phase 1: Foundational (Shared Helper)

**Purpose**: Extract progress calculation into reusable helper used by both user stories

- [x] T001 [P] Write unit tests for calculateProgress helper in backend/tests/unit/application/helpers/calculateProgress.test.js — test: avg of initiatives per KR, avg of KRs per objective, empty KR list → 0, KR with no initiatives → 0, rounding to nearest integer
- [x] T002 Create calculateProgress helper function in backend/src/application/helpers/calculateProgress.js — pure function computing KR progress from initiatives and objective progress from KRs
- [x] T003 Run T001 tests to verify they pass with the helper implementation

**Checkpoint**: Progress calculation helper is fully tested and ready for use by both use cases

---

## Phase 2: User Story 1 - Progresso atualizado automaticamente na árvore OKR (Priority: P1) 🎯 MVP

**Goal**: After updating an initiative, the objective and key result progress bars update automatically in the expanded OKR tree.

**Independent Test**: Expand an objective, change an initiative's progress slider — verify KR and objective progress bars update immediately.

### Tests for User Story 1

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [x] T004 [US1] Write unit tests for refactored GetObjective use case in backend/tests/unit/application/objectives/GetObjective.test.js — verify it uses calculateProgress helper and returns correct progress values

### Implementation for User Story 1

- [x] T005 [US1] Refactor GetObjective use case in backend/src/application/use-cases/objectives/GetObjective.js — replace inline progress calculation with calculateProgress helper
- [x] T006 [US1] Run all existing tests to verify no regressions after refactor (npx jest --no-coverage)

**Checkpoint**: GetObjective uses shared helper. Existing progress cascade via `loadOkrTree()` → `getObjective()` continues working. FR-001, FR-005, FR-006, FR-007, FR-008 satisfied (progress cascade already works via frontend refresh after initiative update).

---

## Phase 3: User Story 2 - Progresso visível na listagem de objetivos (Priority: P2)

**Goal**: The objectives listing endpoint (`GET /api/objectives`) returns computed progress for each objective.

**Independent Test**: Create objectives with initiatives at various progress levels → call `GET /api/objectives` → verify each objective has correct `progress` field.

### Tests for User Story 2

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [x] T007 [P] [US2] Write unit tests for ListObjectives with progress in backend/tests/unit/application/objectives/ListObjectives.test.js — test: returns progress per objective, 0 when no KRs, 0 when KR has no initiatives, correct average calculation
- [x] T008 [P] [US2] Add integration tests for GET /api/objectives with progress in backend/tests/integration/api/objectives.test.js — test: response includes progress field, progress matches expected calculation, objective with no KRs has progress 0

### Implementation for User Story 2

- [x] T009 [US2] Modify ListObjectives use case in backend/src/application/use-cases/objectives/ListObjectives.js — inject keyResultRepository and initiativeRepository, compute progress for each objective using calculateProgress helper
- [x] T010 [US2] Update objectiveRoutes.js wiring in backend/src/infrastructure/web/routes/objectiveRoutes.js — pass keyResultRepository and initiativeRepository to ListObjectives constructor
- [x] T011 [US2] Run T007 and T008 tests to verify they pass

**Checkpoint**: GET /api/objectives returns progress. Frontend's `loadOkrTree()` now renders correct progress bars on listing without expansion. FR-004 satisfied.

---

## Phase 4: Polish & Validation

**Purpose**: Ensure full test coverage, no regressions, and quickstart validation

- [x] T012 Run full backend test suite with coverage (npx jest --coverage) — verify 80%+ threshold maintained
- [x] T013 Validate quickstart.md scenarios manually or via curl commands
- [x] T014 Run full test suite (backend + frontend) to confirm no regressions

---

## Dependencies & Execution Order

### Phase Dependencies

- **Foundational (Phase 1)**: No dependencies — start immediately
- **User Story 1 (Phase 2)**: Depends on Phase 1 (uses calculateProgress helper)
- **User Story 2 (Phase 3)**: Depends on Phase 1 (uses calculateProgress helper). Independent of US1.
- **Polish (Phase 4)**: Depends on Phase 2 and Phase 3 completion

### User Story Dependencies

- **User Story 1 (P1)**: Depends only on Phase 1 helper. Refactors GetObjective to use shared helper. No new API changes.
- **User Story 2 (P2)**: Depends only on Phase 1 helper. Modifies ListObjectives and route wiring. Independent of US1 refactor.

### Within Each User Story

- Tests MUST be written and FAIL before implementation
- Helper before use cases
- Use case before route wiring
- Verify tests pass after implementation

### Parallel Opportunities

- T001 (helper tests) has no dependencies — start immediately
- T007 and T008 can run in parallel (different test files)
- After Phase 1 completes, US1 and US2 can proceed in parallel (different files)

---

## Parallel Example: User Story 2

```bash
# Launch both test tasks in parallel (different files):
Task: "Unit tests for ListObjectives in backend/tests/unit/application/objectives/ListObjectives.test.js"
Task: "Integration tests for objectives API in backend/tests/integration/api/objectives.test.js"

# After tests written, implementation is sequential:
# T009 (ListObjectives) → T010 (routes) → T011 (verify)
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Foundational helper
2. Complete Phase 2: US1 — refactor GetObjective
3. **STOP and VALIDATE**: Progress cascade works when initiative is updated in expanded tree
4. This already delivers the core user request

### Incremental Delivery

1. Phase 1: calculateProgress helper → Reusable foundation
2. Phase 2: US1 refactor → Progress cascade works (MVP!)
3. Phase 3: US2 listing progress → Complete experience with listing progress
4. Phase 4: Polish → Coverage verification and validation

---

## Notes

- Total: 14 tasks across 4 phases
- US1: 3 tasks (refactor only — no new API endpoints)
- US2: 5 tasks (new functionality — listing returns progress)
- Foundational: 3 tasks (shared helper)
- Polish: 3 tasks (validation)
- No frontend changes needed — existing `loadOkrTree()` + `expandState` handles everything
- No database migrations — progress is computed, not stored
