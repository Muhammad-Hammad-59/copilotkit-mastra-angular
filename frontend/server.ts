/**
 * ADDED: Copilot Runtime for this harness. The Angular quickstart's backend step only says "Configure Copilot
 * Runtime to register this backend as the `default` agent at `/api/copilotkit`" and links the Copilot Runtime
 * guide, whose only server is a Next.js route; its "Remote agents" section gives the Mastra wiring
 * (mastra-agents.ts). Shape: the Node listener from @copilotkit/runtime/v2/node (standalone Angular quickstart).
 * Ports: runtime 8720 (doc: 8200), Mastra server 8721 (doc: 4111). Override with PORT / MASTRA_BASE_URL.
 */
// quickstart : copilot runtime
import { createServer } from "node:http";
import { CopilotKitIntelligence, CopilotRuntime, InMemoryAgentRunner } from "@copilotkit/runtime/v2";
import { createCopilotNodeListener } from "@copilotkit/runtime/v2/node";
import { mastraAgents } from "./mastra-agents"; // copilot runtime guide : remote agents (MastraAgent.getRemoteAgents)
import { authApp } from "./auth-runtime"; // CHANGED: Authentication guide hook, served under /auth
import { createTranscriptionService } from "./lib/transcription-service"; // CHANGED: doc path src/lib/transcription-service.ts (generic /voice page); kept outside the Angular src tree

// quickstart : copilot runtime start
const runtime = new CopilotRuntime({
  // quickstart : connect selected agent backend
  agents: mastraAgents, // CHANGED: factory over getRemoteAgents with the pages' agent names (mastra-agents.ts)
  // a2ui : enable a2ui middleware start
  a2ui: {},
  // a2ui : enable a2ui middleware end
});
// quickstart : copilot runtime end

const port = Number(process.env["PORT"] ?? 8720); // CHANGED: runtime port 8720 (doc uses 8200; harness port)

// quickstart : create copilot node listener start
const copilotListener = createCopilotNodeListener({
  runtime,
  basePath: "/api/copilotkit",
  cors: true,
});
// CHANGED: threads pages (Threads Drawer, Headless Threads) need CopilotKit Intelligence; neither page
// says where its key goes. Mounted under /threads only when CPK_INTELLIGENCE_API_KEY is set (QA-RULES 9a).
try { process.loadEnvFile(".env.intelligence"); } catch {} // CHANGED: local key file (gitignored); CI passes the env var
const threadsListener = process.env["CPK_INTELLIGENCE_API_KEY"]
  ? createCopilotNodeListener({
      runtime: new CopilotRuntime({
        agents: mastraAgents,
        intelligence: new CopilotKitIntelligence({ apiKey: process.env["CPK_INTELLIGENCE_API_KEY"]! }),
        identifyUser: async () => ({ id: "mastra-angular-qa-user", name: "Mastra Angular QA" }), // CHANGED: no auth here
      }),
      basePath: "/api/copilotkit",
      cors: true,
    })
  : null;
if (!threadsListener) console.warn("CPK_INTELLIGENCE_API_KEY not set: /threads runtime not mounted");

// CHANGED: Voice page backend, from the generic /voice page's Backend section (its only server is a
// Next.js route `app/api/copilotkit-voice/[[...slug]]/route.ts`; ported to this Node listener under /voice).
// The doc's `createBuiltInAgent()` demo helper is replaced by the quickstart's Mastra agent ("replace them with your own agent").
try { process.loadEnvFile("../backend/.env"); } catch {} // CHANGED: OpenAI key lives in backend/.env
process.env["OPENAI_TRANSCRIPTION_API_KEY"] ??= process.env["OPENAI_API_KEY"]; // CHANGED: doc's key name, same OpenAI key
const voiceRuntime = new CopilotRuntime({
  agents: mastraAgents,
  runner: new InMemoryAgentRunner(),
  transcriptionService: createTranscriptionService(),
});
const voiceListener = createCopilotNodeListener({
  runtime: voiceRuntime,
  basePath: "/api/copilotkit-voice",
  cors: true,
});

// CHANGED: /auth/* goes to the Authentication guide's hooked runtime (auth-runtime.ts).
createServer((req, res) => {
  if (threadsListener && req.url?.startsWith("/threads/")) {
    req.url = req.url.slice("/threads".length);
    threadsListener(req, res);
    return;
  }
  if (req.url?.startsWith("/voice/")) {
    req.url = req.url.slice("/voice".length);
    voiceListener(req, res);
    return;
  }
  if (req.url?.startsWith("/auth/")) {
    req.url = req.url.slice("/auth".length);
    authApp(req, res);
    return;
  }
  copilotListener(req, res);
}).listen(port, () => {
  console.log(
    `Copilot Runtime listening at http://localhost:${port}/api/copilotkit`,
  );
  console.log(`Mastra server: ${process.env.MASTRA_BASE_URL ?? "(MASTRA_BASE_URL unset)"}`);
});
// quickstart : create copilot node listener end
