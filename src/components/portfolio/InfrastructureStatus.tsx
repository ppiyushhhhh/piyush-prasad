import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Activity, ShieldCheck, Clock, GitBranch, RefreshCw } from "lucide-react";
import type { PublicInfrastructureStatus } from "@/routes/api/public/status";

function formatRelativeTime(iso: string | null): string {
  if (!iso) return "Unavailable";
  const ts = new Date(iso).getTime();
  if (Number.isNaN(ts)) return "Unavailable";
  const diffMin = Math.floor((Date.now() - ts) / 60_000);
  if (diffMin < 1) return "just now";
  if (diffMin === 1) return "1 min ago";
  if (diffMin < 60) return `${diffMin} min ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr === 1) return "1 hour ago";
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay}d ago`;
}

function formatIstTooltip(iso: string | null): string {
  if (!iso) return "Timestamp unavailable";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Timestamp unavailable";
  return `${new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "medium",
  }).format(d)} IST`;
}

const STATUS_META = {
  operational: { label: "Operational", dotClass: "bg-success", textClass: "text-success" },
  degraded: { label: "Degraded", dotClass: "bg-warning", textClass: "text-warning" },
  unavailable: { label: "Unavailable", dotClass: "bg-danger", textClass: "text-danger" },
  unknown: { label: "Status Unknown", dotClass: "bg-text-muted/50", textClass: "text-text-muted" },
} as const;

export function InfrastructureStatus() {
  const [tabVisible, setTabVisible] = useState(true);
  const [manualRefreshing, setManualRefreshing] = useState(false);
  const queryClient = useQueryClient();

  const { data, isLoading, isFetching, refetch } = useQuery<PublicInfrastructureStatus>({
    queryKey: ["public-infrastructure-status"],
    queryFn: async () => {
      const res = await fetch("/api/public/status");
      if (!res.ok) throw new Error("Failed to fetch infrastructure status");
      return res.json();
    },
    staleTime: 60_000,
    refetchInterval: tabVisible ? 60_000 : false,
    retry: 1,
  });

  useEffect(() => {
    if (typeof document === "undefined") return;
    const onVisibility = () => {
      const visible = document.visibilityState === "visible";
      setTabVisible(visible);
      if (visible && data?.isStale) {
        void refetch();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [data?.isStale, refetch]);

  const handleManualRefresh = async () => {
    if (manualRefreshing || isFetching) return;
    setManualRefreshing(true);
    try {
      const res = await fetch("/api/public/status?refresh=1");
      if (res.ok) {
        const fresh = (await res.json()) as PublicInfrastructureStatus;
        queryClient.setQueryData(["public-infrastructure-status"], fresh);
      }
    } finally {
      setManualRefreshing(false);
    }
  };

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
  const pipelineLabel = data?.pipelineLabel ?? "Unavailable";
  const deployDisplay =
    data?.deploymentStatus && data.deploymentStatus !== "Unavailable"
      ? data.lastDeploymentAt
        ? `${data.deploymentStatus} (${formatRelativeTime(data.lastDeploymentAt)})`
        : data.deploymentStatus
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
                  ? `${data.uptimePercent.toFixed(2)}%`
                  : "Insufficient data"}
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
              Deploy: <strong className="font-semibold text-text">{deployDisplay}</strong>
              {data?.pipelineStatus !== "not_configured" && (
                <>
                  <span className="mx-1.5 text-border">·</span>
                  Pipeline:{" "}
                  {data?.pipelineUrl ? (
                    <a
                      href={data.pipelineUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-text hover:text-accent hover:underline"
                    >
                      {pipelineLabel}
                    </a>
                  ) : (
                    <strong className="font-semibold text-text">{pipelineLabel}</strong>
                  )}
                </>
              )}
            </span>
          </span>
        </div>

        <div className="inline-flex items-center gap-2 text-xs text-text-muted">
          {data?.isStale && (
            <span className="mono rounded border border-amber-300 bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
              Monitoring data is stale
            </span>
          )}
          <button
            type="button"
            onClick={handleManualRefresh}
            disabled={manualRefreshing || isFetching}
            title={`Refresh status (${formatIstTooltip(data?.lastUpdatedAt ?? null)})`}
            aria-label="Refresh infrastructure status"
            className="inline-flex items-center gap-1.5 rounded px-1.5 py-0.5 hover:bg-surface-muted hover:text-text transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3 w-3 ${manualRefreshing || isFetching ? "animate-spin text-accent" : "text-text-muted/70"}`}
              aria-hidden="true"
            />
            <span title={formatIstTooltip(data?.lastUpdatedAt ?? null)}>
              Updated {formatRelativeTime(data?.lastUpdatedAt ?? null)}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
