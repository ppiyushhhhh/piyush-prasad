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

export function formatResponseTime(responseTimeMs) {
  if (responseTimeMs == null || Number.isNaN(Number(responseTimeMs))) {
    return "Unavailable";
  }
  return `${Number(responseTimeMs)} ms`;
}

export function formatSiteStatus(http) {
  if (!http) return "Unavailable";
  if (http.ok) {
    return http.status != null ? `Online (HTTP ${http.status})` : "Online";
  }
  if (http.status != null && http.status > 0) {
    return `Offline (HTTP ${http.status})`;
  }
  return "Offline (Unreachable)";
}

export function renderDailyReportEmail(
  data,
  { fallbackDomain = "piyushprasad.in", logoSrc = "cid:piyush-logo" } = {},
) {
  const reportingDate = formatReportingDate(data.generatedAt || new Date());
  const domain = data.domain || fallbackDomain;
  const subject = `Daily website report · ${reportingDate}`;
  const attachmentFilename = `website-report-${reportingDate}.pdf`;

  const scoreValue =
    data.healthScore?.value != null ? String(data.healthScore.value) : "Unavailable";
  const healthLabel = data.healthScore?.grade || "Unavailable";
  const overallHealthLine =
    scoreValue === "Unavailable"
      ? `Unavailable (${healthLabel})`
      : `${scoreValue}/100 (${healthLabel})`;
  const siteStatus = formatSiteStatus(data.http);
  const responseTime = formatResponseTime(data.http?.responseTimeMs);

  const text = `Hi Piyush,

Here are your website report details for today.

Site: ${domain}
Overall health: ${overallHealthLine}
Status: ${siteStatus}
Response time: ${responseTime}

The full report is attached.`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin: 0; padding: 20px 16px; background-color: #FFFFFF; color: #1F2937; font-family: Arial, Helvetica, sans-serif; -webkit-font-smoothing: antialiased;">
  <div style="max-width: 560px; width: 100%; text-align: left; font-size: 14px; line-height: 1.55; color: #1F2937;">
    ${
      logoSrc
        ? `<div style="margin: 0 0 18px 0;"><img src="${escapeHtml(logoSrc)}" alt="Piyush Prasad" height="24" style="display: block; border: 0; height: 24px; width: auto;" /></div>`
        : ""
    }
    <p style="margin: 0 0 16px 0;">Hi Piyush,</p>
    <p style="margin: 0 0 16px 0;">Here are your website report details for today.</p>
    <p style="margin: 0 0 16px 0;">
      Site: ${escapeHtml(domain)}<br />
      Overall health: ${escapeHtml(overallHealthLine)}<br />
      Status: ${escapeHtml(siteStatus)}<br />
      Response time: ${escapeHtml(responseTime)}
    </p>
    <p style="margin: 0;">The full report is attached.</p>
  </div>
</body>
</html>`;

  return { subject, html, text, reportingDate, attachmentFilename };
}
