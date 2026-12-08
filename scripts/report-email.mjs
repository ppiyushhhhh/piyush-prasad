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

export function formatIstTimestamp(dateInput) {
  if (!dateInput) return "Unavailable";
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(d.getTime())) return String(dateInput);
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: REPORTING_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(d);
  const get = (type) => parts.find((p) => p.type === type)?.value || "";
  const hour = get("hour") === "24" ? "00" : get("hour");
  return `${get("year")}-${get("month")}-${get("day")} ${hour}:${get("minute")}:${get("second")} IST`;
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

export function renderDailyReportEmail(data, { fallbackDomain = "piyushprasad.in" } = {}) {
  const reportingDate = formatReportingDate(data.generatedAt || new Date());
  const domain = data.domain || fallbackDomain;
  const subject = `Daily website report · ${domain} · ${reportingDate}`;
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

Here are today’s website report details for ${domain}.

Site status: ${siteStatus}
Overall health: ${overallHealthLine}
Response time: ${responseTime}

I’ve attached the one-page report with the audit results and anything that needs your attention.`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin: 0; padding: 20px 16px; background-color: #FFFFFF; color: #1F2937; font-family: Arial, Helvetica, sans-serif; -webkit-font-smoothing: antialiased;">
  <div style="max-width: 560px; width: 100%; text-align: left; font-size: 14px; line-height: 1.55; color: #1F2937;">
    <p style="margin: 0 0 16px 0;">Hi Piyush,</p>
    <p style="margin: 0 0 16px 0;">Here are today’s website report details for ${escapeHtml(domain)}.</p>
    <p style="margin: 0 0 16px 0;">
      <strong>Site status:</strong> ${escapeHtml(siteStatus)}<br />
      <strong>Overall health:</strong> ${escapeHtml(overallHealthLine)}<br />
      <strong>Response time:</strong> ${escapeHtml(responseTime)}
    </p>
    <p style="margin: 0;">I’ve attached the one-page report with the audit results and anything that needs your attention.</p>
  </div>
</body>
</html>`;

  return { subject, html, text, reportingDate, attachmentFilename };
}
