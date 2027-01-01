export type SimulationStatus = "idle" | "running" | "paused" | "completed";

export type ComponentHealth = "healthy" | "warning" | "failed" | "recovering" | "inactive";

export type SimulationScenarioId =
  | "ec2-failure"
  | "db-failure"
  | "cicd-failure"
  | "high-cpu"
  | "container-failure"
  | "ssl-expiration";

export interface SimulatedNodeState {
  id: string;
  label: string;
  role: string;
  health: ComponentHealth;
  detail: string;
}

export interface SimulationStep {
  elapsed: string;
  service: string;
  description: string;
  stage: string;
  status: ComponentHealth;
  nodes: SimulatedNodeState[];
  metrics?: {
    cpuPercent?: number;
    memoryPercent?: number;
    requestRate?: string;
    activeInstances?: number;
    responseTimeMs?: number;
  };
}

export interface SimulationScenario {
  id: SimulationScenarioId;
  title: string;
  shortTitle: string;
  description: string;
  affectedComponents: string[];
  recoveryMethod: string;
  detectionTimeLabel: string;
  recoveryTimeLabel: string;
  education: {
    whatHappened: string;
    whyItHappened: string;
    affectedServices: string;
    howDetected: string;
    howRecovered: string;
    howPrevented: string;
    principle: string;
    insight: string;
  };
  steps: SimulationStep[];
}
