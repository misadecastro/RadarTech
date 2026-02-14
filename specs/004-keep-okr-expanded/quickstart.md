# Quickstart: Manter Estado Expandido da Árvore OKR

**Feature**: 004-keep-okr-expanded
**Date**: 2026-02-14

## Architecture Overview

This is a **frontend-only** feature. No backend changes required.

```text
frontend/public/js/
├── app.js                              # [MODIFY] Pass expandState to renderOkrTree, update handlers
├── components/
│   ├── okr-tree.js                     # [MODIFY] Accept expandState, render items expanded, update state on toggle
│   └── expand-state.js                 # [NEW] Expand state tracker module
└── services/
    └── okr-api-client.js               # [NO CHANGE]

frontend/tests/
├── components/
│   ├── expand-state.test.js            # [NEW] Unit tests for state tracker
│   └── okr-tree-expand.test.js         # [NEW] Render integration tests
```

## Implementation Flow

```text
┌─────────────────────────────────────────────────────────────────┐
│                        expand-state.js                          │
│  expandedObjectives: Set<string>                                │
│  expandedKeyResults: Set<string>                                │
│                                                                 │
│  expandObjective(id) / collapseObjective(id)                    │
│  expandKeyResult(id) / collapseKeyResult(id)                    │
│  isObjectiveExpanded(id) / isKeyResultExpanded(id)              │
└──────────────────────────┬──────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                          app.js                                 │
│                                                                 │
│  1. Creates expandState instance                                │
│  2. Passes expandState to renderOkrTree()                       │
│  3. All CRUD handlers call loadOkrTree() (unchanged)            │
│  4. loadOkrTree() passes expandState → state survives re-render │
└──────────────────────────┬──────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                        okr-tree.js                              │
│                                                                 │
│  renderOkrTree(container, objectives, handlers, expandState)    │
│    For each objective:                                          │
│      if expandState.isObjectiveExpanded(obj.id):                │
│        → render body visible (no 'hidden' class)                │
│        → set toggle arrow to ▼                                  │
│        → call onExpandObjective() to lazy-load KRs              │
│      on header click:                                           │
│        → toggle expand/collapse                                 │
│        → update expandState accordingly                         │
│                                                                 │
│  renderKeyResults(container, keyResults, handlers, expandState) │
│    For each keyResult:                                          │
│      if expandState.isKeyResultExpanded(kr.id):                 │
│        → render body visible                                    │
│        → call onExpandKeyResult() to lazy-load initiatives      │
│      on header click:                                           │
│        → toggle expand/collapse                                 │
│        → update expandState accordingly                         │
└─────────────────────────────────────────────────────────────────┘
```

## Data Flow on Initiative Creation (After Implementation)

```text
User clicks "Add Initiative" on expanded KR
  ↓
Form modal opens → user fills title → submits
  ↓
API: POST /api/key-results/{id}/initiatives
  ↓
Success → hideFormModal() → showToast()
  ↓
loadOkrTree() called
  ↓
listObjectives() fetches fresh data
  ↓
renderOkrTree(container, objectives, handlers, expandState)
  ↓
expandState says objective X and KR Y are expanded
  ↓
Objective X renders expanded → auto lazy-loads KRs
  ↓
KR Y renders expanded → auto lazy-loads initiatives
  ↓
New initiative visible! User sees it immediately ✓
```

## Files Changed Summary

| File | Change Type | Description |
|------|-------------|-------------|
| `frontend/public/js/components/expand-state.js` | NEW | State tracker with Set-based expand/collapse tracking |
| `frontend/public/js/components/okr-tree.js` | MODIFY | Accept `expandState` param, use it during render and toggle |
| `frontend/public/js/app.js` | MODIFY | Create `expandState`, pass to `renderOkrTree()` |
| `frontend/public/index.html` | MODIFY | Add `<script>` tag for `expand-state.js` |
| `frontend/tests/components/expand-state.test.js` | NEW | Unit tests for state tracker |
| `frontend/tests/components/okr-tree-expand.test.js` | NEW | Integration tests for expand state preservation |

## Key Design Decisions

1. **Global functions pattern**: Follows existing codebase pattern — no ES6 modules, functions are global via `<script>` tags
2. **State tracker as plain object**: No class needed — a simple object with closures keeps it lightweight
3. **Lazy-load on restore**: When restoring expanded state after re-render, lazy-load handlers are called to populate children, consistent with normal expand behavior
4. **No backend changes**: The expand/collapse state is purely UI concern, not persisted
