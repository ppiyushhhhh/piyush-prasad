import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Activity, ShieldCheck, Clock, GitBranch, RefreshCw } from "lucide-react";
import type { PublicInfrastructureStatus } from "@/routes/api/public/status";

function formatRelativeTime(iso: string | null): string {
  if (!iso) return "Unavailable";
  const ts = new Date(iso).getTime();
  if (Number.isNaN(ts)) return "Unavailable";
  const diffMin = Math.floor((Date.now() - ts) / 60_000);
  if (diffMin < 1) return "Just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay}d ago`;
}

const STATUS_META = {
  operational: { label: "Operational", dotClass: "bg-success", textClass: "text-success" },
  degraded: { label: "Degraded", dotClass: "bg-warning", textClass: "text-warning" },
  unavailable: { label: "Unavailable", dotClass: "bg-danger", textClass: "text-danger" },
  unknown: { label: "Status Unknown", dotClass: "bg-text-muted/50", textClass: "text-text-muted" },
} as const;

export function InfrastructureStatus() {
  const [tabVisible, setTabVisible] = useState(true);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const onVisibility = () => setTabVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  const { data, isLoading } = useQuery<PublicInfrastructureStatus>({
    queryKey: ["public-infrastructure-status"],
    queryFn: async () => {
      const res = await fetch("/api/public/status");
      if (!res.ok) throw new Error("Failed to fetch infrastructure status");
      return res.json();
    },
    staleTime: 60_000,
    refetchInterval: tabVisible ? 120_000 : false,
    retry: 1,
  });

  if (isLoading) {
    return (
      <div
        aria-label="Loading infrastructure status"
        className="mb-6 rounded-[10px] border border-border bg-surface px-4 py-3 shadow-2xs animate-pulse"
      >
        <div className="flex flex-wrap items-center gap-4">
          <div className="h-4 w-28 rounded bg-surface-muted" />
          <div className="h-4 w-28 rounded bg-surface-muted" />
          <div className="h-4 w-28 rounded bg-surface-muted" />
          <div className="h-4 w-24 rounded bg-surface-muted" />
        </div>
      </div>
    );
  }

  const statusKey = data?.websiteStatus ?? "unknown";
  const statusMeta = STATUS_META[statusKey];
  const pipelineLabel =
    data?.pipelineStatus === "passing"
      ? "Passing"
      : data?.pipelineStatus === "failed"
        ? "Failed"
        : data?.pipelineStatus === "running"
          ? "Running"
          : "Unavailable";

  return (
    <div
      role="region"
      aria-label="Live infrastructure status"
      className="mb-6 rounded-[10px] border border-border bg-surface px-4 py-3 shadow-2xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs sm:text-sm">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {/* 1. Website Status */}
          <span className="inline-flex items-center gap-2 font-semibold">
            <span className={`h-2 w-2 rounded-full ${statusMeta.dotClass}`} aria-hidden="true" />
            <span className={statusMeta.textClass}>{statusMeta.label}</span>
          </span>

          {/* 2. Uptime */}
          <span className="inline-flex items-center gap-1.5 text-text-muted">
            <Activity className="h-3.5 w-3.5 text-accent shrink-0" />
            <span>
              Uptime:{" "}
              <strong className="font-semibold text-text">
                {data?.uptimePercent !== null && data?.uptimePercent !== undefined
                  ? `${data.uptimePercent}%`
                  : "Unavailable"}
              </strong>
              {data?.sampleCount ? (
                <span className="text-xs text-text-muted"> ({data.measurementWindow})</span>
              ) : null}
            </span>
          </span>

          {/* 3. Response Time */}
          <span className="inline-flex items-center gap-1.5 text-text-muted">
            <Clock className="h-3.5 w-3.5 text-accent shrink-0" />
            <span>
              Response:{" "}
              <strong className="font-semibold text-text">
                {data?.responseTimeMs !== null && data?.responseTimeMs !== undefined
                  ? `${data.responseTimeMs} ms`
                  : "Unavailable"}
              </strong>
            </span>
          </span>

          {/* 4. SSL Status */}
          <span className="inline-flex items-center gap-1.5 text-text-muted">
            <ShieldCheck className="h-3.5 w-3.5 text-accent shrink-0" />
            <span>
              SSL:{" "}
              <strong className="font-semibold text-text">
                {data?.sslValid === true
                  ? "Valid"
                  : data?.sslValid === false
                    ? "Invalid"
                    : "Unavailable"}
              </strong>
            </span>
          </span>

          {/* 5. Last Deploy & Pipeline */}
          <span className="inline-flex items-center gap-1.5 text-text-muted">
            <GitBranch className="h-3.5 w-3.5 text-accent shrink-0" />
            <span>
              Deploy:{" "}
              <strong className="font-semibold text-text">
                {formatRelativeTime(data?.lastDeploymentAt ?? null)}
              </strong>
              <span className="mx-1.5 text-border">·</span>
              Pipeline: <strong className="font-semibold text-text">{pipelineLabel}</strong>
            </span>
          </span>
        </div>

        <div className="inline-flex items-center gap-1.5 text-xs text-text-muted">
          <RefreshCw className="h-3 w-3 text-text-muted/70" aria-hidden="true" />
          <span>Updated {formatRelativeTime(data?.lastUpdatedAt ?? null)}</span>
        </div>
      </div>
    </div>
  );
}
