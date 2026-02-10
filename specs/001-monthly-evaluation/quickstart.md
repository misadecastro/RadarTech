# Quickstart: Lançamento da Avaliação Mensal

**Feature**: `001-monthly-evaluation`
**Date**: 2026-02-10

## Prerequisites

- **Node.js** v20+ LTS installed
- **MongoDB** running locally (port 27017) or MongoDB Atlas connection string
- **npm** v10+ (comes with Node.js)

## Setup

### 1. Install Backend Dependencies

```bash
cd backend
npm install
```

### 2. Install Frontend Dependencies

```bash
cd frontend
npm install
```

### 3. Configure Environment

Create `backend/.env`:

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/radartech
NODE_ENV=development
```

### 4. Build Tailwind CSS

```bash
cd frontend
npx tailwindcss -i src/styles/input.css -o public/css/output.css
```

For development with watch mode:

```bash
npx tailwindcss -i src/styles/input.css -o public/css/output.css --watch
```

### 5. Start the Server

```bash
cd backend
npm start
```

The application will be available at `http://localhost:3000`.

## Development Commands

| Command | Location | Description |
|---------|----------|-------------|
| `npm start` | backend/ | Start the Express server |
| `npm run dev` | backend/ | Start with file watching (nodemon) |
| `npm test` | backend/ | Run all tests (unit + integration) |
| `npm run test:unit` | backend/ | Run unit tests only |
| `npm run test:integration` | backend/ | Run integration tests only |
| `npm run test:coverage` | backend/ | Run tests with coverage report |
| `npm run build:css` | frontend/ | Build Tailwind CSS (production) |
| `npm run watch:css` | frontend/ | Watch and rebuild Tailwind CSS |
| `npm test` | frontend/ | Run frontend tests |

## Project Architecture

```
Clean Architecture Layers (Backend)
====================================

┌─────────────────────────────────────────┐
│          Interfaces (Controllers)        │  HTTP request/response
│           EvaluationController           │  mapping
├─────────────────────────────────────────┤
│          Application (Use Cases)         │  Business orchestration
│  Create | List | Get | Update | Delete   │
├─────────────────────────────────────────┤
│          Domain (Entities)               │  Business rules
│  MonthlyEvaluation | PerformanceRating   │  (zero dependencies)
├─────────────────────────────────────────┤
│          Infrastructure                  │  External concerns
│  MongoEvaluationRepository | Express     │  (frameworks, DB)
└─────────────────────────────────────────┘

Dependency Direction: Outer → Inner (NEVER reverse)
```

## API Quick Test

After starting the server, test with curl:

```bash
# Create evaluation
curl -X POST http://localhost:3000/api/evaluations \
  -H "Content-Type: application/json" \
  -d '{
    "month": 1,
    "year": 2026,
    "costReductionScore": 8,
    "peopleCareScore": 6,
    "innovationScore": 3,
    "positivePoints": "Time entregou no prazo.",
    "negativePoints": "Documentação insuficiente."
  }'

# List evaluations
curl http://localhost:3000/api/evaluations

# Get single evaluation (replace ID)
curl http://localhost:3000/api/evaluations/<id>

# Update evaluation (replace ID)
curl -X PUT http://localhost:3000/api/evaluations/<id> \
  -H "Content-Type: application/json" \
  -d '{
    "month": 1,
    "year": 2026,
    "costReductionScore": 9,
    "peopleCareScore": 7,
    "innovationScore": 5,
    "positivePoints": "Melhorias significativas.",
    "negativePoints": ""
  }'

# Delete evaluation (replace ID)
curl -X DELETE http://localhost:3000/api/evaluations/<id>
```

## Key Files

| File | Purpose |
|------|---------|
| `backend/src/domain/entities/MonthlyEvaluation.js` | Entity with validation rules |
| `backend/src/domain/value-objects/PerformanceRating.js` | Classification logic (0-4/5-7/8-10) |
| `backend/src/application/use-cases/*.js` | Business operation orchestrators |
| `backend/src/application/repositories/EvaluationRepository.js` | Repository interface (contract) |
| `backend/src/infrastructure/database/MongoEvaluationRepository.js` | MongoDB implementation |
| `backend/src/interfaces/controllers/EvaluationController.js` | HTTP endpoint handlers |
| `backend/src/infrastructure/web/routes/evaluationRoutes.js` | Express route definitions |
| `frontend/public/index.html` | Main page (list + form) |
| `frontend/public/js/components/slider-component.js` | Range slider with real-time classification |
| `frontend/public/js/services/api-client.js` | HTTP client for backend API |
