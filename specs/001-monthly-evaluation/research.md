# Research: Lançamento da Avaliação Mensal

**Feature**: `001-monthly-evaluation`
**Date**: 2026-02-10

## R1: Express.js HTTP Framework

**Decision**: Use Express.js v4.x as the HTTP framework.

**Rationale**: Express is the most mature and widely adopted Node.js HTTP
framework. It has minimal overhead, extensive middleware ecosystem, and
excellent documentation. For a simple CRUD API with 5 endpoints, Express
provides exactly the needed functionality without complexity.

**Alternatives considered**:
- **Fastify**: Better performance benchmarks, but overkill for single-user
  app with ~12 records/year. Adds schema validation layer that overlaps with
  Mongoose validation.
- **Koa**: Lighter than Express but smaller ecosystem. No meaningful benefit
  for this use case.
- **NestJS**: Full framework with built-in Clean Architecture patterns, but
  heavy dependency footprint. Over-engineered for a simple CRUD feature.

## R2: Mongoose ODM for MongoDB

**Decision**: Use Mongoose v8+ as the MongoDB ODM layer.

**Rationale**: Mongoose provides schema validation, middleware hooks, and
query building that reduce boilerplate. Schema-level unique index on
competency field ensures data integrity at the database layer (FR-005).
The repository pattern wraps Mongoose, keeping it as an infrastructure
concern per Clean Architecture.

**Alternatives considered**:
- **Native MongoDB Driver**: Lower overhead but requires manual validation,
  connection pooling management, and more boilerplate code. Maintenance
  burden increases without meaningful performance gain for this scale.
- **Prisma**: Excellent developer experience but primarily designed for SQL
  databases. MongoDB support is secondary and less mature.

## R3: Competency (Month/Year) Storage Format

**Decision**: Store competency as `{ month: Number, year: Number }` with a
compound unique index on `{ year: 1, month: 1 }`.

**Rationale**: Storing month (1-12) and year separately enables simple sorting
by competency (descending year, descending month) and straightforward
uniqueness enforcement via MongoDB compound index. Date objects would
introduce timezone complexity without benefit.

**Alternatives considered**:
- **ISO Date string** (e.g., "2026-01"): Requires parsing for display and
  introduces timezone ambiguity. String comparison for sorting works but is
  less explicit than numeric fields.
- **Single Date field** (first day of month): Timezone issues could cause
  month drift. Requires date arithmetic for display. Over-complex for a
  simple month/year selection.
- **String "YYYY-MM"**: Sortable as string but requires validation regex
  and parsing for display. Less clean than structured numeric fields.

## R4: Frontend Interactivity Approach

**Decision**: Use vanilla JavaScript with HTML5 `<input type="range">`
elements for sliders. No frontend framework.

**Rationale**: The feature requires minimal interactivity: 3 range sliders
with real-time label updates, a form submission, and a listing page. Vanilla
JS with DOM manipulation handles this efficiently. Adding a framework (React,
Vue, Alpine.js) would increase complexity without proportional benefit.
The classification logic (0-4/5-7/8-10) is a pure function shared between
frontend display and backend validation.

**Alternatives considered**:
- **Alpine.js**: Lightweight reactivity but adds a dependency for ~20 lines
  of reactive behavior. The learning curve is minimal but unnecessary here.
- **htmx**: Server-driven interactivity. Would add network requests for
  slider feedback that should be instant (client-side only).
- **React/Vue**: Heavy SPA frameworks. Massively over-engineered for 2 pages
  (list + form). Violates Cost-Conscious Engineering principle.

## R5: Tailwind CSS Build Strategy

**Decision**: Use Tailwind CSS CLI for build-time compilation. Output a
single `output.css` file served as static asset.

**Rationale**: Tailwind CLI is the simplest integration path. No bundler
(webpack, Vite) needed. The `npx tailwindcss` command watches HTML files
and generates optimized CSS. Development uses `--watch` mode; production
uses `--minify`.

**Alternatives considered**:
- **Tailwind CDN (Play CDN)**: Zero build step but larger CSS payload and
  no customization. Not recommended for production.
- **PostCSS + bundler**: More flexible but adds build complexity (webpack
  or Vite config). Unnecessary for static HTML + Tailwind.

## R6: Clean Architecture Layer Boundaries

**Decision**: Four-layer architecture: Domain, Application, Infrastructure,
Interfaces (Controllers).

**Rationale**: Clean Architecture as mandated by constitution. Domain layer
contains entity validation and value objects (PerformanceRating). Application
layer contains use cases that orchestrate operations via repository interface.
Infrastructure implements the repository with Mongoose. Controllers handle
HTTP request/response mapping.

**Key design decisions**:
- Repository interface defined in `application/repositories/` as a class
  with method signatures (JavaScript convention since no formal interfaces).
- Use cases receive repository via constructor injection.
- Domain entity validates its own invariants (score range 0-10, required
  competency).
- PerformanceRating is a value object with static `classify(score)` method.

## R7: Error Handling Strategy

**Decision**: Domain-specific error classes with Express error middleware.

**Rationale**: Each layer throws typed errors:
- **Domain**: `ValidationError` for entity invariant violations.
- **Application**: `DuplicateCompetencyError` for uniqueness violations,
  `EvaluationNotFoundError` for missing records.
- **Infrastructure**: Wraps Mongoose/MongoDB errors into application errors.
- **Controller**: Express error middleware maps errors to HTTP status codes
  (400, 404, 409, 500) with Portuguese user-friendly messages.

## R8: Static File Serving

**Decision**: Express serves frontend static files from `frontend/public/`
directory in development. In production, a reverse proxy (nginx) or CDN
can serve static files.

**Rationale**: Single-server setup simplifies development (one `npm start`
command). Express `express.static()` middleware handles this with zero
configuration. For a single-user tool, this is the most cost-effective
approach.
