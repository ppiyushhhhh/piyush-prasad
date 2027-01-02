import { SITE_URL } from "@/lib/site";

export type NormalizedWebsiteStatus = "operational" | "degraded" | "unavailable" | "unknown";
export type NormalizedPipelineStatus =
  | "passing"
  | "failed"
  | "running"
  | "pending"
  | "waiting"
  | "cancelled"
  | "timed_out"
  | "skipped"
  | "unknown";

export type NormalizedDeploymentStatus =
  "Success" | "Failed" | "Running" | "Queued" | "Cancelled" | "Skipped" | "Unknown";

export interface HealthCheckSample {
  checked_at: string;
  url?: string | null;
  http_status: number | null;
  response_time_ms: number | null;
  ssl_valid: boolean | null;
  ssl_expires_at: string | null;
}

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

export interface PipelineSnapshot {
  status: NormalizedPipelineStatus;
  label: string;
  workflow: string | null;
  updatedAt: string | null;
  htmlUrl: string | null;
  error: string | null;
}

export interface PublicInfrastructureStatus {
  websiteStatus: NormalizedWebsiteStatus;
  uptimePercent: number | null;
  measurementWindow: string;
  sampleCount: number;
  validChecks: number;
  successfulChecks: number;
  responseTimeMs: number | null;
  sslValid: boolean | null;
  sslExpiresAt: string | null;
  lastDeploymentAt: string | null;
  deploymentStatus: string;
  deploymentCommit: string | null;
  deploymentProvider: string | null;
  deploymentWorkflowName: string | null;
  pipelineStatus: NormalizedPipelineStatus;
  pipelineLabel: string;
  pipelineUrl: string | null;
  lastUpdatedAt: string | null;
  isStale: boolean;
  website: {
    status: NormalizedWebsiteStatus;
    responseTimeMs: number | null;
    lastCheckedAt: string | null;
    isStale: boolean;
  };
  uptime: {
    percentage: number | null;
    successfulChecks: number;
    validChecks: number;
    measurementPeriod: "last_30_checks";
  };
  ssl: {
    status: "valid" | "invalid" | "unknown";
    expiresAt: string | null;
    checkedAt: string | null;
  };
  deployment: {
    status: string;
    commit: string | null;
    deployedAt: string | null;
    provider: string | null;
  };
  pipeline: {
    status: NormalizedPipelineStatus;
    workflow: string | null;
    updatedAt: string | null;
    url: string | null;
  };
}

const PROD_ORIGIN = (process.env["SITE_URL"] || SITE_URL || "https://www.piyushprasad.in").replace(
  /\/$/,
  "",
);
const GH_OWNER = process.env["GITHUB_OWNER"] || "ppiyushhhhh";
const GH_REPO = process.env["GITHUB_REPO"] || "piyush-prasad";
const GH_BRANCH = process.env["GITHUB_BRANCH"] || "main";
const STALE_THRESHOLD_MS = 15 * 60_000;
const PROBE_TIMEOUT_MS = Number(process.env["MONITORING_TIMEOUT_MS"] || "10000");

export function isProductionCheckUrl(url: string | null | undefined): boolean {
  if (!url) return true; // legacy rows without url column
  const lower = url.toLowerCase();
  if (
    lower.includes("localhost") ||
    lower.includes("127.0.0.1") ||
    lower.includes("staging") ||
    lower.includes("vercel.app")
  ) {
    return false;
  }
  return lower.includes("piyushprasad.in");
}

export function computeUptimeMetrics(checks: HealthCheckSample[]): {
  percentage: number | null;
  successfulChecks: number;
  validChecks: number;
} {
  const seenTimestamps = new Set<string>();
  const valid: HealthCheckSample[] = [];

  for (const c of checks) {
    if (!c || !c.checked_at) continue;
    if (!isProductionCheckUrl(c.url)) continue;
    if (seenTimestamps.has(c.checked_at)) continue;
    if (typeof c.http_status !== "number" || c.http_status <= 0) continue;
    seenTimestamps.add(c.checked_at);
    valid.push(c);
  }

  if (valid.length === 0) {
    return { percentage: null, successfulChecks: 0, validChecks: 0 };
  }

  const successful = valid.filter((c) => c.http_status! >= 200 && c.http_status! < 400);
  const percentage = Number(((successful.length / valid.length) * 100).toFixed(2));
  return { percentage, successfulChecks: successful.length, validChecks: valid.length };
}

