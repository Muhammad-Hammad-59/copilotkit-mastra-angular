/**
 * Background Tasks
 * https://docs.copilotkit.ai/angular/mastra/background-tasks
 *
 * The page's backend steps are in backend/src/mastra (tools/background-research.ts, agents/index.ts
 * `backgroundAgentsAgent`, index.ts `backgroundTasks: { enabled: true }`), verbatim.
 * Its frontend step, "Render the activity card in your frontend", has no Angular code: both snippets
 * are missing on the published page ("Angular snippet skipped: missing region
 * mastra-activity-renderer-configs" / "... mastra-activity-registration"; FINDINGS.md). So no activity
 * renderer is registered here: this is the standard chat surface on the page's agent, nothing more.
 */
import { Component } from '@angular/core';
import { CopilotChat } from '@copilotkit/angular';

@Component({
  selector: 'app-background-tasks-chat',
  imports: [CopilotChat],
  template: `
    <div style="height: 100%">
      <!-- CHANGED: runtime key "background" = Mastra agent "background-agents" (mastra-agents.ts) -->
      <copilot-chat agentId="background" />
    </div>
  `,
})
export class BackgroundTasksChatComponent {}
