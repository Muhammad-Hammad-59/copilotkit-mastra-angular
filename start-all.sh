#!/usr/bin/env bash
# HARNESS: starts every Mastra + Angular server on its harness ports (QA-RULES §4: never 3000/8000).
#   8621 Mastra server (backend/, the Mastra React quickstart's project: `mastra dev`, its own PORT
#        variable; doc: 4111). Agents: my-agent (quickstart), subagents-supervisor, background-agents.
#   8620 Copilot Runtime (frontend/server.ts; doc: 8200): MastraAgent.getRemoteAgents against 8621
#        through the doc's MASTRA_BASE_URL; /threads mount with CopilotKit Intelligence
#   4390 ng serve (doc: 4200)
#   4391 ng serve for frontend-headless/ (Headless UI page only, kept in its own app)
# Keys: backend/.env (OPENAI_API_KEY), frontend/.env.intelligence (CPK_INTELLIGENCE_API_KEY); see .env.example.
cd "$(dirname "$0")"
mkdir -p logs
export MASTRA_BASE_URL="${MASTRA_BASE_URL:-http://127.0.0.1:8621}"  # the Copilot Runtime guide's own override

(cd backend && PORT=8621 npx mastra dev > ../logs/mastra-8621.log 2>&1) &
echo "waiting for the Mastra server on :8621 ..."
for _ in $(seq 1 90); do
  curl -sf http://127.0.0.1:8621/api/agents > /dev/null 2>&1 && break
  sleep 2
done

(cd frontend && npx tsx server.ts > ../logs/runtime-8620.log 2>&1) &
(cd frontend && npm start > ../logs/angular-4390.log 2>&1) &
(cd frontend-headless && npm start > ../logs/angular-headless-4391.log 2>&1) &  # HARNESS: isolated Headless UI app
wait
