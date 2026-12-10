import registry from "./master-agent-registry.json";
export interface MasterAgentProfile {
  id: string; name: string; domain: string; specialty: string;
  capabilities: string[]; executionMode: "analysis-only"; executableTools: string[];
}
export const MASTER_AGENT_PROFILES = registry as MasterAgentProfile[];
export const MASTER_AGENT_BOUNDARY = Object.freeze({
  executionMode: "analysis-only",
  independentProcessesClaimed: false,
  executableToolsEnabled: false,
  note: "Sixteen specialist role prompts route through the configured local model. They are not sixteen independent model processes and currently have no shell, filesystem, browser, or arbitrary tool access."
});
