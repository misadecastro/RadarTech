# Quickstart: Descrição do Objetivo OKR

**Feature**: `003-objective-description`
**Date**: 2026-02-12

## What Changed

This feature adds an optional **description** field to OKR Objectives. The description allows the tech lead to provide additional context about each objective's purpose, scope, or motivation.

## Prerequisites

- Feature 002 (OKR Tracking) fully implemented and working
- MongoDB running locally (port 27017)
- Dependencies installed (`npm install` in both backend/ and frontend/)

## How to Test

### 1. Start the Server

```bash
cd backend
npm run dev
```

### 2. Create Objective with Description

```bash
curl -X POST http://localhost:3000/api/objectives \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Reduzir custos de infraestrutura em 20%",
    "pillar": "COST_REDUCTION",
    "description": "Focar na migração de serviços on-premise para cloud computing, priorizando os de maior custo operacional."
  }'
```

### 3. Create Objective without Description (backward compatible)

```bash
curl -X POST http://localhost:3000/api/objectives \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Inovar processos de deploy",
    "pillar": "INNOVATION"
  }'
```

### 4. Update Description

```bash
curl -X PUT http://localhost:3000/api/objectives/<OBJECTIVE_ID> \
  -H "Content-Type: application/json" \
  -d '{
    "description": "Nova descrição detalhada sobre o objetivo."
  }'
```

### 5. Remove Description

```bash
curl -X PUT http://localhost:3000/api/objectives/<OBJECTIVE_ID> \
  -H "Content-Type: application/json" \
  -d '{
    "description": ""
  }'
```

### 6. Frontend Verification

1. Open `http://localhost:3000` in a browser
2. Click on the "OKRs" tab
3. Click "+ Novo Objetivo"
4. Verify the form has a new "Descrição" textarea field with character counter (0/1000)
5. Fill title, select pillar, type a description, and click "Criar"
6. Verify the description appears below the objective title in the tree
7. Click the edit (pencil) icon on the objective
8. Verify the description is pre-populated in the form
9. Clear the description and save — verify it disappears from the tree

## Files Changed

| File | Change |
|------|--------|
| `backend/src/domain/entities/Objective.js` | Add optional `description` field with validation (max 1000 chars) |
| `backend/src/infrastructure/database/models/ObjectiveModel.js` | Add `description` field to Mongoose schema |
| `backend/tests/unit/domain/Objective.test.js` | Add description field tests |
| `backend/tests/integration/api/objectives.test.js` | Add description in create/update integration tests |
| `frontend/public/js/components/okr-objective-form.js` | Add description textarea with character counter |
| `frontend/public/js/components/okr-tree.js` | Display description below objective title |

## Architecture

The description field flows through all existing layers without requiring new files:

```
Domain Entity (Objective.js)
    ↓ validates description (optional, max 1000, trim)
Use Cases (CreateObjective, UpdateObjective, GetObjective)
    ↓ pass through entity.toJSON() — automatically includes description
Repository (MongoObjectiveRepository)
    ↓ toPlainObject() maps all fields — automatically includes description
Mongoose Model (ObjectiveModel)
    ↓ schema field: String, optional, maxlength 1000
MongoDB Document
    ↓ stored alongside title and pillar
```

No new use cases, controllers, routes, or repositories needed.
