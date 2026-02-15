# Quickstart: Testing Progress Sync

## Prerequisites

```bash
# Start MongoDB
mongod

# Start backend
cd backend && node src/infrastructure/web/server.js
```

## Test 1: Verify progress in listing

```bash
# Create objective
curl -X POST http://localhost:3000/api/objectives \
  -H "Content-Type: application/json" \
  -d '{"title": "Test Obj", "pillar": "COST_REDUCTION"}'
# → Note the id (e.g., OBJ_ID)

# Create key result
curl -X POST http://localhost:3000/api/objectives/OBJ_ID/key-results \
  -H "Content-Type: application/json" \
  -d '{"title": "KR 1"}'
# → Note the id (e.g., KR_ID)

# Create 2 initiatives
curl -X POST http://localhost:3000/api/key-results/KR_ID/initiatives \
  -H "Content-Type: application/json" \
  -d '{"title": "Init 1"}'
# → Note id (INIT1_ID)

curl -X POST http://localhost:3000/api/key-results/KR_ID/initiatives \
  -H "Content-Type: application/json" \
  -d '{"title": "Init 2"}'

# Update initiative 1 to 80%
curl -X PUT http://localhost:3000/api/initiatives/INIT1_ID \
  -H "Content-Type: application/json" \
  -d '{"progress": 80}'

# List objectives — should show progress: 40 (avg of 80 and 0)
curl http://localhost:3000/api/objectives
# → data[0].progress should be 40
```

## Test 2: Frontend progress cascade

1. Open `http://localhost:3000` in browser
2. Switch to OKRs tab
3. Expand an objective → expand a key result
4. Drag an initiative's progress slider
5. Verify: KR progress bar and Objective progress bar update after releasing the slider

## Automated Tests

```bash
# Run all backend tests
cd backend && npx jest --no-coverage

# Run only objective-related tests
cd backend && npx jest --testPathPatterns "objectives" --no-coverage
```
