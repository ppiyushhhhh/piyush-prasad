#!/usr/bin/env node
/**
 * Daily Website Health Report
 * ---------------------------------------------------
 * Collects uptime, HTTP status, response time, SSL, DNS, common asset
 * availability (robots.txt / sitemap.xml / favicon), and Lighthouse audit
 * scores for a site — then renders a professional PDF via PDFKit and emails
 * it with Nodemailer.
 *
 * Env vars:
 *   SITE_DOMAIN   e.g. piyushprasad.in           (required)
 *   SMTP_HOST     e.g. smtp.gmail.com            (required for email)
 *   SMTP_PORT     e.g. 465                       (required for email)
 *   SMTP_USER     SMTP username / sender         (required for email)
 *   SMTP_PASS     SMTP password / app password   (required for email)
 *   REPORT_TO     recipient email                (required for email)
 *   REPORT_FROM   optional, defaults to SMTP_USER
 *   ALERT_TO      optional, failure-alert email; falls back to REPORT_TO
 *   SKIP_EMAIL=1  generate PDF only, do not send
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import tls from "node:tls";
import dns from "node:dns/promises";
import { fileURLToPath } from "node:url";
import { spawn, spawnSync } from "node:child_process";
import PDFDocument from "pdfkit";
import nodemailer from "nodemailer";
import {
  formatIstTimestamp,
  formatReportingDate,
  formatResponseTime,
  formatSiteStatus,
  renderDailyReportEmail,
} from "./report-email.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const {
  SITE_DOMAIN = "piyushprasad.in",
  SMTP_HOST,
  SMTP_PORT,
  SMTP_USER,
  SMTP_PASS,
  REPORT_TO = "hello@piyushprasad.in",
  REPORT_CC = "hello@piyushprasad.in",
  REPORT_FROM,
  ALERT_TO,
  SKIP_EMAIL,
  REPORT_BRAND_NAME,
  REPORT_BRAND_TAGLINE,
  REPORT_CONTACT_EMAIL,
  REPORT_CONTACT_PHONE,
  REPORT_LINKEDIN,
  REPORT_GITHUB,
} = process.env;

const SITE_URL = `https://${SITE_DOMAIN}`;
const HTTP_TIMEOUT_MS = 20_000;
const SSL_WARN_DAYS = 30;
const SSL_CRITICAL_DAYS = 14;

// Branding is configurable via env; the fallbacks keep local runs working.
const BRAND = REPORT_BRAND_NAME || "Piyush Prasad";
const BRAND_TAGLINE = REPORT_BRAND_TAGLINE || "Automated Website Health Monitoring";

const stripScheme = (u) => u.replace(/^https?:\/\//, "").replace(/\/$/, "");
const linkedin = REPORT_LINKEDIN || "https://linkedin.com/in/ppiyushhhh";
const github = REPORT_GITHUB || "https://github.com/ppiyushhhhh";

const CONTACT = {
  email: REPORT_CONTACT_EMAIL || "hello@piyushprasad.in",
  phone: REPORT_CONTACT_PHONE || "+91 9324236673",
  linkedin,
  linkedinLabel: stripScheme(linkedin),
  github,
  githubLabel: stripScheme(github),
};

const COLORS = {
  navy: "#0B1F3A",
  cobalt: "#1E4EE8",
  ink: "#0F172A",
  muted: "#5B6472",
  line: "#D8DEE7",
  bg: "#F5F7FB",
  good: "#16A34A",
  warn: "#D97706",
  bad: "#DC2626",
};

// ============================================================
// Collectors
// ============================================================

async function checkHttp(url) {
  const start = Date.now();
  try {
    const res = await fetch(url, {
      method: "GET",
      redirect: "follow",
      headers: { "User-Agent": "PortfolioHealthBot/1.0" },
      signal: AbortSignal.timeout(HTTP_TIMEOUT_MS),
    });
    return {
      ok: res.ok,
      status: res.status,
      statusText: res.statusText,
      responseTimeMs: Date.now() - start,
      finalUrl: res.url,
    };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      statusText: err.message || "Request failed",
      responseTimeMs: Date.now() - start,
      finalUrl: url,
      error: err.message,
    };
  }
}

async function checkAsset(url) {
  try {
    const res = await fetch(url, {
      method: "GET",
      redirect: "follow",
      headers: { "User-Agent": "PortfolioHealthBot/1.0" },
      signal: AbortSignal.timeout(HTTP_TIMEOUT_MS),
    });
    return { url, ok: res.ok, status: res.status };
  } catch (err) {
    return { url, ok: false, status: 0, error: err.message };
  }
}

async function checkDns(hostname) {
  try {
    const [a, aaaa] = await Promise.all([
      dns.resolve4(hostname).catch(() => []),
      dns.resolve6(hostname).catch(() => []),
    ]);
    return { ok: a.length > 0 || aaaa.length > 0, a, aaaa };
  } catch (err) {
    return { ok: false, a: [], aaaa: [], error: err.message };
  }
}

/**
 * TLS certificate inspection.
 * Returns a `state` describing exactly what happened:
 *   valid | expiring_soon | expired | hostname_mismatch | chain_error |
 *   connection_error | no_certificate
 */
