# Tasks: Gestão de OKRs

**Input**: Design documents from `/specs/002-okr-tracking/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/api.md

**Tests**: Included per Constitution Principle V (TDD mandatory for business logic).

**Organization**: Tasks grouped by user story (US1-US6) for independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Paths use web app convention: `backend/src/`, `frontend/public/`

---

## Phase 1: Setup

**Purpose**: Create directory structure for OKR entities within existing project

- [x] T001 Create backend directory structure for OKR feature: `backend/src/application/use-cases/{objectives,key-results,initiatives}`, `backend/tests/unit/application/{objectives,key-results,initiatives}`, `backend/tests/integration/api/` (already exists)
- [x] T002 [P] Create frontend directory structure: verify `frontend/public/js/components/` and `frontend/public/js/services/` exist (already created in feature 001)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Domain entities, value objects, errors, DB models, repositories, and shared infrastructure that ALL user stories depend on

**CRITICAL**: No user story work can begin until this phase is complete

### Tests for Foundation

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [x] T003 [P] Write unit tests for Pillar value object in `backend/tests/unit/domain/Pillar.test.js`: test all 3 valid pillar values (COST_REDUCTION, INNOVATION, PEOPLE_CARE) return correct labels, test invalid pillar throws error, test isValid() method
- [x] T004 [P] Write unit tests for InitiativeStatus value object in `backend/tests/unit/domain/InitiativeStatus.test.js`: test all 3 valid statuses (IN_PROGRESS, COMPLETED, CANCELLED) return correct Portuguese labels, test invalid status throws error
- [x] T005 [P] Write unit tests for ProgressClassification value object in `backend/tests/unit/domain/ProgressClassification.test.js`: test classify(0-39) returns LOW/#EF4444, test classify(40-69) returns MEDIUM/#EAB308, test classify(70-100) returns HIGH/#22C55E, test boundary values (39→40, 69→70), test invalid values throw error
- [x] T006 [P] Write unit tests for Objective entity in `backend/tests/unit/domain/Objective.test.js`: test valid creation with title and pillar, test title required validation, test title max 200 chars, test pillar must be valid enum, test toJSON() output
- [x] T007 [P] Write unit tests for KeyResult entity in `backend/tests/unit/domain/KeyResult.test.js`: test valid creation with title and objectiveId, test title required validation, test title max 200 chars, test objectiveId required, test toJSON() output
- [x] T008 [P] Write unit tests for Initiative entity in `backend/tests/unit/domain/Initiative.test.js`: test valid creation with title and keyResultId, test defaults (status=IN_PROGRESS, progress=0), test title max 500 chars, test progress range 0-100, test progress must be integer, test status must be valid enum, test status COMPLETED forces progress=100, test status COMPLETED blocks progress edit, test status CANCELLED preserves progress, test reactivation to IN_PROGRESS allows editing, test toJSON() output

### Implementation for Foundation

- [x] T009 [P] Implement Pillar value object in `backend/src/domain/value-objects/Pillar.js`: static constants COST_REDUCTION/INNOVATION/PEOPLE_CARE with Portuguese labels ("Redução de Custo"/"Inovação"/"Cuidamos das Pessoas"), isValid(pillar) method, getLabel(pillar) method
- [x] T010 [P] Implement InitiativeStatus value object in `backend/src/domain/value-objects/InitiativeStatus.js`: static constants IN_PROGRESS/COMPLETED/CANCELLED with Portuguese labels ("Em Andamento"/"Concluído"/"Cancelado"), isValid(status) method, getLabel(status) method
- [x] T011 [P] Implement ProgressClassification value object in `backend/src/domain/value-objects/ProgressClassification.js`: static classify(percentage) returning `{ level, label, color }` — LOW/#EF4444 (0-39), MEDIUM/#EAB308 (40-69), HIGH/#22C55E (70-100)
- [x] T012 [P] Implement Objective domain entity in `backend/src/domain/entities/Objective.js`: constructor validates title (required, max 200 chars, trimmed) and pillar (valid enum via Pillar.isValid), toJSON() method
- [x] T013 [P] Implement KeyResult domain entity in `backend/src/domain/entities/KeyResult.js`: constructor validates title (required, max 200 chars, trimmed) and objectiveId (required), toJSON() method
- [x] T014 [P] Implement Initiative domain entity in `backend/src/domain/entities/Initiative.js`: constructor validates title (required, max 500 chars, trimmed), keyResultId (required), status (valid enum, default IN_PROGRESS), progress (integer 0-100, default 0). Enforce: COMPLETED→progress=100, COMPLETED blocks progress edit, CANCELLED preserves progress. toJSON() method
- [x] T015 Add new domain error classes to `backend/src/domain/errors.js`: ObjectiveNotFoundError, KeyResultNotFoundError, InitiativeNotFoundError — each with message property, following existing pattern (e.g., EvaluationNotFoundError)
- [x] T016 [P] Define ObjectiveRepository interface in `backend/src/application/repositories/ObjectiveRepository.js`: methods create(objective), findAll(), findById(id), update(id, objective), delete(id) — all throw "Not implemented"
- [x] T017 [P] Define KeyResultRepository interface in `backend/src/application/repositories/KeyResultRepository.js`: methods create(keyResult), findByObjectiveId(objectiveId), findById(id), update(id, keyResult), delete(id), deleteByObjectiveId(objectiveId) — all throw "Not implemented"
- [x] T018 [P] Define InitiativeRepository interface in `backend/src/application/repositories/InitiativeRepository.js`: methods create(initiative), findByKeyResultId(keyResultId), findById(id), update(id, initiative), delete(id), deleteByKeyResultId(keyResultId) — all throw "Not implemented"
- [x] T019 [P] Create ObjectiveModel Mongoose schema in `backend/src/infrastructure/database/models/ObjectiveModel.js`: fields title (String, required, maxlength 200), pillar (String, required, enum [COST_REDUCTION, INNOVATION, PEOPLE_CARE]), timestamps enabled, index on { pillar: 1 }
- [x] T020 [P] Create KeyResultModel Mongoose schema in `backend/src/infrastructure/database/models/KeyResultModel.js`: fields objectiveId (ObjectId, ref Objective, required), title (String, required, maxlength 200), timestamps enabled, index on { objectiveId: 1 }
- [x] T021 [P] Create InitiativeModel Mongoose schema in `backend/src/infrastructure/database/models/InitiativeModel.js`: fields keyResultId (ObjectId, ref KeyResult, required), title (String, required, maxlength 500), status (String, required, enum [IN_PROGRESS, COMPLETED, CANCELLED], default IN_PROGRESS), progress (Number, required, min 0, max 100, default 0), timestamps enabled, index on { keyResultId: 1 }
- [x] T022 [P] Implement MongoObjectiveRepository in `backend/src/infrastructure/database/MongoObjectiveRepository.js`: implements ObjectiveRepository using ObjectiveModel, maps Mongoose docs to plain objects with toPlainObject(), findAll() sorts by createdAt descending
- [x] T023 [P] Implement MongoKeyResultRepository in `backend/src/infrastructure/database/MongoKeyResultRepository.js`: implements KeyResultRepository using KeyResultModel, findByObjectiveId() returns sorted by createdAt, deleteByObjectiveId() deletes all key results for an objective
- [x] T024 [P] Implement MongoInitiativeRepository in `backend/src/infrastructure/database/MongoInitiativeRepository.js`: implements InitiativeRepository using InitiativeModel, findByKeyResultId() returns sorted by createdAt, deleteByKeyResultId() deletes all initiatives for a key result
- [x] T025 Update error handling middleware in `backend/src/infrastructure/web/app.js`: import and handle ObjectiveNotFoundError, KeyResultNotFoundError, InitiativeNotFoundError with 404 responses using Portuguese messages per contracts/api.md
- [x] T026 Run foundation tests to verify T003-T008 pass with T009-T024 implementations

**Checkpoint**: Domain model validated, database models created, repositories implemented, error handling extended. Ready for user story implementation.

---

## Phase 3: User Story 1 - Cadastrar Objetivo (Priority: P1) MVP

**Goal**: Tech lead can create objectives linked to a pillar and view them in a list

**Independent Test**: Create an objective "Reduzir custos de infraestrutura em 20%" linked to "Redução de Custo", verify it appears in the listing with the correct pillar

### Tests for User Story 1

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [x] T027 [P] [US1] Write unit tests for CreateObjective use case in `backend/tests/unit/application/objectives/CreateObjective.test.js`: test successful creation with valid title and pillar, test validation error for missing title, test validation error for invalid pillar
- [x] T028 [P] [US1] Write unit tests for ListObjectives use case in `backend/tests/unit/application/objectives/ListObjectives.test.js`: test returns all objectives with data and total, test returns empty array when none exist
- [x] T029 [P] [US1] Write integration tests for Objective endpoints in `backend/tests/integration/api/objectives.test.js`: test POST /api/objectives returns 201 with valid body, test POST returns 400 for missing title, test POST returns 400 for invalid pillar, test GET /api/objectives returns 200 with data array and total, test empty list returns `{ data: [], total: 0 }`

### Implementation for User Story 1

- [x] T030 [US1] Implement CreateObjective use case in `backend/src/application/use-cases/objectives/CreateObjective.js`: receives objectiveRepository via constructor, execute(data) creates Objective entity, calls repository.create(), returns created objective
- [x] T031 [US1] Implement ListObjectives use case in `backend/src/application/use-cases/objectives/ListObjectives.js`: receives objectiveRepository via constructor, execute() calls repository.findAll(), returns `{ data, total }`
- [x] T032 [US1] Implement ObjectiveController (create, list) in `backend/src/interfaces/controllers/ObjectiveController.js`: create() extracts body, calls CreateObjective, returns 201; list() calls ListObjectives, returns 200 with `{ data, total }`
- [x] T033 [US1] Create objectiveRoutes in `backend/src/infrastructure/web/routes/objectiveRoutes.js`: factory function creating Router with POST / and GET /, wiring MongoObjectiveRepository → use cases → controller via dependency injection
- [x] T034 [US1] Mount objective routes in `backend/src/infrastructure/web/app.js`: accept objectiveRoutes parameter, mount at `/api/objectives`
- [x] T035 [US1] Update  to create and pass objectiveRoutes to createApp()` to create and pass objectiveRoutes to createApp()
- [x] T036 [P] [US1] Update : add tab navigation in header ("Avaliação Mensal" | "OKRs"), wrap existing evaluation content in a section container, add OKR section container (hidden by default), add modals for OKR forms and delete confirmation`: add tab navigation in header ("Avaliação Mensal" | "OKRs"), wrap existing evaluation content in a section container, add OKR section container (hidden by default), add modals for OKR forms and delete confirmation
- [x] T037 [P] [US1] Implement progress-bar component component in `frontend/public/js/components/progress-bar.js`: function createProgressBar(percentage) returning div with colored bar (0-39% red, 40-69% yellow, 70-100% green per FR-018), percentage label, uses ProgressClassification logic
- [x] T038 [US1] Implement okr-api-client in `frontend/public/js/services/okr-api-client.js`: createObjective(data), listObjectives() using fetch API to /api/objectives
- [x] T039 [US1] Implement okr-objective-form component in `frontend/public/js/components/okr-objective-form.js`: form with title input (max 200 chars) and pillar select (3 options with Portuguese labels), save and cancel buttons, validation (title required)
- [x] T040 [US1] Implement okr-tree component (initial version) in `frontend/public/js/components/okr-tree.js`: render list of objectives as expandable cards showing title, pillar badge with color, progress bar at 0%, "Novo Objetivo" button, empty state message
- [x] T041 [US1] Update : add tab switching logic`: add tab switching logic (toggle evaluation section vs OKR section), on OKR tab activate: load and render objectives, wire "Novo Objetivo" button to form modal
- [x] T042 [US1] Build Tailwind CSS CSS: run `npx tailwindcss -i frontend/src/styles/input.css -o frontend/public/css/output.css`
- [x] T043 [US1] Run US1 tests (T027-T029) to verify all pass end-to-end (T027-T029) to verify all pass end-to-end

