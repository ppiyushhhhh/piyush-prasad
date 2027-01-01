import { useEffect, useRef, useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Info,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  X,
  XCircle,
} from "lucide-react";
import { SIMULATION_SCENARIOS } from "@/lib/simulator/scenarios";
import type {
  ComponentHealth,
  SimulationScenarioId,
  SimulationStatus,
} from "@/lib/simulator/simulation-types";

const HEALTH_STYLE: Record<
  ComponentHealth,
  { badge: string; border: string; label: string; Icon: typeof CheckCircle2 }
> = {
  healthy: {
    badge:
      "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800",
    border: "border-emerald-300 dark:border-emerald-800",
    label: "Healthy",
    Icon: CheckCircle2,
  },
  warning: {
    badge:
      "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800",
    border: "border-amber-300 dark:border-amber-800",
    label: "Warning",
    Icon: AlertTriangle,
  },
  failed: {
    badge:
      "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800",
    border: "border-rose-300 dark:border-rose-800",
    label: "Failed",
    Icon: XCircle,
  },
  recovering: {
    badge:
      "bg-blue-50 text-accent border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800",
    border: "border-blue-300 dark:border-blue-800",
    label: "Recovering",
    Icon: Activity,
  },
  inactive: {
    badge: "bg-surface-muted text-text-muted border-border",
    border: "border-border opacity-75",
    label: "Inactive",
    Icon: Pause,
  },
};

interface InfrastructureSimulatorProps {
  initialScenarioId?: SimulationScenarioId;
  onExit?: () => void;
}

