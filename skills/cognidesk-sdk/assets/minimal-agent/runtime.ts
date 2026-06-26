import { createRuntime } from "@cognidesk/core";
import { createSqliteStorage } from "@cognidesk/storage/sqlite";
import { compiledAgent } from "./agent";
import { models } from "./models";

const storage = createSqliteStorage({
  filename: "support.sqlite",
});

export const runtime = createRuntime({
  storage,
  agent: compiledAgent,
  models,
});

await runtime.initialize();

