import fs from "node:fs";
import path from "node:path";

export interface ResumeMetadata {
  filename: string;
  uploadedAt: string;
  sizeBytes: number;
  isCustom: boolean;
  previewUrl: string;
  mimeType: string;
}

export const MAX_RESUME_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB

export function getResumeStorageDir(): string {
  const dir = path.resolve(process.cwd(), "data", "resume");
  if (!fs.existsSync(dir)) {
    try {
      fs.mkdirSync(dir, { recursive: true });
    } catch {
      // Ignored if read-only or already exists
    }
  }
  return dir;
}

export function getActivePdfFilePath(): string {
  return path.join(getResumeStorageDir(), "active-resume.pdf");
}

export function getMetadataFilePath(): string {
  return path.join(getResumeStorageDir(), "resume-metadata.json");
}

export function getDefaultPdfFilePath(): string {
  return path.resolve(process.cwd(), "public", "resume.pdf");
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
 * Returns current résumé metadata without reading the whole PDF buffer.
 */
export function getResumeMetadata(): ResumeMetadata {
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
    console.warn("[ResumeService] Warning reading custom metadata:", err?.message);
  }

  // Fallback to default public/resume.pdf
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
export function getActiveResume(): { buffer: Buffer; metadata: ResumeMetadata } {
  const activeFile = getActivePdfFilePath();

  if (fs.existsSync(activeFile)) {
    try {
      const buffer = fs.readFileSync(activeFile);
      const metadata = getResumeMetadata();
      return { buffer, metadata };
    } catch (err: any) {
      console.warn("[ResumeService] Error reading active custom resume, falling back to default:", err?.message);
    }
  }

  const defaultFile = getDefaultPdfFilePath();
  if (!fs.existsSync(defaultFile)) {
    throw new Error("Active résumé file not found on server.");
  }

  const buffer = fs.readFileSync(defaultFile);
  const metadata = getResumeMetadata();
  return { buffer, metadata };
}

/**
 * Replaces the active résumé with a newly uploaded PDF.
 * Validates before any disk modification to ensure previous résumé stays intact on failure.
 */
export function replaceActiveResume(
  fileBuffer: Buffer,
  originalFilename: string,
): ResumeMetadata {
  // 1. Strict validation
  const validation = validateResumePdf(fileBuffer, originalFilename);
  if (!validation.valid) {
    throw new Error(validation.error || "File validation failed.");
  }

  const dir = getResumeStorageDir();
  const activeFile = getActivePdfFilePath();
  const metaFile = getMetadataFilePath();
  const tempFile = path.join(dir, `upload-${Date.now()}.tmp.pdf`);

  try {
    // 2. Atomic write to temporary file first
    fs.writeFileSync(tempFile, fileBuffer);

    // 3. Promote temp file to active-resume.pdf
    fs.renameSync(tempFile, activeFile);

    // 4. Save metadata
    const cleanFilename = originalFilename.trim().replace(/[\r\n\t]/g, "");
    const metadata: ResumeMetadata = {
      filename: cleanFilename,
      uploadedAt: new Date().toISOString(),
      sizeBytes: fileBuffer.length,
      isCustom: true,
      previewUrl: "/api/resume",
      mimeType: "application/pdf",
    };

    fs.writeFileSync(metaFile, JSON.stringify(metadata, null, 2), "utf8");

    return metadata;
  } catch (err: any) {
    // Clean up temporary file if leftover
    try {
      if (fs.existsSync(tempFile)) fs.unlinkSync(tempFile);
    } catch {
      // ignore
    }
    throw new Error(`Failed to activate new résumé: ${err?.message || "Storage write error"}`);
  }
}
