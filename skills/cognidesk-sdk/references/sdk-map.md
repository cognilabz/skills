# Cognidesk SDK Map

Use this map to orient before editing a Cognidesk app project. Assume the user
has installed npm packages, not the Cognidesk source repo, unless you can see
the monorepo locally.

Public docs root: `https://cognidesk.cognilabz.com/`

When source files are absent, inspect:

- the user's `package.json`
- installed `@cognidesk/*` package versions
- TypeScript declaration files in `node_modules/@cognidesk/*`
- public docs and API reference pages

## Main Packages

| Package | Purpose |
|---------|---------|
| `@cognidesk/core` | Agents, runtime, Journeys, tools, knowledge, events, storage contract, provider registry, core types. |
| `@cognidesk/model` | Adapts Vercel AI SDK language and embedding models to Cognidesk model roles. |
| `@cognidesk/storage` | Storage adapters such as SQLite and Postgres. |
| `@cognidesk/http` | Web `Request`/`Response` HTTP and SSE adapter. |
| `@cognidesk/react` | React client, hooks, and chat widget integration. |
| `@cognidesk/ui` | Shared UI styles and components for Cognidesk frontends. |
| `@cognidesk/otel` | OpenTelemetry spans, metrics, and instrumentation helpers. |
| `@cognidesk/voice-websocket` | Voice WebSocket runtime infrastructure. |
| `@cognidesk/journey-index-json` | JSON-backed journey index support. |
| `@cognidesk/test-harness` | Test helpers for SDK behavior. |
| `@cognidesk/integration-{category}-{provider}` | Optional provider integrations for email, messaging, ticketing, workplace, social, contact center, voice providers, and related support surfaces. |

## Public Documentation

| Need | Public docs |
|------|-------------|
| First app | `https://cognidesk.cognilabz.com/getting-started/quick-start/` |
| Concepts | `https://cognidesk.cognilabz.com/concepts/` |
| Agents | `https://cognidesk.cognilabz.com/concepts/agents/` |
| Guides | `https://cognidesk.cognilabz.com/guides/` |
| API reference | `https://cognidesk.cognilabz.com/api-reference/` |
| Core API | `https://cognidesk.cognilabz.com/api-reference/core/` |
| HTTP API | `https://cognidesk.cognilabz.com/api-reference/http/` |
| React API | `https://cognidesk.cognilabz.com/api-reference/react/` |
| Flight Demo | `https://cognidesk.cognilabz.com/examples/flight-demo/` |

## Optional Monorepo Layout

Only use these paths when the Cognidesk source repo is actually present:

| Path | What to inspect |
|------|-----------------|
| `packages/core/` | SDK primitives, runtime, definitions, built-ins, tests. |
| `packages/model/` | Model role adapters. |
| `packages/storage/` | Persistence adapters. |
| `packages/http/` | HTTP/SSE transport adapter. |
| `packages/react/`, `packages/ui/` | React client, hooks, chat widget, UI styles. |
| `integrations/{category}/{provider}/` | Provider manifests, runtimes, readiness, webhooks, conformance tests. |
| `apps/flight-demo/` | Complete runnable example covering agents, tools, knowledge, Journeys, runtime, HTTP, React, voice, integrations, and telemetry. |
| `website/` | MkDocs source for public docs. |
| `mkdocs.yml` | Documentation navigation. |

## Boundary Rules

- Core must stay transport neutral. Do not import Express, Next.js, React,
  provider SDKs, or browser-only APIs into `@cognidesk/core`.
- Provider packages are optional and registered explicitly by applications.
- Model providers are separate from Provider Integrations. Model adapters call
  language and embedding models; Provider Integrations reach support systems.
- Voice speech provider packages perform STT/TTS or voice API work; the
  Cognidesk Agent Model Set remains the background LLM.
- Generated docs and catalogs should be regenerated with repo scripts instead
  of hand-edited when the source is generated.

## Fast Discovery Commands

Use capped output in large repos:

```sh
cat package.json | head -c 6000
npm ls @cognidesk/core @cognidesk/model @cognidesk/http @cognidesk/react 2>&1 | head -c 6000
rg -n "\"@cognidesk/" package.json pnpm-lock.yaml package-lock.json yarn.lock 2>&1 | head -40
rg --files -g '!node_modules' -g '!.git' -g '!dist' -g '!build' -g '!.next' | head -200
rg -n "createAgent|stateMachineJourney|tool\\(|knowledgeSource\\(" . | head -80
git status --porcelain | head -30
```

If the installed package API is unclear, inspect declarations:

```sh
rg --files node_modules/@cognidesk -g '*.d.ts' 2>&1 | head -80
rg -n "declare function createAgent|function createAgent|interface.*Runtime|type.*Tool" node_modules/@cognidesk -g '*.d.ts' 2>&1 | head -80
```
