# Tasks: Descrição do Objetivo OKR

**Input**: Design documents from `/specs/003-objective-description/`
**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, contracts/

**Tests**: TDD approach per Constitution principle V. Tests written before implementation.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Foundational (Blocking Prerequisites)

**Purpose**: Domain entity and database schema changes that all user stories depend on

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [ ] T001 Add description field validation to Objective entity in `backend/src/domain/entities/Objective.js`: accept optional `description` parameter, trim whitespace, treat whitespace-only as empty/undefined, validate max 1000 characters, add `description` getter, include in `toJSON()` output (return undefined/null when not set)
- [ ] T002 Add description field to Mongoose schema in `backend/src/infrastructure/database/models/ObjectiveModel.js`: add `description` field as String, optional (not required), maxlength 1000, trim true

**Checkpoint**: Domain entity and database schema support the description field. All existing tests still pass (backward compatible).

---

## Phase 2: User Story 1 - Informar Descrição ao Criar Objetivo (Priority: P1) 🎯 MVP

**Goal**: Tech lead can create objectives with an optional description field

**Independent Test**: Create an objective with title, pillar, and description via API. Verify the description is saved and returned in the response. Create another objective without description. Verify it still works.

### Tests for User Story 1

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [ ] T003 [P] [US1] Write unit tests for description in Objective entity in `backend/tests/unit/domain/Objective.test.js`: test creates objective with description, test description is optional (no description works), test description trims whitespace, test whitespace-only description treated as empty, test description max 1000 chars accepted, test description over 1000 chars throws ValidationError, test toJSON includes description when set, test toJSON omits or nulls description when not set
- [ ] T004 [P] [US1] Write integration tests for POST /api/objectives with description in `backend/tests/integration/api/objectives.test.js`: test returns 201 with description in response, test returns 201 without description (backward compatible), test returns 400 when description exceeds 1000 characters

### Implementation for User Story 1

- [ ] T005 [US1] Verify Objective entity changes (T001) pass new unit tests (T003). If any test fails, adjust entity implementation until all description unit tests pass
- [ ] T006 [US1] Verify POST /api/objectives integration tests (T004) pass with entity + model changes. CreateObjective use case passes through entity.toJSON() — no use case changes needed
- [ ] T007 [US1] Add description textarea to objective form in `frontend/public/js/components/okr-objective-form.js`: add textarea field below pillar select with label "Descrição (opcional)", maxlength 1000, 3 rows, with character counter showing "0/1000", include description in form submit data, handle empty description as undefined (do not send empty string)
- [ ] T008 [US1] Run US1 tests (T003-T004) to verify all pass end-to-end

**Checkpoint**: Objectives can be created with or without description. API returns description in response. Frontend form includes description textarea.

---

## Phase 3: User Story 2 - Editar Descrição de Objetivo Existente (Priority: P2)

**Goal**: Tech lead can edit an existing objective to add, modify, or remove the description

**Independent Test**: Create objective without description, edit to add one, verify saved. Edit again to change it, verify updated. Edit to clear it, verify removed.

### Tests for User Story 2

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [ ] T009 [P] [US2] Write integration tests for PUT /api/objectives/:id with description in `backend/tests/integration/api/objectives.test.js`: test updates description on existing objective, test adds description to objective that had none, test removes description by sending empty string, test keeps other fields when only updating description

### Implementation for User Story 2

- [ ] T010 [US2] Verify UpdateObjective use case handles description through entity — no use case changes needed since it already merges `data.description !== undefined ? data.description : existing.description` pattern. If update tests fail, adjust `backend/src/application/use-cases/objectives/UpdateObjective.js` to include description in entity construction
- [ ] T011 [US2] Verify objective form pre-populates description when editing in `frontend/public/js/components/okr-objective-form.js`: ensure `existingData.description` is loaded into textarea value, character counter shows correct count for existing description
- [ ] T012 [US2] Run US2 tests (T009) to verify all pass end-to-end

**Checkpoint**: Objectives can be edited to add, modify, or remove descriptions. Form pre-populates existing description.

---

## Phase 4: User Story 3 - Visualizar Descrição na Árvore de OKRs (Priority: P3)

