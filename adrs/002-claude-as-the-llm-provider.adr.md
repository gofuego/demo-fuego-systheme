---
title: Claude as the LLM provider
status: accepted
date_proposed: 2026-02-10
date_accepted: 2026-02-20
author: alice
approvers: [bruno, carla]
tags: [ai, vendors]
affects:
  - backend/internal/assistant/**
---

## Context

We evaluated three hosted providers against the dispatch eval suite: answer
grounding on tracking events, refusal behavior on out-of-scope questions
(medical advice for a driver, legal threats from a customer), and streaming
latency to first token.

## Decision

Use Claude (Sonnet tier) through the Messages API for all assistant turns.
The model id is configuration (`DISPATCH_MODEL`), never hard-coded, so tier
upgrades are a config rollout.

## Options considered

Self-hosting an open-weights model was rejected for now: the GPU baseline
cost exceeded a year of projected API spend at current volume, and we'd own
safety tuning ourselves.

## Consequences

One vendor dependency, mitigated by keeping prompts provider-neutral and the
provider call behind the `assistant` package boundary. Token budgets (ADR-004)
keep the bill predictable.
