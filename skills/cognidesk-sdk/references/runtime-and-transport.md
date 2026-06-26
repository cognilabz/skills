# Runtime And Transport

Use this reference for storage, model roles, journey indexes, HTTP/SSE, React
UI, voice, telemetry, and provider integrations.

Public docs:

- `https://cognidesk.cognilabz.com/guides/models-and-providers/`
- `https://cognidesk.cognilabz.com/guides/storage/`
- `https://cognidesk.cognilabz.com/guides/http-transport/`
- `https://cognidesk.cognilabz.com/guides/sse-streaming/`
- `https://cognidesk.cognilabz.com/guides/react-ui/`
- `https://cognidesk.cognilabz.com/guides/voice/`
- `https://cognidesk.cognilabz.com/guides/observability/`
- `https://cognidesk.cognilabz.com/guides/provider-packages/`
- `https://cognidesk.cognilabz.com/api-reference/`

## Model Roles

Cognidesk uses named model roles. `@cognidesk/model` adapts Vercel AI SDK
language and embedding models.

```typescript
import { createOpenAI } from "@ai-sdk/openai";
import { createModelSet } from "@cognidesk/model";

const openai = createOpenAI({ apiKey: process.env.OPENAI_API_KEY });

export const models = createModelSet({
  response: openai.responses(requireEnv("OPENAI_RESPONSE_MODEL")),
  matcher: openai.responses(requireEnv("OPENAI_MATCHER_MODEL")),
  extraction: openai.responses(requireEnv("OPENAI_EXTRACTION_MODEL")),
  citationPostProcessing: openai.responses(requireEnv("OPENAI_CITATION_MODEL")),
  compaction: openai.responses(requireEnv("OPENAI_COMPACTION_MODEL")),
  journeyEmbedding: openai.embedding(requireEnv("OPENAI_EMBEDDING_MODEL")),
});

function requireEnv(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is required.`);
  return value;
}
```

## Runtime

```typescript
import { createRuntime } from "@cognidesk/core";
import { createSqliteStorage } from "@cognidesk/storage/sqlite";
import { compiledAgent } from "./agent";
import { models } from "./models";

const storage = createSqliteStorage({ filename: "support.sqlite" });

export const runtime = createRuntime({
  storage,
  agent: compiledAgent,
  models,
});

await runtime.initialize();
```

For production, use a server database such as Postgres when supported by the
project:

```typescript
import { createPostgresStorage } from "@cognidesk/storage/postgres";

const storage = createPostgresStorage({
  url: process.env.DATABASE_URL!,
});
```

## Journey Index

Journey activation uses embeddings. Build the Journey index after compiling the
agent when the runtime path requires it:

```typescript
import { buildJourneyIndex } from "@cognidesk/core";

const journeyIndex = await buildJourneyIndex(compiledAgent, {
  embeddingModel: models.journeyEmbedding,
});
```

## HTTP/SSE

`@cognidesk/http` exposes the runtime with Web `Request` and `Response`
objects. It does not bind Core to Express, Fastify, Hono, Next.js, or another
server framework.

```typescript
import { createCognideskHttpHandler } from "@cognidesk/http";

export const handler = createCognideskHttpHandler({
  runtime,
  agentId: compiledAgent.id,
  basePath: "/api",
});

const response = await handler.handle(request);
```

Common endpoints under the `basePath`:

| Method | Path | Purpose |
|--------|------|---------|
| POST | `/api/conversations` | Create a conversation. |
| POST | `/api/conversations/:id/messages` | Send a text message. |
| GET | `/api/conversations/:id/events` | List runtime events. |
| GET | `/api/conversations/:id/events/stream` | Stream events over SSE. |
| GET | `/api/conversations/:id/snapshot` | Read latest runtime snapshot. |
| POST | `/api/conversations/:id/widgets/:promptId/submissions` | Submit a widget response. |
| POST | `/api/conversations/:id/handoff` | Request handoff. |
| POST | `/api/conversations/:id/resume` | Resume a paused or handed-off conversation. |

## React UI

```typescript
import "@cognidesk/ui/styles.css";
import { createCognideskClient } from "@cognidesk/react";

export const client = createCognideskClient({
  baseUrl: "/api",
});
```

```tsx
import { ChatWidget } from "@cognidesk/react";
import { client } from "./client";

export function App() {
  return <ChatWidget client={client} agentId="flight-support" />;
}
```

Use `useChat` for custom UI and `widgets` to replace built-in widget kinds.

## Provider Integrations

Provider integrations are optional packages:

```typescript
import { createProviderRegistry } from "@cognidesk/core";
import { gmailEmailProviderManifest } from "@cognidesk/integration-email-gmail/manifest";

export const providerRegistry = createProviderRegistry([
  gmailEmailProviderManifest,
]);
```

Runtime code should be behind app-owned lazy loaders:

```typescript
export const providerRuntimeLoaders = {
  "email.gmail": () => import("@cognidesk/integration-email-gmail/runtime"),
} satisfies Record<string, () => Promise<unknown>>;
```

Readiness should fail closed as `missing`, `insufficient-scope`,
`permission-blocked`, or `unavailable` instead of guessing.

## Telemetry

Use `@cognidesk/otel` or project-specific telemetry helpers when changing
runtime behavior that affects latency, tool calls, journey activation, tokens,
or provider operations. Do not hand-roll duplicate telemetry surfaces if an
existing package helper exists.
