<!--
  SYNC IMPACT REPORT
  ==================
  Version Change: [NEW] → 1.0.0
  Constitution Type: Initial Creation

  Principles Defined:
  - I. People-First Development (Pillar: Pessoas)
  - II. Cost-Conscious Engineering (Pillar: Custos)
  - III. Innovation-Driven Features (Pillar: Inovação)
  - IV. Clean Architecture (NON-NEGOTIABLE)
  - V. Test-Driven Development

  Sections Added:
  - Core Principles (5 principles)
  - Technology Stack (Section 2)
  - Development Workflow (Section 3)
  - Governance

  Templates Status:
  ✅ plan-template.md - Constitution Check section compatible
  ✅ spec-template.md - User scenarios align with People-First principle
  ✅ tasks-template.md - Task organization supports all principles
  ✅ checklist-template.md - No changes required
  ✅ agent-file-template.md - No changes required

  Deferred Items: None

  Next Actions:
  - Commit this constitution as the project foundation
  - Use principles as gates in planning and implementation workflows
  - Review compliance quarterly or when adding major features
-->

# RadarTech Constitution

## Core Principles

### I. People-First Development

**Team growth and collaboration are paramount to technical excellence.**

All development practices MUST prioritize:
- **Code clarity**: Code is written to be understood by team members, not just machines. Clear naming, self-documenting code, and comments explaining "why" (not "what") are mandatory.
- **Knowledge sharing**: Every feature MUST include documentation that enables team members to understand, maintain, and extend it. Tribal knowledge is discouraged.
- **Sustainable pace**: Technical debt that impacts team velocity MUST be addressed within two sprints. Burnout prevention takes precedence over feature velocity.
- **Collaborative review**: All code changes require peer review focused on learning and quality, not gatekeeping.

**Rationale**: As a tech lead tool, RadarTech itself must exemplify the people-first values it helps track. A healthy team delivers sustainable innovation.

### II. Cost-Conscious Engineering

**Every technical decision MUST consider resource efficiency and total cost of ownership.**

Engineering practices MUST optimize:
- **Infrastructure efficiency**: Choose solutions that minimize server costs, database operations, and API calls. MongoDB queries MUST be optimized with proper indexing.
- **Development velocity**: Prefer simple, proven solutions over complex custom implementations. Time is a cost—reuse before rebuilding.
- **Maintenance burden**: Code that requires constant intervention has hidden costs. Favor self-healing patterns and clear error messages that reduce support overhead.
- **Scalability economics**: Design for current needs plus 3x growth, not hypothetical 100x scenarios. Over-engineering wastes resources.

**Rationale**: Cost tracking is a core pillar—the codebase must demonstrate cost-conscious engineering to credibly track team costs.

### III. Innovation-Driven Features

**Continuous improvement and modern practices MUST guide feature development.**

All features MUST:
- **Solve real problems**: Every feature starts with a validated team pain point. No "nice to have" features without user validation.
- **Embrace modern patterns**: Use current best practices in Node.js, Tailwind CSS, and MongoDB. Actively deprecate outdated patterns.
- **Measure impact**: Features MUST define success metrics before implementation. Innovation without measurement is guesswork.
- **Iterate based on feedback**: Ship MVPs quickly, gather real usage data, then enhance. Perfection is the enemy of learning.

**Rationale**: Innovation is a core pillar—RadarTech must continuously evolve to provide cutting-edge tech lead insights.

### IV. Clean Architecture (NON-NEGOTIABLE)

**Separation of concerns is mandatory across all backend code.**

Backend architecture MUST follow Clean Architecture principles:
- **Layer independence**: Business logic MUST NOT depend on frameworks, databases, or external services. MongoDB is an implementation detail, not a core dependency.
- **Dependency rule**: Source code dependencies MUST point inward only. Outer layers (controllers, DB) depend on inner layers (use cases, entities), never the reverse.
- **Testability by design**: Every use case MUST be testable without database, HTTP server, or external services. Mock-free unit tests required for business logic.
- **Clear boundaries**: Controllers handle HTTP, services handle business logic, repositories handle data access. No mixed responsibilities.

**Rationale**: Clean Architecture ensures long-term maintainability, testability, and the ability to swap implementations (e.g., migrate from MongoDB) without breaking core logic.

### V. Test-Driven Development

**Tests MUST be written before implementation for all critical paths.**

