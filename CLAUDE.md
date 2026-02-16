# RadarTech Development Guidelines

Auto-generated from all feature plans. Last updated: 2026-02-10

## Active Technologies
- Node.js v20+ LTS (backend), HTML5/JavaScript (frontend) + Express.js v5, Mongoose v8, Tailwind CSS v3, cors, dotenv (002-okr-tracking)
- MongoDB (3 new collections: objectives, keyresults, initiatives) (002-okr-tracking)
- Node.js v20+ LTS (backend), HTML5/JavaScript (frontend) + Express.js v5, Mongoose v8, Tailwind CSS v3, Jest v30, Supertest (003-objective-description)
- MongoDB (existing `objectives` collection — add optional field, no migration) (003-objective-description)
- JavaScript ES6+ (Vanilla, no framework) + None new — uses existing DOM APIs and Tailwind CSS (004-keep-okr-expanded)
- N/A (in-memory state only, no persistence) (004-keep-okr-expanded)
- MongoDB (no schema changes — progress is computed, not stored) (005-objective-progress-sync)
- Node.js v20+ LTS (backend), HTML5/JavaScript (frontend) + Express.js v5, Mongoose v8, Tailwind CSS v3, Chart.js v4.5.1 (CDN) (006-performance-dashboard)
- MongoDB (existing collections only — evaluations, objectives, keyresults, initiatives) (006-performance-dashboard)

- Node.js v20+ LTS (backend), HTML5/JavaScript (frontend) + Express.js (HTTP server), Mongoose (MongoDB ODM), Tailwind CSS (styling) (001-monthly-evaluation)

## Project Structure

```text
backend/
frontend/
tests/
```

## Commands

npm test; npm run lint

## Code Style

Node.js v20+ LTS (backend), HTML5/JavaScript (frontend): Follow standard conventions

## Recent Changes
- 006-performance-dashboard: Added Node.js v20+ LTS (backend), HTML5/JavaScript (frontend) + Express.js v5, Mongoose v8, Tailwind CSS v3, Chart.js v4.5.1 (CDN)
- 005-objective-progress-sync: Added Node.js v20+ LTS (backend), HTML5/JavaScript (frontend) + Express.js v5, Mongoose v8, Tailwind CSS v3
- 004-keep-okr-expanded: Added JavaScript ES6+ (Vanilla, no framework) + None new — uses existing DOM APIs and Tailwind CSS


<!-- MANUAL ADDITIONS START -->
<!-- MANUAL ADDITIONS END -->
