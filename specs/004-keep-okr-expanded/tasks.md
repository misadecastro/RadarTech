# Tasks: Manter Estado Expandido da Árvore OKR

**Input**: Design documents from `/specs/004-keep-okr-expanded/`
**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, quickstart.md

**Tests**: Included per Constitution V (Test-Driven Development). TDD approach — tests written first.

**Organization**: Tasks grouped by user story. Frontend-only feature — no backend tasks.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup

**Purpose**: Add the new component file and script tag to existing project

- [x] T001 Add `<script>` tag for `expand-state.js` in `frontend/public/index.html` (before `okr-tree.js` script tag, since okr-tree will consume it)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Create the expand state tracker module — core building block that ALL user stories depend on

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

### Tests for Foundational Phase

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [x] T002 Write unit tests for `createExpandState()` in `frontend/tests/components/expand-state.test.js`: test `expandObjective(id)` adds ID to set, `collapseObjective(id)` removes it, `isObjectiveExpanded(id)` returns correct boolean, same for key result methods (`expandKeyResult`, `collapseKeyResult`, `isKeyResultExpanded`), `clear()` resets both sets, multiple IDs tracked independently, idempotent operations (expand twice, collapse twice)

### Implementation for Foundational Phase

- [x] T003 Create `createExpandState()` function in `frontend/public/js/components/expand-state.js`: returns object with two internal `Set<string>` (`expandedObjectives`, `expandedKeyResults`) and methods: `expandObjective(id)`, `collapseObjective(id)`, `isObjectiveExpanded(id)`, `expandKeyResult(id)`, `collapseKeyResult(id)`, `isKeyResultExpanded(id)`, `clear()`. Follow existing global function pattern (no ES6 modules).

**Checkpoint**: `createExpandState()` unit tests pass. State tracker API is fully functional and tested.

---

## Phase 3: User Story 1 — Preservar expansão ao criar iniciativa (Priority: P1) 🎯 MVP

**Goal**: When a user creates a new initiative, the parent objective and key result remain expanded, and the new initiative is visible immediately.

**Independent Test**: Expand an objective and a key result, create an initiative, verify both remain expanded with the new initiative visible in the list.

### Tests for User Story 1

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [x] T004 [US1] Write integration test in `frontend/tests/components/okr-tree-expand.test.js`: test that `renderOkrTree()` with a pre-populated `expandState` (objective ID marked expanded) renders that objective's body without `hidden` class and toggle arrow as `▼` (&#9660;). Test that non-expanded objectives render with `hidden` class and arrow as `▶` (&#9654;).
- [x] T005 [US1] Write integration test in `frontend/tests/components/okr-tree-expand.test.js`: test that `renderKeyResults()` with a pre-populated `expandState` (key result ID marked expanded) renders that key result's body without `hidden` class. Test that non-expanded key results render with `hidden` class.
- [x] T006 [US1] Write integration test in `frontend/tests/components/okr-tree-expand.test.js`: test that clicking an objective header to expand it calls `expandState.expandObjective(id)`, and clicking to collapse calls `expandState.collapseObjective(id)`. Same for key result toggle and `expandKeyResult`/`collapseKeyResult`.

### Implementation for User Story 1

