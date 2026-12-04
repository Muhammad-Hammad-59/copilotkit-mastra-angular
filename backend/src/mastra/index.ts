// Background Tasks page, "Enable the BackgroundTaskManager on the Mastra instance", with the
// quickstart agent and the Sub-agents page's supervisor registered beside it.
import { Mastra } from "@mastra/core/mastra";
import { LibSQLStore } from "@mastra/libsql";
import { myAgent, backgroundAgentsAgent, subagentsSupervisorAgent } from "./agents"; // CHANGED: one Mastra instance for every page's agent

export const mastra = new Mastra({
  // CHANGED: the record keys are the runtime keys (Copilot Runtime guide, "Which name identifies an agent").
  agents: { myAgent, backgroundAgentsAgent, subagentsSupervisorAgent },
  storage: new LibSQLStore({ id: "mastra-storage", url: ":memory:" }),
  backgroundTasks: { enabled: true }, // [!code highlight]
});
