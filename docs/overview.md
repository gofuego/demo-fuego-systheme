---
title: Dispatch AI overview
summary: What the assistant does, what it will not do, and how it fits the platform.
tags: [architecture, ai]
---

# Dispatch AI overview

Dispatch AI is Acme Parcel's assistant for dispatchers and support agents.
It does three things, and only three things:

1. **Answers parcel-status questions** in a conversation, grounded in live
   tracking events from the platform API.
2. **Proposes reroutes** for at-risk shipments — ranked options with
   confidence scores; a dispatcher applies one, the assistant never acts.
3. **Drafts customer replies** for support tickets — always reviewed by a
   human agent before sending.

## Boundaries

The assistant is deliberately read-only against the platform
([ADR-001](../adrs/001-dispatch-ai-as-its-own-service.adr.md)): it consumes
the tracking API like any client and owns no parcel data. Its own state —
conversations, the retrieval index, the prompt registry — lives in the
`dispatch_ai` database (see the [schema](../backend/db/schema.dbml)).

## How an answer is produced

Every assistant turn follows the same path: retrieve top-k knowledge chunks
and the shipment's tracking events, assemble the prompt from the registry,
call the model, stream the reply. The
[request-flow diagram](diagrams/request-flow.mmd) traces it end to end.

## Where the knowledge comes from

Runbooks, carrier SLAs, and policy pages are ingested through the knowledge
API, chunked, and embedded into Postgres — see
[ADR-003](../adrs/003-rag-over-fine-tuning.adr.md) for why retrieval beat
fine-tuning, and [ADR-004](../adrs/004-pgvector-and-token-budgets.adr.md)
for why the vectors live in Postgres.
