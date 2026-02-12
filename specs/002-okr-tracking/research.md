# Research: Gestão de OKRs

**Feature**: `002-okr-tracking`
**Date**: 2026-02-10

## R1: Data Modeling Strategy — Embedded vs Separate Collections

**Decision**: Separate MongoDB collections with references (objectiveId, keyResultId)

**Rationale**: The OKR hierarchy (Objective → Key Result → Initiative) requires independent CRUD at each level. Initiatives are updated monthly (status/progress), and embedded documents would require complex array updates and partial document reads. Separate collections enable:
- Simple targeted updates (e.g., update one initiative's progress)
- Clean cascade deletes via application-level logic
- Independent indexing per entity
- Simpler pagination if needed in the future

**Alternatives considered**:
- **Fully embedded** (single Objective document with nested arrays): Rejected because MongoDB's 16MB document limit could be hit with many initiatives, and updating deeply nested array elements is error-prone.
- **Hybrid** (embed Key Results in Objective, separate Initiatives): Rejected because it splits the pattern inconsistently and complicates cascade operations.

## R2: API Route Structure — Nested vs Flat

**Decision**: Hybrid nested routes that reflect the hierarchy for creation/listing, with flat routes for individual operations.

**Rationale**: Nested routes make the parent-child relationship explicit during creation and listing (POST `/api/objectives/:objectiveId/key-results`), while flat routes for individual operations simplify update/delete (PUT `/api/key-results/:id`). This matches REST conventions and keeps URLs manageable.

**Routes**:
- `/api/objectives` — list all, create
- `/api/objectives/:id` — get, update, delete (cascade)
- `/api/objectives/:objectiveId/key-results` — list by objective, create
- `/api/key-results/:id` — get, update, delete (cascade)
- `/api/key-results/:keyResultId/initiatives` — list by key result, create
- `/api/initiatives/:id` — get, update, delete

**Alternatives considered**:
- **Fully flat** (`/api/objectives`, `/api/key-results`, `/api/initiatives` all at root): Rejected because it loses hierarchy context and requires objectiveId/keyResultId in the request body for listing.
- **Fully nested** (`/api/objectives/:id/key-results/:id/initiatives/:id`): Rejected because deep nesting creates long URLs and the intermediate IDs are redundant for direct access.

## R3: Progress Calculation — Stored vs Computed

**Decision**: Computed at query time (not stored in database)

**Rationale**: Per spec assumption, progress is calculated in real-time. Computing averages when reading avoids sync issues (stale cached values after initiative updates). The calculation is lightweight (simple average of child progress values) and the scale is small (single-user app).

**Implementation**: Use case or controller computes consolidated progress when returning Objectives or Key Results by aggregating their children's progress values.

**Alternatives considered**:
- **Stored with triggers**: Rejected because it adds complexity (update parent on every child change) and creates eventual consistency issues.
- **MongoDB aggregation pipeline**: Viable for large datasets but over-engineering for single-user scale.

## R4: Frontend Navigation — Tabs

**Decision**: Tab-based navigation within the existing single-page layout

**Rationale**: FR-002 requires a dedicated OKR section separate from monthly evaluation. Adding navigation tabs to the header ("Avaliação Mensal" | "OKRs") is the simplest approach. Both sections share the same Express static server and Tailwind styling.

**Implementation**: The index.html header gets navigation tabs. JavaScript toggles visibility of the evaluation section vs OKR section. Each section loads its data independently on tab activation.

**Alternatives considered**:
- **Separate HTML pages** (`/okrs.html`): Rejected because it duplicates the layout and requires additional Express static handling.
- **Client-side router**: Over-engineering for 2 sections with vanilla JS.

## R5: Hierarchy Display — Accordion/Collapsible Tree

**Decision**: Expandable/collapsible card-based tree view

**Rationale**: FR-019 requires expandable/collapsible hierarchy. Objectives display as cards, clicking expands to show Key Results, which expand to show Initiatives. This supports SC-006 (identify any initiative in max 2 clicks).

**Implementation**: Vanilla JS toggle with CSS transitions. Each level uses visual indentation and distinct styling:
- Objectives: Full-width cards with pilar badge and consolidated progress bar
- Key Results: Indented cards with consolidated progress bar
- Initiatives: Indented items with status badge, progress bar, and edit controls

## R6: Cascade Delete Implementation

**Decision**: Application-level cascade in use cases

**Rationale**: Clean Architecture principle IV requires business logic to be independent of database. The DeleteObjective use case explicitly deletes related Key Results and Initiatives before deleting the Objective. This keeps the logic testable with mocks and avoids MongoDB middleware dependencies.

**Alternatives considered**:
- **Mongoose middleware (pre-remove hooks)**: Rejected because it puts business logic in the infrastructure layer, violating Clean Architecture.
- **Database-level cascade**: MongoDB doesn't natively support cascade deletes.

## R7: Domain Constants — Status and Pillar Enums

**Decision**: Domain-level constant objects with Portuguese labels

**Rationale**: Follows the same pattern as feature 001 (PerformanceRating value object). Constants defined in the domain layer, used by both backend validation and frontend display.

**Pillar enum**: `COST_REDUCTION` ("Redução de Custo"), `INNOVATION` ("Inovação"), `PEOPLE_CARE` ("Cuidamos das Pessoas")

**Status enum**: `IN_PROGRESS` ("Em Andamento"), `COMPLETED` ("Concluído"), `CANCELLED` ("Cancelado")

## R8: Progress Color Classification

**Decision**: Create a ProgressClassification value object (similar to PerformanceRating from feature 001)

**Rationale**: FR-018 defines color ranges: 0-39% red, 40-69% yellow, 70-100% green. A pure function `classifyProgress(percentage)` returns `{ level, label, color }` — reusable in both backend responses and frontend display.

**Classification table**:

| Range   | Level   | Label              | Color   |
|---------|---------|--------------------|---------|
| 0-39%   | LOW     | Baixo Progresso    | #EF4444 |
| 40-69%  | MEDIUM  | Progresso Moderado | #EAB308 |
| 70-100% | HIGH    | Bom Progresso      | #22C55E |