**Checkpoint**: User Story 1 fully functional. Tech lead can create objectives linked to pillars and view them in a dedicated OKR tab. MVP deliverable.

---

## Phase 4: User Story 2 - Definir Resultados Chave (Priority: P2)

**Goal**: Tech lead can add key results to objectives and view them within the objective

**Independent Test**: Open objective, add key result "Migrar 3 serviços para cloud até Q2", verify it appears inside the objective

### Tests for User Story 2

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [ ] T044 [P] [US2] Write unit tests for CreateKeyResult use case in `backend/tests/unit/application/key-results/CreateKeyResult.test.js`: test successful creation with valid title and objectiveId, test validation error for missing title, test ObjectiveNotFoundError for invalid objectiveId
- [ ] T045 [P] [US2] Write unit tests for ListKeyResults use case in `backend/tests/unit/application/key-results/ListKeyResults.test.js`: test returns key results for an objective, test returns empty array when none exist, test ObjectiveNotFoundError for invalid objectiveId
- [ ] T046 [P] [US2] Write integration tests for Key Result endpoints in `backend/tests/integration/api/key-results.test.js`: test POST /api/objectives/:objectiveId/key-results returns 201, test POST returns 400 for missing title, test POST returns 404 for invalid objectiveId, test GET /api/objectives/:objectiveId/key-results returns 200 with data and total

