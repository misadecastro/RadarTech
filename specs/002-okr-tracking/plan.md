# Implementation Plan: Gestão de OKRs

**Branch**: `002-okr-tracking` | **Date**: 2026-02-10 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/002-okr-tracking/spec.md`

## Summary

Implementar um sistema de gestão de OKRs (Objectives and Key Results) que permite ao tech lead definir objetivos vinculados aos 3 pilares do RadarTech (Redução de Custo, Inovação, Cuidamos das Pessoas), decompor cada objetivo em resultados chave, e registrar iniciativas mensuráveis com acompanhamento mensal de status e progresso. O progresso é consolidado automaticamente via média aritmética dos filhos (Iniciativas → Resultado Chave → Objetivo). A feature é independente da avaliação mensal existente (feature 001) e será acessível via navegação por abas.

**Key technical aspects**:
- Hierarquia de 3 níveis: Objective → KeyResult → Initiative (separate MongoDB collections)
- CRUD completo em todos os 3 níveis com exclusão em cascata
- Progresso consolidado calculado em tempo real (não armazenado)
- Status de iniciativas: Em Andamento, Concluído (auto 100%), Cancelado
- Classificação visual por cores: 0-39% vermelho, 40-69% amarelo, 70-100% verde
- Frontend com visão hierárquica expansível/colapsável e navegação por abas

## Technical Context

**Language/Version**: Node.js v20+ LTS (backend), HTML5/JavaScript (frontend)
**Primary Dependencies**: Express.js v5, Mongoose v8, Tailwind CSS v3, cors, dotenv
**Storage**: MongoDB (3 new collections: objectives, keyresults, initiatives)
**Testing**: Jest v30, Supertest v7, jest-environment-jsdom
**Target Platform**: Web application (single-page, static frontend served by Express)
**Project Type**: Web application (backend + frontend)
**Performance Goals**: Sub-1-second consolidated progress calculation
**Constraints**: Single-user, no authentication, no versioned history
**Scale/Scope**: Dozens of objectives, hundreds of initiatives max

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**RadarTech Constitution v1.0.0 Compliance**

### I. People-First Development ✅
- [x] **Code clarity**: Clean Architecture layers with clear naming. Domain entities in Portuguese-mapped English (Objective, KeyResult, Initiative). Value objects for enums (Pillar, Status, ProgressClassification).
- [x] **Knowledge sharing**: quickstart.md, data-model.md, API contracts documented. Architecture diagram in quickstart shows all layers.
- [x] **Sustainable pace**: Reuses existing patterns from feature 001. No new frameworks or paradigms to learn.
- [x] **Collaborative review**: Modular structure (3 entities × 4 layers) enables independent review of each entity's slice.

### II. Cost-Conscious Engineering ✅
- [x] **Infrastructure efficiency**: Indexes planned for parent-child lookups (objectiveId, keyResultId). Progress computed instead of stored (no sync overhead).
- [x] **Development velocity**: Same stack as feature 001 (Express, Mongoose, Jest, Tailwind). Same Clean Architecture patterns. Copy-adapt approach for boilerplate.
- [x] **Maintenance burden**: Cascade delete logic in use cases (testable). Domain errors with Portuguese messages. Consistent error handling reuses existing middleware.
- [x] **Scalability economics**: 3 collections for hierarchy is right-sized. No aggregation pipelines needed at single-user scale.

### III. Innovation-Driven Features ✅
- [x] **Solves real problems**: OKR tracking directly addresses the tech lead's need to set and monitor team goals across the 3 pillars.
- [x] **Embraces modern patterns**: Same modern stack. Tab navigation for multi-feature SPA. Collapsible hierarchy for clean UX.
- [x] **Measures impact**: 6 success criteria defined (SC-001 through SC-006) covering speed, correctness, and UX.
- [x] **Iterates on feedback**: 6 prioritized user stories enable incremental delivery. MVP = Objectives CRUD (P1).

### IV. Clean Architecture (NON-NEGOTIABLE) ✅
- [x] **Layer independence**: Domain entities (Objective, KeyResult, Initiative) have zero framework dependencies. Validation in domain. Status transitions in domain.
- [x] **Dependency rule**: Controllers → Use Cases → Entities → Value Objects. Repositories are interfaces in application layer, implementations in infrastructure.
- [x] **Testability by design**: Use cases receive repository interfaces via constructor. All business logic (cascade delete, status transitions, progress computation) testable with mocks.
- [x] **Clear boundaries**: 3 controllers (HTTP), 15 use cases (logic), 3 repositories (data). Error middleware maps domain errors to HTTP.

### V. Test-Driven Development ✅
- [x] **TDD for business logic**: Tests written before implementation for all domain entities, value objects, and use cases.
- [x] **Coverage targets**: 80% backend target maintained. Frontend components tested with jsdom.
- [x] **Integration tests**: All 15 API endpoints will have integration tests (CRUD × 3 entities).
- [x] **Test pyramid**: ~60 unit tests (domain + use cases), ~25 integration tests (API), ~15 frontend tests.

**Violations requiring justification**: None

## Project Structure

### Documentation (this feature)

```text
specs/002-okr-tracking/
├── plan.md              # This file
├── spec.md              # Feature specification
├── research.md          # Phase 0 research decisions
├── data-model.md        # Entity definitions and relationships
├── quickstart.md        # Setup and architecture guide
├── contracts/
│   └── api.md           # REST API contracts
├── checklists/
│   └── requirements.md  # Spec quality checklist
└── tasks.md             # Phase 2 output (created by /speckit.tasks)
```

### Source Code (repository root)

```text
backend/
├── src/
│   ├── domain/
│   │   ├── entities/
│   │   │   ├── MonthlyEvaluation.js      # (existing - feature 001)
│   │   │   ├── Objective.js               # NEW
│   │   │   ├── KeyResult.js               # NEW
│   │   │   └── Initiative.js              # NEW
│   │   ├── value-objects/
│   │   │   ├── PerformanceRating.js       # (existing - feature 001)
│   │   │   ├── ProgressClassification.js  # NEW
│   │   │   ├── Pillar.js                  # NEW
│   │   │   └── InitiativeStatus.js        # NEW
│   │   └── errors.js                      # MODIFIED (add new error classes)
│   ├── application/
│   │   ├── repositories/
│   │   │   ├── EvaluationRepository.js    # (existing - feature 001)
│   │   │   ├── ObjectiveRepository.js     # NEW
│   │   │   ├── KeyResultRepository.js     # NEW
│   │   │   └── InitiativeRepository.js    # NEW
│   │   └── use-cases/
│   │       ├── CreateEvaluation.js        # (existing)
│   │       ├── ... (other evaluation use cases)
│   │       ├── objectives/                # NEW directory
│   │       │   ├── CreateObjective.js
│   │       │   ├── ListObjectives.js
│   │       │   ├── GetObjective.js
│   │       │   ├── UpdateObjective.js
│   │       │   └── DeleteObjective.js
│   │       ├── key-results/               # NEW directory
│   │       │   ├── CreateKeyResult.js
│   │       │   ├── ListKeyResults.js
│   │       │   ├── GetKeyResult.js
│   │       │   ├── UpdateKeyResult.js
│   │       │   └── DeleteKeyResult.js
│   │       └── initiatives/               # NEW directory
│   │           ├── CreateInitiative.js
│   │           ├── ListInitiatives.js
│   │           ├── GetInitiative.js
│   │           ├── UpdateInitiative.js
│   │           └── DeleteInitiative.js
│   ├── infrastructure/
│   │   ├── database/
│   │   │   ├── connection.js              # (existing)
│   │   │   ├── models/
│   │   │   │   ├── EvaluationModel.js     # (existing)
│   │   │   │   ├── ObjectiveModel.js      # NEW
│   │   │   │   ├── KeyResultModel.js      # NEW
│   │   │   │   └── InitiativeModel.js     # NEW
│   │   │   ├── MongoEvaluationRepository.js # (existing)
│   │   │   ├── MongoObjectiveRepository.js  # NEW
│   │   │   ├── MongoKeyResultRepository.js  # NEW
│   │   │   └── MongoInitiativeRepository.js # NEW
│   │   └── web/
│   │       ├── app.js                     # MODIFIED (mount OKR routes, add error types)
│   │       ├── server.js                  # (existing)
│   │       └── routes/
│   │           ├── evaluationRoutes.js    # (existing)
│   │           ├── objectiveRoutes.js     # NEW
│   │           ├── keyResultRoutes.js     # NEW
│   │           └── initiativeRoutes.js    # NEW
│   └── interfaces/
│       └── controllers/
│           ├── EvaluationController.js    # (existing)
│           ├── ObjectiveController.js     # NEW
│           ├── KeyResultController.js     # NEW
│           └── InitiativeController.js    # NEW
└── tests/
    ├── unit/
    │   ├── domain/
    │   │   ├── PerformanceRating.test.js       # (existing)
    │   │   ├── MonthlyEvaluation.test.js       # (existing)
    │   │   ├── Objective.test.js               # NEW
    │   │   ├── KeyResult.test.js               # NEW
    │   │   ├── Initiative.test.js              # NEW
    │   │   └── ProgressClassification.test.js  # NEW
    │   └── application/
    │       ├── CreateEvaluation.test.js        # (existing)
    │       ├── ... (other evaluation tests)
    │       ├── objectives/                     # NEW directory
    │       │   ├── CreateObjective.test.js
    │       │   ├── ListObjectives.test.js
    │       │   ├── GetObjective.test.js
    │       │   ├── UpdateObjective.test.js
    │       │   └── DeleteObjective.test.js
    │       ├── key-results/                    # NEW directory
    │       │   ├── CreateKeyResult.test.js
    │       │   ├── ListKeyResults.test.js
    │       │   ├── GetKeyResult.test.js
    │       │   ├── UpdateKeyResult.test.js
    │       │   └── DeleteKeyResult.test.js
    │       └── initiatives/                    # NEW directory
    │           ├── CreateInitiative.test.js
    │           ├── ListInitiatives.test.js
    │           ├── GetInitiative.test.js
    │           ├── UpdateInitiative.test.js
    │           └── DeleteInitiative.test.js
    └── integration/
        └── api/
            ├── evaluations.test.js            # (existing)
            ├── objectives.test.js             # NEW
            ├── key-results.test.js            # NEW
            └── initiatives.test.js            # NEW

