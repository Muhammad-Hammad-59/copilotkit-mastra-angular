// Mastra quickstart agent (the React Mastra quickstart's project; the Angular quickstart gives no agent).
import { openai } from "@ai-sdk/openai";
import { Agent } from "@mastra/core/agent";
// Background Tasks page, "Add the tool to your agent"
import { runDeepResearchTool } from "@/mastra/tools/background-research"; // [!code highlight]
// ADDED: Sub-agents page supervisor. The page shows the sub-agents and their tools but never the
// `subagentsSupervisorAgent` it registers; taken from the CopilotKit Showcase (region subagents-supervisor).
import { Memory } from "@mastra/memory";
import { LibSQLStore } from "@mastra/libsql";
import { z } from "zod";
import { researchAgentTool, writingAgentTool, critiqueAgentTool } from "@/mastra/tools/subagents";

export const myAgent = new Agent({
  id: "my-agent",
  name: "My Agent",
  instructions: "You are a helpful assistant!",
  model: openai("gpt-6-luna"),
});

// Background Tasks page, src/mastra/agents/index.ts
export const backgroundAgentsAgent = new Agent({
  id: "background-agents",
  name: "Background Agents Agent",
  tools: { runDeepResearchTool }, // [!code highlight]
  model: openai("gpt-6-luna"),
  instructions:
    "You are a research assistant that dispatches long-running work to the " +
    "background. When the user asks you to research a topic, call the " +
    "run_deep_research tool ONCE, then send a short message saying the work " +
    "is running in the background.",
});

// ADDED: Sub-agents page. "The supervisor's `Memory` enables working memory with the
// `SubagentsAgentState` schema ... with `scope: "thread"`" (schema and agent from the Showcase).
export const SubagentsAgentState = z.object({
  delegations: z
    .array(
      z.object({
        id: z.string(),
        sub_agent: z.enum(["research_agent", "writing_agent", "critique_agent"]),
        task: z.string(),
        status: z.enum(["running", "completed", "failed"]),
        result: z.string(),
      }),
    )
    .default([]),
});

export const subagentsSupervisorAgent = new Agent({
  id: "subagents-supervisor",
  name: "Subagents Supervisor",
  tools: { researchAgentTool, writingAgentTool, critiqueAgentTool },
  model: openai("gpt-6-luna"),
  instructions: `You are a supervisor agent that coordinates three specialized sub-agents to produce high-quality deliverables.

Available sub-agents (call them as tools):
  - research_agent: gathers facts on a topic.
  - writing_agent: turns facts + a brief into a polished draft.
  - critique_agent: reviews a draft and suggests improvements.

For most non-trivial user requests, delegate in sequence: research -> write -> critique. Pass the relevant facts/draft through the \`task\` argument of each tool. Keep your own messages short — explain the plan once, delegate, then return a concise summary once done.

DELEGATION LOG (working memory):
Each sub-agent tool returns a JSON payload of the form \`{ "result": <text>, "delegation": <Delegation> }\`. The tool itself appends the \`delegation\` object to the \`delegations\` array in working memory — you do NOT need to call \`updateWorkingMemory\` for delegations. Just keep delegating; the live log updates automatically.

If a delegation's \`status\` field is \`"failed"\`, treat it as a real error: do not pretend the sub-agent succeeded. Decide whether to retry, fall back to a different sub-agent, or summarize the failure to the user.`,
  memory: new Memory({
    storage: new LibSQLStore({ id: "subagents-supervisor-memory", url: ":memory:" }), // CHANGED: in-memory store (Showcase reads a DB URL env var)
    options: {
      workingMemory: { enabled: true, scope: "thread", schema: SubagentsAgentState },
    },
  }),
});
