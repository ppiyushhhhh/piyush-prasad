import fs from "node:fs";
import path from "node:path";
import os from "node:os";

export interface ResumeMetadata {
  filename: string;
  uploadedAt: string;
  sizeBytes: number;
  isCustom: boolean;
  previewUrl: string;
  mimeType: string;
}

export const MAX_RESUME_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB

let resolvedStorageDir: string | null = null;
let inMemoryResume: { buffer: Buffer; metadata: ResumeMetadata } | null = null;

/**
 * Resolves a guaranteed-writable filesystem directory for storing active résumé assets.
 * Serverless platforms (AWS Lambda, Vercel) run code in read-only /var/task directories,
 * so this dynamically verifies writability and falls back to os.tmpdir().
 */
export function getResumeStorageDir(): string {
  if (resolvedStorageDir) return resolvedStorageDir;

  // 1. Explicit override via environment variable
  const customEnvDir = process.env["RESUME_STORAGE_DIR"];
  if (customEnvDir) {
    try {
      const resolved = path.resolve(customEnvDir);
      fs.mkdirSync(resolved, { recursive: true });
      const probe = path.join(resolved, `.probe-${Date.now()}`);
      fs.writeFileSync(probe, "ok");
      fs.unlinkSync(probe);
      resolvedStorageDir = resolved;
      return resolvedStorageDir;
    } catch (err: any) {
      console.warn("[ResumeService] Configured RESUME_STORAGE_DIR is not writable:", err?.message);
    }
  }

  // 2. Local workspace data/resume (ideal for local dev and stateful servers)
  const localDir = path.resolve(process.cwd(), "data", "resume");
  try {
    fs.mkdirSync(localDir, { recursive: true });
    const probe = path.join(localDir, `.probe-${Date.now()}`);
    fs.writeFileSync(probe, "ok");
    fs.unlinkSync(probe);
    resolvedStorageDir = localDir;
    return resolvedStorageDir;
  } catch {
    // Read-only filesystem (e.g. AWS Lambda / Vercel Serverless /var/task)
  }

  // 3. System temp directory (guaranteed writable across AWS Lambda & Vercel)
  const tmpDir = path.join(os.tmpdir(), "piyush-portfolio-resume");
  try {
    fs.mkdirSync(tmpDir, { recursive: true });
    resolvedStorageDir = tmpDir;
    return resolvedStorageDir;
  } catch {
    resolvedStorageDir = os.tmpdir();
    return resolvedStorageDir;
  }
}

export function getActivePdfFilePath(): string {
  const primary = path.join(getResumeStorageDir(), "active-resume.pdf");
  if (fs.existsSync(primary)) return primary;

  const local = path.resolve(process.cwd(), "data", "resume", "active-resume.pdf");
  if (fs.existsSync(local)) return local;

  const tmp = path.join(os.tmpdir(), "piyush-portfolio-resume", "active-resume.pdf");
  if (fs.existsSync(tmp)) return tmp;

  return primary;
}

export function getMetadataFilePath(): string {
  const primary = path.join(getResumeStorageDir(), "resume-metadata.json");
  if (fs.existsSync(primary)) return primary;

  const local = path.resolve(process.cwd(), "data", "resume", "resume-metadata.json");
  if (fs.existsSync(local)) return local;

  const tmp = path.join(os.tmpdir(), "piyush-portfolio-resume", "resume-metadata.json");
  if (fs.existsSync(tmp)) return tmp;

  return primary;
}

export function getDefaultPdfFilePath(): string {
  // 1. Direct workspace public directory (vite dev, local build)
  const defaultPublic = path.resolve(process.cwd(), "public", "resume.pdf");
  if (fs.existsSync(defaultPublic)) return defaultPublic;

  // 2. Nitro / TanStack Start server build output directory
  const nitroPublic = path.resolve(process.cwd(), ".output", "public", "resume.pdf");
  if (fs.existsSync(nitroPublic)) return nitroPublic;

  return defaultPublic;
}

/**
 * Validates that the uploaded buffer is a genuine PDF file.
 */
export function validateResumePdf(
  buffer: Buffer,
  filename: string,
): { valid: boolean; error?: string } {
  if (!buffer || buffer.length === 0) {
    return { valid: false, error: "The uploaded file is empty (0 bytes)." };
  }

  if (buffer.length > MAX_RESUME_SIZE_BYTES) {
    return {
      valid: false,
      error: `File size exceeds the 15MB limit. Selected file size: ${(buffer.length / (1024 * 1024)).toFixed(2)}MB.`,
    };
  }

  const ext = filename.split(".").pop()?.toLowerCase() || "";
  if (ext !== "pdf") {
    return {
      valid: false,
      error: `Unsupported file extension .${ext}. Only PDF documents (.pdf) are permitted.`,
    };
  }

  if (buffer.length < 5) {
    return {
      valid: false,
      error: "Corrupt or truncated file: File header does not match PDF format.",
    };
  }

  // Check magic bytes: Must begin with %PDF- (0x25 0x50 0x44 0x46 0x2D)
  const magic = buffer.subarray(0, 5).toString("ascii");
  if (!magic.startsWith("%PDF")) {
    return {
      valid: false,
      error: "Invalid file content: The file header does not match the PDF standard (%PDF-).",
    };
  }

  return { valid: true };
}

