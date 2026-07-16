# CLAUDE.md — Acme Parcel Dispatch AI

The assistant service for the Acme Parcel platform: conversations grounded
in tracking events, reroute suggestions, and reply drafts.

- **Contract first:** the API is `backend/api/dispatch.openapi.yaml`; the
  schema is `backend/db/schema.dbml`. Change the artifact, then the code.
- **Decisions are ADRs** in `adrs/` — read ADR-003 (RAG), ADR-004 (budgets),
  and ADR-007 (prompt registry) before touching the assistant package.
- **Prompts are data, not code:** they live in the registry (ADR-007).
  Never inline a prompt string in Go.
- K8s manifests use the `*.k8s.yaml` suffix; e2e specs live in
  `frontend/e2e/` and must keep their `@smoke` / `@regression` tags.
