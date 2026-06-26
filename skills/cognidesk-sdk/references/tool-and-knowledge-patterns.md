# Tools And Knowledge Patterns

Use this reference for typed tools, side effects, confirmations, idempotency,
knowledge sources, retrieval metadata, and citations.

Public docs:

- `https://cognidesk.cognilabz.com/concepts/tools/`
- `https://cognidesk.cognilabz.com/guides/tools/`
- `https://cognidesk.cognilabz.com/concepts/knowledge-sources/`
- `https://cognidesk.cognilabz.com/guides/knowledge-sources/`
- `https://cognidesk.cognilabz.com/api-reference/core/`

## Tools

Tools are external actions the agent can take. They must be typed.

```typescript
import { tool } from "@cognidesk/core";
import { z } from "zod";

export const cancelBooking = tool("cancelBooking", {
  description: "Cancel a booking after customer confirmation.",
  input: z.object({
    bookingReference: z.string(),
    reason: z.enum(["customer_request", "duplicate", "fraud"]),
  }),
  output: z.object({
    success: z.boolean(),
    refundAmount: z.number().optional(),
  }),
  sideEffect: true,
  idempotencyKey: ({ conversationId, input }) =>
    `${conversationId}:${input.bookingReference}:cancel`,
  execute: async ({ input }) => {
    const result = await bookingService.cancel(input.bookingReference, input.reason);
    return { success: result.ok, refundAmount: result.refund };
  },
});
```

## Tool Rules

- Use clear descriptions. The model sees them.
- Input schemas should contain only what the tool needs.
- Output schemas should match what the agent or Journey needs next.
- Mark side-effect tools with `sideEffect: true`.
- Add an `idempotencyKey` when the same action could be retried.
- Do not hide provider credentials, customer secrets, or raw API payloads in
  tool output unless the app needs them and stores them safely.

## Confirm Side Effects In Journeys

```typescript
const confirm = booking.state("confirm")
  .runTool(bookFlight, {
    confirm: {
      widget: confirmationWidget,
      message: "Confirm booking",
    },
  });
```

## Knowledge Sources

Knowledge sources retrieve source-backed context. Use them for policy, product,
SOP, and help-center answers.

```typescript
import { knowledgeSource } from "@cognidesk/core";
import { z } from "zod";

export const productDocs = knowledgeSource("product-docs", {
  query: z.object({
    query: z.string(),
    category: z.string().optional(),
  }),
  metadata: z.object({
    source: z.string(),
    url: z.string().optional(),
  }),
  retrieve: async ({ query }) => {
    const results = await vectorStore.search(query.query, {
      filter: query.category ? { category: query.category } : undefined,
      limit: 5,
    });

    return {
      items: results.map((result) => ({
        id: result.id,
        content: result.text,
        metadata: {
          source: "product-docs",
          url: result.url,
        },
      })),
    };
  },
});
```

## Knowledge Rules

- Metadata should support citations and source links.
- Do not expose raw internal retrieval ids in customer-facing text.
- Keep retrieval filters explicit and typed.
- Use knowledge for answers from documents, not for actions.
- If an answer requires live account data, use a tool or secure app lookup.

## Choosing Tools Vs Knowledge

| Need | Use |
|------|-----|
| Search policy docs | Knowledge source |
| Quote source-backed FAQ | Knowledge source |
| Check ticket status | Tool |
| Update a ticket | Tool with side-effect controls |
| Send a message | Tool with confirmation if customer-visible |
| Decide multi-step workflow | Journey |