function checkSsl(hostname, port = 443) {
  return new Promise((resolve) => {
    const finish = (state, extra = {}) =>
      resolve({
        ok: state === "valid" || state === "expiring_soon",
        state,
        label: SSL_STATE_LABELS[state] || state,
        ...extra,
      });

    let socket;
    try {
      socket = tls.connect(
        { host: hostname, port, servername: hostname, timeout: 10000 },
        () => {
          const cert = socket.getPeerCertificate();
          const authorized = socket.authorized;
          const authError = socket.authorizationError
            ? String(socket.authorizationError)
            : null;
          socket.end();

          if (!cert || !cert.valid_to) {
            finish("no_certificate", { error: "No certificate returned" });
            return;
          }

          const validTo = new Date(cert.valid_to);
          const validFrom = new Date(cert.valid_from);
          const daysRemaining = Math.floor(
            (validTo.getTime() - Date.now()) / (1000 * 60 * 60 * 24),
          );
          const base = {
            authorized,
            issuer: cert.issuer?.O || cert.issuer?.CN || "Unknown",
            subject: cert.subject?.CN || hostname,
            validFrom: validFrom.toISOString(),
            validTo: validTo.toISOString(),
            daysRemaining,
            error: authError,
          };

          if (daysRemaining <= 0) return finish("expired", base);
          if (!authorized) {
            const mismatch = /hostname|altname|common name/i.test(authError || "");
            return finish(mismatch ? "hostname_mismatch" : "chain_error", base);
          }
          if (daysRemaining < SSL_WARN_DAYS) return finish("expiring_soon", base);
          return finish("valid", base);
        },
      );
    } catch (err) {
      finish("connection_error", { error: err.message });
      return;
    }

    socket.on("error", (err) => finish("connection_error", { error: err.message }));
    socket.on("timeout", () => {
      socket.destroy();
      finish("connection_error", { error: "TLS handshake timed out" });
    });
  });
}

const SSL_STATE_LABELS = {
  valid: "Valid",
  expiring_soon: "Expiring soon",
  expired: "Expired",
  hostname_mismatch: "Hostname mismatch",
  chain_error: "Certificate chain not trusted",
  connection_error: "TLS connection failed",
  no_certificate: "No certificate",
};

function runLighthouse(url) {
  return new Promise((resolve) => {
    const outFile = path.join(os.tmpdir(), `lh-${Date.now()}.json`);
    const args = [
      "-y",
      "lighthouse",
      url,
      "--quiet",
      "--output=json",
      `--output-path=${outFile}`,
      "--chrome-flags=--headless=new --no-sandbox --disable-gpu --disable-dev-shm-usage",
      "--only-categories=performance,accessibility,best-practices,seo",
      "--preset=desktop",
      "--max-wait-for-load=45000",
    ];
    const child = spawn("npx", args, { stdio: "inherit" });
    child.on("error", (err) => resolve({ ok: false, error: err.message }));
    child.on("close", (code) => {
      if (code !== 0 || !fs.existsSync(outFile)) {
        resolve({ ok: false, error: `Lighthouse exited with code ${code}` });
        return;
      }
      try {
        const raw = JSON.parse(fs.readFileSync(outFile, "utf8"));
        fs.unlinkSync(outFile);
        const cat = raw.categories || {};
        const audits = raw.audits || {};
        const pct = (c) => (c?.score == null ? null : Math.round(c.score * 100));
        resolve({
          ok: true,
          scores: {
            performance: pct(cat.performance),
            accessibility: pct(cat.accessibility),
            bestPractices: pct(cat["best-practices"]),
            seo: pct(cat.seo),
          },
          metrics: {
            fcp: audits["first-contentful-paint"]?.displayValue ?? null,
            lcp: audits["largest-contentful-paint"]?.displayValue ?? null,
            tbt: audits["total-blocking-time"]?.displayValue ?? null,
            cls: audits["cumulative-layout-shift"]?.displayValue ?? null,
            speedIndex: audits["speed-index"]?.displayValue ?? null,
          },
        });
      } catch (err) {
        resolve({ ok: false, error: err.message });
      }
    });
  });
}

async function collectData() {
  console.log(`Collecting health data for ${SITE_URL}…`);
  const [http, dnsResult, ssl, robots, sitemap, favicon] = await Promise.all([
    checkHttp(SITE_URL),
    checkDns(SITE_DOMAIN),
    checkSsl(SITE_DOMAIN),
    checkAsset(`${SITE_URL}/robots.txt`),
    checkAsset(`${SITE_URL}/sitemap.xml`),
    checkAsset(`${SITE_URL}/favicon.ico`),
  ]);

  console.log("Running Lighthouse…");
  const lighthouse = await runLighthouse(SITE_URL);

  const data = {
    generatedAt: new Date(),
    domain: SITE_DOMAIN,
    url: SITE_URL,
    http,
    dns: dnsResult,
    ssl,
    assets: { robots, sitemap, favicon },
    lighthouse,
  };
  data.healthScore = computeHealthScore(data);
  data.recommendations = buildRecommendations(data);
  data.git = collectGitInfo();
  return data;
}

