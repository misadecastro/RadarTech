# API Contracts: 004-keep-okr-expanded

## No API Changes

This feature is **frontend-only**. No new endpoints, no modified request/response schemas, and no backend changes are required.

The existing API endpoints consumed by this feature remain unchanged:

| Method | Endpoint | Used For |
|--------|----------|----------|
| GET | `/api/objectives` | Load all objectives (tree root) |
| GET | `/api/objectives/:id` | Lazy-load key results on expand |
| GET | `/api/key-results/:id` | Lazy-load initiatives on expand |
| POST | `/api/key-results/:keyResultId/initiatives` | Create initiative |
| PUT | `/api/initiatives/:id` | Update initiative status/progress |
| DELETE | `/api/initiatives/:id` | Delete initiative |
| PUT | `/api/objectives/:id` | Update objective |
| DELETE | `/api/objectives/:id` | Delete objective |
| POST | `/api/objectives/:objectiveId/key-results` | Create key result |
| PUT | `/api/key-results/:id` | Update key result |
| DELETE | `/api/key-results/:id` | Delete key result |
