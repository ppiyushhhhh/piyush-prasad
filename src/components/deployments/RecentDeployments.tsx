import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ChevronDown, ExternalLink, GitBranch, RefreshCw } from "lucide-react";
import type {
  PublicDeploymentRecord,
  PublicDeploymentsResponse,
} from "@/routes/api/public/deployments";
import { DeploymentStatusBadge } from "./DeploymentStatusBadge";
import { DeploymentDetailsDialog } from "./DeploymentDetailsDialog";

function formatRelative(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  if (Number.isNaN(diffMs) || diffMs < 0) return "recently";
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

function DeploymentRow({
  dep,
  onSelect,
}: {
  dep: PublicDeploymentRecord;
  onSelect: (dep: PublicDeploymentRecord) => void;
}) {
  return (
    <li className="py-2.5 flex flex-wrap items-center justify-between gap-2">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <DeploymentStatusBadge status={dep.status} />
          {dep.shortSha && (
            <span className="mono text-xs font-semibold text-text">{dep.shortSha}</span>
          )}
          <button
            type="button"
            onClick={() => onSelect(dep)}
            className="text-xs sm:text-sm font-medium text-text hover:text-accent truncate text-left cursor-pointer"
          >
            {dep.commitMessage ?? dep.workflowName}
          </button>
        </div>
        <div className="mono mt-1 text-[11px] text-text-muted">
          {dep.branch} · {dep.environment} · {dep.provider} · {formatRelative(dep.occurredAt)}
          {dep.durationSeconds !== null ? ` · ${dep.durationSeconds}s` : ""}
        </div>
      </div>

      {dep.publicUrl && (
        <a
          href={dep.publicUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`View workflow ${dep.workflowName} on GitHub`}
          className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-border bg-surface-muted text-text-muted hover:border-accent hover:text-accent transition-colors shrink-0"
        >
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      )}
    </li>
  );
}

export function RecentDeployments() {
  const [selected, setSelected] = useState<PublicDeploymentRecord | null>(null);
  const [tabVisible, setTabVisible] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const onVis = () => setTabVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const { data, isLoading, isError, isFetching, refetch } = useQuery<PublicDeploymentsResponse>({
    queryKey: ["public-deployments-recent"],
    queryFn: async () => {
      const res = await fetch("/api/public/deployments?days=30&limit=5&page=1");
      if (!res.ok) throw new Error("Failed to fetch deployments");
      return res.json();
    },
    staleTime: 5 * 60_000,
    refetchInterval: tabVisible ? 5 * 60_000 : false,
    retry: 1,
  });

  const sortedDeployments = useMemo(() => {
    const list = data?.deployments?.slice(0, 5) ?? [];
    return list
      .slice()
      .sort((a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime());
  }, [data?.deployments]);

  const { latestDeployments, remainingDeployments } = useMemo(() => {
    const primaryProd = sortedDeployments.find((d) => d.environment === "Production");
    const first = primaryProd ?? sortedDeployments[0];
    if (!first) return { latestDeployments: [], remainingDeployments: [] };
    return {
      latestDeployments: [first],
      remainingDeployments: sortedDeployments.filter((d) => d.id !== first.id),
    };
  }, [sortedDeployments]);

  return (
    <div className="mt-6 rounded-[10px] border border-border bg-surface p-4 sm:p-5 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <GitBranch className="h-4 w-4 text-accent" />
            <h3 className="text-sm sm:text-base font-bold text-text">Recent Deployments</h3>
            {data?.stale && (
              <span className="mono rounded border border-amber-300 bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                Cached
              </span>
            )}
          </div>
          <p className="text-xs text-text-muted mt-0.5">
            Recent verified deployment activity for this portfolio.
          </p>
        </div>

        <Link
          to="/deployments"
          className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-accent hover:text-accent-hover hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-[4px]"
        >
          <span>View Deployment History</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {isLoading ? (
        <div className="mt-3 space-y-2">
          <div className="h-11 w-full animate-pulse rounded-[6px] bg-surface-muted" />
        </div>
      ) : isError && sortedDeployments.length === 0 ? (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-text-muted">
          <span>Unable to refresh deployment history.</span>
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="mono inline-flex items-center gap-1 rounded-[6px] border border-border bg-surface-muted px-2.5 py-1 text-xs font-semibold text-text hover:border-accent cursor-pointer"
          >
            <RefreshCw className={`h-3 w-3 ${isFetching ? "animate-spin" : ""}`} />
            <span>Retry</span>
          </button>
        </div>
      ) : !data?.configured ? (
        <p className="mt-3 text-xs sm:text-sm text-text-muted">
          Deployment information is not available.
        </p>
      ) : sortedDeployments.length === 0 ? (
        <p className="mt-3 text-xs sm:text-sm text-text-muted">
          No deployment records available yet.
        </p>
      ) : (
        <div className="mt-1">
          <ul className="divide-y divide-border/70">
            {latestDeployments.map((dep) => (
              <DeploymentRow key={dep.id} dep={dep} onSelect={setSelected} />
            ))}
          </ul>

          <AnimatePresence initial={false}>
            {expanded && remainingDeployments.length > 0 && (
              <motion.div
                id="recent-deployments-more"
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
                animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, height: "auto" }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.28,
                  ease: "easeInOut",
                }}
                className="overflow-hidden border-t border-border/70"
              >
                <ul className="divide-y divide-border/70">
                  {remainingDeployments.map((dep) => (
                    <DeploymentRow key={dep.id} dep={dep} onSelect={setSelected} />
                  ))}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>

          {remainingDeployments.length > 0 && (
            <div className="mt-2 flex justify-center pt-1">
              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                aria-expanded={expanded}
                aria-controls="recent-deployments-more"
                className="inline-flex items-center gap-1.5 bg-transparent px-2 py-1 text-xs sm:text-sm font-semibold text-accent hover:text-accent-hover hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-[4px] cursor-pointer transition-colors"
              >
                <span>
                  {expanded
                    ? "Show Less"
                    : `Show More Deployments (${remainingDeployments.length})`}
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-250 ${
                    expanded ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>
            </div>
          )}
        </div>
      )}

      <DeploymentDetailsDialog deployment={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