function collectGitInfo() {
  const env = process.env;
  const repository = env.GITHUB_REPOSITORY || null;
  const branch = env.GITHUB_REF_NAME || null;
  const workflow = env.GITHUB_WORKFLOW || null;
  const runId = env.GITHUB_RUN_ID || null;
  const server = env.GITHUB_SERVER_URL || "https://github.com";
  const actor = env.GITHUB_ACTOR || null;
  const event = env.GITHUB_EVENT_NAME || null;
  const repoUrl = repository ? `${server}/${repository}` : null;
  const runUrl = repository && runId ? `${repoUrl}/actions/runs/${runId}` : null;

  let commitHash = env.GITHUB_SHA ? env.GITHUB_SHA.slice(0, 7) : null;
  let commitAuthor = null;
  let commitDate = null;
  let commitMessage = null;
  try {
    const r = spawnSync(
      "git",
      ["log", "-1", "--pretty=format:%h%x1f%an%x1f%ad%x1f%s", "--date=iso-strict"],
      { encoding: "utf8" },
    );
    if (r.status === 0 && r.stdout) {
      const [h, an, ad, s] = r.stdout.split("\x1f");
      if (h) commitHash = h;
      commitAuthor = an || null;
      commitDate = ad || null;
      commitMessage = s || null;
    }
  } catch {
    // git absent — leave nulls
  }
  const commitUrl = repoUrl && commitHash ? `${repoUrl}/commit/${env.GITHUB_SHA || commitHash}` : null;
  return {
    repository, branch, workflow, runId, runUrl, repoUrl, commitUrl, actor, event,
    commitHash, commitAuthor, commitDate, commitMessage,
  };
}

/**
 * Health scoring
 * ---------------------------------------------------------------
 * Five independent 0–100 categories, then a weighted overall score.
 * Each category starts at 100 and loses points for concrete failures,
 * so the report can say *where* the site is weak, not just "87".
 *
 *   Availability (30%) : HTTP reachability + response time
 *   Performance  (25%) : Lighthouse performance score
 *   Security     (20%) : TLS certificate state + Lighthouse best practices
 *   SEO          (15%) : Lighthouse SEO + robots.txt / sitemap.xml presence
 *   Accessibility(10%) : Lighthouse accessibility score
 *
 * Missing inputs (e.g. Lighthouse failed) are skipped rather than
 * penalised, and the remaining weights are re-normalised.
 */
const SCORE_WEIGHTS = {
  availability: 0.3,
  performance: 0.25,
  security: 0.2,
  seo: 0.15,
  accessibility: 0.1,
};

const clampScore = (n) => Math.max(0, Math.min(100, Math.round(n)));

function computeHealthScore(d) {
  const lh = d.lighthouse.ok ? d.lighthouse.scores : {};

  // --- Availability ---
  let availability = 100;
  if (!d.http.ok) availability -= 70;
  if (!d.dns.ok) availability -= 30;
  if (d.http.ok) {
    if (d.http.responseTimeMs > 3000) availability -= 25;
    else if (d.http.responseTimeMs > 2000) availability -= 15;
    else if (d.http.responseTimeMs > 1000) availability -= 7;
  }

  // --- Security (TLS state + Lighthouse best practices) ---
  let security = 100;
  switch (d.ssl.state) {
    case "valid":
      break;
    case "expiring_soon":
      security -= d.ssl.daysRemaining < SSL_CRITICAL_DAYS ? 25 : 10;
      break;
    case "expired":
    case "hostname_mismatch":
    case "chain_error":
      security -= 60;
      break;
    default:
      security -= 50;
  }
  if (lh.bestPractices != null) security = (security + lh.bestPractices) / 2;

  // --- SEO (Lighthouse SEO + crawlability assets) ---
  let seo = lh.seo != null ? lh.seo : 100;
  if (!d.assets.robots.ok) seo -= 10;
  if (!d.assets.sitemap.ok) seo -= 10;
  if (!d.assets.favicon.ok) seo -= 3;

  const categories = {
    availability: clampScore(availability),
    performance: lh.performance == null ? null : clampScore(lh.performance),
    security: clampScore(security),
    seo: clampScore(seo),
    accessibility: lh.accessibility == null ? null : clampScore(lh.accessibility),
  };

  let weighted = 0;
  let totalWeight = 0;
  for (const [key, weight] of Object.entries(SCORE_WEIGHTS)) {
    const v = categories[key];
    if (v == null) continue;
    weighted += v * weight;
    totalWeight += weight;
  }
  const value = totalWeight > 0 ? clampScore(weighted / totalWeight) : 0;

  const grade =
    value >= 95 ? "Excellent" :
    value >= 85 ? "Healthy" :
    value >= 70 ? "Fair" :
    value >= 50 ? "At Risk" : "Critical";

  return { value, grade, categories };
}

