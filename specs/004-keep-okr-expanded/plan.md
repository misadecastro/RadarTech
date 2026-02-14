# Implementation Plan: Manter Estado Expandido da Árvore OKR

**Branch**: `004-keep-okr-expanded` | **Date**: 2026-02-14 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/004-keep-okr-expanded/spec.md`

## Summary

Preserve the expand/collapse state of objectives and key results in the OKR tree across CRUD operations. Currently, every create/update/delete triggers `loadOkrTree()` which fully re-renders the tree, losing all expand/collapse state. The solution introduces an in-memory state tracker that records which nodes are expanded and restores that state after re-render.

**Scope**: Frontend-only. No backend, database, or API changes required.

## Technical Context

**Language/Version**: JavaScript ES6+ (Vanilla, no framework)
**Primary Dependencies**: None new — uses existing DOM APIs and Tailwind CSS
**Storage**: N/A (in-memory state only, no persistence)
**Testing**: Jest v30 + jsdom
**Target Platform**: Web browser (desktop)
**Project Type**: Web application (frontend only for this feature)
**Performance Goals**: Re-render with state restoration imperceptible to user (no flickering)
**Constraints**: Must follow existing global-function pattern (no ES6 modules); lazy-load children for restored expanded items
**Scale/Scope**: Typically 5-15 objectives, 1-5 KRs per objective, 1-10 initiatives per KR

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**RadarTech Constitution v1.0.0 Compliance**

### I. People-First Development ✅
- [x] **Code clarity**: State tracker has clear naming (`expandObjective`, `collapseObjective`, `isObjectiveExpanded`). Self-documenting API.
- [x] **Knowledge sharing**: Quickstart.md documents architecture and data flow. State tracker is simple enough for any team member to understand.
- [x] **Sustainable pace**: No technical debt introduced. Simple solution with no maintenance burden.
- [x] **Collaborative review**: Small changeset (3 modified files + 1 new file) — easy to review.

### II. Cost-Conscious Engineering ✅
- [x] **Infrastructure efficiency**: No additional API calls beyond existing lazy-load pattern. No new server-side resources.
- [x] **Development velocity**: Reuses existing render pipeline. Minimal code changes. No new dependencies.
- [x] **Maintenance burden**: State tracker is ~30 lines of code. No complex state management library.
- [x] **Scalability economics**: Designed for current OKR tree size (5-15 objectives). Two Sets of IDs — O(1) lookups.

### III. Innovation-Driven Features ✅
- [x] **Solves real problems**: Directly addresses user-reported UX pain point — losing navigation context after every operation.
- [x] **Embraces modern patterns**: Uses Set data structure for efficient state tracking. Clean separation of concerns.
- [x] **Measures impact**: Success criteria defined (SC-001 through SC-004) — 0 extra clicks, 100% state preservation.
- [x] **Iterates on feedback**: MVP approach — session-only state first, persistence can be added later if needed.

### IV. Clean Architecture (NON-NEGOTIABLE) ✅
- [x] **Layer independence**: This feature is frontend-only. No backend architecture changes. State tracker is a pure UI concern.
- [x] **Dependency rule**: State tracker depends on nothing. Rendering layer consumes it — dependency points inward.
- [x] **Testability by design**: State tracker is pure logic, testable without DOM. Render tests use jsdom.
- [x] **Clear boundaries**: State tracker (state) / okr-tree (rendering) / app (orchestration) — clear separation.

### V. Test-Driven Development ✅
- [x] **TDD for business logic**: State tracker tests written first — pure unit tests for add/remove/has/clear.
- [x] **Coverage targets**: State tracker: 100% coverage. Render integration: covers expand/collapse preservation scenarios.
- [x] **Integration tests**: Render tests verify DOM state after re-render with pre-populated tracker.
- [x] **Test pyramid**: Unit tests (state tracker) + integration tests (render flow). No E2E needed for this scope.

**Violations requiring justification**: None.

## Project Structure

### Documentation (this feature)

```text
specs/004-keep-okr-expanded/
├── plan.md              # This file
├── spec.md              # Feature specification
├── research.md          # Phase 0 research output
├── data-model.md        # Frontend state model (no backend changes)
├── quickstart.md        # Architecture and implementation guide
├── contracts/           # No API changes (README only)
│   └── README.md
├── checklists/
│   └── requirements.md  # Spec quality checklist
└── tasks.md             # Phase 2 output (created by /speckit.tasks)
```

### Source Code (repository root)

```text
frontend/
├── public/
│   ├── index.html                          # [MODIFY] Add script tag for expand-state.js
│   └── js/
│       ├── app.js                          # [MODIFY] Create expandState, pass to renderOkrTree
│       ├── components/
│       │   ├── expand-state.js             # [NEW] Expand state tracker
│       │   └── okr-tree.js                 # [MODIFY] Accept expandState, restore state on render
│       └── services/
│           └── okr-api-client.js           # [NO CHANGE]
└── tests/
    └── components/
        ├── expand-state.test.js            # [NEW] Unit tests for state tracker
        └── okr-tree-expand.test.js         # [NEW] Integration tests for state preservation
```

**Structure Decision**: Follows existing web application structure with `frontend/` directory. New `expand-state.js` component placed alongside other components in `frontend/public/js/components/`. Tests follow existing pattern in `frontend/tests/components/`.

## Complexity Tracking

No constitution violations. No complexity justifications needed.
