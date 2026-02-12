# Research: Descrição do Objetivo OKR

**Feature**: `003-objective-description`
**Date**: 2026-02-12

## Research Summary

This feature adds an optional `description` field to the existing Objective entity. No unknowns or NEEDS CLARIFICATION items exist in the specification. Research focuses on best practices for the implementation approach.

---

### Decision 1: Description field storage and validation

**Decision**: Store as a plain text string, optional (nullable), max 1000 characters, trimmed. Whitespace-only values treated as empty (stored as null/undefined).

**Rationale**:
- 1000 characters provides enough space for context without encouraging documents
- Plain text keeps the form simple and avoids rich text editor complexity
- Trimming and whitespace-only detection follow the existing pattern used for `title` in `Objective.js`
- Optional field means no database migration needed — existing documents without the field will work as-is (Mongoose returns `undefined` for missing fields)

**Alternatives considered**:
- Rich text/Markdown: Rejected — adds complexity (editor, sanitization, rendering) for minimal value in a short description
- Separate description entity: Rejected — over-engineering for a single field; a simple attribute on Objective is sufficient

---

### Decision 2: Backward compatibility approach

**Decision**: No database migration required. The `description` field is optional in both the domain entity and Mongoose schema. Existing documents without the field will have `description: undefined` which the frontend treats as "no description" (no display).

**Rationale**:
- MongoDB is schema-less — adding an optional field requires no migration
- Mongoose handles missing fields gracefully (returns `undefined`)
- The `toPlainObject()` method in `MongoObjectiveRepository` already maps all fields from the document, so `description` will be included automatically when present

**Alternatives considered**:
- Run a migration to add `description: null` to all existing documents: Rejected — unnecessary overhead with no functional benefit

---

### Decision 3: Frontend description display location

**Decision**: Display the description in the objective header area (visible when the card is rendered, below the title), not inside the expandable body. This provides immediate context without requiring an expand action.

**Rationale**:
- The description contextualizes the objective — it should be visible as soon as the user sees the objective card
- Placing it in the expandable body (alongside key results) would bury important context behind a click
- Using smaller, muted text styling differentiates it from the title without cluttering the UI

**Alternatives considered**:
- Display only when expanded: Rejected — reduces discoverability and utility of the description
- Tooltip on hover: Rejected — not mobile-friendly and too hidden for important context