function buildRecommendations(d) {
  const recs = [];
  if (!d.http.ok) recs.push(`Site returned status ${d.http.status || "0"} — investigate hosting or DNS immediately.`);
  if (d.http.ok && d.http.responseTimeMs > 1500) recs.push(`Response time is ${d.http.responseTimeMs} ms; consider caching, CDN edge tuning, or reducing server work.`);
  if (d.ssl.state === "expiring_soon") recs.push(`SSL certificate expires in ${d.ssl.daysRemaining} days — schedule renewal now.`);
  if (d.ssl.state === "expired") recs.push("SSL certificate has EXPIRED — visitors will see a browser security warning.");
  if (d.ssl.state === "hostname_mismatch") recs.push("SSL certificate does not cover this hostname — reissue with the correct SAN/CN.");
  if (d.ssl.state === "chain_error") recs.push(`SSL chain is not trusted (${d.ssl.error || "authorization failed"}) — check intermediate certificates.`);
  if (d.ssl.state === "connection_error" || d.ssl.state === "no_certificate") recs.push(`TLS connection failed (${d.ssl.error || "unknown error"}) — verify port 443 and the TLS configuration.`);
  if (!d.dns.ok) recs.push("DNS resolution failed — verify nameserver and A/AAAA records.");
  if (!d.assets.robots.ok) recs.push("robots.txt is missing or unreachable; add it at /robots.txt for crawler control.");
  if (!d.assets.sitemap.ok) recs.push("sitemap.xml is missing; publish one at /sitemap.xml to improve indexing.");
  if (!d.assets.favicon.ok) recs.push("favicon.ico is missing; add one for brand recognition in tabs and bookmarks.");
  if (d.lighthouse.ok) {
    const s = d.lighthouse.scores;
    if (s.performance != null && s.performance < 90) recs.push(`Lighthouse performance is ${s.performance}/100 — audit LCP, TBT and image sizes.`);
    if (s.accessibility != null && s.accessibility < 95) recs.push(`Accessibility is ${s.accessibility}/100 — review color contrast, ARIA labels and semantic landmarks.`);
    if (s.bestPractices != null && s.bestPractices < 95) recs.push(`Best Practices is ${s.bestPractices}/100 — check console errors and secure headers.`);
    if (s.seo != null && s.seo < 95) recs.push(`SEO is ${s.seo}/100 — verify meta tags, canonical links, and structured data.`);
  } else {
    recs.push(`Lighthouse audit did not run (${d.lighthouse.error || "unknown reason"}).`);
  }
  if (recs.length === 0) recs.push("All checks passed — no action required. Keep monitoring daily.");
  return recs;
}

// ============================================================
// PDF rendering — strict 1-page invoice-style A4 report
// ============================================================

const PAGE = { w: 595.28, h: 841.89 };
const MARGIN = 36;

const PDF_COLORS = {
  ink: "#111827",
  body: "#1F2937",
  muted: "#4B5563",
  rule: "#D1D5DB",
  subtleBg: "#F9FAFB",
  link: "#1D4ED8",
  attention: "#C2410C",
};

const LOGO_PATH = path.join(__dirname, "assets", "logo.png");
const LOGO_EXISTS = fs.existsSync(LOGO_PATH);

export function buildNeedsAttentionFindings(data) {
  const findings = [];

  if (!data.http?.ok) {
    findings.push(
      `Website outage or HTTP error (${formatSiteStatus(data.http)}): verify hosting origin, reverse proxy, and DNS routing.`,
    );
  }

  if (!data.dns?.ok) {
    findings.push(
      "DNS resolution failed: inspect authoritative nameservers and A/AAAA records.",
    );
  }

  if (data.ssl?.state === "expired") {
    findings.push(
      "SSL certificate expired: renew the TLS certificate immediately to restore HTTPS trust.",
    );
  } else if (
    data.ssl?.state === "hostname_mismatch" ||
    data.ssl?.state === "chain_error" ||
    data.ssl?.state === "connection_error" ||
    data.ssl?.state === "no_certificate"
  ) {
    findings.push(
      `SSL check failed (${data.ssl.label || data.ssl.state}): verify certificate SANs, intermediate chain, and port 443.`,
    );
  } else if (data.ssl?.state === "expiring_soon") {
    findings.push(
      `SSL certificate expires in ${data.ssl.daysRemaining} days: schedule certificate renewal.`,
    );
  }

  const missingAssets = [];
  if (data.assets?.robots && !data.assets.robots.ok) missingAssets.push("robots.txt");
  if (data.assets?.sitemap && !data.assets.sitemap.ok) missingAssets.push("sitemap.xml");
  if (data.assets?.favicon && !data.assets.favicon.ok) missingAssets.push("favicon.ico");
  if (missingAssets.length > 0) {
    findings.push(
      `Unreachable site assets (${missingAssets.join(", ")}): confirm public files deploy and return HTTP 200.`,
    );
  }

  if (data.http?.ok && data.http?.responseTimeMs != null && data.http.responseTimeMs > 1500) {
    findings.push(
      `Elevated response time (${data.http.responseTimeMs} ms): check edge caching and server latency.`,
    );
  }

  if (!data.lighthouse?.ok) {
    findings.push(
      `Lighthouse audit unavailable (${data.lighthouse?.error || "execution failed"}): rerun workflow or inspect Chrome logs.`,
    );
  } else {
    const s = data.lighthouse.scores || {};
    const lowCats = [
      ["Performance", s.performance, 90],
      ["Accessibility", s.accessibility, 95],
      ["Best Practices", s.bestPractices, 95],
      ["SEO", s.seo, 95],
    ].filter(([, val, threshold]) => val != null && val < threshold);

    if (lowCats.length > 0) {
      lowCats.sort((a, b) => a[1] - b[1]);
      const [name, score] = lowCats[0];
      findings.push(
        `${name} score is ${score}/100: review Lighthouse diagnostics for ${name.toLowerCase()} improvements.`,
      );
    }
  }

  return findings.slice(0, 2);
}

