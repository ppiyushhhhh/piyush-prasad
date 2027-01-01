import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  ChevronRight,
  Copy,
  Check,
  ExternalLink,
  Search,
  RefreshCw,
  GitBranch,
  X,
} from "lucide-react";

import { Navigation } from "@/components/portfolio/Navigation";
import { Footer } from "@/components/portfolio/Footer";
import { CommandPalette } from "@/components/portfolio/CommandPalette";
import { AskPiyushAI } from "@/components/portfolio/AskPiyushAI";
import { DeploymentStatusBadge } from "@/components/deployments/DeploymentStatusBadge";
import { DeploymentDetailsDialog } from "@/components/deployments/DeploymentDetailsDialog";
import type {
  PublicDeploymentRecord,
  PublicDeploymentsResponse,
} from "@/routes/api/public/deployments";
import { SITE_URL } from "@/lib/site";

export const Route = createFileRoute("/deployments")({
  head: () => ({
    meta: [
      { title: "Deployment History | Piyush Prasad" },
      {
        name: "description",
        content:
          "Explore the deployment activity, release history and delivery pipeline behind Piyush Prasad's Cloud & DevOps portfolio.",
      },
      { property: "og:type", content: "website" },
      { property: "og:title", content: "Deployment History | Piyush Prasad" },
      {
        property: "og:description",
        content:
          "Explore the deployment activity, release history and delivery pipeline behind Piyush Prasad's Cloud & DevOps portfolio.",
      },
      { property: "og:url", content: `${SITE_URL}/deployments` },
      { property: "og:image", content: `${SITE_URL}/og/portfolio-preview-v2.png` },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Deployment History | Piyush Prasad" },
      {
        name: "twitter:description",
        content:
          "Explore the deployment activity, release history and delivery pipeline behind Piyush Prasad's Cloud & DevOps portfolio.",
      },
      { name: "twitter:image", content: `${SITE_URL}/og/portfolio-preview-v2.png` },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/deployments` }],
  }),
  component: DeploymentsPage,
});

function formatIst(iso: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));
}

function DeploymentsPage() {
  const [days, setDays] = useState<7 | 30 | 90>(30);
  const [statusFilter, setStatusFilter] = useState("all");
  const [envFilter, setEnvFilter] = useState("all");
  const [branchFilter, setBranchFilter] = useState("all");
  const [searchQ, setSearchQ] = useState("");
  const [sortDir, setSortDir] = useState<"newest" | "oldest">("newest");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<PublicDeploymentRecord | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [tabVisible, setTabVisible] = useState(true);

  useEffect(() => {
    const onVis = () => setTabVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const queryParams = new URLSearchParams({
    days: String(days),
    status: statusFilter,
    env: envFilter,
    branch: branchFilter,
    q: searchQ.trim(),
    sort: sortDir,
    page: String(page),
    limit: "15",
  });

  const { data, isLoading, isFetching, refetch } = useQuery<PublicDeploymentsResponse>({
    queryKey: [
      "public-deployments",
      days,
      statusFilter,
      envFilter,
      branchFilter,
      searchQ,
      sortDir,
      page,
    ],
    queryFn: async () => {
      const res = await fetch(`/api/public/deployments?${queryParams.toString()}`);
      if (!res.ok) throw new Error("Failed to load deployment history");
      return res.json();
    },
    staleTime: 5 * 60_000,
    refetchInterval: tabVisible ? 5 * 60_000 : false,
    retry: 1,
  });

  const clearFilters = () => {
    setStatusFilter("all");
    setEnvFilter("all");
    setBranchFilter("all");
    setSearchQ("");
    setSortDir("newest");
    setPage(1);
  };

  const handleCopySha = async (id: string, sha: string) => {
    try {
      await navigator.clipboard.writeText(sha);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // ignore
    }
  };

  const summary = data?.summary;
  const deployments = data?.deployments ?? [];
  const hasFilters =
    statusFilter !== "all" ||
    envFilter !== "all" ||
    branchFilter !== "all" ||
    Boolean(searchQ.trim());

  return (
    <div className="relative min-h-screen bg-background text-text selection:bg-accent selection:text-text-on-accent">
      <Navigation />

      <main className="relative z-10 pt-28 pb-24">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 md:px-10">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex items-center gap-2 text-xs text-text-muted"
          >
            <Link to="/" className="hover:text-accent transition-colors">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-medium text-text">Deployment History</span>
          </nav>

          {/* Header */}
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between border-b border-border pb-6">
            <div>
              <div className="mono mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-accent">
                <GitBranch className="h-3.5 w-3.5" />
                <span>CI/CD Release Pipeline</span>
              </div>
              <h1 className="heading-section font-bold tracking-tight text-text">
                Deployment History
              </h1>
              <p className="mt-2 max-w-2xl text-sm sm:text-base text-text-muted">
                Explore the deployment activity, release history and delivery pipeline behind this
                portfolio.
              </p>
            </div>

            <div className="flex items-center gap-2">
              {([7, 30, 90] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    setDays(d);
                    setPage(1);
                  }}
                  className={`mono rounded-[6px] px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    days === d
                      ? "bg-accent text-white"
                      : "border border-border bg-surface text-text hover:border-accent"
                  }`}
                >
                  Last {d}d
                </button>
              ))}
              <button
                type="button"
                onClick={() => refetch()}
                disabled={isFetching}
                className="mono inline-flex items-center gap-1.5 rounded-[6px] border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-text hover:border-accent cursor-pointer disabled:opacity-50"
                aria-label="Refresh deployments"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`} />
                <span className="hidden sm:inline">Refresh</span>
              </button>
            </div>
          </div>

          {/* Summary Strip */}
          <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="rounded-[10px] border border-border bg-surface p-4 shadow-2xs">
              <div className="mono text-[11px] uppercase tracking-wider text-text-muted">
                Latest Deployment
              </div>
              <div className="mt-1.5 text-sm sm:text-base font-bold text-text">
                {summary?.latestSuccessfulDeployment
                  ? formatIst(summary.latestSuccessfulDeployment.occurredAt)
                  : "Unavailable"}
              </div>
            </div>
            <div className="rounded-[10px] border border-border bg-surface p-4 shadow-2xs">
              <div className="mono text-[11px] uppercase tracking-wider text-text-muted">
                Successful ({days}d)
              </div>
              <div className="mt-1.5 text-sm sm:text-base font-bold text-text">
                {data?.available ? (summary?.successfulCount ?? 0) : "Unavailable"}
              </div>
            </div>
            <div className="rounded-[10px] border border-border bg-surface p-4 shadow-2xs">
              <div className="mono text-[11px] uppercase tracking-wider text-text-muted">
                Success Rate ({days}d)
              </div>
              <div className="mt-1.5 text-sm sm:text-base font-bold text-text">
                {summary?.successRate !== null && summary?.successRate !== undefined
                  ? `${summary.successRate}%`
                  : "Unavailable"}
              </div>
            </div>
            <div className="rounded-[10px] border border-border bg-surface p-4 shadow-2xs">
              <div className="mono text-[11px] uppercase tracking-wider text-text-muted">
                Avg Duration
              </div>
              <div className="mt-1.5 text-sm sm:text-base font-bold text-text">
                {summary?.averageDurationSeconds !== null &&
                summary?.averageDurationSeconds !== undefined
                  ? `${summary.averageDurationSeconds}s`
                  : "Unavailable"}
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="mt-6 rounded-[10px] border border-border bg-surface p-4 shadow-2xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
              <div className="relative lg:col-span-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
                <input
                  type="text"
                  value={searchQ}
                  onChange={(e) => {
                    setSearchQ(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search by commit SHA or message..."
                  aria-label="Search deployments"
                  className="w-full rounded-[6px] border border-border bg-surface-muted pl-9 pr-8 py-2 text-xs focus:border-accent focus:outline-hidden"
                />
                {searchQ && (
                  <button
                    type="button"
                    onClick={() => setSearchQ("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-text"
                    aria-label="Clear search"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="lg:col-span-2">
                <select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setPage(1);
                  }}
                  aria-label="Filter by deployment status"
                  className="w-full rounded-[6px] border border-border bg-surface-muted px-3 py-2 text-xs focus:border-accent focus:outline-hidden"
                >
                  <option value="all">All Statuses</option>
                  <option value="Success">Success</option>
                  <option value="Failed">Failed</option>
                  <option value="Running">Running</option>
                  <option value="Queued">Queued</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              <div className="lg:col-span-2">
                <select
                  value={envFilter}
                  onChange={(e) => {
                    setEnvFilter(e.target.value);
                    setPage(1);
                  }}
                  aria-label="Filter by environment"
                  className="w-full rounded-[6px] border border-border bg-surface-muted px-3 py-2 text-xs focus:border-accent focus:outline-hidden"
                >
                  <option value="all">All Environments</option>
                  {(data?.environments ?? ["Production", "Staging"]).map((env) => (
                    <option key={env} value={env}>
                      {env}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-2">
                <select
                  value={branchFilter}
                  onChange={(e) => {
                    setBranchFilter(e.target.value);
                    setPage(1);
                  }}
                  aria-label="Filter by branch"
                  className="w-full rounded-[6px] border border-border bg-surface-muted px-3 py-2 text-xs focus:border-accent focus:outline-hidden"
                >
                  <option value="all">All Branches</option>
                  {(data?.branches ?? ["main", "staging"]).map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-2">
                <select
                  value={sortDir}
                  onChange={(e) => setSortDir(e.target.value as "newest" | "oldest")}
                  aria-label="Sort deployments"
                  className="w-full rounded-[6px] border border-border bg-surface-muted px-3 py-2 text-xs focus:border-accent focus:outline-hidden"
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                </select>
              </div>
            </div>

            {hasFilters && (
              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mono text-xs font-semibold text-accent hover:underline cursor-pointer"
                >
                  Clear Filters
                </button>
              </div>
            )}
          </div>

          {/* Content */}
          <div className="mt-6">
            {isLoading ? (
              <div className="space-y-3">
                <div className="h-14 w-full animate-pulse rounded-[10px] border border-border bg-surface" />
                <div className="h-14 w-full animate-pulse rounded-[10px] border border-border bg-surface" />
                <div className="h-14 w-full animate-pulse rounded-[10px] border border-border bg-surface" />
              </div>
            ) : !data?.available || deployments.length === 0 ? (
              <div className="rounded-[10px] border border-border bg-surface p-8 text-center shadow-2xs">
                <p className="text-sm sm:text-base font-semibold text-text">
                  {data?.available
                    ? "No deployments match the selected filters."
                    : "Deployment history is currently unavailable."}
                </p>
                <p className="mt-1 text-xs sm:text-sm text-text-muted">
                  Only verified deployment workflow runs are shown here; health reports and backups
                  are excluded.
                </p>
              </div>
            ) : (
              <>
                {/* Desktop Table */}
                <div className="hidden md:block overflow-x-auto rounded-[10px] border border-border bg-surface shadow-2xs">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="border-b border-border bg-surface-muted/70 mono text-[11px] uppercase tracking-wider text-text-muted">
                      <tr>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Commit</th>
                        <th className="px-4 py-3">Description</th>
                        <th className="px-4 py-3">Branch</th>
                        <th className="px-4 py-3">Environment</th>
                        <th className="px-4 py-3">Duration</th>
                        <th className="px-4 py-3">Deployed At (IST)</th>
                        <th className="px-4 py-3 text-right">Details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/70">
                      {deployments.map((dep) => (
                        <tr key={dep.id} className="hover:bg-surface-muted/40 transition-colors">
                          <td className="px-4 py-3">
                            <DeploymentStatusBadge status={dep.status} />
                          </td>
                          <td className="px-4 py-3">
                            {dep.shortSha ? (
                              <div className="flex items-center gap-1.5">
                                <span className="mono font-semibold text-text">{dep.shortSha}</span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleCopySha(dep.id, dep.commitSha ?? dep.shortSha!)
                                  }
                                  aria-label="Copy commit SHA"
                                  className="text-text-muted hover:text-accent cursor-pointer"
                                >
                                  {copiedId === dep.id ? (
                                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                                  ) : (
                                    <Copy className="h-3.5 w-3.5" />
                                  )}
                                </button>
                              </div>
                            ) : (
                              <span className="text-text-muted">—</span>
                            )}
                          </td>
                          <td className="px-4 py-3 max-w-xs truncate font-medium text-text">
                            {dep.commitMessage ?? dep.workflowName}
                          </td>
                          <td className="px-4 py-3 mono text-xs text-text-muted">{dep.branch}</td>
                          <td className="px-4 py-3 text-xs text-text">{dep.environment}</td>
                          <td className="px-4 py-3 mono text-xs text-text-muted">
                            {dep.durationSeconds !== null ? `${dep.durationSeconds}s` : "—"}
                          </td>
                          <td className="px-4 py-3 text-xs text-text-muted whitespace-nowrap">
                            {formatIst(dep.occurredAt)}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setSelected(dep)}
                                className="mono text-xs font-semibold text-accent hover:underline cursor-pointer"
                              >
                                View
                              </button>
                              {dep.publicUrl && (
                                <a
                                  href={dep.publicUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  aria-label="Open public workflow on GitHub"
                                  className="text-text-muted hover:text-accent"
                                >
                                  <ExternalLink className="h-3.5 w-3.5" />
                                </a>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Stacked Cards */}
                <div className="md:hidden space-y-3">
                  {deployments.map((dep) => (
                    <div
                      key={dep.id}
                      className="rounded-[10px] border border-border bg-surface p-4 shadow-2xs space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <DeploymentStatusBadge status={dep.status} />
                        <span className="mono text-xs text-text-muted">{dep.environment}</span>
                      </div>
                      <div className="text-sm font-semibold text-text">
                        {dep.commitMessage ?? dep.workflowName}
                      </div>
                      <div className="mono text-xs text-text-muted">
                        {dep.shortSha ? `${dep.shortSha} · ` : ""}
                        {dep.branch} · {formatIst(dep.occurredAt)}
                        {dep.durationSeconds !== null ? ` · ${dep.durationSeconds}s` : ""}
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-border/60">
                        <button
                          type="button"
                          onClick={() => setSelected(dep)}
                          className="mono text-xs font-semibold text-accent hover:underline cursor-pointer"
                        >
                          View Details
                        </button>
                        {dep.publicUrl && (
                          <a
                            href={dep.publicUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mono inline-flex items-center gap-1 text-xs text-text-muted hover:text-accent"
                          >
                            <span>GitHub</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                {data.pagination.totalPages > 1 && (
                  <div className="mt-5 flex items-center justify-between text-xs">
                    <span className="text-text-muted">
                      Page {data.pagination.page} of {data.pagination.totalPages} (
                      {data.pagination.total} deployments)
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={page <= 1}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        className="mono rounded-[6px] border border-border bg-surface px-3 py-1.5 font-semibold text-text disabled:opacity-40 cursor-pointer"
                      >
                        Previous
                      </button>
                      <button
                        type="button"
                        disabled={page >= data.pagination.totalPages}
                        onClick={() => setPage((p) => p + 1)}
                        className="mono rounded-[6px] border border-border bg-surface px-3 py-1.5 font-semibold text-text disabled:opacity-40 cursor-pointer"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </main>

      <DeploymentDetailsDialog deployment={selected} onClose={() => setSelected(null)} />
      <Footer />
      <CommandPalette />
      <AskPiyushAI />
    </div>
  );
}