### Implementation for User Story 2

- [ ] T047 [US2] Implement CreateKeyResult use case in `backend/src/application/use-cases/key-results/CreateKeyResult.js`: receives keyResultRepository and objectiveRepository via constructor, execute(objectiveId, data) verifies objective exists, creates KeyResult entity, calls repository.create(), returns created key result
- [ ] T048 [US2] Implement ListKeyResults use case in `backend/src/application/use-cases/key-results/ListKeyResults.js`: receives keyResultRepository and objectiveRepository via constructor, execute(objectiveId) verifies objective exists, calls repository.findByObjectiveId(), returns `{ data, total }`
- [ ] T049 [US2] Implement KeyResultController (create, list) in `backend/src/interfaces/controllers/KeyResultController.js`: create() extracts objectiveId from params and body, calls CreateKeyResult, returns 201; list() extracts objectiveId from params, calls ListKeyResults, returns 200
- [ ] T050 [US2] Create keyResultRoutes in `backend/src/infrastructure/web/routes/keyResultRoutes.js`: factory function creating Router with POST /objectives/:objectiveId/key-results and GET /objectives/:objectiveId/key-results, wiring repositories → use cases → controller
- [ ] T051 [US2] Mount key result routes in `backend/src/infrastructure/web/app.js` and update `backend/src/infrastructure/web/server.js` to pass keyResultRoutes
- [ ] T052 [US2] Add createKeyResult(objectiveId, data) and listKeyResults(objectiveId) to `frontend/public/js/services/okr-api-client.js`
- [ ] T053 [US2] Implement okr-keyresult-form component in `frontend/public/js/components/okr-keyresult-form.js`: form with title input (max 200 chars), save and cancel buttons, receives objectiveId as context
- [ ] T054 [US2] Update okr-tree component in `frontend/public/js/components/okr-tree.js`: clicking an objective expands/collapses to show its key results, each key result displayed as indented card with title and progress bar, "Adicionar Resultado Chave" button inside expanded objective
- [ ] T055 [US2] Run US2 tests (T044-T046) to verify all pass end-to-end

