import assert from "node:assert/strict";

function isProductionCheckUrl(url) {
  if (!url) return true;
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

function computeUptimeMetrics(checks) {
  const seen = new Set();
  const valid = [];
  for (const c of checks) {
    if (!c || !c.checked_at) continue;
    if (!isProductionCheckUrl(c.url)) continue;
    if (seen.has(c.checked_at)) continue;
    if (typeof c.http_status !== "number" || c.http_status <= 0) continue;
    seen.add(c.checked_at);
    valid.push(c);
  }
  if (valid.length === 0) {
    return { percentage: null, successfulChecks: 0, validChecks: 0 };
  }
  const successful = valid.filter((c) => c.http_status >= 200 && c.http_status < 400);
  return {
    percentage: Number(((successful.length / valid.length) * 100).toFixed(2)),
    successfulChecks: successful.length,
    validChecks: valid.length,
  };
}

function mapGithubRunState(statusRaw, conclusionRaw) {
  const st = (statusRaw ?? "").toLowerCase().trim();
  const cc = (conclusionRaw ?? "").toLowerCase().trim();
  if (st === "in_progress") return "running";
  if (st === "waiting") return "waiting";
  if (st === "queued" || st === "requested" || st === "pending") return "pending";
  if (cc === "success") return "passing";
  if (cc === "failure") return "failed";
  if (cc === "cancelled") return "cancelled";
  if (cc === "timed_out") return "timed_out";
  if (cc === "skipped") return "skipped";
  return "unknown";
}

function mapVercelDeploymentState(stateRaw) {
  const s = (stateRaw ?? "").toUpperCase().trim();
  if (s === "READY") return "Success";
  if (s === "BUILDING") return "Running";
  if (s === "QUEUED" || s === "INITIALIZING") return "Queued";
  if (s === "ERROR") return "Failed";
  if (s === "CANCELED" || s === "CANCELLED") return "Cancelled";
  return "Unknown";
}

const makeChecks = (okCount, failCount) => {
  const out = [];
  for (let i = 0; i < okCount; i++) {
    out.push({ checked_at: `2027-01-01T00:${String(i).padStart(2, "0")}:00Z`, url: "https://www.piyushprasad.in/", http_status: 200 });
  }
  for (let i = 0; i < failCount; i++) {
    out.push({ checked_at: `2027-01-01T01:${String(i).padStart(2, "0")}:00Z`, url: "https://www.piyushprasad.in/", http_status: 503 });
  }
  return out;
};

// Uptime fixture tests
assert.equal(computeUptimeMetrics(makeChecks(30, 0)).percentage, 100);
assert.equal(computeUptimeMetrics(makeChecks(29, 1)).percentage, 96.67);
assert.equal(computeUptimeMetrics(makeChecks(15, 15)).percentage, 50);
assert.equal(computeUptimeMetrics(makeChecks(1, 29)).percentage, 3.33);
assert.equal(computeUptimeMetrics([]).percentage, null);

// Excludes staging/localhost, duplicates, and null/0 monitoring infrastructure errors
const mixed = [
  { checked_at: "2027-01-01T00:00:00Z", url: "https://www.piyushprasad.in/", http_status: 200 },
  { checked_at: "2027-01-01T00:00:00Z", url: "https://www.piyushprasad.in/", http_status: 200 }, // duplicate
  { checked_at: "2027-01-01T00:05:00Z", url: "https://staging.piyushprasad.in/", http_status: 500 }, // staging
  { checked_at: "2027-01-01T00:10:00Z", url: "http://localhost:3000/", http_status: 500 }, // localhost
  { checked_at: "2027-01-01T00:15:00Z", url: "https://www.piyushprasad.in/", http_status: null }, // infra error
];
const mixedRes = computeUptimeMetrics(mixed);
assert.equal(mixedRes.validChecks, 1);
assert.equal(mixedRes.percentage, 100);

// Pipeline mapping tests
assert.equal(mapGithubRunState("completed", "success"), "passing");
assert.equal(mapGithubRunState("completed", "failure"), "failed");
assert.equal(mapGithubRunState("in_progress", null), "running");
assert.equal(mapGithubRunState("completed", "cancelled"), "cancelled");

// Vercel deployment mapping tests
assert.equal(mapVercelDeploymentState("READY"), "Success");
assert.equal(mapVercelDeploymentState("ERROR"), "Failed");
assert.equal(mapVercelDeploymentState("BUILDING"), "Running");

console.log("PASS | All monitoring unit tests passed (uptime, filtering, GitHub pipeline, Vercel states)");
