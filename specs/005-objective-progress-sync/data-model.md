# Data Model: Sincronização de Progresso do Objetivo

## Overview

No schema changes. Progress is computed on-the-fly, not stored. This feature modifies **how** data is queried and returned, not the data model itself.

## Entities (unchanged)

### Initiative (source of truth for progress)
| Field | Type | Storage |
|-------|------|---------|
| progress | Integer (0-100) | Stored in MongoDB |
| status | Enum (IN_PROGRESS, COMPLETED, CANCELLED) | Stored in MongoDB |
| keyResultId | ObjectId | Stored in MongoDB |

### Key Result (progress computed)
| Field | Type | Storage |
|-------|------|---------|
| progress | Integer (0-100) | Computed: avg(initiatives.progress) |
| objectiveId | ObjectId | Stored in MongoDB |

### Objective (progress computed)
| Field | Type | Storage |
|-------|------|---------|
| progress | Integer (0-100) | Computed: avg(keyResults.progress) |

## Progress Calculation Formula

```
KR.progress = initiatives.length > 0
  ? Math.round(sum(initiatives.progress) / initiatives.length)
  : 0

Objective.progress = keyResults.length > 0
  ? Math.round(sum(keyResults.progress) / keyResults.length)
  : 0
```

## New Helper Function

`calculateProgress(keyResults, initiativesByKrId)` — pure function that computes objective-level progress given key results and their initiatives. Used by both `GetObjective` and `ListObjectives` use cases.

## Migration

None required. No schema changes.
