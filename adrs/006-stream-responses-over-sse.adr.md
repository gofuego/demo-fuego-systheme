---
title: Stream assistant replies over server-sent events
status: accepted
date_proposed: 2026-03-23
date_accepted: 2026-03-30
author: dana
approvers: [alice]
tags: [api, frontend]
affects:
  - backend/api/dispatch.openapi.yaml
  - frontend/src/**
  - k8s/ingress.k8s.yaml
---

## Context

Full replies take 3–8 seconds; dispatchers during an incident abandon
anything that feels frozen. We needed incremental delivery through the
existing nginx ingress, which our platform team won't reconfigure for
WebSocket upgrade semantics.

## Decision

`sendMessage` streams the reply as server-sent events over plain HTTP.
The ingress needs only a raised `proxy-read-timeout`; the console renders
chunks as they arrive.

## Consequences

First token on screen in under a second. SSE is one-directional, which is
all a reply needs — interrupting a stream is a client-side abort. The
heartbeat comment every 15s keeps the ingress from reaping quiet streams.
