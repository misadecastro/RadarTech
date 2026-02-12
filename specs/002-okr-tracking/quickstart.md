# Quickstart: Gestão de OKRs

**Feature**: `002-okr-tracking`
**Date**: 2026-02-10

## Prerequisites

- **Node.js** v20+ LTS installed
- **MongoDB** running locally (port 27017) or MongoDB Atlas connection string
- **npm** v10+ (comes with Node.js)
- **Feature 001** (Monthly Evaluation) already set up (dependencies installed)

## Setup

### 1. Install Dependencies (if not already done)

```bash
cd backend
npm install

cd ../frontend
npm install
```

### 2. Configure Environment

Ensure `backend/.env` exists:

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/radartech
NODE_ENV=development
```

### 3. Build Tailwind CSS

```bash
cd frontend
npm run build:css
```

For development with watch mode:

```bash
npm run watch:css
```

### 4. Start the Server

```bash
cd backend
npm run dev
```

The application will be available at `http://localhost:3000`.

## Development Commands

| Command               | Location   | Description                         |
|-----------------------|------------|-------------------------------------|
| `npm start`           | backend/   | Start the Express server            |
| `npm run dev`         | backend/   | Start with file watching (nodemon)  |
| `npm test`            | backend/   | Run all tests (unit + integration)  |
| `npm run test:unit`   | backend/   | Run unit tests only                 |
| `npm run test:integration` | backend/ | Run integration tests only       |
| `npm run test:coverage` | backend/ | Run tests with coverage report      |
| `npm run build:css`   | frontend/  | Build Tailwind CSS (production)     |
| `npm run watch:css`   | frontend/  | Watch and rebuild Tailwind CSS      |
| `npm test`            | frontend/  | Run frontend tests                  |

## Project Architecture

```
Clean Architecture Layers (Backend)
====================================

┌─────────────────────────────────────────────────┐
│              Interfaces (Controllers)            │  HTTP request/response
│   ObjectiveController | KeyResultController      │  mapping
│   InitiativeController                           │
├─────────────────────────────────────────────────┤
│              Application (Use Cases)             │  Business orchestration
│   Objectives: Create|List|Get|Update|Delete      │
│   KeyResults: Create|List|Get|Update|Delete      │
│   Initiatives: Create|List|Get|Update|Delete     │
├─────────────────────────────────────────────────┤
│              Domain (Entities & Value Objects)    │  Business rules
│   Objective | KeyResult | Initiative             │  (zero dependencies)
│   ProgressClassification | Pillar | Status       │
├─────────────────────────────────────────────────┤
│              Infrastructure                      │  External concerns
│   MongoObjectiveRepository                       │  (frameworks, DB)
│   MongoKeyResultRepository                       │
│   MongoInitiativeRepository                      │
│   Express Routes & App                           │
└─────────────────────────────────────────────────┘

Dependency Direction: Outer → Inner (NEVER reverse)
```

## OKR Hierarchy

```
Objective (linked to Pillar)
├── Key Result 1
│   ├── Initiative A (status, progress%)
│   ├── Initiative B (status, progress%)
│   └── Initiative C (status, progress%)
├── Key Result 2
│   └── Initiative D (status, progress%)
└── Key Result 3
    ├── Initiative E (status, progress%)
    └── Initiative F (status, progress%)

Progress flows up:
- Initiative progress: manually set (0-100%)
- Key Result progress: average of its Initiatives
- Objective progress: average of its Key Results
```

## API Quick Test

After starting the server, test with curl:

```bash
# Create objective
curl -X POST http://localhost:3000/api/objectives \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Reduzir custos de infraestrutura em 20%",
    "pillar": "COST_REDUCTION"
  }'

# List objectives
curl http://localhost:3000/api/objectives

# Create key result (replace OBJECTIVE_ID)
curl -X POST http://localhost:3000/api/objectives/<OBJECTIVE_ID>/key-results \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Migrar 3 serviços para cloud até Q2"
  }'

# Create initiative (replace KEY_RESULT_ID)
curl -X POST http://localhost:3000/api/key-results/<KEY_RESULT_ID>/initiatives \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Migrar serviço de autenticação"
  }'

# Update initiative progress (replace INITIATIVE_ID)
curl -X PUT http://localhost:3000/api/initiatives/<INITIATIVE_ID> \
  -H "Content-Type: application/json" \
  -d '{
    "progress": 60
  }'

# Mark initiative as completed (replace INITIATIVE_ID)
curl -X PUT http://localhost:3000/api/initiatives/<INITIATIVE_ID> \
  -H "Content-Type: application/json" \
  -d '{
    "status": "COMPLETED"
  }'

# Delete objective with cascade (replace OBJECTIVE_ID)
curl -X DELETE http://localhost:3000/api/objectives/<OBJECTIVE_ID>
```

## Key Files (New for this feature)

| File | Purpose |
|------|---------|
| `backend/src/domain/entities/Objective.js` | Objective entity with validation |
| `backend/src/domain/entities/KeyResult.js` | Key Result entity with validation |
| `backend/src/domain/entities/Initiative.js` | Initiative entity with status/progress logic |
| `backend/src/domain/value-objects/ProgressClassification.js` | Progress color classification (0-39/40-69/70-100) |
| `backend/src/domain/value-objects/Pillar.js` | Pillar enum constants |
| `backend/src/domain/value-objects/InitiativeStatus.js` | Status enum constants |
| `backend/src/application/use-cases/objectives/*.js` | Objective CRUD use cases |
| `backend/src/application/use-cases/key-results/*.js` | Key Result CRUD use cases |
| `backend/src/application/use-cases/initiatives/*.js` | Initiative CRUD use cases |
| `backend/src/infrastructure/database/models/ObjectiveModel.js` | Mongoose schema for objectives |
| `backend/src/infrastructure/database/models/KeyResultModel.js` | Mongoose schema for key results |
| `backend/src/infrastructure/database/models/InitiativeModel.js` | Mongoose schema for initiatives |
| `frontend/public/js/components/okr-*.js` | OKR frontend components |
| `frontend/public/js/services/okr-api-client.js` | OKR HTTP client |
