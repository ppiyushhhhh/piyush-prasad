import { createFileRoute } from "@tanstack/react-router";
import { EMAIL, GITHUB, LINKEDIN, PHONE, SITE_URL } from "@/lib/site";

function escapeVCard(val: string): string {
  return val
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}

function foldLine(line: string): string {
  if (line.length <= 75) return line;
  const parts: string[] = [];
  parts.push(line.slice(0, 75));
  let idx = 75;
  while (idx < line.length) {
    parts.push(` ${line.slice(idx, idx + 74)}`);
    idx += 74;
  }
  return parts.join("\r\n");
}

export const Route = createFileRoute("/api/contact/vcard")({
  server: {
    handlers: {
      GET: async () => {
        const lines = [
          "BEGIN:VCARD",
          "VERSION:3.0",
          "N:Prasad;Piyush;;;",
          `FN:${escapeVCard("Piyush Prasad")}`,
          `TITLE:${escapeVCard("Cloud & DevOps Engineer")}`,
          `EMAIL;TYPE=INTERNET,WORK:${escapeVCard("piyush@piyushprasad.in")}`,
          `EMAIL;TYPE=INTERNET:${escapeVCard(EMAIL)}`,
          `TEL;TYPE=WORK,VOICE:${escapeVCard(PHONE)}`,
          `URL:${escapeVCard(SITE_URL)}`,
          `URL;TYPE=LinkedIn:${escapeVCard(LINKEDIN)}`,
          `URL;TYPE=GitHub:${escapeVCard(GITHUB)}`,
          `ADR;TYPE=WORK:;;${escapeVCard("Navi Mumbai")};${escapeVCard("Maharashtra")};;${escapeVCard("India")}`,
          `NOTE:${escapeVCard("Digital Business Card: https://www.piyushprasad.in/card")}`,
          "END:VCARD",
        ].map(foldLine);

        const body = `${lines.join("\r\n")}\r\n`;

        return new Response(body, {
          status: 200,
          headers: {
            "content-type": "text/vcard; charset=utf-8",
            "content-disposition": 'attachment; filename="Piyush-Prasad.vcf"',
            "cache-control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
