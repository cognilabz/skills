import { createAgent, tool } from "@cognidesk/core";
import { z } from "zod";

const findTicket = tool("findTicket", {
  description: "Look up a support ticket by booking reference.",
  input: z.object({
    bookingReference: z.string(),
  }),
  output: z.object({
    status: z.string(),
  }),
  execute: async ({ input }) => ({
    status: `Ticket ${input.bookingReference} is confirmed.`,
  }),
});

const agent = createAgent("flight-support", {
  instructions: [
    "You are a concise flight support agent.",
    "Never invent ticket data.",
    "Ask for a booking reference before checking ticket status.",
  ].join("\n"),
});

agent.tools.add(findTicket);

const ticketStatus = agent.stateMachineJourney("ticket-status", {
  condition: "Customer wants to check ticket, booking, or check-in status.",
  examples: [
    "Can you check ticket ABC123?",
    "Where is my booking?",
    "Is my check-in open?",
  ],
  context: z.object({
    bookingReference: z.string().optional(),
    ticketStatus: z.string().optional(),
  }),
});

const identify = ticketStatus.state("identify")
  .instructions("Ask for only one missing booking reference at a time.")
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

export const compiledAgent = agent.compile();

