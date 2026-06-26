---
name: cognidesk-sdk
description: Build, explain, review, debug, and refactor Cognidesk SDK applications. Use when working with Cognidesk runtime agents, instructions, typed tools, knowledge sources, state machine Journeys, model providers, storage, HTTP/SSE transport, React UI, voice, OpenTelemetry, provider integrations, examples, tests, or documentation.
---

# Cognidesk SDK

Use this skill to build Cognidesk applications from the public SDK contracts.
Cognidesk is a TypeScript runtime SDK for customer support agents as code:
agents, instructions, typed tools, knowledge retrieval, state machine Journeys,
runtime storage, transport adapters, UI, voice, telemetry, and provider
integrations.

Default assumption: the user has an application project with Cognidesk npm
packages installed, not the Cognidesk monorepo. Do not rely on local Cognidesk
source files being present. Use the user's `package.json`, installed package
types, and the public docs at `https://cognidesk.cognilabz.com/` as the source
of truth. Treat a local Cognidesk repo as a bonus only when it actually exists.

## Operating Loop

1. Inspect the user's app project before editing: package versions, existing
   agents, tests, docs links, and installed `@cognidesk/*` package types.
2. Identify the SDK layer involved: agent, tool, knowledge, Journey, runtime,
   model, transport, UI, voice, telemetry, provider integration, or docs.
3. Use the public docs links and only the matching reference files below.
4. Make the smallest code or docs change that satisfies the user request.
5. Verify with the narrowest relevant command and report exactly what passed.

## Reference Routing

- Read `references/sdk-map.md` when orienting in a Cognidesk app project, choosing
  packages, or explaining boundaries.
- Read `references/public-docs.md` when you need canonical docs links or the
  local project does not contain Cognidesk source files.
- Read `references/agent-patterns.md` when creating or changing agents,
  instructions, voice instructions, or capability registration.
- Read `references/journey-patterns.md` when creating or changing state machine
  Journeys, conditions, examples, context schemas, states, transitions, guards,
  alternate entries, or Journey events.
- Read `references/tool-and-knowledge-patterns.md` when creating or changing
  tools, side effects, confirmations, idempotency, knowledge sources,
  retrieval metadata, or citations.
- Read `references/runtime-and-transport.md` when wiring runtime storage, model
  roles, journey indexes, HTTP/SSE, React UI, voice, OpenTelemetry, or provider
  integrations.
- Read `references/verification.md` before finishing any implementation.

## Core Rules

- Prefer existing project patterns over invented abstractions.
- Use `createAgent`, `tool`, `knowledgeSource`, and `stateMachineJourney` from
  `@cognidesk/core`.
- Use Zod schemas for tool input/output, Journey context, custom events, and
  knowledge retrieval queries.
- Put customer-facing tone, safety boundaries, and policy stance in agent
  instructions.
- Put external actions in typed tools.
- Put source-backed answers in knowledge sources.
- Put multi-step support processes in state machine Journeys.
- Require confirmation and, when possible, idempotency for side-effect tools
  such as booking, cancellation, refunds, writes, handoffs, and outbound
  messages.
- Preserve Core transport neutrality. Keep HTTP, React, voice, storage, and
  provider-specific code in their adapter layers.
- Do not implement semantic routing, eligibility, or intent logic with keyword
  lists unless the user explicitly asks for deterministic matching.
- Prefer public docs and installed type declarations over memory when SDK API
  details are uncertain.

## Build From The Template

When the user wants a fresh minimal app or asks for starter files, use
`assets/minimal-agent/` as the starting point. Copy the template into the target
project, then adapt names, policies, tools, model provider setup, and
verification commands to the local repo.

## Review Stance

For reviews, lead with behavior bugs, SDK boundary violations, missing
confirmation for side effects, missing tests, broken type safety, transport
coupling in Core, provider readiness gaps, and user-visible regressions. Cite
files and lines. Summaries come after findings.

## Finish Criteria

Before reporting completion:

- The changed Cognidesk artifact is explicit and typed.
- The smallest relevant verification command was run.
- Any skipped verification has a concrete reason.
- User-owned unrelated changes were not reverted.