export function mapGithubRunState(
  statusRaw: string | null | undefined,
  conclusionRaw: string | null | undefined,
): { status: NormalizedPipelineStatus; label: string } {
  const st = (statusRaw ?? "").toLowerCase().trim();
  const cc = (conclusionRaw ?? "").toLowerCase().trim();

  if (st === "in_progress") return { status: "running", label: "Running" };
  if (st === "waiting") return { status: "waiting", label: "Waiting" };
  if (st === "queued" || st === "requested" || st === "pending") {
    return { status: "pending", label: "Pending" };
  }

  if (cc === "success") return { status: "passing", label: "Passing" };
  if (cc === "failure") return { status: "failed", label: "Failed" };
  if (cc === "cancelled") return { status: "cancelled", label: "Cancelled" };
  if (cc === "timed_out") return { status: "timed_out", label: "Timed out" };
  if (cc === "skipped") return { status: "skipped", label: "Skipped" };

  return { status: "unknown", label: "Unavailable" };
}

export function mapVercelDeploymentState(stateRaw: string | null | undefined): {
  status: NormalizedDeploymentStatus;
  label: string;
} {
  const s = (stateRaw ?? "").toUpperCase().trim();
  if (s === "READY") return { status: "Success", label: "Successful" };
  if (s === "BUILDING") return { status: "Running", label: "Building" };
  if (s === "QUEUED" || s === "INITIALIZING") return { status: "Queued", label: "Queued" };
  if (s === "ERROR") return { status: "Failed", label: "Failed" };
  if (s === "CANCELED" || s === "CANCELLED") return { status: "Cancelled", label: "Cancelled" };
  return { status: "Unknown", label: "Unknown" };
}

export function isNonDeploymentWorkflow(name: string | null | undefined): boolean {
  if (!name) return false;
  const lower = name.toLowerCase();
  return (
    lower.includes("health") ||
    lower.includes("report") ||
    lower.includes("backup") ||
    lower.includes("lighthouse") ||
    lower.includes("codeql") ||
    lower.includes("trivy") ||
    lower.includes("uptime") ||
    lower.includes("security scan")
  );
}

function isCiWorkflow(name: string | null | undefined): boolean {
  if (!name) return false;
  if (isNonDeploymentWorkflow(name)) return false;
  const lower = name.toLowerCase();
  return (
    lower.includes("ci") ||
    lower.includes("cd") ||
    lower.includes("pipeline") ||
    lower.includes("deploy") ||
    lower.includes("build")
  );
}

async function getSslExpiry(targetUrl: string): Promise<string | null> {
  try {
    const { hostname } = new URL(targetUrl);
    const tls = await import("node:tls");
    return await new Promise<string | null>((resolve) => {
      const socket = tls.connect(
        { host: hostname, port: 443, servername: hostname, timeout: 4000 },
        () => {
          const cert = socket.getPeerCertificate();
          socket.destroy();
          resolve(cert?.valid_to ? new Date(cert.valid_to).toISOString() : null);
        },
      );
      socket.on("error", () => {
        socket.destroy();
        resolve(null);
      });
      socket.on("timeout", () => {
        socket.destroy();
        resolve(null);
      });
    });
  } catch {
    return null;
  }
}

