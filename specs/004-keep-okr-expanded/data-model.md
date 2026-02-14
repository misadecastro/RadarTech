# Data Model: Manter Estado Expandido da Árvore OKR

**Feature**: 004-keep-okr-expanded
**Date**: 2026-02-14

## No Backend Data Model Changes

This feature is **frontend-only**. No changes to MongoDB collections, Mongoose schemas, or backend entities are required.

The expand/collapse state is ephemeral UI state maintained in-memory on the client side during the active session. It is not persisted to the database.

## Frontend State Model

### ExpandState (in-memory)

An object that tracks which OKR tree nodes are currently expanded.

| Property | Type | Description |
|----------|------|-------------|
| `expandedObjectives` | `Set<string>` | Set of objective IDs that are currently expanded |
| `expandedKeyResults` | `Set<string>` | Set of key result IDs that are currently expanded |

### Operations

| Operation | Input | Effect |
|-----------|-------|--------|
| `expandObjective(id)` | Objective ID | Adds ID to expandedObjectives |
| `collapseObjective(id)` | Objective ID | Removes ID from expandedObjectives |
| `isObjectiveExpanded(id)` | Objective ID | Returns boolean |
| `expandKeyResult(id)` | Key Result ID | Adds ID to expandedKeyResults |
| `collapseKeyResult(id)` | Key Result ID | Removes ID from expandedKeyResults |
| `isKeyResultExpanded(id)` | Key Result ID | Returns boolean |
| `clear()` | — | Clears all state (used on page unload if needed) |

### Lifecycle

- **Created**: When OKR tab is first activated
- **Updated**: On every expand/collapse toggle interaction
- **Consulted**: During `renderOkrTree()` to determine initial render state
- **Destroyed**: On page reload (natural browser behavior)