**Goal**: Description is displayed in the OKR tree below the objective title when present, hidden when not

**Independent Test**: Create two objectives — one with description, one without. View both in the OKR tree. First shows description below title in muted text, second shows no extra text.

### Implementation for User Story 3

- [ ] T013 [US3] Update objective card in `frontend/public/js/components/okr-tree.js`: in `renderOkrTree()` function, add description display below the title (`<h3>` element). Show description as a `<p>` element with classes `text-sm text-gray-500 mt-1` (smaller, muted text). Only render if `obj.description` is truthy. Preserve line breaks using `white-space: pre-line` or by splitting on `\n`. Use `escapeHtml()` for XSS prevention.
- [ ] T014 [US3] Rebuild Tailwind CSS for production: `npx tailwindcss -i frontend/src/styles/input.css -o frontend/public/css/output.css --minify`
- [ ] T015 [US3] Manually verify in browser: create objective with description, verify it shows below title. Create objective without description, verify no extra text. Edit objective to add/remove description, verify display updates.

**Checkpoint**: All 3 user stories complete. Description is created, edited, and displayed correctly.

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Final validation and coverage check

- [ ] T016 [P] Run full backend test suite with coverage (`npx jest --coverage` in backend/) and verify coverage remains above 80% threshold
- [ ] T017 [P] Run full frontend test suite (`npx jest` in frontend/) and verify all tests pass
- [ ] T018 Validate quickstart.md: follow all steps in `specs/003-objective-description/quickstart.md` (create with description, create without, update description, remove description, verify tree display)
- [ ] T019 Run final full test suite (backend + frontend) and verify all tests pass

---

## Dependencies & Execution Order

### Phase Dependencies

- **Foundational (Phase 1)**: No dependencies — start immediately
- **US1 (Phase 2)**: Depends on Foundational (Phase 1) — MVP delivery
- **US2 (Phase 3)**: Depends on US1 (Phase 2) — edit requires create to exist
- **US3 (Phase 4)**: Depends on US1 (Phase 2) — display requires data to exist
- **Polish (Phase 5)**: Depends on all user stories being complete

### User Story Dependencies

- **US1 (P1)**: Depends on Foundational phase. Standalone MVP — creates objectives with description.
- **US2 (P2)**: Depends on US1 (needs objectives with description to exist for editing)
- **US3 (P3)**: Depends on US1 (needs objectives with description to exist for display). Can run in parallel with US2.

### Within Each User Story

1. Tests FIRST → verify they FAIL
2. Implementation (entity/model changes already done in Foundational)
3. Frontend components
4. Run tests → verify they PASS

### Parallel Opportunities

- T003 and T004 can run in parallel (unit vs integration tests for US1)
- T009 can run in parallel with US3 implementation (different files)
- T016 and T017 can run in parallel (backend vs frontend test suites)
- US2 and US3 can proceed in parallel after US1 is complete

---

## Parallel Example: User Story 1

```bash
# Launch US1 tests in parallel (both create test files):
Task: "Write unit tests for description in Objective entity"
Task: "Write integration tests for POST /api/objectives with description"

# After tests written, verify entity + model changes pass them:
Task: "Verify Objective entity changes pass new unit tests"
Task: "Verify POST /api/objectives integration tests pass"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Foundational (entity + model)
2. Complete Phase 2: User Story 1 (create with description)
3. **STOP and VALIDATE**: Test creating objectives with and without description
4. Deploy/demo if ready

### Incremental Delivery

1. Foundational → Entity + Model ready
2. Add US1 → Create with description → Test → Deploy (MVP!)
3. Add US2 → Edit description → Test → Deploy
4. Add US3 → Display in tree → Test → Deploy
5. Each story adds value without breaking previous stories

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- No new files created — all changes modify existing files
- Use cases (CreateObjective, UpdateObjective, GetObjective, ListObjectives) require NO changes — they pass through entity.toJSON() which automatically includes description
- MongoObjectiveRepository requires NO changes — toPlainObject() maps all document fields
- Controllers require NO changes — they forward request body to use cases
- Routes require NO changes — existing endpoints handle the new field automatically
