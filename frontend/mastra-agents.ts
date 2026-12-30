/**
 * Copilot Runtime guide (https://docs.copilotkit.ai/angular/mastra/backend/copilot-runtime), "Remote agents":
 * the Mastra server runs as its own process (backend/, `mastra dev`) and the runtime reaches it with
 * `MastraAgent.getRemoteAgents`. The Angular quickstart's backend step sends the reader to this guide.
 */
// copilot runtime : remote agents start
import { MastraAgent } from "@ag-ui/mastra";
import { MastraClient } from "@mastra/client-js";

const mastraClient = new MastraClient({
  baseUrl: process.env.MASTRA_BASE_URL ?? "http://127.0.0.1:4111", // CHANGED: MASTRA_BASE_URL=http://127.0.0.1:8721 (start-all.sh, the doc's own override; never 4111)
});
// copilot runtime : remote agents end

/**
 * CHANGED: the agents map, as a factory (the guide's form: `agents: () => MastraAgent.getRemoteAgents({...})`).
 * getRemoteAgents keys each agent by its Mastra agent id (`my-agent`), so the names the Angular pages ask
 * for are added on top of it:
 *   default    the quickstart's "register this backend as the `default` agent" (my-agent)
 *   support    Prebuilt Components snippets use agentId="support" (my-agent)
 *   ticketing  Headless Interrupts injects "ticketing", which no page registers (my-agent)
 *   subagents  Sub-agents page: "Use `subagents` as the agent ID for the demo's local runtime alias" (subagents-supervisor)
 *   background Background Tasks page agent (background-agents)
 */
export async function mastraAgents() {
  const agents = await MastraAgent.getRemoteAgents({
    mastraClient,
    resourceId: "user-1",
  });
  return {
    ...agents,
    default: agents["my-agent"],
    support: agents["my-agent"],
    ticketing: agents["my-agent"],
    subagents: agents["subagents-supervisor"],
    background: agents["background-agents"],
  };
}
