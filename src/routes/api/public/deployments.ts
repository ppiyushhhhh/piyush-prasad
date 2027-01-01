import { createFileRoute } from "@tanstack/react-router";
import { checkRateLimit, getClientKey } from "@/lib/rate-limit.server";

export type NormalizedDeploymentStatus =
  "Success" | "Failed" | "Running" | "Queued" | "Cancelled" | "Skipped" | "Unknown";

export interface PublicDeploymentRecord {
  id: string;
  occurredAt: string;
  provider: string;
  workflowName: string;
  status: NormalizedDeploymentStatus;
  branch: string;
  environment: string;
  shortSha: string | null;
  commitSha: string | null;
  commitMessage: string | null;
  durationSeconds: number | null;
  publicUrl: string | null;
  triggerType: string | null;
}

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
  stale: boolean;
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

const CACHE_TTL_MS = 5 * 60_000;
let cachedAllRecords: { at: number; records: PublicDeploymentRecord[]; available: boolean } | null =
  null;

function isNonDeploymentWorkflow(name: string | null | undefined): boolean {
  if (!name) return false;
  const lower = name.toLowerCase();
  return (
    lower.includes("health") ||
    lower.includes("report") ||
    lower.includes("backup") ||
    lower.includes("lighthouse") ||
    lower.includes("codeql") ||
    lower.includes("trivy") ||
    lower.includes("security scan")
  );
}

function normalizeStatus(
  statusRaw: string | null | undefined,
  conclusionRaw: string | null | undefined,
): NormalizedDeploymentStatus {
  const conclusion = (conclusionRaw ?? "").toLowerCase().trim();
  const status = (statusRaw ?? "").toLowerCase().trim();

  if (conclusion === "success" || status === "success") return "Success";
  if (
    conclusion === "failure" ||
    conclusion === "timed_out" ||
    status === "failed" ||
    status === "error"
  ) {
    return "Failed";
  }
  if (conclusion === "cancelled" || status === "cancelled") return "Cancelled";
  if (conclusion === "skipped" || status === "skipped") return "Skipped";
  if (status === "in_progress" || status === "running") return "Running";
  if (status === "queued" || status === "pending" || status === "waiting") return "Queued";
  return "Unknown";
}

function sanitizeCommitMessage(msg: string | null | undefined): string | null {
  if (!msg) return null;
  const firstLine = msg.split(/\r?\n/)[0]?.trim() ?? "";
  return firstLine ? firstLine.slice(0, 140) : null;
}

function sanitizePublicGithubUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  if (url.startsWith("https://github.com/ppiyushhhhh/piyush-prasad")) {
    return url;
  }
  return null;
}

async function fetchAllVerifiedDeployments(): Promise<{
  records: PublicDeploymentRecord[];
  available: boolean;
  stale: boolean;
}> {
  const now = Date.now();
  if (cachedAllRecords && now - cachedAllRecords.at < CACHE_TTL_MS) {
    return {
      records: cachedAllRecords.records,
      available: cachedAllRecords.available,
      stale: false,
    };
  }

  if (!process.env["SUPABASE_SERVICE_ROLE_KEY"]) {
    return { records: [], available: false, stale: false };
  }

  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("deployment_history")
      .select(
        "id,occurred_at,provider,workflow_name,status,conclusion,commit_sha,duration_seconds,url",
      )
      .order("occurred_at", { ascending: false })
      .limit(200);

    if (error || !data) {
      if (cachedAllRecords) {
        return {
          records: cachedAllRecords.records,
          available: cachedAllRecords.available,
          stale: true,
        };
      }
      return { records: [], available: false, stale: false };
    }

    const seenIds = new Set<string>();
    const records: PublicDeploymentRecord[] = [];

    for (const row of data as Array<{
      id: string;
      occurred_at: string;
      provider: string | null;
      workflow_name: string | null;
      status: string | null;
      conclusion: string | null;
      commit_sha: string | null;
      duration_seconds: number | null;
      url: string | null;
    }>) {
      if (!row?.id || seenIds.has(row.id)) continue;
      if (isNonDeploymentWorkflow(row.workflow_name)) continue;
      seenIds.add(row.id);

      const sha = row.commit_sha ? row.commit_sha.trim() : null;
      const wfName = row.workflow_name?.trim() || "Portfolio Deployment";
      const env = wfName.toLowerCase().includes("staging") ? "Staging" : "Production";

      records.push({
        id: row.id,
        occurredAt: row.occurred_at,
        provider: row.provider?.trim() || "GitHub Actions",
        workflowName: wfName,
        status: normalizeStatus(row.status, row.conclusion),
        branch: env === "Staging" ? "staging" : "main",
        environment: env,
        shortSha: sha ? sha.slice(0, 7) : null,
        commitSha: sha,
        commitMessage: sanitizeCommitMessage(wfName),
        durationSeconds:
          typeof row.duration_seconds === "number" && row.duration_seconds >= 0
            ? row.duration_seconds
            : null,
        publicUrl: sanitizePublicGithubUrl(row.url),
        triggerType: "push",
      });
    }

    cachedAllRecords = { at: now, records, available: records.length > 0 };
    return { records, available: records.length > 0, stale: false };
  } catch {
    if (cachedAllRecords) {
      return {
        records: cachedAllRecords.records,
        available: cachedAllRecords.available,
        stale: true,
      };
    }
    return { records: [], available: false, stale: false };
  }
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

        const { records, available, stale } = await fetchAllVerifiedDeployments();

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
          stale,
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