- [x] T007 [US1] Modify `renderOkrTree(container, objectives, handlers, expandState)` in `frontend/public/js/components/okr-tree.js` to accept a 4th parameter `expandState`. For each objective: if `expandState && expandState.isObjectiveExpanded(obj.id)`, render the objective body without `hidden` class and set toggle arrow to `&#9660;`. Call `handlers.onExpandObjective()` for expanded objectives to lazy-load key results.
- [x] T008 [US1] Modify the objective header click handler in `frontend/public/js/components/okr-tree.js` (around line 74-84): after toggling `hidden` class, update `expandState` — if body is now visible call `expandState.expandObjective(obj.id)`, otherwise call `expandState.collapseObjective(obj.id)`.
- [x] T009 [US1] Modify `renderKeyResults(container, keyResults, handlers, expandState)` in `frontend/public/js/components/okr-tree.js` to accept a 4th parameter `expandState`. For each key result: if `expandState && expandState.isKeyResultExpanded(kr.id)`, render the body and "add initiative" button without `hidden` class, set toggle arrow to `&#9660;`, and call `handlers.onExpandKeyResult()` to lazy-load initiatives.
- [x] T010 [US1] Modify the key result header click handler in `frontend/public/js/components/okr-tree.js` (around line 158-166): after toggling `hidden` class, update `expandState` — if body is now visible call `expandState.expandKeyResult(kr.id)`, otherwise call `expandState.collapseKeyResult(kr.id)`.
- [x] T011 [US1] Pass `expandState` through the render chain in `frontend/public/js/components/okr-tree.js`: `renderOkrTree()` must pass `expandState` to `renderKeyResults()` when rendering key results inside the `onExpandObjective` handler call and during initial expanded render.
- [x] T012 [US1] Modify `frontend/public/js/app.js`: create `const expandState = createExpandState()` at module level. Update `loadOkrTree()` to call `renderOkrTree(okrTreeContainer, result.data, okrHandlers, expandState)`. Update `onExpandObjective` and `onExpandKeyResult` handlers to pass `expandState` to `renderKeyResults` and `renderInitiatives` respectively.

**Checkpoint**: Expand an objective + key result → create an initiative → both remain expanded, new initiative visible. US1 acceptance scenarios pass.

---

## Phase 4: User Story 2 — Preservar expansão ao atualizar iniciativa (Priority: P2)

**Goal**: When a user updates an initiative's status or progress, the expand/collapse state of the entire tree is preserved.

**Independent Test**: Expand objectives and key results, change an initiative's status or progress slider, verify all nodes maintain their expand/collapse state.

### Tests for User Story 2

- [x] T013 [US2] Write integration test in `frontend/tests/components/okr-tree-expand.test.js`: simulate a full tree render with expanded state, then re-render (simulating what happens after `loadOkrTree()` is called following an initiative update) and verify the expand state is preserved across the re-render cycle.

### Implementation for User Story 2

- [x] T014 [US2] Verify in `frontend/public/js/app.js` that the `onUpdateInitiative` handler (line ~278-285) already benefits from the expandState wiring done in T012 — `loadOkrTree()` already passes `expandState`. No additional code changes expected; this task confirms the wiring works for initiative status and progress updates.

**Checkpoint**: Change initiative status dropdown → tree state preserved. Drag progress slider → tree state preserved. US2 acceptance scenarios pass.

---

## Phase 5: User Story 3 — Preservar expansão ao editar/excluir elementos (Priority: P3)

**Goal**: When editing or deleting any element (objective, key result, initiative), the expand/collapse state of remaining elements is preserved.

**Independent Test**: Expand multiple nodes, edit or delete an element, verify remaining nodes maintain their state.

### Tests for User Story 3

- [x] T015 [US3] Write integration test in `frontend/tests/components/okr-tree-expand.test.js`: test that after a re-render cycle (simulating edit/delete), expanded state is preserved for all remaining objectives and key results.
- [x] T016 [US3] Write unit test in `frontend/tests/components/expand-state.test.js`: test that calling `collapseObjective(id)` for a deleted objective's ID does not affect other expanded objectives. Same for key results.

### Implementation for User Story 3

- [x] T017 [US3] Verify in `frontend/public/js/app.js` that all edit/delete handlers (`onEditObjective`, `onDeleteObjective`, `onAddKeyResult`, `onEditKeyResult`, `onDeleteKeyResult`, `onEditInitiative`, `onDeleteInitiative`) already benefit from the expandState wiring — they all call `loadOkrTree()` which passes `expandState`. No additional code changes expected for standard edit/delete flows.
- [x] T018 [US3] Handle edge case in `frontend/public/js/app.js`: in `onDeleteObjective` handler, after successful deletion call `expandState.collapseObjective(obj.id)` to clean up the deleted ID from state. In `onDeleteKeyResult` handler, call `expandState.collapseKeyResult(kr.id)` to clean up.

