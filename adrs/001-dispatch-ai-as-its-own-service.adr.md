---
title: Ship Dispatch AI as its own service
status: accepted
date_proposed: 2026-02-02
date_accepted: 2026-02-09
author: alice
approvers: [bruno]
tags: [architecture, ai]
affects:
  - backend/**
  - k8s/**
---

## Context

The platform already split into api and worker services (platform ADR-002).
The assistant has a different release cadence, a different failure domain
(model provider outages), and a token bill we want metered separately from
parcel traffic.

## Decision

Dispatch AI lives in its own repo and deploys as its own service pair
(`dispatch-api`, `dispatch-ingest-worker`) in the `dispatch` namespace. It
consumes the tracking API over HTTP like any other client — no shared
database with the core platform.

## Consequences

Model-provider incidents degrade the assistant, never parcel tracking. The
cost dashboard maps 1:1 to the namespace. The price is one more deploy
pipeline and a second on-call rotation entry.