**Checkpoint**: User Stories 1 AND 2 functional. Tech lead can create objectives and add key results to them.

---

## Phase 5: User Story 3 - Registrar Iniciativas (Priority: P3)

**Goal**: Tech lead can register initiatives under key results with initial status "Em Andamento" and progress 0%

**Independent Test**: Open key result, add initiative "Migrar serviço de autenticação", verify it appears with status "Em Andamento" and 0%

### Tests for User Story 3

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [ ] T056 [P] [US3] Write unit tests for CreateInitiative use case in `backend/tests/unit/application/initiatives/CreateInitiative.test.js`: test successful creation with valid title and keyResultId, test defaults status=IN_PROGRESS and progress=0, test validation error for missing title, test KeyResultNotFoundError for invalid keyResultId
- [ ] T057 [P] [US3] Write unit tests for ListInitiatives use case in `backend/tests/unit/application/initiatives/ListInitiatives.test.js`: test returns initiatives for a key result, test returns empty array, test KeyResultNotFoundError for invalid keyResultId
- [ ] T058 [P] [US3] Write integration tests for Initiative create/list endpoints in `backend/tests/integration/api/initiatives.test.js`: test POST /api/key-results/:keyResultId/initiatives returns 201 with status IN_PROGRESS and progress 0, test POST returns 400 for missing title, test POST returns 404 for invalid keyResultId, test GET /api/key-results/:keyResultId/initiatives returns 200 with data and total

### Implementation for User Story 3

