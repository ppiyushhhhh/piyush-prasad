import fs from "node:fs";
import { createFileRoute } from "@tanstack/react-router";
import { getActiveResume, getDefaultPdfFilePath } from "@/lib/resume.service";

const RESUME_FETCH_TIMEOUT_MS = 8000;

async function getActiveResumeWithTimeout() {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const timeoutPromise = new Promise<never>((_, reject) => {
      timer = setTimeout(
        () => reject(new Error("Resume storage lookup timed out")),
        RESUME_FETCH_TIMEOUT_MS,
      );
    });
    return await Promise.race([getActiveResume(), timeoutPromise]);
  } catch (err) {
    // Fall back cleanly to bundled local resume.pdf if remote storage times out or fails
    const defaultPath = getDefaultPdfFilePath();
    if (fs.existsSync(defaultPath)) {
      const buffer = fs.readFileSync(defaultPath);
      return {
        buffer,
        metadata: {
          filename: "Piyush_Prasad_Resume.pdf",
          uploadedAt: new Date().toISOString(),
          sizeBytes: buffer.length,
          isCustom: false,
          previewUrl: "/api/resume",
          mimeType: "application/pdf",
        },
      };
    }
    throw err;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export const Route = createFileRoute("/api/resume")({
  server: {
    handlers: {
      GET: async () => {
        try {
          const { buffer, metadata } = await getActiveResumeWithTimeout();
          const encodedFilename = encodeURIComponent(
            metadata.filename || "Piyush_Prasad_Resume.pdf",
          );

          return new Response(new Uint8Array(buffer), {
            status: 200,
            headers: {
              "Content-Type": "application/pdf",
              "Content-Disposition": `inline; filename="${metadata.filename || "Piyush_Prasad_Resume.pdf"}"; filename*=UTF-8''${encodedFilename}`,
              "Cache-Control": "no-cache, no-store, must-revalidate",
              Pragma: "no-cache",
              Expires: "0",
              "Accept-Ranges": "bytes",
            },
          });
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : "Failed to load active resume";
          console.error("[Resume API] Error serving resume:", msg);
          return new Response(`Error: ${msg}`, {
            status: 500,
            headers: { "Content-Type": "text/plain" },
          });
        }
      },

      HEAD: async () => {
        try {
          const { buffer, metadata } = await getActiveResumeWithTimeout();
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