/**
 * Helper to obtain Supabase client for persistence queries if credentials exist.
 */
async function getSupabaseForResume(sessionToken?: string) {
  try {
    const url =
      process.env["SUPABASE_URL"] ||
      process.env["VITE_SUPABASE_URL"] ||
      "https://xseiuzpzzfvtrkmohogn.supabase.co";
    const key =
      process.env["SUPABASE_SERVICE_ROLE_KEY"] ||
      process.env["SUPABASE_PUBLISHABLE_KEY"] ||
      process.env["VITE_SUPABASE_PUBLISHABLE_KEY"];

    if (!url || !key) return null;

    const { createClient } = await import("@supabase/supabase-js");
    return createClient(url, key, {
      global: sessionToken ? { headers: { Authorization: `Bearer ${sessionToken}` } } : undefined,
      auth: { persistSession: false, autoRefreshToken: false },
    });
  } catch {
    return null;
  }
}

/**
 * Returns current résumé metadata.
 * Checks in-memory cache, local writable disk, remote Supabase datastore,
 * and falls back to default public/resume.pdf.
 */
export async function getResumeMetadata(): Promise<ResumeMetadata> {
  // 1. In-memory cache
  if (inMemoryResume?.metadata) {
    return inMemoryResume.metadata;
  }

  // 2. Disk cache (local or temp)
  try {
    const metaFile = getMetadataFilePath();
    const activeFile = getActivePdfFilePath();

    if (fs.existsSync(metaFile) && fs.existsSync(activeFile)) {
      const parsed = JSON.parse(fs.readFileSync(metaFile, "utf8"));
      if (parsed && typeof parsed === "object" && parsed.filename) {
        return {
          filename: parsed.filename,
          uploadedAt: parsed.uploadedAt || new Date().toISOString(),
          sizeBytes: parsed.sizeBytes || fs.statSync(activeFile).size,
          isCustom: true,
          previewUrl: "/api/resume",
          mimeType: "application/pdf",
        };
      }
    }
  } catch (err: any) {
    console.warn("[ResumeService] Warning reading disk metadata:", err?.message);
  }

  // 3. Remote Supabase persistent record (restores state across serverless redeployments / cold starts)
  try {
    const sb = await getSupabaseForResume();
    if (sb) {
      const { data, error } = await (sb as any)
        .from("portfolio_resumes")
        .select("filename, size_bytes, uploaded_at, file_base64")
        .eq("is_active", true)
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (!error && data && data.file_base64) {
        const buffer = Buffer.from(data.file_base64, "base64");
        const metadata: ResumeMetadata = {
          filename: data.filename || "resume.pdf",
          uploadedAt: data.uploaded_at || new Date().toISOString(),
          sizeBytes: data.size_bytes || buffer.length,
          isCustom: true,
          previewUrl: "/api/resume",
          mimeType: "application/pdf",
        };

        // Cache locally for subsequent zero-latency reads
        try {
          const dir = getResumeStorageDir();
          fs.writeFileSync(path.join(dir, "active-resume.pdf"), buffer);
          fs.writeFileSync(
            path.join(dir, "resume-metadata.json"),
            JSON.stringify(metadata, null, 2),
            "utf8",
          );
        } catch {}

        inMemoryResume = { buffer, metadata };
        return metadata;
      }
    }
  } catch {
    // Graceful fallback if database table not yet populated or offline
  }

  // 4. Default public/resume.pdf fallback
  const defaultFile = getDefaultPdfFilePath();
  let defaultSize = 0;
  let defaultMtime = new Date().toISOString();

  try {
    if (fs.existsSync(defaultFile)) {
      const stat = fs.statSync(defaultFile);
      defaultSize = stat.size;
      defaultMtime = stat.mtime.toISOString();
    }
  } catch {
    // ignore
  }

  return {
    filename: "resume.pdf",
    uploadedAt: defaultMtime,
    sizeBytes: defaultSize,
    isCustom: false,
    previewUrl: "/api/resume",
    mimeType: "application/pdf",
  };
}

/**
 * Retrieves the active PDF file buffer and associated metadata.
 */
