# Tasks: Lançamento da Avaliação Mensal

**Input**: Design documents from `/specs/001-monthly-evaluation/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/api.md

**Tests**: Included per Constitution Principle V (TDD mandatory for business logic).

**Organization**: Tasks grouped by user story (US1-US4) for independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3, US4)
- Paths use web app convention: `backend/src/`, `frontend/public/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize backend and frontend projects with dependencies and tooling

- [x] T001 Create backend project directory structure per plan.md: `backend/src/{domain/entities,domain/value-objects,application/use-cases,application/repositories,infrastructure/database/models,infrastructure/web/routes,interfaces/controllers}` and `backend/tests/{unit/domain,unit/application,integration/api}`
- [x] T002 Initialize backend Node.js project with `npm init` and install dependencies (express, mongoose, dotenv, cors) and dev dependencies (jest, supertest, nodemon) in `backend/package.json`
- [x] T003 [P] Create frontend project directory structure per plan.md: `frontend/public/js/{components,services}`, `frontend/src/styles/`, `frontend/tests/components/`
- [x] T004 [P] Initialize frontend project with `npm init` and install Tailwind CSS dependencies (tailwindcss) in `frontend/package.json`
- [x] T005 Configure Jest in `backend/jest.config.js` with test paths for unit and integration directories
- [x] T006 [P] Configure Tailwind CSS in `frontend/tailwind.config.js` to scan `frontend/public/**/*.{html,js}` and create base input stylesheet in `frontend/src/styles/input.css`
- [x] T007 Create `backend/.env` with PORT=3000 and MONGODB_URI=mongodb://localhost:27017/radartech, and add `.env` to `.gitignore`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Domain entities, database connection, Express app skeleton, and error handling that ALL user stories depend on

**CRITICAL**: No user story work can begin until this phase is complete

### Tests for Foundation

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [x] T008 [P] Write unit tests for PerformanceRating value object in `backend/tests/unit/domain/PerformanceRating.test.js`: test classify(0) through classify(10) returns correct rating/label/color, test boundary values (4→BELOW, 5→WITHIN, 7→WITHIN, 8→ABOVE), test invalid scores throw error
- [x] T009 [P] Write unit tests for MonthlyEvaluation entity in `backend/tests/unit/domain/MonthlyEvaluation.test.js`: test valid creation, test month validation (1-12), test year validation (2020-2100), test score validation (0-10 integers only), test optional text fields, test rejection of decimal scores, test rejection of out-of-range values

### Implementation for Foundation

