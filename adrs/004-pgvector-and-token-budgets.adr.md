---
title: pgvector for embeddings, hard token budgets per conversation
status: accepted
date_proposed: 2026-03-02
date_accepted: 2026-03-12
author: bruno
approvers: [alice, carla]
tags: [ai, data, performance]
affects:
  - backend/db/schema.dbml
  - k8s/configmap.k8s.yaml
---

## Context

The retrieval index needs a vector store. The platform already runs Postgres
(platform ADR-003) and the ops team refuses a second stateful system below
~10M chunks. Separately, early testing produced conversations that quietly
burned six-figure token counts through retry loops.

## Decision

Embeddings live in Postgres via the pgvector extension with an HNSW index —
no dedicated vector database. Every conversation carries a hard token budget
(default 200k, `CONVERSATION_TOKEN_BUDGET`); when exhausted the API returns
429 and the conversation must be escalated to a human.

## Consequences

One database to operate, back up, and restore. Budgets turn the worst-case
bill per conversation into a constant. If chunk volume outgrows pgvector,
the retrieval interface is the seam to swap behind.