- [ ] T059 [US3] Implement CreateInitiative use case in `backend/src/application/use-cases/initiatives/CreateInitiative.js`: receives initiativeRepository and keyResultRepository via constructor, execute(keyResultId, data) verifies key result exists, creates Initiative entity (status=IN_PROGRESS, progress=0), calls repository.create(), returns created initiative
- [ ] T060 [US3] Implement ListInitiatives use case in `backend/src/application/use-cases/initiatives/ListInitiatives.js`: receives initiativeRepository and keyResultRepository via constructor, execute(keyResultId) verifies key result exists, calls repository.findByKeyResultId(), returns `{ data, total }`
- [ ] T061 [US3] Implement InitiativeController (create, list) in `backend/src/interfaces/controllers/InitiativeController.js`: create() extracts keyResultId from params and body, calls CreateInitiative, returns 201; list() extracts keyResultId from params, calls ListInitiatives, returns 200
- [ ] T062 [US3] Create initiativeRoutes in `backend/src/infrastructure/web/routes/initiativeRoutes.js`: factory function creating Router with POST /key-results/:keyResultId/initiatives and GET /key-results/:keyResultId/initiatives, wiring repositories → use cases → controller
- [ ] T063 [US3] Mount initiative routes in `backend/src/infrastructure/web/app.js` and update `backend/src/infrastructure/web/server.js` to pass initiativeRoutes
- [ ] T064 [US3] Add createInitiative(keyResultId, data) and listInitiatives(keyResultId) to `frontend/public/js/services/okr-api-client.js`
- [ ] T065 [US3] Implement okr-initiative-form component in `frontend/public/js/components/okr-initiative-form.js`: form with title input (max 500 chars), save and cancel buttons, receives keyResultId as context
- [ ] T066 [US3] Update okr-tree component in `frontend/public/js/components/okr-tree.js`: clicking a key result expands/collapses to show its initiatives, each initiative displayed as indented item with title, status badge ("Em Andamento" green, "Concluído" blue, "Cancelado" gray), progress bar, "Adicionar Iniciativa" button inside expanded key result
- [ ] T067 [US3] Run US3 tests (T056-T058) to verify all pass end-to-end

**Checkpoint**: User Stories 1, 2, AND 3 functional. Full OKR hierarchy can be created (Objective → Key Result → Initiative).

---

## Phase 6: User Story 4 - Atualizar Status e Progresso das Iniciativas (Priority: P4)

**Goal**: Tech lead can update initiative status and progress monthly, with auto-100% on COMPLETED

**Independent Test**: Open initiative, change progress to 60%, save. Then change status to "Concluído", verify progress becomes 100% automatically

### Tests for User Story 4

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [ ] T068 [P] [US4] Write unit tests for UpdateInitiative use case in `backend/tests/unit/application/initiatives/UpdateInitiative.test.js`: test update progress successfully, test status change to COMPLETED sets progress to 100, test status COMPLETED blocks manual progress edit, test status CANCELLED preserves progress, test reactivation from COMPLETED to IN_PROGRESS allows progress editing, test InitiativeNotFoundError for invalid id, test validation error for progress out of range
- [ ] T069 [P] [US4] Write integration tests for PUT /api/initiatives/:id in `backend/tests/integration/api/initiatives.test.js` (update section): test 200 with updated progress, test COMPLETED auto-sets progress to 100, test 400 for editing progress when COMPLETED, test CANCELLED preserves progress, test 404 for non-existent id, test 400 for invalid progress value

### Implementation for User Story 4

- [ ] T070 [US4] Implement UpdateInitiative use case in `backend/src/application/use-cases/initiatives/UpdateInitiative.js`: receives initiativeRepository via constructor, execute(id, data) loads existing initiative, applies status transition rules (COMPLETED→100%, COMPLETED blocks progress edit, CANCELLED preserves progress), validates with Initiative entity, calls repository.update(), returns updated initiative
- [ ] T071 [US4] Add update method to InitiativeController in `backend/src/interfaces/controllers/InitiativeController.js`: extract id from params and body from req, call UpdateInitiative, return 200 with updated initiative
- [ ] T072 [US4] Add PUT /initiatives/:id route in `backend/src/infrastructure/web/routes/initiativeRoutes.js`
- [ ] T073 [US4] Add updateInitiative(id, data) to `frontend/public/js/services/okr-api-client.js`: PUT /api/initiatives/:id
- [ ] T074 [US4] Update okr-tree component in `frontend/public/js/components/okr-tree.js`: add inline status dropdown (Em Andamento/Concluído/Cancelado) and progress slider (0-100) for each initiative, disable progress slider when status is COMPLETED, on change call updateInitiative API and refresh display
- [ ] T075 [US4] Run US4 tests (T068-T069) to verify all pass end-to-end

**Checkpoint**: User Stories 1-4 functional. Full create cycle working with monthly status/progress updates.

---

## Phase 7: User Story 5 - Visualizar Progresso Consolidado (Priority: P5)

**Goal**: Tech lead sees consolidated progress at each level (initiative avg → key result, key result avg → objective)

