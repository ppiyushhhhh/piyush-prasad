import { createFileRoute } from "@tanstack/react-router";
import { getActiveResume, replaceActiveResume } from "@/lib/resume.service";

export const Route = createFileRoute("/api/resume")({
  server: {
    handlers: {
      GET: async () => {
        try {
          const { buffer, metadata } = await getActiveResume();
          const encodedFilename = encodeURIComponent(metadata.filename || "Piyush_Prasad_Resume.pdf");

          return new Response(new Uint8Array(buffer), {
            status: 200,
            headers: {
              "Content-Type": "application/pdf",
              "Content-Disposition": `inline; filename="${metadata.filename || "Piyush_Prasad_Resume.pdf"}"; filename*=UTF-8''${encodedFilename}`,
              "Cache-Control": "no-cache, no-store, must-revalidate",
              "Pragma": "no-cache",
              "Expires": "0",
              "Accept-Ranges": "bytes",
            },
          });
        } catch (err: any) {
          console.error("[Resume API] Error serving resume:", err?.message);
          return new Response(`Error: ${err?.message || "Failed to load active resume"}`, {
            status: 500,
            headers: { "Content-Type": "text/plain" },
          });
        }
      },

      HEAD: async () => {
        try {
          const { buffer, metadata } = await getActiveResume();
          return new Response(null, {
            status: 200,
            headers: {
              "Content-Type": "application/pdf",
              "Content-Length": String(buffer.length),
              "Content-Disposition": `inline; filename="${metadata.filename || "Piyush_Prasad_Resume.pdf"}"`,
              "Cache-Control": "no-cache, no-store, must-revalidate",
            },
          });
        } catch {
          return new Response(null, { status: 404 });
        }
      },
    },
  },
});