Testing discipline:
- **TDD for business logic**: Write failing tests first, implement to make them pass, then refactor. This applies to all use cases and domain logic.
- **Coverage targets**: Minimum 80% code coverage for backend business logic, 60% for frontend components. Coverage below these thresholds blocks deployment.
- **Integration tests required**: All API endpoints MUST have integration tests verifying happy path and primary error cases.
- **Test pyramid**: Prefer unit tests (fast, many) over integration tests (slower, fewer) over E2E tests (slowest, critical paths only).

**Rationale**: TDD catches bugs early, enables safe refactoring, and serves as living documentation—essential for maintaining team velocity as complexity grows.

## Technology Stack

**Standardization and Technology Constraints**

### Approved Technologies

**Backend**:
- **Runtime**: Node.js (LTS version, currently v20+)
- **Architecture**: Clean Architecture (mandatory separation of concerns)
- **Database**: MongoDB with Mongoose ODM
- **Testing**: Jest for unit/integration tests, Supertest for API tests

**Frontend**:
- **Markup**: HTML5 semantic markup
- **Styling**: Tailwind CSS utility-first framework
- **Interactivity**: Vanilla JavaScript or lightweight frameworks (Alpine.js, htmx) preferred over heavy SPAs unless justified

**Infrastructure**:
- **Version Control**: Git with conventional commits
- **CI/CD**: Automated testing on all pull requests
- **Deployment**: Containerized deployments (Docker) preferred

### Technology Evaluation Criteria

Before adopting new technologies, MUST justify:
1. **People impact**: Does it improve team productivity or require significant retraining?
2. **Cost impact**: What are licensing, hosting, and maintenance costs?
3. **Innovation value**: Does it enable new capabilities or just replace existing working solutions?

## Development Workflow

**Process and Quality Gates**

### Feature Development Lifecycle

1. **Specification** (`/speckit.specify`): Define user scenarios and acceptance criteria
2. **Clarification** (`/speckit.clarify`): Resolve ambiguities before planning
3. **Planning** (`/speckit.plan`): Design architecture following Clean Architecture
4. **Constitution Check**: Verify alignment with all five core principles
5. **Task Generation** (`/speckit.tasks`): Break down into actionable, testable tasks
6. **Implementation** (`/speckit.implement`): TDD cycle for each task
7. **Analysis** (`/speckit.analyze`): Validate consistency across artifacts
8. **Review**: Peer review focusing on code clarity and principle compliance

### Quality Gates

**Pre-Implementation**:
- [ ] Feature aligns with at least one core pillar (People/Costs/Innovation)
- [ ] Clear success metrics defined
- [ ] Cost-benefit analysis shows positive ROI

**During Implementation**:
- [ ] Tests written and failing before code implementation
- [ ] Clean Architecture layers respected (no dependency rule violations)
- [ ] Code review completed with at least one approval

**Pre-Deployment**:
- [ ] Test coverage meets thresholds (80% backend, 60% frontend)
- [ ] Integration tests passing for all affected endpoints
- [ ] Documentation updated (README, API docs, team guides)
- [ ] Performance impact assessed (no regression in key metrics)

## Governance

**Amendment and Compliance**

### Amendment Process

1. **Proposal**: Any team member can propose constitution amendments via documented RFC
2. **Discussion**: Team discusses impact on three pillars and technical practices
3. **Approval**: Tech lead approval required; team consensus strongly preferred
4. **Migration**: If changes affect existing code, migration plan MUST be created before ratification
5. **Documentation**: Update this file with version bump per semantic versioning

### Versioning Policy

- **MAJOR**: Principle removal, redefinition, or new mandatory practice that requires code changes
- **MINOR**: New principle added or expanded guidance that doesn't break existing compliance
- **PATCH**: Clarifications, examples, or wording improvements with no semantic changes

### Compliance Review

- **Per-Feature**: Constitution Check during planning phase (automated via templates)
- **Quarterly**: Tech lead reviews 3-5 recent features for principle adherence
- **On-Demand**: Any team member can request compliance review if principles seem violated

### Complexity Justification

Any violation of these principles MUST be justified in plan.md Complexity Tracking section:
- What principle is being violated and why
- What simpler alternative was considered and why it's insufficient
- What's the mitigation plan or timeline to return to compliance

**Version**: 1.0.0 | **Ratified**: 2026-02-08 | **Last Amended**: 2026-02-08