**Checkpoint**: Edit an objective title → tree state preserved. Delete an initiative → parent KR and objective stay expanded. Delete an expanded objective → remaining objectives keep their state. US3 acceptance scenarios pass.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Final validation and cleanup

- [x] T019 Run all frontend tests (`npm test` in `frontend/`) and verify all pass with no regressions in existing slider-component and progress-bar tests
- [x] T020 Manual smoke test: open OKR tab → expand 2+ objectives → expand key results within each → create initiative → verify state preserved → update initiative status → verify state preserved → delete initiative → verify state preserved → reload page → verify all nodes start collapsed (session-only behavior per FR-006)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 (script tag must exist before tests can reference the module)
- **User Story 1 (Phase 3)**: Depends on Phase 2 (needs `createExpandState()` available)
- **User Story 2 (Phase 4)**: Depends on Phase 3 (needs expandState wiring in app.js and okr-tree.js)
- **User Story 3 (Phase 5)**: Depends on Phase 3 (needs expandState wiring in app.js and okr-tree.js)
- **Polish (Phase 6)**: Depends on all user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Depends on Foundational (Phase 2). This is the core implementation — creates all wiring.
- **User Story 2 (P2)**: Depends on US1 completion (uses the same expandState wiring). Primarily a verification + test task.
- **User Story 3 (P3)**: Depends on US1 completion (uses the same expandState wiring). Adds edge case handling for deletions.

### Within Each User Story

- Tests MUST be written and FAIL before implementation
- okr-tree.js changes before app.js changes (component before orchestration)
- Core render changes before toggle handler changes
- Story complete before moving to next priority

### Parallel Opportunities

- T004 + T005 + T006 can run in parallel (different test scenarios in same file, no dependencies between them)
- T007 + T009 can run in parallel (objective rendering vs key result rendering — different sections of okr-tree.js)
- T013 and T015 + T016 could run in parallel if US1 is complete (independent test scenarios)
- US2 and US3 can start in parallel after US1 is complete (different handlers, independent tests)

---

## Parallel Example: User Story 1

```bash
# Launch tests in parallel (different test scenarios):
Task: "T004 - Integration test for objective expand state rendering"
Task: "T005 - Integration test for key result expand state rendering"
Task: "T006 - Integration test for toggle state tracking"

# Launch objective + KR render changes in parallel (different functions):
Task: "T007 - Modify renderOkrTree for expandState"
Task: "T009 - Modify renderKeyResults for expandState"

# Then sequential (depends on T007 + T009):
Task: "T008 - Update objective toggle handler"
Task: "T010 - Update key result toggle handler"
Task: "T011 - Pass expandState through render chain"
Task: "T012 - Wire expandState in app.js"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (add script tag)
2. Complete Phase 2: Foundational (expand-state.js + unit tests)
3. Complete Phase 3: User Story 1 (okr-tree.js + app.js modifications)
4. **STOP and VALIDATE**: Create an initiative → verify objective + KR stay expanded
5. This alone solves the user's primary pain point

### Incremental Delivery

1. Complete Setup + Foundational → State tracker ready
2. Add User Story 1 → Test initiative creation → **MVP delivered!**
3. Add User Story 2 → Verify initiative updates preserve state → Enhanced
4. Add User Story 3 → Handle edit/delete edge cases → Complete feature
5. Each story adds confidence without breaking previous stories

---

## Notes

- [P] tasks = different files or functions, no dependencies
- [Story] label maps task to specific user story for traceability
- This is a frontend-only feature — no backend tasks, no API changes, no database changes
- Total: 20 tasks (1 setup, 2 foundational, 6 US1, 2 US2, 4 US3, 2 polish, 3 test-only)
- The bulk of implementation is in US1 (Phase 3) — US2 and US3 are primarily verification + edge cases
- Commit after each phase or logical group
