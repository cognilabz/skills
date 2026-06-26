# Agent Patterns

Use this reference for Cognidesk agent definitions, instructions, and
capability registration.

Public docs:

- `https://cognidesk.cognilabz.com/concepts/agents/`
- `https://cognidesk.cognilabz.com/guides/agents-and-instructions/`
- `https://cognidesk.cognilabz.com/api-reference/core/`

## Minimal Agent Shape

```typescript
import { createAgent } from "@cognidesk/core";

const agent = createAgent("support", {
  instructions: [
    "You are a concise customer support agent.",
    "Never invent account, ticket, order, or policy facts.",
    "Use tools for external actions and knowledge sources for policy answers.",
  ].join("\n"),
});

export const compiledAgent = agent.compile();
```

## What Belongs On An Agent

| Capability | API pattern | Purpose |
|------------|-------------|---------|
| Instructions | `createAgent(id, { instructions })` | Persona, policy, tone, safety boundaries. |
| Tools | `agent.tools.add(...)` | Actions the agent can take. |
| Knowledge | `agent.knowledge.add(...)` | Retrieved context and citations. |
| Journeys | `agent.stateMachineJourney(...)` | Multi-step support workflows. |
| Voice | `agent.voice(...)` | Voice-specific instructions, model set, recording metadata. |
| Custom events | `agent.customEvents.add(...)` or handler event registration depending on surface | App-specific event types. |

## Instruction Rules

- Start with the role and domain.
- State hard boundaries in plain language.
- Name when to use tools, knowledge, handoff, or Journeys.
- Keep private implementation labels out of customer-facing text.
- Include channel-specific rules separately when voice differs from chat.
- Do not encode complex workflow state only in the prompt. Use Journeys.

## Capability Registration

Register capabilities near agent construction so the compiled artifact is easy
to inspect:

```typescript
agent.tools.add(findTicket, updateTicket);
agent.knowledge.add(policyDocs);
addTicketStatusJourney(agent, { findTicket });

export const compiledAgent = agent.compile();
```

## Voice Instructions

Use `agent.voice(...)` when the spoken experience needs different rules:

```typescript
agent.voice({
  instructions: [
    "Use concise spoken responses with no Markdown.",
    "Ask for one missing detail at a time.",
    "Confirm before side-effect tools.",
  ].join("\n"),
  modelSet: voiceModelSet,
  recording: { enabled: false },
});
```

Voice should not collect secrets such as passwords, one-time codes, passport
numbers, or payment card details unless the application has explicitly built a
compliant secure flow.

## Common Mistakes

- Putting all behavior into one long instruction instead of typed SDK artifacts.
- Registering a tool but forgetting to add the Journey that controls when it is
  used.
- Asking for sensitive data in chat when the flow should move to secure login
  or human handoff.
- Compiling before all tools, knowledge sources, and Journeys are registered.
- Assuming the user has Cognidesk source files locally. In normal SDK projects,
  inspect installed package types and public docs instead.