function drawHorizontalRule(doc, x, y, w, weight = 0.6) {
  doc.strokeColor(PDF_COLORS.rule).lineWidth(weight).moveTo(x, y).lineTo(x + w, y).stroke();
}

function drawPdfHeader(doc, data, reportDate) {
  const x = MARGIN;
  const y = MARGIN;
  const w = PAGE.w - MARGIN * 2;
  const siteUrl = data.url || SITE_URL;
  const domain = data.domain || SITE_DOMAIN;

  // Left: clickable navy "piyush" logo with orange arrow (proportions preserved)
  const maxLogoW = 96;
  const maxLogoH = 44;
  if (LOGO_EXISTS) {
    const img = doc.openImage(LOGO_PATH);
    const scale = Math.min(maxLogoW / img.width, maxLogoH / img.height);
    const logoW = img.width * scale;
    const logoH = img.height * scale;
    const logoY = y + 2;
    doc.image(img, x, logoY, { width: logoW, height: logoH });
    doc.link(x, logoY, logoW, logoH, siteUrl);
  } else {
    doc.fillColor(PDF_COLORS.ink).font("Helvetica-Bold").fontSize(15).text("piyush", x, y + 8);
    doc.link(x, y + 6, 64, 24, siteUrl);
  }

  // Right: right-aligned title + identity + reporting date
  doc.fillColor(PDF_COLORS.ink).font("Helvetica-Bold").fontSize(15)
    .text("Daily Website Report", x, y, { width: w, align: "right" });
  doc.fillColor(PDF_COLORS.body).font("Helvetica").fontSize(9)
    .text(`${BRAND} · ${domain}`, x, y + 19, { width: w, align: "right" });
  doc.fillColor(PDF_COLORS.muted).font("Helvetica").fontSize(8.5)
    .text(reportDate, x, y + 32, { width: w, align: "right" });

  const dividerY = y + 50;
  drawHorizontalRule(doc, x, dividerY, w, 0.75);
  return dividerY + 14;
}

function drawSectionHeading(doc, title, x, y, w, rightLabel = null) {
  doc.fillColor(PDF_COLORS.ink).font("Helvetica-Bold").fontSize(10)
    .text(title, x, y, { width: w, align: "left", lineBreak: false });
  if (rightLabel) {
    doc.fillColor(PDF_COLORS.muted).font("Helvetica").fontSize(8)
      .text(rightLabel, x, y + 1.5, { width: w, align: "right", lineBreak: false });
  }
  y += 14;
  drawHorizontalRule(doc, x, y, w, 0.6);
  return y + 7;
}

function drawOverviewRow(doc, items, x, y, w) {
  const colW = w / items.length;
  const rowH = 34;

  doc.rect(x, y, w, rowH).fill(PDF_COLORS.subtleBg);
  drawHorizontalRule(doc, x, y + rowH, w, 0.5);

  items.forEach(([label, value, needsAttention], i) => {
    const cx = x + i * colW;
    if (i > 0) {
      doc.strokeColor(PDF_COLORS.rule).lineWidth(0.5)
        .moveTo(cx, y + 5).lineTo(cx, y + rowH - 5).stroke();
    }
    doc.fillColor(PDF_COLORS.muted).font("Helvetica").fontSize(7.5)
      .text(label, cx + 6, y + 5, { width: colW - 12, align: "left", lineBreak: false, ellipsis: true });
    doc.fillColor(needsAttention ? PDF_COLORS.attention : PDF_COLORS.ink).font("Helvetica-Bold").fontSize(9.5)
      .text(value, cx + 6, y + 17, { width: colW - 12, align: "left", lineBreak: false, ellipsis: true });
  });

  return y + rowH + 12;
}