**Independent Test**: Create objective with 2 key results, each with 2 initiatives at varied progress, verify consolidated percentages reflect correct averages

### Tests for User Story 5

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [ ] T076 [P] [US5] Write unit tests for GetObjective use case in `backend/tests/unit/application/objectives/GetObjective.test.js`: test returns objective with computed progress from key results, test 0% when no key results, test ObjectiveNotFoundError for invalid id
- [ ] T077 [P] [US5] Write unit tests for GetKeyResult use case in `backend/tests/unit/application/key-results/GetKeyResult.test.js`: test returns key result with computed progress from initiatives, test 0% when no initiatives, test KeyResultNotFoundError for invalid id
- [ ] T078 [P] [US5] Write integration tests for GET detail endpoints in `backend/tests/integration/api/objectives.test.js` (get section): test GET /api/objectives/:id returns 200 with computed progress and key results, test GET returns 404 for non-existent id. Add to `backend/tests/integration/api/key-results.test.js`: test GET /api/key-results/:id returns 200 with computed progress and initiatives, test GET returns 404

### Implementation for User Story 5

- [ ] T079 [US5] Implement GetObjective use case in `backend/src/application/use-cases/objectives/GetObjective.js`: receives objectiveRepository, keyResultRepository, initiativeRepository via constructor, execute(id) loads objective, loads its key results, for each key result loads its initiatives and computes progress average, computes objective progress as average of key result progresses, returns objective with keyResults array and computed progress
- [ ] T080 [US5] Implement GetKeyResult use case in `backend/src/application/use-cases/key-results/GetKeyResult.js`: receives keyResultRepository and initiativeRepository via constructor, execute(id) loads key result, loads its initiatives, computes progress average, returns key result with initiatives array and computed progress
- [ ] T081 [US5] Add getById methods to ObjectiveController and KeyResultController: ObjectiveController.getById() calls GetObjective returns 200; KeyResultController.getById() calls GetKeyResult returns 200
- [ ] T082 [US5] Add GET /objectives/:id route in objectiveRoutes.js and GET /key-results/:id route in keyResultRoutes.js, wiring the additional repositories needed for progress computation
- [ ] T083 [US5] Add getObjective(id) and getKeyResult(id) to `frontend/public/js/services/okr-api-client.js`
- [ ] T084 [US5] Update okr-tree component in `frontend/public/js/components/okr-tree.js`: display computed progress bars on objectives and key results using progress-bar component with color classification, show percentage label, update progress bars when initiatives are modified
- [ ] T085 [US5] Run US5 tests (T076-T078) to verify all pass end-to-end

**Checkpoint**: User Stories 1-5 functional. Full hierarchy with real-time consolidated progress.

---

## Phase 8: User Story 6 - Editar e Excluir OKRs (Priority: P6)

**Goal**: Tech lead can edit titles/pillars and delete any OKR level with cascade deletion

**Independent Test**: Edit objective title, verify update. Delete objective with key results and initiatives, verify cascade removal

### Tests for User Story 6

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [ ] T086 [P] [US6] Write unit tests for UpdateObjective use case in `backend/tests/unit/application/objectives/UpdateObjective.test.js`: test successful title update, test successful pillar change, test ObjectiveNotFoundError for invalid id, test validation error for empty title
- [ ] T087 [P] [US6] Write unit tests for DeleteObjective use case in `backend/tests/unit/application/objectives/DeleteObjective.test.js`: test successful deletion, test cascade deletes key results and initiatives, test ObjectiveNotFoundError for invalid id
- [ ] T088 [P] [US6] Write unit tests for UpdateKeyResult use case in `backend/tests/unit/application/key-results/UpdateKeyResult.test.js`: test successful title update, test KeyResultNotFoundError for invalid id
- [ ] T089 [P] [US6] Write unit tests for DeleteKeyResult use case in `backend/tests/unit/application/key-results/DeleteKeyResult.test.js`: test successful deletion, test cascade deletes initiatives, test KeyResultNotFoundError for invalid id
- [ ] T090 [P] [US6] Write unit tests for GetInitiative and DeleteInitiative use cases in `backend/tests/unit/application/initiatives/GetDeleteInitiative.test.js`: test GetInitiative returns initiative by id, test GetInitiative throws InitiativeNotFoundError, test DeleteInitiative succeeds, test DeleteInitiative throws InitiativeNotFoundError
- [ ] T091 [P] [US6] Write integration tests for update/delete endpoints in `backend/tests/integration/api/objectives.test.js` (update/delete section): test PUT returns 200 with updated data, test PUT returns 404, test DELETE returns 204, test DELETE cascades to key results and initiatives. Add to `backend/tests/integration/api/key-results.test.js`: test PUT returns 200, test DELETE returns 204 with cascade. Add to `backend/tests/integration/api/initiatives.test.js`: test GET by id returns 200, test DELETE returns 204, test DELETE returns 404