export default function InfrastructureSimulator({
  initialScenarioId = "ec2-failure",
  onExit,
}: InfrastructureSimulatorProps) {
  const [scenarioId, setScenarioId] = useState<SimulationScenarioId>(initialScenarioId);
  const [stepIdx, setStepIdx] = useState(0);
  const [simStatus, setSimStatus] = useState<SimulationStatus>("idle");
  const [speed, setSpeed] = useState<0.5 | 1 | 2>(1);
  const [trafficLevel, setTrafficLevel] = useState<0 | 1 | 2 | 3>(1);
  const [showInsight, setShowInsight] = useState(false);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scenario = SIMULATION_SCENARIOS.find((s) => s.id === scenarioId) ?? SIMULATION_SCENARIOS[0];
  const currentStep = scenario.steps[stepIdx] ?? scenario.steps[0];

  const clearTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearTimer();
  }, []);

  useEffect(() => {
    clearTimer();
    if (simStatus !== "running") return;

    if (stepIdx >= scenario.steps.length - 1) {
      setSimStatus("completed");
      return;
    }

    const delayMs = Math.round(2200 / speed);
    timerRef.current = setTimeout(() => {
      setStepIdx((prev) => {
        const next = prev + 1;
        if (next >= scenario.steps.length - 1) {
          setSimStatus("completed");
        }
        return Math.min(next, scenario.steps.length - 1);
      });
    }, delayMs);

    return () => clearTimer();
  }, [simStatus, stepIdx, speed, scenario.steps.length]);

  const handleSelectScenario = (id: SimulationScenarioId) => {
    clearTimer();
    setScenarioId(id);
    setStepIdx(0);
    setSimStatus("idle");
    setShowInsight(false);
  };

  const handleStartOrResume = () => {
    if (simStatus === "completed" || stepIdx >= scenario.steps.length - 1) {
      setStepIdx(0);
    }
    setSimStatus("running");
  };

  const handlePause = () => {
    clearTimer();
    setSimStatus("paused");
  };

  const handleReset = () => {
    clearTimer();
    setStepIdx(0);
    setSimStatus("idle");
  };

  const handlePrev = () => {
    clearTimer();
    setSimStatus("paused");
    setStepIdx((p) => Math.max(0, p - 1));
  };

  const handleNext = () => {
    clearTimer();
    setStepIdx((p) => {
      const next = Math.min(scenario.steps.length - 1, p + 1);
      setSimStatus(next >= scenario.steps.length - 1 ? "completed" : "paused");
      return next;
    });
  };

  const handleTrafficChange = (level: 0 | 1 | 2 | 3) => {
    clearTimer();
    setTrafficLevel(level);
    setStepIdx(level);
    setSimStatus(level === scenario.steps.length - 1 ? "completed" : "paused");
  };

  return (
    <div
      role="region"
      aria-label="Interactive Infrastructure Failure Simulator"
      className="rounded-[12px] border border-border bg-surface p-5 sm:p-6 shadow-xs space-y-5"
    >
      {/* Safety Banner + Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="mono inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
              <ShieldAlert className="h-3.5 w-3.5" />
              <span>Interactive simulation — no live infrastructure affected.</span>
            </span>
          </div>
          <h2 className="mt-2 text-lg sm:text-xl font-bold text-text">{scenario.title}</h2>
          <p className="text-xs sm:text-sm text-text-muted">{scenario.description}</p>
        </div>

        {onExit && (
          <button
            type="button"
            onClick={() => {
              clearTimer();
              onExit();
            }}
            className="mono inline-flex items-center gap-1.5 rounded-[6px] border border-border bg-surface-muted px-3 py-1.5 text-xs font-semibold text-text hover:border-accent cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
            <span>Exit Simulation</span>
          </button>
        )}
      </div>

      {/* Scenario Selector */}
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Failure scenarios">
        {SIMULATION_SCENARIOS.map((s) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={s.id === scenarioId}
            onClick={() => handleSelectScenario(s.id)}
            className={`mono rounded-[6px] px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              s.id === scenarioId
                ? "bg-accent text-white"
                : "border border-border bg-surface-muted text-text hover:border-accent"
            }`}
          >
            {s.shortTitle}
          </button>
        ))}
      </div>

      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[8px] border border-border bg-surface-muted/60 px-3.5 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          {simStatus === "running" ? (
            <button
              type="button"
              onClick={handlePause}
              className="mono inline-flex items-center gap-1.5 rounded-[6px] bg-accent px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
            >
              <Pause className="h-3.5 w-3.5" />
              <span>Pause</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleStartOrResume}
              className="mono inline-flex items-center gap-1.5 rounded-[6px] bg-accent px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
            >
              <Play className="h-3.5 w-3.5" />
              <span>
                {simStatus === "paused"
                  ? "Resume"
                  : simStatus === "completed"
                    ? "Replay"
                    : "Start Simulation"}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={handlePrev}
            disabled={stepIdx === 0}
            aria-label="Previous step"
            className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-border bg-surface text-text disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            disabled={stepIdx >= scenario.steps.length - 1}
            aria-label="Next step"
            className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-border bg-surface text-text disabled:opacity-40 cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="mono inline-flex items-center gap-1 rounded-[6px] border border-border bg-surface px-2.5 py-1.5 text-xs font-semibold text-text hover:border-accent cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        </div>

        {/* Speed Selector */}
        <div className="flex items-center gap-1.5">
          <span className="mono text-[11px] text-text-muted">Speed:</span>
          {([0.5, 1, 2] as const).map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={() => setSpeed(sp)}
              className={`mono rounded px-2 py-1 text-[11px] font-semibold cursor-pointer ${
                speed === sp ? "bg-accent text-white" : "border border-border bg-surface text-text"
              }`}
            >
              {sp}×
            </button>
          ))}
        </div>
      </div>

      {/* High CPU Interactive Traffic Slider */}
      {scenario.id === "high-cpu" && (
        <div className="rounded-[8px] border border-border bg-surface-muted/40 p-3.5 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="sim-traffic-slider" className="mono font-bold text-text">
              Simulated Traffic Load (Simulation Data)
            </label>
            <span className="mono text-accent font-semibold">
              {["Low Traffic", "Normal Traffic", "High Traffic", "Peak Traffic"][trafficLevel]}
            </span>
          </div>
          <input
            id="sim-traffic-slider"
            type="range"
            min={0}
            max={3}
            step={1}
            value={trafficLevel}
            onChange={(e) => handleTrafficChange(Number(e.target.value) as 0 | 1 | 2 | 3)}
            className="w-full accent-[#2454FF] cursor-pointer"
          />
          {currentStep.metrics && (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1 text-xs">
              <div className="rounded border border-border bg-surface px-2.5 py-1.5">
                <span className="mono text-[10px] text-text-muted block">CPU (Sim)</span>
                <strong>{currentStep.metrics.cpuPercent}%</strong>
              </div>
              <div className="rounded border border-border bg-surface px-2.5 py-1.5">
                <span className="mono text-[10px] text-text-muted block">Memory (Sim)</span>
                <strong>{currentStep.metrics.memoryPercent}%</strong>
              </div>
              <div className="rounded border border-border bg-surface px-2.5 py-1.5">
                <span className="mono text-[10px] text-text-muted block">Rate (Sim)</span>
                <strong>{currentStep.metrics.requestRate}</strong>
              </div>
              <div className="rounded border border-border bg-surface px-2.5 py-1.5">
                <span className="mono text-[10px] text-text-muted block">Instances (Sim)</span>
                <strong>{currentStep.metrics.activeInstances}</strong>
              </div>
              <div className="rounded border border-border bg-surface px-2.5 py-1.5">
                <span className="mono text-[10px] text-text-muted block">Latency (Sim)</span>
                <strong>{currentStep.metrics.responseTimeMs} ms</strong>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Visual Topology Node Health Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {currentStep.nodes.map((node) => {
          const style = HEALTH_STYLE[node.health];
          const Icon = style.Icon;
          return (
            <div
              key={node.id}
              className={`rounded-[10px] border bg-surface p-4 transition-colors ${style.border}`}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="mono text-[10px] uppercase tracking-wider text-text-muted">
                  {node.role}
                </span>
                <span
                  className={`mono inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${style.badge}`}
                >
                  <Icon className="h-3 w-3" aria-hidden="true" />
                  <span>{style.label}</span>
                </span>
              </div>
              <div className="text-sm font-bold text-text">{node.label}</div>
              <div className="mono text-xs text-text-muted mt-1">{node.detail}</div>
            </div>
          );
        })}
      </div>

      {/* Simulated Event Timeline */}
      <div className="rounded-[8px] border border-border bg-surface-muted/40 p-4 space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="mono font-bold uppercase tracking-wider text-text">
            Simulated Event Timeline
          </span>
          <span className="mono text-[11px] text-text-muted">
            Step {stepIdx + 1} of {scenario.steps.length} · Simulated elapsed time
          </span>
        </div>

        <ol className="space-y-1.5">
          {scenario.steps.map((st, idx) => {
            const isCurrent = idx === stepIdx;
            const isDone = idx < stepIdx;
            const stStyle = HEALTH_STYLE[st.status];
            return (
              <li key={st.elapsed}>
                <button
                  type="button"
                  onClick={() => {
                    clearTimer();
                    setStepIdx(idx);
                    setSimStatus(idx === scenario.steps.length - 1 ? "completed" : "paused");
                  }}
                  className={`w-full flex flex-wrap items-center justify-between gap-2 rounded-[6px] px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                    isCurrent
                      ? "border border-accent bg-surface font-semibold text-text shadow-2xs"
                      : isDone
                        ? "text-text/80 hover:bg-surface"
                        : "text-text-muted hover:bg-surface"
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span className="mono text-[11px] font-bold text-accent shrink-0">
                      {st.elapsed}
                    </span>
                    <span className="truncate">{st.description}</span>
                  </span>
                  <span
                    className={`mono rounded-full border px-2 py-0.5 text-[10px] ${stStyle.badge}`}
                  >
                    {st.stage}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Completion Summary */}
      {simStatus === "completed" && (
        <div className="rounded-[10px] border border-emerald-300 bg-emerald-50/40 dark:border-emerald-800 dark:bg-emerald-950/20 p-4 space-y-2 text-xs sm:text-sm">
          <div className="flex items-center gap-2 font-bold text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            <span>Simulation completed. No live infrastructure was affected.</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-text-muted">
            <div>
              <strong className="text-text">Simulated Detection:</strong>{" "}
              {scenario.detectionTimeLabel}
            </div>
            <div>
              <strong className="text-text">Simulated Recovery:</strong>{" "}
              {scenario.recoveryTimeLabel}
            </div>
            <div>
              <strong className="text-text">Recovery Method:</strong> {scenario.recoveryMethod}
            </div>
          </div>
        </div>
      )}

      {/* Educational Info Panel */}
      <div className="rounded-[8px] border border-border bg-surface p-4 space-y-3 text-xs sm:text-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="mono text-xs font-bold uppercase tracking-wider text-accent">
            Troubleshooting &amp; Architecture Lesson
          </span>
          <button
            type="button"
            onClick={() => setShowInsight((v) => !v)}
            aria-expanded={showInsight}
            className="mono inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline cursor-pointer"
          >
            <Info className="h-3.5 w-3.5" />
            <span>{showInsight ? "Hide Engineering Insight" : "Engineering Insight"}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <span className="mono text-[10px] font-bold uppercase text-text-muted block">
              What Happened &amp; Why
            </span>
            <p className="text-text/90 mt-0.5">
              {scenario.education.whatHappened} {scenario.education.whyItHappened}
            </p>
          </div>
          <div>
            <span className="mono text-[10px] font-bold uppercase text-text-muted block">
              Detection, Recovery &amp; Prevention
            </span>
            <p className="text-text/90 mt-0.5">
              {scenario.education.howDetected} {scenario.education.howPrevented}
            </p>
          </div>
        </div>

        {showInsight && (
          <div className="rounded-[6px] border border-border bg-surface-muted p-3 text-xs text-text/90">
            <strong className="text-text">Principle:</strong> {scenario.education.principle}{" "}
            {scenario.education.insight}
          </div>
        )}
      </div>
    </div>
  );
}