function drawAuditScoresRow(doc, items, x, y, w) {
  const colW = w / items.length;
  const rowH = 32;

  doc.rect(x, y, w, rowH).fill(PDF_COLORS.subtleBg);
  drawHorizontalRule(doc, x, y + rowH, w, 0.5);

  items.forEach(([label, value, needsAttention], i) => {
    const cx = x + i * colW;
    if (i > 0) {
      doc.strokeColor(PDF_COLORS.rule).lineWidth(0.5)
        .moveTo(cx, y + 5).lineTo(cx, y + rowH - 5).stroke();
    }
    doc.fillColor(PDF_COLORS.muted).font("Helvetica").fontSize(7.5)
      .text(label, cx + 8, y + 5, { width: colW - 16, align: "left", lineBreak: false });
    doc.fillColor(needsAttention ? PDF_COLORS.attention : PDF_COLORS.ink).font("Helvetica-Bold").fontSize(10)
      .text(value, cx + 8, y + 16, { width: colW - 16, align: "right", lineBreak: false });
  });

  return y + rowH + 12;
}

function drawCompactTwoColTable(doc, title, rows, x, y, w) {
  if (title) {
    doc.fillColor(PDF_COLORS.muted).font("Helvetica-Bold").fontSize(8)
      .text(title, x, y, { width: w });
    y += 12;
    drawHorizontalRule(doc, x, y, w, 0.5);
  }

  rows.forEach(([label, value, needsAttention], i) => {
    const rowH = 16;
    if (i % 2 === 1) {
      doc.rect(x, y, w, rowH).fill(PDF_COLORS.subtleBg);
    }
    doc.fillColor(PDF_COLORS.muted).font("Helvetica").fontSize(8.5)
      .text(label, x + 4, y + 4, { width: w * 0.62 - 6, lineBreak: false, ellipsis: true });
    doc.fillColor(needsAttention ? PDF_COLORS.attention : PDF_COLORS.ink).font("Helvetica-Bold").fontSize(8.5)
      .text(value, x + w * 0.62, y + 4, { width: w * 0.38 - 4, align: "right", lineBreak: false, ellipsis: true });
    y += rowH;
    drawHorizontalRule(doc, x, y, w, 0.4);
  });

  return y;
}

function drawGitHubSubsection(doc, title, rows, x, y, w) {
  doc.fillColor(PDF_COLORS.muted).font("Helvetica-Bold").fontSize(8)
    .text(title, x, y, { width: w });
  y += 11;
  drawHorizontalRule(doc, x, y, w, 0.5);

  const labelW = 105;
  const valW = w - labelW - 12;

  rows.forEach(([label, rawValue, options = {}], i) => {
    const value = rawValue == null || rawValue === "" ? "Unavailable" : String(rawValue);
    let rowH = 16;
    let textHeight = 10;

    if (options.maxLines === 2) {
      doc.font("Helvetica-Bold").fontSize(8.5);
      const measured = doc.heightOfString(value, { width: valW, lineGap: 1 });
      if (measured > 13) {
        rowH = 26;
        textHeight = 22;
      }
    }

    if (i % 2 === 1) {
      doc.rect(x, y, w, rowH).fill(PDF_COLORS.subtleBg);
    }

    doc.fillColor(PDF_COLORS.muted).font("Helvetica").fontSize(8.5)
      .text(`${label}:`, x + 6, y + 4, { width: labelW - 6, lineBreak: false });

    const valColor = options.needsAttention
      ? PDF_COLORS.attention
      : options.href
        ? PDF_COLORS.link
        : PDF_COLORS.ink;

    doc.fillColor(valColor).font("Helvetica-Bold").fontSize(8.5)
      .text(value, x + labelW + 4, y + 4, {
        width: valW,
        height: textHeight,
        ellipsis: true,
        lineBreak: options.maxLines === 2,
        lineGap: 1,
        underline: Boolean(options.href),
      });

    if (options.href) {
      const linkW = Math.min(valW, doc.widthOfString(value) + 4);
      doc.link(x + labelW + 4, y + 2, linkW, rowH - 4, options.href);
    }

    y += rowH;
    drawHorizontalRule(doc, x, y, w, 0.4);
  });

  return y;
}