### Implementation for User Story 6

- [ ] T092 [US6] Implement UpdateObjective use case in `backend/src/application/use-cases/objectives/UpdateObjective.js`: receives objectiveRepository, execute(id, data) loads existing, validates new data as Objective entity, calls repository.update(), returns updated objective
- [ ] T093 [US6] Implement DeleteObjective use case in `backend/src/application/use-cases/objectives/DeleteObjective.js`: receives objectiveRepository, keyResultRepository, initiativeRepository, execute(id) verifies existence, loads key results for objective, for each key result deletes its initiatives via initiativeRepository.deleteByKeyResultId(), then deletes key results via keyResultRepository.deleteByObjectiveId(), then deletes objective
- [ ] T094 [US6] Implement UpdateKeyResult use case in `backend/src/application/use-cases/key-results/UpdateKeyResult.js`: receives keyResultRepository, execute(id, data) loads existing, validates, calls repository.update()
- [ ] T095 [US6] Implement DeleteKeyResult use case in `backend/src/application/use-cases/key-results/DeleteKeyResult.js`: receives keyResultRepository and initiativeRepository, execute(id) verifies existence, deletes initiatives via deleteByKeyResultId(), deletes key result
- [ ] T096 [US6] Implement GetInitiative use case in `backend/src/application/use-cases/initiatives/GetInitiative.js`: receives initiativeRepository, execute(id) calls findById, throws InitiativeNotFoundError if null
- [ ] T097 [US6] Implement DeleteInitiative use case in `backend/src/application/use-cases/initiatives/DeleteInitiative.js`: receives initiativeRepository, execute(id) verifies existence, calls repository.delete()
- [ ] T098 [US6] Add update/delete methods to ObjectiveController, KeyResultController, InitiativeController: update() returns 200, remove() returns 204, getById() for InitiativeController returns 200
- [ ] T099 [US6] Add PUT/DELETE routes to objectiveRoutes.js, keyResultRoutes.js, and initiativeRoutes.js (also GET /initiatives/:id), update route factories to accept additional repositories for cascade delete wiring
- [ ] T100 [US6] Add updateObjective(id, data), deleteObjective(id), updateKeyResult(id, data), deleteKeyResult(id), getInitiative(id), deleteInitiative(id) to `frontend/public/js/services/okr-api-client.js`
- [ ] T101 [US6] Update okr-tree component in `frontend/public/js/components/okr-tree.js`: add edit (pencil icon) and delete (trash icon) buttons to objectives, key results, and initiatives. Edit opens pre-populated form modal. Delete shows confirmation dialog with cascade warning
- [ ] T102 [US6] Update `frontend/public/js/app.js`: wire OKR edit/delete button handlers to form modals and delete confirmation modal, handle API responses and refresh tree on success
- [ ] T103 [US6] Run US6 tests (T086-T091) to verify all pass end-to-end

**Checkpoint**: Full CRUD cycle complete for all 3 levels with cascade delete. All 6 user stories independently functional.

---

## Phase 9: Polish & Cross-Cutting Concerns

**Purpose**: Final quality improvements, test coverage verification, and production build

- [ ] T104 [P] Run full backend test suite with coverage (`npm run test:coverage` in backend/) and verify coverage meets 80% threshold
- [ ] T105 [P] Write progress-bar frontend tests in `frontend/tests/components/progress-bar.test.js`: test color changes at boundaries (39→40, 69→70), test percentage display, test 0% and 100% cases
- [ ] T106 Rebuild Tailwind CSS for production: `npx tailwindcss -i frontend/src/styles/input.css -o frontend/public/css/output.css --minify`
- [ ] T107 Validate quickstart.md: follow all setup steps, verify OKR tab appears, create objective → key result → initiative → update progress → verify consolidated progress → edit → delete with cascade
- [ ] T108 Run final full test suite (backend + frontend) and verify all tests pass

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Setup (Phase 1) — BLOCKS all user stories
- **US1 (Phase 3)**: Depends on Foundational (Phase 2) — MVP delivery
- **US2 (Phase 4)**: Depends on US1 (Phase 3) — needs objectives to exist
- **US3 (Phase 5)**: Depends on US2 (Phase 4) — needs key results to exist
- **US4 (Phase 6)**: Depends on US3 (Phase 5) — needs initiatives to exist
- **US5 (Phase 7)**: Depends on US3 (Phase 5) — needs full hierarchy for progress computation
- **US6 (Phase 8)**: Depends on US1 (Phase 3) — edit/delete can work once create exists
- **Polish (Phase 9)**: Depends on all user stories being complete