- [x] T010 [P] Implement PerformanceRating value object in `backend/src/domain/value-objects/PerformanceRating.js`: static classify(score) method returning `{ rating, label, color }` per data-model.md classification table (BELOW_EXPECTED/#EF4444, WITHIN_EXPECTED/#EAB308, ABOVE_EXPECTED/#22C55E)
- [x] T011 [P] Implement MonthlyEvaluation domain entity in `backend/src/domain/entities/MonthlyEvaluation.js`: constructor validates all 7 domain rules from data-model.md, throws ValidationError for invalid data, exposes getters for all fields
- [x] T012 [P] Create domain error classes in `backend/src/domain/errors.js`: ValidationError, DuplicateCompetencyError, EvaluationNotFoundError — each with message and optional details array
- [x] T013 Define EvaluationRepository interface in `backend/src/application/repositories/EvaluationRepository.js`: class with methods create(evaluation), findAll(), findById(id), update(id, evaluation), delete(id), findByCompetency(month, year) — all throw "Not implemented" by default
- [x] T014 Create Mongoose schema and model in `backend/src/infrastructure/database/models/EvaluationModel.js`: fields per data-model.md, compound unique index on `{ year: -1, month: -1 }`, timestamps enabled, score validators (0-10 integer), month validator (1-12)
- [x] T015 Implement MongoDB connection module in `backend/src/infrastructure/database/connection.js`: connect(uri) function using Mongoose, handle connection errors, export disconnect() for tests
- [x] T016 Implement MongoEvaluationRepository in `backend/src/infrastructure/database/MongoEvaluationRepository.js`: extends EvaluationRepository interface, implements all methods using EvaluationModel, maps Mongoose documents to domain entities, catches MongoDB duplicate key error (code 11000) and throws DuplicateCompetencyError
- [x] T017 Create Express app in `backend/src/infrastructure/web/app.js`: configure express.json(), cors(), serve static files from `frontend/public/`, mount API routes at `/api`, add error handling middleware that maps domain errors to HTTP status codes (400/404/409/500) with Portuguese messages per contracts/api.md
- [x] T018 Create server entry point in `backend/src/infrastructure/web/server.js`: load env vars, connect to MongoDB, start Express app on PORT, log startup message
- [x] T019 Run foundation tests to verify T008-T009 pass with T010-T011 implementations

**Checkpoint**: Domain model validated, database connected, Express app running, error handling in place. Ready for user story implementation.

---

## Phase 3: User Story 1 - Registrar Nova Avaliação Mensal (Priority: P1) MVP

**Goal**: Tech lead can create a new monthly evaluation with competency selection, 3 pillar sliders (0-10), and text fields for positive/negative points

**Independent Test**: Create evaluation for Jan/2026 with scores 8/6/3, verify it persists and shows correct classifications (Acima/Dentro/Abaixo do Esperado)

### Tests for User Story 1

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [x] T020 [P] [US1] Write unit tests for CreateEvaluation use case in `backend/tests/unit/application/CreateEvaluation.test.js`: test successful creation with valid data, test validation error for missing competency, test duplicate competency rejection (409), test scores default to 0, test optional text fields accepted as empty
- [x] T021 [P] [US1] Write integration tests for POST /api/evaluations in `backend/tests/integration/api/evaluations.test.js` (create section): test 201 response with valid body, test 400 for missing month/year, test 400 for invalid score (11, -1, 3.5), test 409 for duplicate competency, verify response matches contract schema

### Implementation for User Story 1

- [x] T022 [US1] Implement CreateEvaluation use case in `backend/src/application/use-cases/CreateEvaluation.js`: receives repository via constructor, execute(data) method creates MonthlyEvaluation entity, checks uniqueness via repository.findByCompetency(), calls repository.create(), returns created evaluation
- [x] T023 [US1] Implement create method in EvaluationController in `backend/src/interfaces/controllers/EvaluationController.js`: extract body from req, call CreateEvaluation use case, return 201 with created evaluation JSON, catch and forward errors to Express error middleware
- [x] T024 [US1] Create evaluation routes in `backend/src/infrastructure/web/routes/evaluationRoutes.js`: POST /api/evaluations → EvaluationController.create, wire up controller with MongoEvaluationRepository dependency injection
- [x] T025 [P] [US1] Create base HTML page in `frontend/public/index.html`: page layout with Tailwind CSS, header "RadarTech - Avaliação Mensal", empty evaluation list container, "Nova Avaliação" button, include output.css and app.js
- [x] T026 [P] [US1] Implement slider-component in `frontend/public/js/components/slider-component.js`: function createSlider(name, label) returning HTML with `<input type="range" min="0" max="10" step="1">`, numeric value display, real-time classification label and color using PerformanceRating logic (0-4 red, 5-7 yellow, 8-10 green per FR-003/FR-010/FR-011)
- [x] T027 [US1] Implement evaluation-form component in `frontend/public/js/components/evaluation-form.js`: form with month/year select (competency), 3 sliders (Redução de Custos, Cuidamos das Pessoas, Inovação) using slider-component, textarea for Pontos Positivos, textarea for Pontos Negativos, Save and Cancel buttons, form validation (competency required)
- [x] T028 [US1] Implement API client in `frontend/public/js/services/api-client.js`: createEvaluation(data) function using fetch POST to /api/evaluations, handle 201/400/409 responses, return parsed JSON or throw with error message
- [x] T029 [US1] Implement app.js entry point in `frontend/public/js/app.js`: initialize evaluation form, wire form submit to API client createEvaluation(), show success/error messages, display competency month names in Portuguese
- [x] T030 [US1] Build Tailwind CSS output: run `npx tailwindcss -i frontend/src/styles/input.css -o frontend/public/css/output.css`
- [x] T031 [US1] Run US1 tests (T020-T021) to verify all pass end-to-end

**Checkpoint**: User Story 1 fully functional. Tech lead can create evaluations with sliders, see classifications, and data persists in MongoDB. MVP deliverable.

---

## Phase 4: User Story 2 - Consultar Avaliações Registradas (Priority: P2)

**Goal**: Tech lead can view a list of all registered evaluations ordered by competency (most recent first), with pillar scores and classifications displayed

**Independent Test**: Access listing page, verify all evaluations show with correct scores, classifications, and ordering

### Tests for User Story 2

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [x] T032 [P] [US2] Write unit tests for ListEvaluations use case in `backend/tests/unit/application/ListEvaluations.test.js`: test returns all evaluations sorted by year desc then month desc, test returns empty array when no evaluations exist, test returns total count
- [x] T033 [P] [US2] Write unit tests for GetEvaluation use case in `backend/tests/unit/application/GetEvaluation.test.js`: test returns evaluation by valid id, test throws EvaluationNotFoundError for invalid id (handling added here, but test file is `backend/tests/unit/application/GetEvaluation.test.js`)
- [x] T034 [P] [US2] Write integration tests for GET endpoints in `backend/tests/integration/api/evaluations.test.js` (list/get section): test GET /api/evaluations returns 200 with data array and total, test empty list returns `{ data: [], total: 0 }`, test GET /api/evaluations/:id returns 200, test GET /api/evaluations/:invalidId returns 404

### Implementation for User Story 2

- [x] T035 [P] [US2] Implement ListEvaluations use case in `backend/src/application/use-cases/ListEvaluations.js`: receives repository via constructor, execute() calls repository.findAll() which returns sorted results, returns `{ data, total }`
- [x] T036 [P] [US2] Implement GetEvaluation use case in `backend/src/application/use-cases/GetEvaluation.js`: receives repository via constructor, execute(id) calls repository.findById(id), throws EvaluationNotFoundError if null, returns evaluation
- [x] T037 [US2] Add list and getById methods to EvaluationController in `backend/src/interfaces/controllers/EvaluationController.js`: list() calls ListEvaluations use case returns 200 with `{ data, total }`, getById() calls GetEvaluation use case returns 200 with evaluation
- [x] T038 [US2] Add GET routes in `backend/src/infrastructure/web/routes/evaluationRoutes.js`: GET /api/evaluations → controller.list, GET /api/evaluations/:id → controller.getById
- [x] T039 [US2] Implement evaluation-list component in `frontend/public/js/components/evaluation-list.js`: render list of evaluations as cards/rows showing competency (month name PT-BR + year), 3 pillar scores with classification badges (colored: red/yellow/green), truncated positive/negative points preview, click handler to show full details, empty state message with "Criar primeira avaliação" button
- [x] T040 [US2] Update app.js in `frontend/public/js/app.js`: on page load call API client to fetch evaluations and render evaluation-list, add click handler on list items to show detail view with full positive/negative points text
- [x] T041 [US2] Add listEvaluations() and getEvaluation(id) functions to API client in `frontend/public/js/services/api-client.js`: GET /api/evaluations and GET /api/evaluations/:id
- [x] T042 [US2] Run US2 tests (T032-T034) to verify all pass end-to-end

**Checkpoint**: User Stories 1 AND 2 functional. Tech lead can create and view evaluations with full listing and detail views.

---

## Phase 5: User Story 3 - Editar Avaliação Existente (Priority: P3)

**Goal**: Tech lead can edit any field of an existing evaluation, including competency, scores, and text fields, with real-time classification update

**Independent Test**: Select existing evaluation, change Inovação from 3 to 8, verify classification changes from "Abaixo" to "Acima" and persists

### Tests for User Story 3

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [x] T043 [P] [US3] Write unit tests for UpdateEvaluation use case in `backend/tests/unit/application/UpdateEvaluation.test.js`: test successful update with valid data, test throws EvaluationNotFoundError for non-existent id, test throws DuplicateCompetencyError when changing competency to existing one, test allows update when competency unchanged (same month/year)
- [x] T044 [P] [US3] Write integration tests for PUT /api/evaluations/:id in `backend/tests/integration/api/evaluations.test.js` (update section): test 200 response with updated data, test 404 for non-existent id, test 409 for duplicate competency change, test 400 for invalid score values, verify updatedAt changes

### Implementation for User Story 3

- [x] T045 [US3] Implement UpdateEvaluation use case in `backend/src/application/use-cases/UpdateEvaluation.js`: receives repository via constructor, execute(id, data) loads existing evaluation, validates new data as MonthlyEvaluation entity, if competency changed checks uniqueness via findByCompetency() excluding current id, calls repository.update(), returns updated evaluation
- [x] T046 [US3] Add update method to EvaluationController in `backend/src/interfaces/controllers/EvaluationController.js`: extract id from params and body from req, call UpdateEvaluation use case, return 200 with updated evaluation
- [x] T047 [US3] Add PUT route in `backend/src/infrastructure/web/routes/evaluationRoutes.js`: PUT /api/evaluations/:id → controller.update
- [x] T048 [US3] Add edit functionality to frontend in `frontend/public/js/app.js`: "Editar" button on evaluation detail/list, open evaluation-form pre-populated with existing data, form submit calls updateEvaluation API, refresh list on success, "Cancelar" button discards changes
- [x] T049 [US3] Add updateEvaluation(id, data) function to API client in `frontend/public/js/services/api-client.js`: PUT /api/evaluations/:id with full body, handle 200/400/404/409 responses
- [x] T050 [US3] Run US3 tests (T043-T044) to verify all pass end-to-end

**Checkpoint**: User Stories 1, 2, AND 3 functional. Full create, read, and update cycle working.

---

## Phase 6: User Story 4 - Excluir Avaliação (Priority: P4)

**Goal**: Tech lead can delete an evaluation with mandatory confirmation dialog before permanent removal

**Independent Test**: Select evaluation, click "Excluir", confirm in dialog, verify evaluation disappears from list

### Tests for User Story 4

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [x] T051 [P] [US4] Write unit tests for DeleteEvaluation use case in `backend/tests/unit/application/DeleteEvaluation.test.js`: test successful deletion, test throws EvaluationNotFoundError for non-existent id
- [x] T052 [P] [US4] Write integration tests for DELETE /api/evaluations/:id in `backend/tests/integration/api/evaluations.test.js` (delete section): test 204 response on successful delete, test 404 for non-existent id, verify evaluation no longer appears in GET list after deletion

### Implementation for User Story 4

- [x] T053 [US4] Implement DeleteEvaluation use case in `backend/src/application/use-cases/DeleteEvaluation.js`: receives repository via constructor, execute(id) checks existence via findById(), throws EvaluationNotFoundError if not found, calls repository.delete(id)
- [x] T054 [US4] Add delete method to EvaluationController in `backend/src/interfaces/controllers/EvaluationController.js`: extract id from params, call DeleteEvaluation use case, return 204 No Content
- [x] T055 [US4] Add DELETE route in `backend/src/infrastructure/web/routes/evaluationRoutes.js`: DELETE /api/evaluations/:id → controller.delete
- [x] T056 [US4] Add delete functionality to frontend in `frontend/public/js/app.js`: "Excluir" button on evaluation detail/list, show confirmation dialog ("Tem certeza que deseja excluir esta avaliação?"), on confirm call deleteEvaluation API, refresh list on success, on cancel do nothing
- [x] T057 [US4] Add deleteEvaluation(id) function to API client in `frontend/public/js/services/api-client.js`: DELETE /api/evaluations/:id, handle 204/404 responses
- [x] T058 [US4] Run US4 tests (T051-T052) to verify all pass end-to-end

**Checkpoint**: Full CRUD cycle complete. All 4 user stories independently functional.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Final quality improvements, test coverage verification, and documentation

- [x] T059 [P] Run full test suite (`npm test` in backend/) and verify coverage meets 80% threshold for backend business logic
- [x] T060 [P] Write slider-component tests in `frontend/tests/components/slider-component.test.js`: test value display updates on slider change, test classification label/color changes at boundaries (4→5, 7→8)
- [x] T061 Rebuild Tailwind CSS for production: `npx tailwindcss -i frontend/src/styles/input.css -o frontend/public/css/output.css --minify`
- [x] T062 Add npm scripts to `backend/package.json`: "start", "dev" (nodemon), "test", "test:unit", "test:integration", "test:coverage"
- [x] T063 [P] Add npm scripts to `frontend/package.json`: "build:css", "watch:css", "test"
- [x] T064 Validate quickstart.md: follow all setup steps from scratch, verify application starts and all CRUD operations work end-to-end
- [x] T065 Run final full test suite and verify all tests pass

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - start immediately
- **Foundational (Phase 2)**: Depends on Setup (Phase 1) completion - BLOCKS all user stories
- **US1 (Phase 3)**: Depends on Foundational (Phase 2) - MVP delivery
- **US2 (Phase 4)**: Depends on Foundational (Phase 2) - Can run in parallel with US1 if staffed
- **US3 (Phase 5)**: Depends on Foundational (Phase 2) - Can run in parallel with US1/US2
- **US4 (Phase 6)**: Depends on Foundational (Phase 2) - Can run in parallel with US1/US2/US3
- **Polish (Phase 7)**: Depends on all user stories being complete

### User Story Dependencies

- **US1 (P1)**: No dependencies on other stories. Standalone MVP.
- **US2 (P2)**: No backend dependency on US1. Frontend listing can work independently. Benefits from US1 for test data.
- **US3 (P3)**: No backend dependency. Frontend edit reuses form from US1 (evaluation-form.js). Best done after US1.
- **US4 (P4)**: No backend dependency. Frontend delete button added to listing/detail. Best done after US2.

### Within Each User Story

1. Tests FIRST → verify they FAIL
2. Use cases (business logic)
3. Controller methods (HTTP mapping)
4. Route wiring
5. Frontend components
6. API client functions
7. App.js integration
8. Run tests → verify they PASS

### Parallel Opportunities

**Phase 1**: T003+T004 can run in parallel with T001+T002 (frontend setup || backend setup)
**Phase 2**: T008+T009 (tests), T010+T011+T012 (domain implementations) all parallelizable
**Phase 3**: T020+T021 (tests), T025+T026 (HTML+slider) parallelizable
**Phase 4**: T032+T033+T034 (tests), T035+T036 (use cases) parallelizable
**Phase 5**: T043+T044 (tests) parallelizable
**Phase 6**: T051+T052 (tests) parallelizable
**Phase 7**: T059+T060+T063 parallelizable

---

## Parallel Example: User Story 1

```text
# Step 1 - Write tests in parallel:
Task T020: "Unit tests for CreateEvaluation in backend/tests/unit/application/CreateEvaluation.test.js"
Task T021: "Integration tests for POST /api/evaluations in backend/tests/integration/api/evaluations.test.js"

# Step 2 - Build backend (sequential, depends on tests):
Task T022: "CreateEvaluation use case in backend/src/application/use-cases/CreateEvaluation.js"
Task T023: "EvaluationController.create in backend/src/interfaces/controllers/EvaluationController.js"
Task T024: "POST route in backend/src/infrastructure/web/routes/evaluationRoutes.js"

# Step 3 - Build frontend in parallel:
Task T025: "Base HTML in frontend/public/index.html"
Task T026: "Slider component in frontend/public/js/components/slider-component.js"

# Step 4 - Wire frontend (sequential, depends on components):
Task T027: "Evaluation form in frontend/public/js/components/evaluation-form.js"
Task T028: "API client in frontend/public/js/services/api-client.js"
Task T029: "App.js entry point in frontend/public/js/app.js"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (~7 tasks)
2. Complete Phase 2: Foundational (~12 tasks)
3. Complete Phase 3: User Story 1 (~12 tasks)
4. **STOP and VALIDATE**: Create an evaluation via the form, verify slider classifications and persistence
5. Deploy/demo if ready — this is a fully functional MVP

### Incremental Delivery

1. Setup + Foundational → Foundation ready (T001-T019)
2. Add US1 (Create) → Test → Deploy (MVP!)
3. Add US2 (Read/List) → Test → Deploy
4. Add US3 (Edit) → Test → Deploy
5. Add US4 (Delete) → Test → Deploy
6. Polish → Final deployment

### Recommended Execution (Single Developer)

Follow phases sequentially P1 → P2 → P3 → P4:
- **Day 1**: Setup + Foundation + US1 tests (T001-T021)
- **Day 2**: US1 implementation + US2 (T022-T042)
- **Day 3**: US3 + US4 + Polish (T043-T065)

---

## Notes

- [P] tasks = different files, no dependencies on incomplete tasks
- [USn] label maps task to specific user story for traceability
- Constitution Principle V mandates TDD: write tests FIRST, verify FAIL, then implement
- All error messages in Portuguese per contracts/api.md
- PerformanceRating classification is a pure function shared between backend validation and frontend display
- Commit after each completed task or logical group
- Stop at any checkpoint to validate independently