export function generatePdf(data, outPath) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 0, bufferPages: true });
    const stream = fs.createWriteStream(outPath);
    doc.pipe(stream);

    const contentW = PAGE.w - MARGIN * 2;
    const reportDate = formatReportingDate(data.generatedAt || new Date());

    let y = drawPdfHeader(doc, data, reportDate);

    // 1. Website overview
    y = drawSectionHeading(doc, "Website overview", MARGIN, y, contentW);
    const scoreText =
      data.healthScore?.value != null
        ? `${data.healthScore.value}/100 (${data.healthScore.grade || "Unknown"})`
        : "Unavailable";
    const httpText = data.http
      ? data.http.ok
        ? `OK (${data.http.status})`
        : data.http.status > 0
          ? `Failed (${data.http.status})`
          : "Offline (0)"
      : "Unavailable";
    const rtText = formatResponseTime(data.http?.responseTimeMs);
    const sslText = data.ssl?.label
      ? data.ssl.daysRemaining != null
        ? `${data.ssl.label} (${data.ssl.daysRemaining}d left)`
        : data.ssl.label
      : "Unavailable";

    y = drawOverviewRow(
      doc,
      [
        ["Overall health", scoreText, data.healthScore?.value != null && data.healthScore.value < 70],
        ["HTTP status", httpText, Boolean(data.http && !data.http.ok)],
        ["Response time", rtText, Boolean(data.http?.ok && data.http?.responseTimeMs > 1500)],
        ["SSL certificate", sslText, Boolean(data.ssl && !data.ssl.ok) || data.ssl?.state === "expiring_soon"],
      ],
      MARGIN,
      y,
      contentW,
    );

    // 2. Needs attention
    y = drawSectionHeading(doc, "Needs attention", MARGIN, y, contentW);
    const findings = buildNeedsAttentionFindings(data);
    if (findings.length === 0) {
      doc.fillColor(PDF_COLORS.body).font("Helvetica").fontSize(8.5)
        .text("No issues flagged in today’s checks.", MARGIN + 2, y, { width: contentW - 4 });
      y += 18;
    } else {
      findings.forEach((item) => {
        const line = `• ${item}`;
        doc.fillColor(PDF_COLORS.attention).font("Helvetica").fontSize(8.5)
          .text(line, MARGIN + 2, y, { width: contentW - 4, lineGap: 1.5 });
        y += doc.heightOfString(line, { width: contentW - 4, lineGap: 1.5 }) + 4;
      });
      y += 4;
    }

    // 3. Audit scores
    y = drawSectionHeading(doc, "Audit scores", MARGIN, y, contentW, "Scores out of 100");
    const lh = data.lighthouse || {};
    const fmtScore = (val) => (val == null ? "Unavailable" : `${val}/100`);
    const perfScore = lh.ok ? lh.scores?.performance : null;
    const a11yScore = lh.ok ? lh.scores?.accessibility : null;
    const bpScore = lh.ok ? lh.scores?.bestPractices : null;
    const seoScore = lh.ok ? lh.scores?.seo : null;

    y = drawAuditScoresRow(
      doc,
      [
        ["Performance", fmtScore(perfScore), perfScore != null && perfScore < 90],
        ["Accessibility", fmtScore(a11yScore), a11yScore != null && a11yScore < 95],
        ["Best Practices", fmtScore(bpScore), bpScore != null && bpScore < 95],
        ["SEO", fmtScore(seoScore), seoScore != null && seoScore < 95],
      ],
      MARGIN,
      y,
      contentW,
    );

    // 4. Performance metrics and site checks (side-by-side)
    y = drawSectionHeading(doc, "Performance metrics and site checks", MARGIN, y, contentW);
    const colGap = 16;
    const halfW = (contentW - colGap) / 2;
    const m = lh.ok ? lh.metrics || {} : {};
    const perfRows = [
      ["First Contentful Paint", m.fcp ?? "Unavailable", false],
      ["Largest Contentful Paint", m.lcp ?? "Unavailable", false],
      ["Total Blocking Time", m.tbt ?? "Unavailable", false],
      ["Cumulative Layout Shift", m.cls ?? "Unavailable", false],
      ["Speed Index", m.speedIndex ?? "Unavailable", false],
    ];

    const dnsCount = (data.dns?.a?.length ?? 0) + (data.dns?.aaaa?.length ?? 0);
    const assetStatus = (a) => (a ? (a.ok ? `OK (${a.status})` : `Failed (${a.status ?? 0})`) : "Unavailable");
    const siteRows = [
      ["robots.txt", assetStatus(data.assets?.robots), Boolean(data.assets?.robots && !data.assets.robots.ok)],
      ["sitemap.xml", assetStatus(data.assets?.sitemap), Boolean(data.assets?.sitemap && !data.assets.sitemap.ok)],
      ["favicon.ico", assetStatus(data.assets?.favicon), Boolean(data.assets?.favicon && !data.assets.favicon.ok)],
      ["DNS records", data.dns ? `${dnsCount} resolved` : "Unavailable", Boolean(data.dns && !data.dns.ok)],
    ];

    const leftTableEnd = drawCompactTwoColTable(doc, "Performance metrics", perfRows, MARGIN, y, halfW);
    const rightTableEnd = drawCompactTwoColTable(doc, "Site checks", siteRows, MARGIN + halfW + colGap, y, halfW);
    y = Math.max(leftTableEnd, rightTableEnd) + 12;

    // 5. GitHub run details
    y = drawSectionHeading(doc, "GitHub run details", MARGIN, y, contentW);
    const g = data.git || {};
    const repoUrl = g.repoUrl || (g.repository ? `https://github.com/${g.repository}` : null);
    const commitUrl = g.commitUrl || (repoUrl && g.commitHash ? `${repoUrl}/commit/${g.commitHash}` : null);
    const runUrl = g.runUrl || (repoUrl && g.runId ? `${repoUrl}/actions/runs/${g.runId}` : null);

    const repoRows = [
      ["Repository", g.repository || "Unavailable"],
      ["Branch", g.branch || "Unavailable"],
      ["Commit", g.commitHash || "Unavailable", { href: commitUrl }],
      ["Commit message", g.commitMessage || "Unavailable", { maxLines: 2 }],
      ["Author", g.commitAuthor || g.actor || "Unavailable"],
      ["Committed", formatIstTimestamp(g.commitDate)],
    ];
    y = drawGitHubSubsection(doc, "Repository", repoRows, MARGIN, y, contentW) + 8;

    const workflowStatus = g.status || (data.http?.ok && data.dns?.ok ? "Success" : "Attention required");
    const workflowAttention = workflowStatus !== "Success";

    const workflowRows = [
      ["Workflow status", workflowStatus, { needsAttention: workflowAttention }],
      ["Workflow", g.workflow || "Unavailable"],
      ["Event", g.event || "Unavailable"],
      ["Run ID", g.runId || "Unavailable", { href: runUrl }],
      ["Triggered by", g.actor || "Unavailable"],
      ["Generated at", formatIstTimestamp(data.generatedAt)],
    ];
    y = drawGitHubSubsection(doc, "Workflow run", workflowRows, MARGIN, y, contentW);

    // Footer: Page 1 of 1
    const footerY = PAGE.h - 32;
    drawHorizontalRule(doc, MARGIN, footerY - 6, contentW, 0.5);
    doc.fillColor(PDF_COLORS.muted).font("Helvetica").fontSize(8)
      .text(data.url || SITE_URL, MARGIN, footerY, { width: contentW, align: "left", lineBreak: false });
    doc.fillColor(PDF_COLORS.muted).font("Helvetica-Bold").fontSize(8)
      .text("Page 1 of 1", MARGIN, footerY, { width: contentW, align: "right", lineBreak: false });

    const range = doc.bufferedPageRange();
    if (range.count !== 1) {
      doc.end();
      reject(new Error(`PDF layout assertion failed: expected exactly 1 page, got ${range.count}.`));
      return;
    }

    doc.end();
    stream.on("finish", () => {
      try {
        const buf = fs.readFileSync(outPath);
        const text = buf.toString("latin1");
        const pageMatches = text.match(/\/Type\s*\/Page(?![a-zA-Z])/g) || [];
        if (pageMatches.length !== 1) {
          reject(new Error(`PDF post-write assertion failed: expected 1 page in ${outPath}, found ${pageMatches.length}.`));
          return;
        }
        resolve();
      } catch (err) {
        reject(err);
      }
    });
    stream.on("error", reject);
  });
}