### User Story Dependencies

- **US1 (P1)**: No dependencies on other stories. Standalone MVP.
- **US2 (P2)**: Depends on US1 (objectives must exist to add key results)
- **US3 (P3)**: Depends on US2 (key results must exist to add initiatives)
- **US4 (P4)**: Depends on US3 (initiatives must exist to update status/progress)
- **US5 (P5)**: Depends on US3 (full hierarchy needed). Can run in parallel with US4.
- **US6 (P6)**: Depends on US1 minimum. Can run in parallel with US4/US5 after US3 is done.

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

**Phase 2**: T003-T008 (all tests), T009-T014 (all domain implementations), T016-T018 (repositories), T019-T021 (models), T022-T024 (Mongo repos) — all parallelizable within their groups
**Phase 3**: T027+T028+T029 (tests), T036+T037 (HTML+progress-bar) parallelizable
**Phase 4**: T044+T045+T046 (tests) parallelizable
**Phase 5**: T056+T057+T058 (tests) parallelizable
**Phase 6**: T068+T069 (tests) parallelizable
**Phase 7**: T076+T077+T078 (tests) parallelizable
**Phase 8**: T086-T091 (all tests) parallelizable
**Phase 9**: T104+T105 parallelizable

---

## Parallel Example: User Story 1

```text
# Step 1 - Write tests in parallel:
Task T027: "Unit tests for CreateObjective"
Task T028: "Unit tests for ListObjectives"
Task T029: "Integration tests for Objective endpoints"

# Step 2 - Build backend (sequential):
Task T030: "CreateObjective use case"
Task T031: "ListObjectives use case"
Task T032: "ObjectiveController"
Task T033: "objectiveRoutes"
Task T034: "Mount routes in app.js"
Task T035: "Update server.js"

# Step 3 - Build frontend in parallel:
Task T036: "Update index.html with tabs"
Task T037: "progress-bar component"

# Step 4 - Wire frontend (sequential):
Task T038: "okr-api-client"
Task T039: "okr-objective-form"
Task T040: "okr-tree initial"
Task T041: "app.js tab routing"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (~2 tasks)
2. Complete Phase 2: Foundational (~24 tasks)
3. Complete Phase 3: User Story 1 (~17 tasks)
4. **STOP and VALIDATE**: Create objectives via the OKR tab, verify pillar badges and listing
5. Deploy/demo if ready — this is a fully functional MVP

### Incremental Delivery

1. Setup + Foundational → Foundation ready (T001-T026)
2. Add US1 (Create/List Objectives) → Test → Deploy (MVP!)
3. Add US2 (Key Results) → Test → Deploy
4. Add US3 (Initiatives) → Test → Deploy
5. Add US4 (Status/Progress Updates) → Test → Deploy
6. Add US5 (Consolidated Progress) → Test → Deploy
7. Add US6 (Edit/Delete/Cascade) → Test → Deploy
8. Polish → Final deployment

### Recommended Execution (Single Developer)

Follow phases sequentially:
- **Day 1**: Setup + Foundation + US1 (T001-T043)
- **Day 2**: US2 + US3 (T044-T067)
- **Day 3**: US4 + US5 (T068-T085)
- **Day 4**: US6 + Polish (T086-T108)

---

## Notes

- [P] tasks = different files, no dependencies on incomplete tasks
- [USn] label maps task to specific user story for traceability
- Constitution Principle V mandates TDD: write tests FIRST, verify FAIL, then implement
- All error messages in Portuguese per contracts/api.md
- ProgressClassification is a pure function shared between backend validation and frontend display
- Use cases for cascade delete (DeleteObjective, DeleteKeyResult) receive multiple repositories
- Frontend components prefixed with `okr-` to avoid conflicts with evaluation components
- Tab navigation shared between features — evaluation content hidden when OKR tab active
- Commit after each completed task or logical group
- Stop at any checkpoint to validate independently
