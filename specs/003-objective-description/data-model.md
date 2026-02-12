# Data Model: Descrição do Objetivo OKR

**Feature**: `003-objective-description`
**Date**: 2026-02-12

## Entity Changes

### Objective (Modified)

Adds the `description` field to the existing Objective entity.

| Field       | Type   | Required | Constraints                          | Notes                        |
|-------------|--------|----------|--------------------------------------|------------------------------|
| title       | String | Yes      | 1-200 characters, trimmed            | Existing field (unchanged)   |
| pillar      | String | Yes      | Enum: COST_REDUCTION, INNOVATION, PEOPLE_CARE | Existing field (unchanged) |
| description | String | No       | 0-1000 characters, trimmed, whitespace-only → null | **New field**          |

### Validation Rules (description)

1. **Optional**: Objective can be created/updated without description
2. **Max length**: 1000 characters after trimming
3. **Whitespace-only**: Treated as empty (not stored)
4. **Trim**: Leading/trailing whitespace removed before validation and storage
5. **Content**: Plain text, supports line breaks and special characters

### Backward Compatibility

- Existing Objective documents in MongoDB will not have the `description` field
- These documents will return `description: undefined` when queried
- The frontend treats `undefined`/`null`/empty string as "no description" (hidden)
- No database migration required

## Relationships

No relationship changes. The description is a simple attribute on the existing Objective entity.

```
Objective (title, pillar, description*)  ← modified
├── Key Result (title, objectiveId)      ← unchanged
│   └── Initiative (title, status, progress, keyResultId) ← unchanged
```

*\* = new optional field*
