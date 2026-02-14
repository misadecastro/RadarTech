# Research: Manter Estado Expandido da Árvore OKR

**Feature**: 004-keep-okr-expanded
**Date**: 2026-02-14

## Research Summary

This feature is frontend-only. No backend changes, API changes, or data model changes are required. The research focuses on the current expand/collapse architecture and the best approach to preserve state across re-renders.

## R1: Current Re-Render Architecture

### Finding

Every CRUD operation in `app.js` calls `loadOkrTree()` which:
1. Fetches all objectives via `listObjectives()`
2. Calls `renderOkrTree(container, objectives, handlers)` which clears the container and renders from scratch
3. All DOM-based expand/collapse state (CSS `hidden` class) is destroyed

**11 places call `loadOkrTree()`**: tab switch, objective CRUD (3), key result CRUD (3), initiative CRUD (3), initiative inline update (1).

### Decision: In-Memory State Tracker

Introduce a lightweight JavaScript state tracker that maintains Sets of expanded objective IDs and key result IDs. The tracker is updated on every toggle event and consulted during re-render.

### Rationale

- **Simplest approach**: A plain JavaScript object with two Sets — no external dependencies, no localStorage, no new modules needed
- **Session-scoped**: State lives in memory, reset on page reload (matches FR-006)
- **Non-intrusive**: Minimal changes to existing code — the tracker is injected into the render flow without restructuring

### Alternatives Considered

| Alternative | Why Rejected |
|-------------|-------------|
| **localStorage persistence** | Over-engineering per FR-006. State only needed during session. Adds serialization complexity. |
| **DOM state reading before re-render** | Fragile — depends on DOM structure. Reading `hidden` class from existing nodes before clearing adds complexity and race conditions. |
| **Partial DOM updates (patch only changed nodes)** | Much higher complexity. Would require a virtual DOM diff or manual DOM manipulation. Over-engineering for current scale. |
| **State management library (Redux-like)** | Massive overkill for tracking two Sets of IDs. Violates cost-conscious engineering principle. |

## R2: Expand/Collapse Toggle Mechanism

### Finding

- **Objectives** (okr-tree.js:74-84): Click header → toggle `hidden` class on body → if expanding, call `onExpandObjective(id, container)` which lazy-loads key results
- **Key Results** (okr-tree.js:158-166): Click header → toggle `hidden` class on body AND "add initiative" button → if expanding, call `onExpandKeyResult(id, container)` which lazy-loads initiatives
- Toggle icons: `&#9654;` (collapsed ▶) ↔ `&#9660;` (expanded ▼)

### Decision: Hook State Tracker Into Toggle Events

The expand state tracker will be updated:
1. **On toggle**: When user clicks to expand/collapse, add/remove the ID from the set
2. **On render**: `renderOkrTree()` checks the tracker and starts items as expanded, auto-triggering lazy-load for expanded items

### Rationale

Hooking into the existing toggle event is the natural integration point. The tracker acts as a "shadow" of the DOM state, surviving re-renders.

## R3: Lazy Loading Interaction

### Finding

Objectives start with empty key result lists. Key results start with empty initiative lists. Data is only fetched when the user expands:
- `onExpandObjective(objectiveId, krListContainer)` → calls `getObjective(id)` → renders key results
- `onExpandKeyResult(keyResultId, initListContainer)` → calls `getKeyResult(id)` → renders initiatives

After re-render, if an item is marked as expanded, the lazy-load handler must be called to populate its children.

### Decision: Auto-Trigger Lazy Load for Restored Expanded Items

During re-render, when the state tracker indicates an item should be expanded:
1. Render the item with `hidden` removed (body visible, toggle arrow ▼)
2. Immediately call the corresponding `onExpand` handler to fetch and render children

### Rationale

This is consistent with the existing behavior — expanding always triggers data fetch. Since re-render already makes API calls (via `loadOkrTree`), adding child fetches for expanded items is acceptable. The number of expanded items is typically small (1-3 objectives, 1-5 key results).

## R4: Testing Strategy

### Finding

- Frontend tests use Jest + jsdom (14 existing tests for slider-component)
- No existing tests for okr-tree.js or app.js
- `okr-tree.js` uses global functions (no ES6 module exports)

### Decision: Unit Tests for State Tracker + Integration Tests for Render Flow

- State tracker module: Pure unit tests (add/remove/has/clear operations)
- Render with state restoration: Tests that verify DOM state after render with pre-populated tracker
- Existing test patterns in `tests/frontend/` should be followed

### Rationale

The state tracker is pure logic with no side effects — ideal for unit testing. Render flow tests verify the integration between tracker and DOM rendering.