frontend/
├── public/
│   ├── index.html                             # MODIFIED (add tab navigation, OKR section)
│   ├── css/output.css                         # REBUILT
│   └── js/
│       ├── app.js                             # MODIFIED (add tab routing, OKR initialization)
│       ├── components/
│       │   ├── slider-component.js            # (existing)
│       │   ├── evaluation-form.js             # (existing)
│       │   ├── evaluation-list.js             # (existing)
│       │   ├── okr-tree.js                    # NEW (hierarchy display)
│       │   ├── okr-objective-form.js          # NEW
│       │   ├── okr-keyresult-form.js          # NEW
│       │   ├── okr-initiative-form.js         # NEW
│       │   └── progress-bar.js                # NEW (reusable progress bar with colors)
│       └── services/
│           ├── api-client.js                  # (existing)
│           └── okr-api-client.js              # NEW
└── tests/
    └── components/
        ├── slider-component.test.js           # (existing)
        └── progress-bar.test.js               # NEW
```

**Structure Decision**: Web application with backend (Node.js/Express) and frontend (Vanilla HTML/JS/Tailwind). Same structure as feature 001, extended with new entities organized in subdirectories to keep use cases manageable (15 use cases across 3 entity types). Frontend components prefixed with `okr-` to avoid naming conflicts with existing evaluation components.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| None      | —          | —                                   |
