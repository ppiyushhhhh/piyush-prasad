import { createFileRoute } from "@tanstack/react-router";

export interface PublicInfrastructureStatus {
  websiteStatus: "operational" | "degraded" | "unavailable" | "unknown";
  uptimePercent: number | null;
  measurementWindow: string;
  sampleCount: number;
  responseTimeMs: number | null;
  sslValid: boolean | null;
  sslExpiresAt: string | null;
  lastDeploymentAt: string | null;
  deploymentWorkflowName: string | null;
  pipelineStatus: "passing" | "failed" | "running" | "unknown";
  lastUpdatedAt: string;
}

const CACHE_TTL_MS = 60_000;
let cachedStatus: { at: number; data: PublicInfrastructureStatus } | null = null;

function isDeploymentWorkflow(name: string | null | undefined): boolean {
  if (!name) return false;
  const lower = name.toLowerCase();
  // Exclude health-report and database-backup workflows from deployment status
  if (lower.includes("health") || lower.includes("report") || lower.includes("backup")) {
    return false;
  }
  return (
    lower.includes("deploy") ||
    lower.includes("ci/cd") ||
    lower.includes("ci") ||
    lower.includes("release") ||
    lower.includes("build")
  );
}

async function computePublicStatus(): Promise<PublicInfrastructureStatus> {
  const nowIso = new Date().toISOString();
  const base: PublicInfrastructureStatus = {
    websiteStatus: "unknown",
    uptimePercent: null,
    measurementWindow: "Last 30 checks",
    sampleCount: 0,
    responseTimeMs: null,
    sslValid: null,
    sslExpiresAt: null,
    lastDeploymentAt: null,
    deploymentWorkflowName: null,
    pipelineStatus: "unknown",
    lastUpdatedAt: nowIso,
  };

  if (!process.env["SUPABASE_SERVICE_ROLE_KEY"]) {
    return base;
  }

  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    if (!supabaseAdmin) return base;

    const [{ data: checks }, { data: deployments }] = await Promise.all([
      supabaseAdmin
        .from("website_health_checks")
        .select("checked_at, http_status, response_time_ms, ssl_valid, ssl_expires_at")
        .order("checked_at", { ascending: false })
        .limit(30),
      supabaseAdmin
        .from("deployment_history")
        .select("occurred_at, workflow_name, status, conclusion")
        .order("occurred_at", { ascending: false })
        .limit(20),
    ]);

    if (Array.isArray(checks) && checks.length > 0) {
      const latest = checks[0];
      const latestAgeMs = Date.now() - new Date(latest.checked_at).getTime();
      const isStale = Number.isNaN(latestAgeMs) || latestAgeMs > 48 * 60 * 60 * 1000;

      const validChecks = checks.filter((c) => typeof c.http_status === "number");
      const upChecks = validChecks.filter(
        (c) => (c.http_status ?? 0) >= 200 && (c.http_status ?? 0) < 400,
      );
      const uptimePercent =
        validChecks.length > 0
          ? Number(((upChecks.length / validChecks.length) * 100).toFixed(2))
          : null;

      let websiteStatus: PublicInfrastructureStatus["websiteStatus"] = "unknown";
      if (!isStale && typeof latest.http_status === "number") {
        if (latest.http_status >= 200 && latest.http_status < 400) {
          websiteStatus =
            typeof latest.response_time_ms === "number" && latest.response_time_ms > 2500
              ? "degraded"
              : "operational";
        } else {
          websiteStatus = "unavailable";
        }
      }

      base.websiteStatus = websiteStatus;
      base.uptimePercent = uptimePercent;
      base.sampleCount = validChecks.length;
      base.measurementWindow = `Last ${validChecks.length} check${validChecks.length === 1 ? "" : "s"}`;
      base.responseTimeMs =
        !isStale && typeof latest.response_time_ms === "number" ? latest.response_time_ms : null;
      base.sslValid = typeof latest.ssl_valid === "boolean" ? latest.ssl_valid : null;
      base.sslExpiresAt = latest.ssl_expires_at ?? null;
      base.lastUpdatedAt = latest.checked_at ?? nowIso;
    }

    if (Array.isArray(deployments) && deployments.length > 0) {
      const deployRuns = deployments.filter((d) => isDeploymentWorkflow(d.workflow_name));
      const latestDeploy = deployRuns[0] ?? deployments[0];
      const lastSuccess = deployRuns.find((d) => d.conclusion === "success") ?? null;

      base.lastDeploymentAt = lastSuccess?.occurred_at ?? null;
      base.deploymentWorkflowName = latestDeploy?.workflow_name ?? null;

      if (latestDeploy?.status === "in_progress" || latestDeploy?.status === "queued") {
        base.pipelineStatus = "running";
      } else if (latestDeploy?.conclusion === "success") {
        base.pipelineStatus = "passing";
      } else if (
        latestDeploy?.conclusion === "failure" ||
        latestDeploy?.conclusion === "timed_out"
      ) {
        base.pipelineStatus = "failed";
      }
    }
  } catch {
    // Return unknown status cleanly without leaking errors or credentials
  }

  return base;
}

export const Route = createFileRoute("/api/public/status")({
  server: {
    handlers: {
      GET: async () => {
        const now = Date.now();
        if (cachedStatus && now - cachedStatus.at < CACHE_TTL_MS) {
          return new Response(JSON.stringify(cachedStatus.data), {
            status: 200,
            headers: {
              "content-type": "application/json",
              "cache-control": "public, max-age=60, stale-while-revalidate=120",
            },
          });
        }

        const data = await computePublicStatus();
        cachedStatus = { at: now, data };

        return new Response(JSON.stringify(data), {
          status: 200,
          headers: {
            "content-type": "application/json",
            "cache-control": "public, max-age=60, stale-while-revalidate=120",
          },
        });
      },
    },
  },
});
