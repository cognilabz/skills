import { compiledAgent } from "./agent";
import { runtime } from "./runtime";

const conversation = await runtime.createConversation({
  agentId: compiledAgent.id,
  context: {},
});

const response = await runtime.handleUserMessage({
  conversationId: conversation.id,
  text: "Can you check ticket ABC123?",
});

console.log(response.text);

