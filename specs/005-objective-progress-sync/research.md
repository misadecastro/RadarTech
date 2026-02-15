# Research: Sincronização de Progresso do Objetivo

## Decision 1: Where to compute progress for listing

**Decision**: Compute progress inside `ListObjectives` use case by injecting `keyResultRepository` and `initiativeRepository`.

**Rationale**:
- `GetObjective` already computes progress correctly for a single objective (lines 17-29). The same formula can be reused in `ListObjectives` for all objectives.
- Keeping computation in the use case layer maintains Clean Architecture (no domain/infrastructure coupling).
- The alternative — storing progress in the database — adds complexity (denormalization, sync issues) with no benefit given the current scale.

**Alternatives considered**:
- **Store computed progress in Objective model**: Rejected — adds sync complexity, risk of stale data, and violates the "compute on read" pattern already established.
- **Create a separate use case**: Rejected — unnecessary abstraction; progress calculation is a natural part of listing objectives.
- **Compute only on frontend**: Rejected — requires frontend to make N+1 API calls (one per objective) to get progress, poor UX.

## Decision 2: Frontend refresh strategy

**Decision**: Reuse existing `loadOkrTree()` pattern — after initiative update, reload the full tree via `listObjectives()` API (which now includes progress).

**Rationale**:
- `onUpdateInitiative` already calls `loadOkrTree()` after every initiative update.
- The `expandState` object preserves expand/collapse state across re-renders.
- Auto-expand logic in `renderOkrTree` (line 103-105) re-fetches key results with progress for expanded objectives.
- No additional frontend changes needed beyond what the backend already provides.

**Alternatives considered**:
- **Targeted DOM update (update only affected progress bars)**: Rejected — increases frontend complexity, fragile coupling between initiative and objective DOM elements. The full re-render with expand state is simple and works.
- **WebSocket push**: Rejected — over-engineering for single-user app with small data set.

## Decision 3: Progress calculation reuse

**Decision**: Extract progress calculation into a helper function used by both `GetObjective` and `ListObjectives`.

**Rationale**:
- Both use cases need the same formula: KR progress = avg(initiatives), Obj progress = avg(KRs).
- DRY principle — avoid duplicating the calculation logic.
- A simple function (not a class or service) keeps it lightweight.

**Alternatives considered**:
- **Duplicate the formula in both use cases**: Rejected — violates DRY, risk of divergence.
- **Create a domain service**: Rejected — over-engineering for a pure math function with no side effects.