export async function probeProductionWebsite(): Promise<HealthCheckSample | null> {
  const target = `${PROD_ORIGIN}/`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), PROBE_TIMEOUT_MS);
  const started = performance.now();

  try {
    const [res, sslExpiresAt] = await Promise.all([
      fetch(target, {
        method: "GET",
        redirect: "follow",
        signal: controller.signal,
        headers: {
          "user-agent":
            "Mozilla/5.0 (compatible; PiyushPortfolioMonitor/2.0; +https://www.piyushprasad.in)",
          accept: "text/html,application/xhtml+xml",
        },
      }),
      getSslExpiry(target),
    ]);
    const elapsedMs = Math.max(1, Math.round(performance.now() - started));
    const html = await res.text();
    const isExpectedApp =
      res.status >= 200 &&
      res.status < 400 &&
      (html.includes("Piyush Prasad") || html.includes("piyushprasad.in"));

    return {
      checked_at: new Date().toISOString(),
      url: target,
      http_status: isExpectedApp ? res.status : res.status >= 400 ? res.status : 502,
      response_time_ms: elapsedMs,
      ssl_valid: true,
      ssl_expires_at: sslExpiresAt,
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

let cachedGithubPipeline: { at: number; data: PipelineSnapshot } | null = null;

export async function fetchLiveGithubPipeline(): Promise<PipelineSnapshot> {
  const now = Date.now();
  if (cachedGithubPipeline && now - cachedGithubPipeline.at < 3 * 60_000) {
    return cachedGithubPipeline.data;
  }

  const headers: Record<string, string> = {
    "user-agent": "piyush-portfolio-monitoring",
    accept: "application/vnd.github.v3+json",
  };
  if (process.env["GITHUB_TOKEN"]) {
    headers["authorization"] = `Bearer ${process.env["GITHUB_TOKEN"]}`;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(
      `https://api.github.com/repos/${GH_OWNER}/${GH_REPO}/actions/workflows/ci.yml/runs?branch=${encodeURIComponent(
        GH_BRANCH,
      )}&per_page=10`,
      { headers, signal: controller.signal },
    );

    if (!res.ok) {
      const errMsg =
        res.status === 401
          ? "GitHub authentication is unavailable."
          : res.status === 403 || res.status === 429
            ? "GitHub API rate limit reached."
            : `GitHub API returned HTTP ${res.status}.`;
      return {
        status: "unknown",
        label: "Unavailable",
        workflow: null,
        updatedAt: null,
        htmlUrl: null,
        error: errMsg,
      };
    }

    const json = (await res.json()) as {
      workflow_runs?: Array<{
        name?: string;
        status?: string;
        conclusion?: string | null;
        updated_at?: string;
        created_at?: string;
        html_url?: string;
      }>;
    };

    const runs = json.workflow_runs ?? [];
    const latest = runs[0];
    if (!latest) {
      return {
        status: "unknown",
        label: "Unavailable",
        workflow: null,
        updatedAt: null,
        htmlUrl: null,
        error: "No CI workflow runs found on main.",
      };
    }

    const mapped = mapGithubRunState(latest.status, latest.conclusion);
    const snapshot: PipelineSnapshot = {
      status: mapped.status,
      label: mapped.label,
      workflow: latest.name ?? "CI/CD Pipeline",
      updatedAt: latest.updated_at ?? latest.created_at ?? null,
      htmlUrl: latest.html_url ?? null,
      error: null,
    };
    cachedGithubPipeline = { at: now, data: snapshot };
    return snapshot;
  } catch {
    return {
      status: "unknown",
      label: "Unavailable",
      workflow: null,
      updatedAt: null,
      htmlUrl: null,
      error: "GitHub API request failed or timed out.",
    };
  } finally {
    clearTimeout(timer);
  }
}

let cachedDeployments: { at: number; records: PublicDeploymentRecord[]; source: string } | null =
  null;

export async function fetchUnifiedDeployments(): Promise<{
  records: PublicDeploymentRecord[];
  available: boolean;
  configured: boolean;
  stale: boolean;
  source: string;
}> {
  const now = Date.now();
  if (cachedDeployments && now - cachedDeployments.at < 5 * 60_000) {
    return {
      records: cachedDeployments.records,
      available: cachedDeployments.records.length > 0,
      configured: true,
      stale: false,
      source: cachedDeployments.source,
    };
  }

  const results: PublicDeploymentRecord[] = [];
  const seenIds = new Set<string>();
  let configuredAny = false;

  const pushUnique = (rec: PublicDeploymentRecord) => {
    if (!rec.id || seenIds.has(rec.id)) return;
    seenIds.add(rec.id);
    results.push(rec);
  };

  // 1. Vercel Deployments API (if VERCEL_TOKEN + VERCEL_PROJECT_ID configured)
  const vercelPromise = (async () => {
    const token = process.env["VERCEL_TOKEN"];
    const projectId = process.env["VERCEL_PROJECT_ID"];
    if (!token || !projectId) return;
    configuredAny = true;

    const teamParam = process.env["VERCEL_TEAM_ID"]
      ? `&teamId=${encodeURIComponent(process.env["VERCEL_TEAM_ID"])}`
      : "";
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const res = await fetch(
        `https://api.vercel.com/v6/deployments?projectId=${encodeURIComponent(
          projectId,
        )}${teamParam}&limit=20`,
        {
          headers: { authorization: `Bearer ${token}` },
          signal: controller.signal,
        },
      );
      if (!res.ok) return;
      const json = (await res.json()) as {
        deployments?: Array<{
          uid?: string;
          createdAt?: number;
          buildingAt?: number;
          ready?: number;
          state?: string;
          target?: string | null;
          meta?: {
            githubCommitSha?: string;
            githubCommitMessage?: string;
            githubCommitRef?: string;
          };
        }>;
      };
      for (const d of json.deployments ?? []) {
        if (!d.uid) continue;
        const mapped = mapVercelDeploymentState(d.state);
        const sha = d.meta?.githubCommitSha ?? null;
        const env = d.target === "production" ? "Production" : "Preview";
        const duration =
          d.ready && d.buildingAt ? Math.max(1, Math.round((d.ready - d.buildingAt) / 1000)) : null;
        pushUnique({
          id: `vercel-${d.uid}`,
          occurredAt: new Date(d.createdAt ?? Date.now()).toISOString(),
          provider: "Vercel",
          workflowName:
            d.meta?.githubCommitMessage?.split(/\r?\n/)[0]?.slice(0, 120) || "Vercel Deployment",
          status: mapped.status,
          branch: d.meta?.githubCommitRef || (env === "Production" ? "main" : "staging"),
          environment: env,
          shortSha: sha ? sha.slice(0, 7) : null,
          commitSha: sha,
          commitMessage: d.meta?.githubCommitMessage?.split(/\r?\n/)[0]?.slice(0, 120) ?? null,
          durationSeconds: duration,
          publicUrl: sha ? `https://github.com/${GH_OWNER}/${GH_REPO}/commit/${sha}` : null,
          triggerType: "git-push",
        });
      }
    } finally {
      clearTimeout(timer);
    }
  })();

  // 2. Supabase deployment_history (if SUPABASE_SERVICE_ROLE_KEY configured)
  const supabasePromise = (async () => {
    if (!process.env["SUPABASE_SERVICE_ROLE_KEY"]) return;
    configuredAny = true;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data } = await supabaseAdmin
      .from("deployment_history")
      .select(
        "id,occurred_at,provider,workflow_name,status,conclusion,commit_sha,duration_seconds,url",
      )
      .order("occurred_at", { ascending: false })
      .limit(50);

    for (const row of (data ?? []) as Array<{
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
      if (!row?.id || isNonDeploymentWorkflow(row.workflow_name)) continue;
      const cc = (row.conclusion ?? "").toLowerCase();
      const st = (row.status ?? "").toLowerCase();
      const normStatus: NormalizedDeploymentStatus =
        cc === "success" || st === "success"
          ? "Success"
          : cc === "failure" || st === "failed"
            ? "Failed"
            : st === "in_progress" || st === "running"
              ? "Running"
              : st === "queued" || st === "pending"
                ? "Queued"
                : cc === "cancelled"
                  ? "Cancelled"
                  : "Unknown";
      const sha = row.commit_sha?.trim() || null;
      const wfName = row.workflow_name?.trim() || "Portfolio Deployment";
      const env = wfName.toLowerCase().includes("staging") ? "Staging" : "Production";
      pushUnique({
        id: `db-${row.id}`,
        occurredAt: row.occurred_at,
        provider: row.provider?.trim() || "GitHub Actions",
        workflowName: wfName,
        status: normStatus,
        branch: env === "Staging" ? "staging" : "main",
        environment: env,
        shortSha: sha ? sha.slice(0, 7) : null,
        commitSha: sha,
        commitMessage: wfName.slice(0, 120),
        durationSeconds: row.duration_seconds,
        publicUrl: row.url?.startsWith(`https://github.com/${GH_OWNER}/${GH_REPO}`)
          ? row.url
          : null,
        triggerType: "workflow",
      });
    }
  })();

  // 3. GitHub Deployments API (captures real Vercel Production & Preview deployments)
  const githubDeploymentsPromise = (async () => {
    configuredAny = true;
    const headers: Record<string, string> = {
      "user-agent": "piyush-portfolio-monitoring",
      accept: "application/vnd.github.v3+json",
    };
    if (process.env["GITHUB_TOKEN"]) {
      headers["authorization"] = `Bearer ${process.env["GITHUB_TOKEN"]}`;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const res = await fetch(
        `https://api.github.com/repos/${GH_OWNER}/${GH_REPO}/deployments?per_page=12`,
        { headers, signal: controller.signal },
      );
      if (!res.ok) return;
      const deps = (await res.json()) as Array<{
        id?: number;
        sha?: string;
        ref?: string;
        environment?: string;
        description?: string | null;
        created_at?: string;
        creator?: { login?: string };
      }>;
      if (!Array.isArray(deps)) return;

      const enriched = await Promise.allSettled(
        deps.slice(0, 10).map(async (d) => {
          let state = "pending";
          let logUrl: string | null = null;
          try {
            const stRes = await fetch(
              `https://api.github.com/repos/${GH_OWNER}/${GH_REPO}/deployments/${d.id}/statuses?per_page=1`,
              { headers, signal: controller.signal },
            );
            if (stRes.ok) {
              const statuses = (await stRes.json()) as Array<{
                state?: string;
                target_url?: string;
              }>;
              if (statuses[0]?.state) state = statuses[0].state;
              if (statuses[0]?.target_url) logUrl = statuses[0].target_url;
            }
          } catch {
            // keep default state
          }
          return { d, state, logUrl };
        }),
      );

      for (const item of enriched) {
        if (item.status !== "fulfilled") continue;
        const { d, state, logUrl } = item.value;
        if (!d.id) continue;
        const stLower = state.toLowerCase();
        const normStatus: NormalizedDeploymentStatus =
          stLower === "success"
            ? "Success"
            : stLower === "failure" || stLower === "error"
              ? "Failed"
              : stLower === "in_progress"
                ? "Running"
                : stLower === "queued" || stLower === "pending"
                  ? "Queued"
                  : stLower === "inactive"
                    ? "Cancelled"
                    : "Unknown";
        const env =
          (d.environment || "").toLowerCase().includes("prod") ? "Production" : "Preview";
        const sha = d.sha ?? null;
        const isVercel = (d.creator?.login || "").toLowerCase().includes("vercel");
        pushUnique({
          id: `ghdep-${d.id}`,
          occurredAt: d.created_at ?? new Date().toISOString(),
          provider: isVercel ? "Vercel" : "GitHub Deployments",
          workflowName: d.description || `${env} Deployment`,
          status: normStatus,
          branch: env === "Production" ? "main" : "staging",
          environment: env,
          shortSha: sha ? sha.slice(0, 7) : null,
          commitSha: sha,
          commitMessage: d.description || `${env} Deployment`,
          durationSeconds: null,
          publicUrl:
            logUrl?.startsWith("https://")
              ? logUrl
              : sha
                ? `https://github.com/${GH_OWNER}/${GH_REPO}/commit/${sha}`
                : null,
          triggerType: "deployment",
        });
      }
    } finally {
      clearTimeout(timer);
    }
  })();

  // 4. GitHub Actions CI/CD workflow runs (ci.yml)
  const githubRunsPromise = (async () => {
    configuredAny = true;
    const headers: Record<string, string> = {
      "user-agent": "piyush-portfolio-monitoring",
      accept: "application/vnd.github.v3+json",
    };
    if (process.env["GITHUB_TOKEN"]) {
      headers["authorization"] = `Bearer ${process.env["GITHUB_TOKEN"]}`;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const res = await fetch(
        `https://api.github.com/repos/${GH_OWNER}/${GH_REPO}/actions/workflows/ci.yml/runs?per_page=10`,
        { headers, signal: controller.signal },
      );
      if (!res.ok) return;
      const json = (await res.json()) as {
        workflow_runs?: Array<{
          id?: number;
          name?: string;
          head_branch?: string;
          head_sha?: string;
          display_title?: string;
          status?: string;
          conclusion?: string | null;
          created_at?: string;
          updated_at?: string;
          run_started_at?: string;
          html_url?: string;
          event?: string;
        }>;
      };
      for (const r of json.workflow_runs ?? []) {
        if (!r.id || !isCiWorkflow(r.name)) continue;
        if (r.head_branch !== "main" && r.head_branch !== "staging") continue;
        const mapped = mapGithubRunState(r.status, r.conclusion);
        const normStatus: NormalizedDeploymentStatus =
          mapped.status === "passing"
            ? "Success"
            : mapped.status === "failed" || mapped.status === "timed_out"
              ? "Failed"
              : mapped.status === "running"
                ? "Running"
                : mapped.status === "pending" || mapped.status === "waiting"
                  ? "Queued"
                  : mapped.status === "cancelled"
                    ? "Cancelled"
                    : "Unknown";
        const started = r.run_started_at
          ? new Date(r.run_started_at).getTime()
          : new Date(r.created_at ?? Date.now()).getTime();
        const updated = r.updated_at ? new Date(r.updated_at).getTime() : started;
        const sha = r.head_sha ?? null;

        pushUnique({
          id: `gh-${r.id}`,
          occurredAt: r.created_at ?? new Date().toISOString(),
          provider: "GitHub Actions",
          workflowName: r.name || "CI/CD Pipeline",
          status: normStatus,
          branch: r.head_branch || "main",
          environment: r.head_branch === "main" ? "Production" : "Staging",
          shortSha: sha ? sha.slice(0, 7) : null,
          commitSha: sha,
          commitMessage: r.display_title?.split(/\r?\n/)[0]?.slice(0, 120) ?? r.name ?? null,
          durationSeconds: Math.max(1, Math.round((updated - started) / 1000)),
          publicUrl: r.html_url ?? null,
          triggerType: r.event ?? "push",
        });
      }
    } finally {
      clearTimeout(timer);
    }
  })();

  await Promise.allSettled([
    vercelPromise,
    supabasePromise,
    githubDeploymentsPromise,
    githubRunsPromise,
  ]);

  results.sort((a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime());

  if (results.length > 0) {
    cachedDeployments = { at: now, records: results, source: results[0].provider };
    return {
      records: results,
      available: true,
      configured: configuredAny,
      stale: false,
      source: results[0].provider,
    };
  }

  if (cachedDeployments) {
    return {
      records: cachedDeployments.records,
      available: true,
      configured: configuredAny,
      stale: true,
      source: cachedDeployments.source,
    };
  }

  return {
    records: [],
    available: false,
    configured: configuredAny,
    stale: false,
    source: "none",
  };
}

export async function computeLivePublicStatus(): Promise<PublicInfrastructureStatus> {
  const [checksResult, pipelineResult, deploymentsResult] = await Promise.allSettled([
    (async () => {
      if (!process.env["SUPABASE_SERVICE_ROLE_KEY"]) return [] as HealthCheckSample[];
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { data } = await supabaseAdmin
        .from("website_health_checks")
        .select("checked_at, url, http_status, response_time_ms, ssl_valid, ssl_expires_at")
        .order("checked_at", { ascending: false })
        .limit(40);
      return (data ?? []) as HealthCheckSample[];
    })(),
    fetchLiveGithubPipeline(),
    fetchUnifiedDeployments(),
  ]);

  let checks = checksResult.status === "fulfilled" ? checksResult.value : [];
  const latestDbCheck = checks.find((c) => isProductionCheckUrl(c.url)) ?? null;
  const dbAgeMs = latestDbCheck
    ? Date.now() - new Date(latestDbCheck.checked_at).getTime()
    : Infinity;
  let isStale = !latestDbCheck || Number.isNaN(dbAgeMs) || dbAgeMs > STALE_THRESHOLD_MS;

  // If DB checks are missing or stale (> 15m), perform a real server-side probe against https://www.piyushprasad.in/
  let activeCheck: HealthCheckSample | null = latestDbCheck;
  if (isStale) {
    const liveProbe = await probeProductionWebsite();
    if (liveProbe) {
      activeCheck = liveProbe;
      isStale = false;
      checks = [liveProbe, ...checks];

      // Persist fresh probe if SUPABASE_SERVICE_ROLE_KEY is available
      if (process.env["SUPABASE_SERVICE_ROLE_KEY"]) {
        import("@/integrations/supabase/client.server")
          .then(({ supabaseAdmin }) =>
            supabaseAdmin.from("website_health_checks").insert({
              url: liveProbe.url,
              checked_at: liveProbe.checked_at,
              http_status: liveProbe.http_status,
              response_time_ms: liveProbe.response_time_ms,
              ssl_valid: liveProbe.ssl_valid,
              ssl_expires_at: liveProbe.ssl_expires_at,
            } as never),
          )
          .catch(() => {});
      }
    }
  }

  const uptime = computeUptimeMetrics(checks.slice(0, 30));

  let websiteStatus: NormalizedWebsiteStatus = "unknown";
  if (activeCheck && typeof activeCheck.http_status === "number" && activeCheck.http_status > 0) {
    if (activeCheck.http_status >= 200 && activeCheck.http_status < 400) {
      websiteStatus =
        typeof activeCheck.response_time_ms === "number" && activeCheck.response_time_ms > 2500
          ? "degraded"
          : "operational";
    } else {
      websiteStatus = "unavailable";
    }
  }

  const sslStatus: "valid" | "invalid" | "unknown" =
    activeCheck?.ssl_valid === true
      ? "valid"
      : activeCheck?.ssl_valid === false
        ? "invalid"
        : "unknown";

  const pipeline =
    pipelineResult.status === "fulfilled"
      ? pipelineResult.value
      : {
          status: "unknown" as const,
          label: "Unavailable",
          workflow: null,
          updatedAt: null,
          htmlUrl: null,
          error: null,
        };

  const deploys = deploymentsResult.status === "fulfilled" ? deploymentsResult.value.records : [];
  const prodDeploys = deploys.filter((d) => d.environment === "Production");
  const latestDeploy = prodDeploys[0] ?? deploys[0] ?? null;
  const lastSuccessfulDeploy =
    prodDeploys.find((d) => d.status === "Success") ??
    deploys.find((d) => d.status === "Success") ??
    null;

  const deployLabel = latestDeploy
    ? latestDeploy.status === "Success"
      ? "Successful"
      : latestDeploy.status
    : "Unavailable";

  const responseTimeMs =
    activeCheck &&
    typeof activeCheck.http_status === "number" &&
    activeCheck.http_status >= 200 &&
    activeCheck.http_status < 400 &&
    typeof activeCheck.response_time_ms === "number"
      ? activeCheck.response_time_ms
      : null;

  return {
    websiteStatus,
    uptimePercent: uptime.percentage,
    measurementWindow:
      uptime.validChecks > 0
        ? `Last ${uptime.validChecks} check${uptime.validChecks === 1 ? "" : "s"}`
        : "Insufficient data",
    sampleCount: uptime.validChecks,
    validChecks: uptime.validChecks,
    successfulChecks: uptime.successfulChecks,
    responseTimeMs,
    sslValid: activeCheck?.ssl_valid ?? null,
    sslExpiresAt: activeCheck?.ssl_expires_at ?? null,
    lastDeploymentAt: lastSuccessfulDeploy?.occurredAt ?? latestDeploy?.occurredAt ?? null,
    deploymentStatus: deployLabel,
    deploymentCommit: latestDeploy?.shortSha ?? null,
    deploymentProvider: latestDeploy?.provider ?? null,
    deploymentWorkflowName: latestDeploy?.workflowName ?? null,
    pipelineStatus: pipeline.status,
    pipelineLabel: pipeline.label,
    pipelineUrl: pipeline.htmlUrl,
    lastUpdatedAt: activeCheck?.checked_at ?? null,
    isStale,
    website: {
      status: websiteStatus,
      responseTimeMs,
      lastCheckedAt: activeCheck?.checked_at ?? null,
      isStale,
    },
    uptime: {
      percentage: uptime.percentage,
      successfulChecks: uptime.successfulChecks,
      validChecks: uptime.validChecks,
      measurementPeriod: "last_30_checks",
    },
    ssl: {
      status: sslStatus,
      expiresAt: activeCheck?.ssl_expires_at ?? null,
      checkedAt: activeCheck?.checked_at ?? null,
    },
    deployment: {
      status: deployLabel.toLowerCase(),
      commit: latestDeploy?.shortSha ?? null,
      deployedAt: lastSuccessfulDeploy?.occurredAt ?? latestDeploy?.occurredAt ?? null,
      provider: latestDeploy?.provider ?? null,
    },
    pipeline: {
      status: pipeline.status,
      workflow: pipeline.workflow,
      updatedAt: pipeline.updatedAt,
      url: pipeline.htmlUrl,
    },
  };
}
