import { createFileRoute } from "@tanstack/react-router";
import { checkRateLimit, getClientKey } from "@/lib/rate-limit.server";
import {
  fetchUnifiedDeployments,
  type NormalizedDeploymentStatus,
  type PublicDeploymentRecord,
} from "@/lib/public-monitoring.server";

export type { NormalizedDeploymentStatus, PublicDeploymentRecord };

export interface PublicDeploymentSummary {
  latestSuccessfulDeployment: PublicDeploymentRecord | null;
  successfulCount: number;
  failedCount: number;
  totalCount: number;
  successRate: number | null;
  averageDurationSeconds: number | null;
  lastUpdated: string;
  periodDays: number;
}

export interface PublicDeploymentsResponse {
  available: boolean;
  configured: boolean;
  stale: boolean;
  source: string;
  summary: PublicDeploymentSummary;
  deployments: PublicDeploymentRecord[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  branches: string[];
  environments: string[];
}

export const Route = createFileRoute("/api/public/deployments")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const rate = checkRateLimit(getClientKey(request));
        if (!rate.allowed) {
          return new Response(JSON.stringify({ error: "Too many requests" }), {
            status: 429,
            headers: {
              "content-type": "application/json",
              "retry-after": String(rate.retryAfter),
            },
          });
        }

        const url = new URL(request.url);
        const daysParam = Number(url.searchParams.get("days") || "30");
        const periodDays = [7, 30, 90].includes(daysParam) ? daysParam : 30;
        const statusFilter = (url.searchParams.get("status") || "all").trim();
        const envFilter = (url.searchParams.get("env") || "all").trim();
        const branchFilter = (url.searchParams.get("branch") || "all").trim();
        const searchQ = (url.searchParams.get("q") || "").trim().toLowerCase();
        const sortDir = url.searchParams.get("sort") === "oldest" ? "oldest" : "newest";
        const page = Math.max(1, Number(url.searchParams.get("page") || "1") || 1);
        const limit = Math.min(
          50,
          Math.max(1, Number(url.searchParams.get("limit") || "15") || 15),
        );

        const { records, available, configured, stale, source } = await fetchUnifiedDeployments();

        const cutoffMs = Date.now() - periodDays * 86_400_000;
        const inWindow = records.filter((r) => {
          const ts = new Date(r.occurredAt).getTime();
          return !Number.isNaN(ts) && ts >= cutoffMs;
        });

        const successful = inWindow.filter((r) => r.status === "Success");
        const failed = inWindow.filter((r) => r.status === "Failed");
        const denom = successful.length + failed.length;
        const successRate = denom > 0 ? Math.round((successful.length / denom) * 1000) / 10 : null;

        const validDurations = inWindow
          .map((r) => r.durationSeconds)
          .filter((d): d is number => d !== null && d > 0);
        const averageDurationSeconds =
          validDurations.length > 0
            ? Math.round(validDurations.reduce((a, b) => a + b, 0) / validDurations.length)
            : null;

        let filtered = inWindow.filter((r) => {
          if (statusFilter !== "all" && r.status !== statusFilter) return false;
          if (envFilter !== "all" && r.environment !== envFilter) return false;
          if (branchFilter !== "all" && r.branch !== branchFilter) return false;
          if (searchQ) {
            const haystack =
              `${r.shortSha ?? ""} ${r.commitSha ?? ""} ${r.workflowName} ${r.commitMessage ?? ""}`.toLowerCase();
            if (!haystack.includes(searchQ)) return false;
          }
          return true;
        });

        if (sortDir === "oldest") {
          filtered = filtered.slice().reverse();
        }

        const total = filtered.length;
        const totalPages = Math.max(1, Math.ceil(total / limit));
        const safePage = Math.min(page, totalPages);
        const paged = filtered.slice((safePage - 1) * limit, safePage * limit);

        const branches = Array.from(new Set(records.map((r) => r.branch))).sort();
        const environments = Array.from(new Set(records.map((r) => r.environment))).sort();

        const payload: PublicDeploymentsResponse = {
          available,
          configured,
          stale,
          source,
          summary: {
            latestSuccessfulDeployment: successful[0] ?? null,
            successfulCount: successful.length,
            failedCount: failed.length,
            totalCount: inWindow.length,
            successRate,
            averageDurationSeconds,
            lastUpdated: new Date().toISOString(),
            periodDays,
          },
          deployments: paged,
          pagination: {
            page: safePage,
            limit,
            total,
            totalPages,
          },
          branches,
          environments,
        };

        return new Response(JSON.stringify(payload), {
          status: 200,
          headers: {
            "content-type": "application/json",
            "cache-control": "public, max-age=60, stale-while-revalidate=240",
          },
        });
      },
    },
  },
});