export async function getActiveResume(): Promise<{ buffer: Buffer; metadata: ResumeMetadata }> {
  // 1. In-memory cache
  if (inMemoryResume) {
    return inMemoryResume;
  }

  // 2. Local disk file (data/resume or temp directory)
  const activeFile = getActivePdfFilePath();
  if (fs.existsSync(activeFile)) {
    try {
      const buffer = fs.readFileSync(activeFile);
      const metadata = await getResumeMetadata();
      inMemoryResume = { buffer, metadata };
      return inMemoryResume;
    } catch (err: any) {
      console.warn("[ResumeService] Error reading active file from disk, falling back:", err?.message);
    }
  }

  // 3. Remote Supabase persistent record
  try {
    const sb = await getSupabaseForResume();
    if (sb) {
      const { data, error } = await (sb as any)
        .from("portfolio_resumes")
        .select("filename, size_bytes, uploaded_at, file_base64")
        .eq("is_active", true)
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (!error && data && data.file_base64) {
        const buffer = Buffer.from(data.file_base64, "base64");
        const metadata: ResumeMetadata = {
          filename: data.filename || "resume.pdf",
          uploadedAt: data.uploaded_at || new Date().toISOString(),
          sizeBytes: data.size_bytes || buffer.length,
          isCustom: true,
          previewUrl: "/api/resume",
          mimeType: "application/pdf",
        };

        try {
          const dir = getResumeStorageDir();
          fs.writeFileSync(path.join(dir, "active-resume.pdf"), buffer);
          fs.writeFileSync(
            path.join(dir, "resume-metadata.json"),
            JSON.stringify(metadata, null, 2),
            "utf8",
          );
        } catch {}

        inMemoryResume = { buffer, metadata };
        return inMemoryResume;
      }
    }
  } catch {
    // Graceful fallback
  }

  // 4. Default public/resume.pdf fallback
  const defaultFile = getDefaultPdfFilePath();
  if (fs.existsSync(defaultFile)) {
    const buffer = fs.readFileSync(defaultFile);
    const metadata = await getResumeMetadata();
    return { buffer, metadata };
  }

  throw new Error("Active résumé file not found on server.");
}

/**
 * Replaces the active résumé with a newly uploaded PDF.
 * Validates before any disk or database modification to ensure previous résumé stays intact on failure.
 */
export async function replaceActiveResume(
  fileBuffer: Buffer,
  originalFilename: string,
  sessionToken?: string,
): Promise<ResumeMetadata> {
  // 1. Strict validation
  const validation = validateResumePdf(fileBuffer, originalFilename);
  if (!validation.valid) {
    throw new Error(validation.error || "File validation failed.");
  }

  const cleanFilename = originalFilename.trim().replace(/[\r\n\t]/g, "") || "resume.pdf";
  const metadata: ResumeMetadata = {
    filename: cleanFilename,
    uploadedAt: new Date().toISOString(),
    sizeBytes: fileBuffer.length,
    isCustom: true,
    previewUrl: "/api/resume",
    mimeType: "application/pdf",
  };

  // 2. Save locally in writable directory
  const dir = getResumeStorageDir();
  const tempFile = path.join(
    dir,
    `upload-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.tmp.pdf`,
  );
  const activeFile = path.join(dir, "active-resume.pdf");
  const metaFile = path.join(dir, "resume-metadata.json");

  try {
    fs.writeFileSync(tempFile, fileBuffer);
    fs.renameSync(tempFile, activeFile);
    fs.writeFileSync(metaFile, JSON.stringify(metadata, null, 2), "utf8");
  } catch (err: any) {
    try {
      if (fs.existsSync(tempFile)) fs.unlinkSync(tempFile);
    } catch {}
    throw new Error(`Failed to activate new résumé: ${err?.message || "Storage write error"}`);
  }

  // 3. Update in-memory cache immediately
  inMemoryResume = { buffer: fileBuffer, metadata };

  // 4. Persist to Supabase if database table exists
  try {
    const sb = await getSupabaseForResume(sessionToken);
    if (sb) {
      await (sb as any)
        .from("portfolio_resumes")
        .update({ is_active: false })
        .eq("is_active", true);

      await (sb as any).from("portfolio_resumes").insert({
        filename: cleanFilename,
        file_base64: fileBuffer.toString("base64"),
        size_bytes: fileBuffer.length,
        mime_type: "application/pdf",
        is_active: true,
        uploaded_at: metadata.uploadedAt,
      });
    }
  } catch (sbErr: any) {
    console.warn(
      "[ResumeService] Note: Remote database backup sync skipped or pending migration:",
      sbErr?.message,
    );
  }

  return metadata;
}
