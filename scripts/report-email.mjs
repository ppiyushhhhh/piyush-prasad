const REPORTING_TIMEZONE = "Asia/Kolkata";

export function formatReportingDate(dateInput) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: REPORTING_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

function escapeHtml(input) {
  if (input == null) return "";
  return String(input)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildSummarySentence(data, fallbackDomain) {
  const domain = data.domain || fallbackDomain;
  const score = data.healthScore?.value ?? 0;
  const grade = data.healthScore?.grade || "Unknown";

  if (!data.http?.ok) {
    const statusText = data.http?.status ? `HTTP ${data.http.status}` : "connection failure";
    const rt =
      data.http?.responseTimeMs != null
        ? `${data.http.responseTimeMs} ms`
        : "unavailable response time";
    return `${domain} failed its HTTP check (${statusText}, ${rt}) with an overall health score of ${score}/100 (${grade}).`;
  }

  const rt =
    data.http.responseTimeMs != null
      ? `${data.http.responseTimeMs} ms`
      : "unavailable response time";
  const sslNote =
    data.ssl?.daysRemaining != null
      ? `and valid SSL (${data.ssl.daysRemaining} days left)`
      : `with SSL status ${data.ssl?.label || "unavailable"}`;

  if (!data.lighthouse?.ok) {
    return `${domain} responded with HTTP ${data.http.status} in ${rt} ${sslNote} (health score ${score}/100); Lighthouse metrics were unavailable.`;
  }

  return `${domain} scored ${score}/100 (${grade}) today, responding with HTTP ${data.http.status} in ${rt} ${sslNote}.`;
}

export function renderDailyReportEmail(data, fallbackDomain = "piyushprasad.in") {
  const reportingDate = formatReportingDate(data.generatedAt || new Date());
  const domain = data.domain || fallbackDomain;
  const subject = `Daily website report — ${reportingDate}`;
  const summarySentence = buildSummarySentence(data, domain);

  const lhScores = data.lighthouse?.ok ? data.lighthouse.scores || {} : {};
  const lhMetrics = data.lighthouse?.ok ? data.lighthouse.metrics || {} : {};
  const dnsCount = (data.dns?.a?.length ?? 0) + (data.dns?.aaaa?.length ?? 0);

  const keyMetrics = [
    [
      "Health score",
      `${data.healthScore?.value ?? 0}/100 (${data.healthScore?.grade || "Unavailable"})`,
    ],
    [
      "HTTP status",
      data.http?.ok ? `OK (${data.http.status})` : `Failed (${data.http?.status ?? 0})`,
    ],
    [
      "Response time",
      data.http?.responseTimeMs != null ? `${data.http.responseTimeMs} ms` : "Unavailable",
    ],
    [
      "SSL certificate",
      data.ssl?.label
        ? data.ssl.daysRemaining != null
          ? `${data.ssl.label} (${data.ssl.daysRemaining} days left)`
          : data.ssl.label
        : "Unavailable",
    ],
    ["DNS records", data.dns?.ok ? `${dnsCount} resolved` : "0 resolved"],
    [
      "Performance",
      lhScores.performance != null ? `${lhScores.performance}/100` : "Unavailable",
    ],
    [
      "Accessibility",
      lhScores.accessibility != null ? `${lhScores.accessibility}/100` : "Unavailable",
    ],
    [
      "Best practices",
      lhScores.bestPractices != null ? `${lhScores.bestPractices}/100` : "Unavailable",
    ],
    ["SEO", lhScores.seo != null ? `${lhScores.seo}/100` : "Unavailable"],
  ];

  const vitalsRows = data.lighthouse?.ok
    ? [
        ["First Contentful Paint (FCP)", lhMetrics.fcp ?? "Unavailable"],
        ["Largest Contentful Paint (LCP)", lhMetrics.lcp ?? "Unavailable"],
        ["Total Blocking Time (TBT)", lhMetrics.tbt ?? "Unavailable"],
        ["Cumulative Layout Shift (CLS)", lhMetrics.cls ?? "Unavailable"],
        ["Speed Index", lhMetrics.speedIndex ?? "Unavailable"],
      ]
    : null;

  const assetRows = [
    [
      "/robots.txt",
      data.assets?.robots?.ok
        ? `OK (${data.assets.robots.status})`
        : `Missing (${data.assets?.robots?.status ?? 0})`,
    ],
    [
      "/sitemap.xml",
      data.assets?.sitemap?.ok
        ? `OK (${data.assets.sitemap.status})`
        : `Missing (${data.assets?.sitemap?.status ?? 0})`,
    ],
    [
      "/favicon.ico",
      data.assets?.favicon?.ok
        ? `OK (${data.assets.favicon.status})`
        : `Missing (${data.assets?.favicon?.status ?? 0})`,
    ],
    ["DNS A records", data.dns?.a?.length ? data.dns.a.join(", ") : "None"],
    ["DNS AAAA records", data.dns?.aaaa?.length ? data.dns.aaaa.join(", ") : "None"],
  ];

  const recommendations =
    Array.isArray(data.recommendations) && data.recommendations.length > 0
      ? data.recommendations
      : ["All checks passed — no action required."];

  const textLines = [
    "Daily Website Report",
    `${domain} · ${reportingDate}`,
    "",
    "Summary",
    summarySentence,
    "",
    "Key metrics",
    ...keyMetrics.map(([label, value]) => `- ${label}: ${value}`),
    "",
    "Core web vitals",
    ...(vitalsRows
      ? vitalsRows.map(([label, value]) => `- ${label}: ${value}`)
      : ["- Lighthouse audit data was unavailable for this run."]),
    "",
    "Site assets and DNS",
    ...assetRows.map(([label, value]) => `- ${label}: ${value}`),
    "",
    "Recommendations",
    ...recommendations.map((rec) => `- ${rec}`),
    "",
    `The full 2-page PDF report is attached (${data.git?.commitHash ? `commit ${data.git.commitHash}` : "scheduled check"}).`,
  ];

  const text = textLines.join("\n");

  const renderTableRows = (rows) =>
    rows
      .map(
        ([label, value]) => `
        <tr>
          <td style="padding: 8px 12px 8px 0; border-bottom: 1px solid #E5E7EB; font-size: 14px; line-height: 1.45; color: #374151; text-align: left; vertical-align: top; overflow-wrap: anywhere; word-break: break-word;">${escapeHtml(label)}</td>
          <td style="padding: 8px 0; border-bottom: 1px solid #E5E7EB; font-size: 14px; line-height: 1.45; font-weight: 600; color: #1F2937; text-align: right; vertical-align: top; overflow-wrap: anywhere; word-break: break-word;">${escapeHtml(value)}</td>
        </tr>`,
      )
      .join("");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin: 0; padding: 24px 16px; background-color: #FFFFFF; color: #1F2937; font-family: Arial, Helvetica, sans-serif; -webkit-font-smoothing: antialiased;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #FFFFFF;">
    <tr>
      <td align="left">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 600px; width: 100%; background-color: #FFFFFF;">
          <tr>
            <td style="padding: 0 0 16px 0; border-bottom: 1px solid #E5E7EB; text-align: left;">
              <div style="margin: 0; font-size: 20px; line-height: 1.3; font-weight: 700; color: #111827;">Daily Website Report</div>
              <div style="margin: 4px 0 0 0; font-size: 13px; line-height: 1.4; color: #4B5563;">${escapeHtml(domain)} &middot; ${escapeHtml(reportingDate)}</div>
            </td>
          </tr>

          <tr>
            <td style="padding: 20px 0 18px 0; border-bottom: 1px solid #E5E7EB; text-align: left;">
              <h2 style="margin: 0 0 8px 0; font-size: 15px; line-height: 1.35; font-weight: 700; color: #111827;">Summary</h2>
              <p style="margin: 0; font-size: 14px; line-height: 1.55; color: #1F2937;">${escapeHtml(summarySentence)}</p>
            </td>
          </tr>

          <tr>
            <td style="padding: 20px 0 18px 0; border-bottom: 1px solid #E5E7EB; text-align: left;">
              <h2 style="margin: 0 0 10px 0; font-size: 15px; line-height: 1.35; font-weight: 700; color: #111827;">Key metrics</h2>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width: 100%; border-collapse: collapse;">
                ${renderTableRows(keyMetrics)}
              </table>
            </td>
          </tr>

          <tr>
            <td style="padding: 20px 0 18px 0; border-bottom: 1px solid #E5E7EB; text-align: left;">
              <h2 style="margin: 0 0 10px 0; font-size: 15px; line-height: 1.35; font-weight: 700; color: #111827;">Core web vitals</h2>
              ${
                vitalsRows
                  ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width: 100%; border-collapse: collapse;">${renderTableRows(vitalsRows)}</table>`
                  : `<p style="margin: 0; font-size: 14px; line-height: 1.5; color: #4B5563;">Lighthouse audit data was unavailable for this run.</p>`
              }
            </td>
          </tr>

          <tr>
            <td style="padding: 20px 0 18px 0; border-bottom: 1px solid #E5E7EB; text-align: left;">
              <h2 style="margin: 0 0 10px 0; font-size: 15px; line-height: 1.35; font-weight: 700; color: #111827;">Site assets and DNS</h2>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width: 100%; border-collapse: collapse;">
                ${renderTableRows(assetRows)}
              </table>
            </td>
          </tr>

          <tr>
            <td style="padding: 20px 0 18px 0; border-bottom: 1px solid #E5E7EB; text-align: left;">
              <h2 style="margin: 0 0 8px 0; font-size: 15px; line-height: 1.35; font-weight: 700; color: #111827;">Recommendations</h2>
              <ul style="margin: 0; padding-left: 18px; font-size: 14px; line-height: 1.55; color: #1F2937;">
                ${recommendations
                  .map(
                    (rec) =>
                      `<li style="margin: 0 0 6px 0; overflow-wrap: anywhere; word-break: break-word;">${escapeHtml(rec)}</li>`,
                  )
                  .join("")}
              </ul>
            </td>
          </tr>

          <tr>
            <td style="padding: 16px 0 0 0; text-align: left; font-size: 12px; line-height: 1.5; color: #6B7280;">
              Full 2-page PDF report attached (${escapeHtml(data.git?.commitHash ? `commit ${data.git.commitHash}` : "scheduled check")}).
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return { subject, html, text, reportingDate };
}
