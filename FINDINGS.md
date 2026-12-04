# Findings: CopilotKit docs, Mastra + Angular

Open doc defects for https://docs.copilotkit.ai/angular/mastra (Angular pages). Page statuses come from the team's QA status document (pipeline workspace `2-shared/team-doc/team-testing-doc.docx`, "Mastra → ANGULAR GUIDE"), not from probes; each ❌/⚠️ entry below carries that document's result and, where it gives one, its reason. Numbers are stable IDs (code cites `FINDINGS.md #N`); gaps are removed findings.

Stack: `@copilotkit/angular`, `@copilotkit/runtime`, `@copilotkit/core`, `@ag-ui/client`, `@ag-ui/mastra` at npm `latest` in CI (installed versions in `frontend/VERSIONS.md` per run), `@mastra/client-js` 1.x, `@angular/core` 22 · Mastra server: `@mastra/core` 1.87, `mastra` 1.41 (`mastra dev`), `@ai-sdk/openai` 4, model `gpt-6-luna` · Node 22+, npm · docs snapshot 2026-12-04.

## Dev blockers (seen with `ng serve` and normal use of the page)

### [Shared State](https://docs.copilotkit.ai/angular/mastra/shared-state)
**#1 Shared state does not work as documented.**
- **Team status doc:** ❌ Not Working (no reason given).
- **Doc:** the page shows only the Angular side (`injectAgentStore("default")` read, `agent.setState({ ...current, priority })` write) and no Mastra agent that reads or writes that state. The Copilot Runtime guide adds that "Shared state, state streaming, and background tasks need a local agent", while the Angular quickstart's path is the remote `mastra dev` server.

### [Agent Read-Only Context](https://docs.copilotkit.ai/angular/mastra/shared-state/agent-readonly)
**#2 The agent does not use the read-only context as documented.**
- **Team status doc:** ❌ Not working (no reason given).
- **Doc:** `connectAgentContext` / `CopilotKitAgentContext` on the Angular side only; no Mastra step is shown.

### [Pausing the Agent for Input](https://docs.copilotkit.ai/angular/mastra/human-in-the-loop/useInterrupt)
**#3 No Mastra agent that pauses is shown.**
- **Team status doc:** ❌ Not Working (no reason given).
- **Doc:** "When the backend agent pauses for input, `injectInterrupt` gives you a typed …"; the page gives no Mastra agent or tool that interrupts, and the quickstart's `default` agent never does, so nothing appears.

### [Headless Interrupts](https://docs.copilotkit.ai/angular/mastra/human-in-the-loop/headless)
**#4 No Mastra agent that interrupts is shown, and the `ticketing` agent is never registered.**
- **Team status doc:** ❌ Not Working (no reason given).
- **Doc:** "When the backend agent emits an AG-UI interrupt" and `injectAgentStore("ticketing")`.
- HARNESS: `ticketing` is mapped to the quickstart agent (`frontend/mastra-agents.ts`) so the page loads; it never interrupts.

### [Background Tasks](https://docs.copilotkit.ai/angular/mastra/background-tasks)
**#5 The page's Angular frontend step is missing: no activity renderer code.**
- **Team status doc:** ❌ "Missing Angular showcase region mastra-activity-renderer-configs. Missing Angular showcase region mastra-activity-registration."
- **Doc:** "Render the activity card in your frontend … The Angular Showcase exports ready-to-register configs for both Mastra activity types:" followed by `<!-- Angular snippet skipped: missing region mastra-activity-renderer-configs -->` and, for the registration, `<!-- Angular snippet skipped: missing region mastra-activity-registration -->`. Without them there is no "working" card, the page's main feature.
- The page's links for setup point outside the Angular section (`/mastra/quickstart`, `/mastra/background-tasks`), and the Copilot Runtime guide says background tasks need a local (embedded) agent, which an Angular app has no route for.
- HARNESS: the backend steps are built verbatim (`backend/src/mastra/tools/background-research.ts`, `agents/index.ts`, `index.ts`); the route is a plain chat on that agent.

## Minor notes

- Quickstart: the Angular page gives no Mastra agent or project; its backend step defers to the Copilot Runtime guide, which shows only a Next.js route (`MastraAgent.getRemoteAgents`). The harness uses the Mastra React quickstart's project (`backend/`, `mastra dev`) and a Node runtime (`frontend/server.ts`).
- Copilot Runtime guide (linked from the quickstart): "the runtime key is the record key … the runtime key is `myAgent`", but `getRemoteAgents` keys agents by their Mastra id (`my-agent`, as its own "keyed by agent id" says); `GET /api/copilotkit/info` shows the real keys.
- Sub-agents: team status doc ✅ "Implemented as documented, but the delegation log stays empty". The page never shows the `subagentsSupervisorAgent` it registers, imports `@/mastra/_header_forwarding` (not on the page; the page offers `@ai-sdk/openai` instead), its "New chat control" is React, and the Angular snippet is a class fragment (`readDelegations`, `subAgentRendererConfig` never defined).
- Tool Call Rendering: the weather tool fetches `/api/weather`, which the page leaves to the reader.
- WebMCP: "Keep one tool private" shows a React `DeleteOrder.tsx` (`useFrontendTool`) on the Angular page; `searchOrders` is never defined.
- "Next steps" link drops `/mastra` (`/angular/prebuilt-components`).

## Build-only
