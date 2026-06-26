# Journey Patterns

Use this reference for state machine Journeys.

Public docs:

- `https://cognidesk.cognilabz.com/concepts/journeys/`
- `https://cognidesk.cognilabz.com/guides/journeys/`
- `https://cognidesk.cognilabz.com/api-reference/core/`

## When To Use A Journey

Use a Journey when the support task has state, required fields, ordered steps,
guardrails, side effects, or handoff conditions. Examples:

- ticket status with required booking reference
- booking or cancellation with confirmation
- secure login continuation
- baggage claim or policy eligibility
- human handoff routing
- outbound message approval

Do not use a Journey for a simple one-turn answer that should come from
instructions or knowledge retrieval.

## Basic Shape

```typescript
import { createAgent, tool } from "@cognidesk/core";
import { z } from "zod";

const agent = createAgent("support", {
  instructions: "Help customers with tickets.",
});

const ticketStatus = agent.stateMachineJourney("ticket-status", {
  condition: "Customer wants to check ticket, booking, check-in, or flight status.",
  examples: [
    "What is the status of booking ABC123?",
    "Can I check in for flight CL204?",
  ],
  context: z.object({
    bookingReference: z.string().optional(),
    ticketStatus: z.string().optional(),
  }),
  priority: 30,
});

const identify = ticketStatus.state("identify")
  .instructions("Ask for only one missing identifier at a time.")
  .collect("bookingReference");

const lookup = ticketStatus.state("lookup")
  .runTool(findTicket, {
    input: ({ context }) => ({
      bookingReference: context.bookingReference ?? "",
    }),
    assign: {
      ticketStatus: ({ output }) => output.status,
    },
  });

const done = ticketStatus.final("done");

ticketStatus.initial(identify);
identify.transitionTo(lookup);
lookup.transitionTo(done);
```

## Conditions And Examples

- Conditions should say when to activate and when not to activate if confusion
  is likely.
- Examples should include realistic user phrasing, not only ideal commands.
- Use tags and priority when multiple Journeys might match the same request.
- Use `includeWhen` or guards when active Journey state should suppress another
  Journey.

## Context Schemas

- Put data collected across steps in the Journey context.
- Use optional fields for values that can be collected later.
- Keep secrets out of Journey context unless the app is explicitly designed to
  store them safely.
- Prefer app/customer ids over full PII when the app can look up full data from
  its own store.

## States

| Pattern | Use for |
|---------|---------|
| `.state("id").collect("field")` | Required or optional customer data collection. |
| `.state("id").instructions(...)` | State-specific behavior constraints. |
| `.state("id").runTool(tool, options)` | Typed action execution and assignment. |
| `.final("done")` | Terminal states. |
| `.when(...).target(...)` | Guarded branch transitions. |
| `.transitionTo(...)` | Straight-line transitions. |

## Side Effects

If a Journey runs a side-effect tool, require confirmation on the tool call or
on the preceding state. Side-effect tools include booking, cancellation,
refunds, writes, handoffs, and outbound messages.

## Alternate Entries

Use alternate entries when the Journey can skip initial collection because
context is already known:

```typescript
ticketStatus.alternateEntry(lookup, {
  description: "Use when the booking reference is already known.",
  priority: 20,
  when: ({ context }) => context.bookingReference !== undefined,
});
```

## Journey Events

Use Journey events when external systems drive state changes:

```typescript
const ticketSynced = ticketStatus.event("ticket.synced", {
  payload: z.object({ bookingReference: z.string() }),
  routing: "activeJourneyOnly",
});

lookup.on(ticketSynced).target(lookup);
```

## Tests To Add

- Compile-time tests for unknown context paths with `@ts-expect-error` when
  appropriate.
- Runtime tests for activation, collection, transitions, tool assignment, and
  side-effect confirmation.
- Negative examples where similar intents should not activate the Journey.
