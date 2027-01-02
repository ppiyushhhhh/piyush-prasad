import tls from "node:tls";

const targetBase = (process.env.SITE_URL || "https://www.piyushprasad.in").replace(/\/$/, "");
const targetUrl = `${targetBase}/`;

async function getSslExpiry(urlStr) {
  try {
    const { hostname } = new URL(urlStr);
    return await new Promise((resolve) => {
      const sock = tls.connect({ host: hostname, port: 443, servername: hostname, timeout: 4000 }, () => {
        const cert = sock.getPeerCertificate();
        sock.destroy();
        resolve(cert?.valid_to ? new Date(cert.valid_to).toISOString() : null);
      });
      sock.on("error", () => {
        sock.destroy();
        resolve(null);
      });
      sock.on("timeout", () => {
        sock.destroy();
        resolve(null);
      });
    });
  } catch {
    return null;
  }
}

async function main() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  const started = performance.now();

  let status = null;
  let ok = false;
  try {
    const res = await fetch(targetUrl, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "user-agent":
          "Mozilla/5.0 (compatible; PiyushPortfolioMonitor/2.0; +https://www.piyushprasad.in)",
        accept: "text/html,application/xhtml+xml",
      },
    });
    const html = await res.text();
    status = res.status;
    ok = res.status >= 200 && res.status < 400 && html.includes("Piyush Prasad");
  } catch (err) {
    console.error("[uptime] Probe error:", err.message);
  } finally {
    clearTimeout(timer);
  }

  const responseTimeMs = Math.max(1, Math.round(performance.now() - started));
  const sslExpiresAt = await getSslExpiry(targetUrl);

  console.log(
    JSON.stringify({
      url: targetUrl,
      http_status: status,
      ok,
      response_time_ms: responseTimeMs,
      ssl_expires_at: sslExpiresAt,
    }),
  );

  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) {
    console.log("[uptime] SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY not set; skipping DB insert.");
    return;
  }

  const insertRes = await fetch(`${supabaseUrl.replace(/\/$/, "")}/rest/v1/website_health_checks`, {
    method: "POST",
    headers: {
      apikey: serviceKey,
      authorization: `Bearer ${serviceKey}`,
      "content-type": "application/json",
      prefer: "return=minimal",
    },
    body: JSON.stringify({
      url: targetUrl,
      checked_at: new Date().toISOString(),
      http_status: status,
      response_time_ms: responseTimeMs,
      ssl_valid: status !== null,
      ssl_expires_at: sslExpiresAt,
      dns_ok: status !== null,
      health_score: ok ? 100 : 0,
    }),
  });

  if (!insertRes.ok) {
    const errText = await insertRes.text();
    console.error("[uptime] Supabase insert failed:", insertRes.status, errText);
    process.exitCode = 1;
  } else {
    console.log("[uptime] Persisted health check to website_health_checks.");
  }
}

main();