// ============================================================
// Email
// ============================================================

export async function sendEmail(pdfPath, data) {
  if (SKIP_EMAIL) {
    console.log("SKIP_EMAIL set — skipping email send.");
    return;
  }
  if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS) {
    console.warn("SMTP env vars missing — skipping email send.");
    return;
  }
  const port = Number(SMTP_PORT);
  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
  const { subject, html, text, attachmentFilename } = renderDailyReportEmail(data, {
    fallbackDomain: SITE_DOMAIN,
  });

  const ccList = REPORT_CC?.trim();
  await transporter.sendMail({
    from: REPORT_FROM || SMTP_USER,
    to: REPORT_TO,
    ...(ccList ? { cc: ccList } : {}),
    subject,
    text,
    html,
    attachments: [{ filename: attachmentFilename || path.basename(pdfPath), path: pdfPath }],
  });
  console.log(`Report emailed to ${REPORT_TO}${ccList ? ` (CC: ${ccList})` : ""}`);
}

async function sendFailureAlert(err) {
  if (SKIP_EMAIL) return;
  const to = ALERT_TO || REPORT_TO;
  if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS || !to) return;
  try {
    const port = Number(SMTP_PORT);
    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    });
    await transporter.sendMail({
      from: REPORT_FROM || SMTP_USER,
      to,
      subject: `Daily Website Health Report FAILED - ${SITE_DOMAIN}`,
      text: `The daily health report pipeline failed at ${new Date().toISOString()}.\n\n${err?.stack || err?.message || String(err)}`,
    });
  } catch (e) {
    console.error("Failed to send failure alert:", e);
  }
}

// ============================================================
// Main
// ============================================================

const isDirectRun =
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  (async () => {
    try {
      const data = await collectData();
      const reportsDir = path.join(__dirname, "reports");
      fs.mkdirSync(reportsDir, { recursive: true });
      const date = formatReportingDate(data.generatedAt);
      const pdfPath = path.join(reportsDir, `website-report-${date}.pdf`);
      await generatePdf(data, pdfPath);
      console.log(`PDF written to ${pdfPath}`);
      await sendEmail(pdfPath, data);
    } catch (err) {
      console.error(err);
      await sendFailureAlert(err);
      process.exit(1);
    }
  })();
}
