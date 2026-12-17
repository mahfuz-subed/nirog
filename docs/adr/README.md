# Architecture Decision Records

Every decision with lasting consequences is recorded here before implementation.

## Format

Use this structure, briefly:

1. **Context** — the situation and constraint.
2. **Options** — the realistic alternatives considered.
3. **Decision** — what was chosen, with status: `Proposed`, `Accepted`, or `Superseded`.
4. **Trade-offs** — what we gain and what we give up.
5. **Consequences** — what follows for code, docs, and later operations.

A `Proposed` ADR is not permission to implement. Wait for explicit owner approval.

## Index

| ADR | Title | Status |
| --- | --- | --- |
| [ADR-001](ADR-001-two-packages-and-module-boundaries.md) | Two packages and modular server boundaries | Accepted |
| [ADR-002](ADR-002-data-layer.md) | Data layer and validation approach | Accepted (OP-002, 2026-12-17) |
| [ADR-003](ADR-003-authentication.md) | Authentication via BetterAuth | Accepted (mount fixed OP-003) |
| [ADR-004](ADR-004-role-model-and-verification.md) | Role model and doctor verification | Accepted |

## Rules

- Number sequentially, `ADR-NNN-kebab-case-title.md`.
- Link new ADRs from this index and from `docs/README.md` in the same change.
- Superseding an ADR does not delete it; mark it `Superseded` and link the new one.
- A change that contradicts an Accepted ADR needs a new ADR and owner approval.
