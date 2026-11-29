import { useState, useEffect, useRef } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  FileText,
  Upload,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Calendar,
  HardDrive,
  RefreshCw,
  FileCheck,
  ShieldCheck,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import {
  getActiveResumeStatus,
  uploadReplacementResume,
} from "@/lib/resume-admin.functions";
import type { ResumeMetadata } from "@/lib/resume.service";
import {
  PageHeader,
  Panel,
  TelemetryMatrix,
  TelemetryCell,
  StatusTag,
} from "@/components/dashboard/primitives";

export const Route = createFileRoute("/dashboard/resume")({
  head: () => ({
    meta: [
      { title: "Résumé Management — PP · OPS Monitoring" },
      { name: "description", content: "Administrative controls for portfolio résumé document and visitor distribution." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: DashboardResumePage,
});

function formatFileSize(bytes: number): string {
  if (bytes <= 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "kB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

function formatDate(isoString: string): string {
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;
    return d.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return isoString;
  }
}

function DashboardResumePage() {
  const fetchStatus = useServerFn(getActiveResumeStatus);
  const uploadResumeFn = useServerFn(uploadReplacementResume);

  const [metadata, setMetadata] = useState<ResumeMetadata | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load status on mount
  useEffect(() => {
    loadStatus();
  }, []);

  async function loadStatus() {
    try {
      setIsLoading(true);
      const data = await fetchStatus();
      setMetadata(data);
    } catch (err: any) {
      console.error("Failed to load resume status:", err);
      toast.error(`Failed to load résumé status: ${err?.message || "Unknown error"}`);
    } finally {
      setIsLoading(false);
    }
  }

  function handleFileSelect(file: File) {
    setUploadError(null);
    setUploadSuccess(null);

    // Initial client validation hint
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setUploadError("Please select a PDF document (.pdf). Other formats are not allowed.");
      setSelectedFile(null);
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setUploadError(`File exceeds the 15MB limit (${(file.size / (1024 * 1024)).toFixed(1)}MB).`);
      setSelectedFile(null);
      return;
    }

    setSelectedFile(file);
  }

  async function handleUpload() {
    if (!selectedFile) return;

    try {
      setIsUploading(true);
      setUploadError(null);
      setUploadSuccess(null);

      // Get current auth session token
      const {
        data: { session },
      } = await supabase.auth.getSession();

      const sessionToken = session?.access_token;
      if (!sessionToken) {
        throw new Error("You must be logged in as an administrator to replace the résumé.");
      }

      // Read file as Base64
      const base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === "string") {
            resolve(reader.result);
          } else {
            reject(new Error("Failed to read file as base64 string"));
          }
        };
        reader.onerror = () => reject(new Error("FileReader failed to read the selected file"));
        reader.readAsDataURL(selectedFile);
      });

      // Call server mutation
      const res = await uploadResumeFn({
        data: {
          base64Data,
          filename: selectedFile.name,
          sessionToken,
        },
      });

      if (res.success && res.metadata) {
        setMetadata(res.metadata);
        setSelectedFile(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
        setUploadSuccess(
          `Success: "${res.metadata.filename}" has been verified, stored persistently, and activated across the portfolio!`,
        );
        toast.success("Résumé replaced successfully! Live visitors now see the new PDF.");
      }
    } catch (err: any) {
      const msg = err?.message || "Failed to upload and replace résumé.";
      setUploadError(`Upload failed: ${msg}. The previous résumé remains active and accessible.`);
      toast.error(msg);
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <PageHeader
        title="Résumé Management"
        subtitle="Manage the active portfolio résumé, upload replacements with server validation, and inspect live distribution."
        badge="Document Vault"
      />

      {/* Active Résumé Readout Panel */}
      <Panel
        title="Active Portfolio Résumé"
        tag="DISTRIBUTION"
        action={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadStatus}
              disabled={isLoading}
              className="mono inline-flex items-center gap-1.5 border border-border bg-surface px-3 py-1.5 text-xs sm:text-sm font-semibold text-text hover:border-accent hover:text-accent shadow-2xs cursor-pointer transition-all"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin text-accent" : ""}`} />
              <span>SYNC</span>
            </button>
            <a
              href="/api/resume"
              target="_blank"
              rel="noreferrer"
              className="mono inline-flex items-center gap-1.5 border border-accent bg-accent px-3.5 py-1.5 text-xs sm:text-sm font-semibold tracking-wider text-text-on-accent transition-all hover:bg-accent-hover shadow-xs cursor-pointer"
            >
              <span>PREVIEW RÉSUMÉ</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        }
      >
        <div className="space-y-6">
          <TelemetryMatrix columns={4}>
            <TelemetryCell
              index={1}
              label="ACTIVE FILENAME"
              value={metadata?.filename ?? "resume.pdf"}
              hint={metadata?.isCustom ? "Custom uploaded replacement" : "Default system asset"}
              accent="cobalt"
            />
            <TelemetryCell
              index={2}
              label="LAST UPLOADED"
              value={metadata ? formatDate(metadata.uploadedAt) : "—"}
              hint="Server activation timestamp"
              status="neutral"
            />
            <TelemetryCell
              index={3}
              label="FILE SIZE"
              value={metadata ? formatFileSize(metadata.sizeBytes) : "—"}
              hint="MIME: application/pdf"
              status="optimal"
            />
            <TelemetryCell
              index={4}
              label="SERVING MODE"
              value="INLINE PDF"
              hint="HTTP Header: Content-Disposition inline"
              status="optimal"
            />
          </TelemetryMatrix>

          {/* Quick Details Banner */}
          <div className="flex flex-wrap items-center justify-between gap-3 border border-border bg-surface-muted/60 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center border border-border bg-surface text-accent">
                <FileCheck className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-text">
                  Live Public Destination: <code className="mono text-accent">/api/resume</code>
                </div>
                <div className="text-xs sm:text-sm text-text-muted mt-0.5">
                  Both the homepage hero button and top navigation link serve this file inline to visitors.
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <StatusTag status={metadata?.isCustom ? "cobalt" : "optimal"}>
                {metadata?.isCustom ? "CUSTOM REPLACEMENT" : "SYSTEM DEFAULT"}
              </StatusTag>
            </div>
          </div>
        </div>
      </Panel>

      {/* Upload & Replacement Section */}
      <Panel
        title="Select & Replace Résumé"
        tag="MAINTENANCE"
      >
        <div className="max-w-3xl space-y-6">
          <p className="text-sm sm:text-base text-text-muted leading-relaxed measure-readable">
            Select a new PDF from your computer to replace the current active portfolio résumé.
            The server automatically verifies PDF header magic bytes (<code className="mono text-accent">%PDF-</code>), size limits (max 15MB), and administrative authorization before promoting the file.
            If validation or upload fails, the existing résumé stays active without interruption.
          </p>

          {/* Drag & Drop Upload Zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              const file = e.dataTransfer.files?.[0];
              if (file) handleFileSelect(file);
            }}
            className={`border-2 border-dashed p-8 text-center transition-all ${
              isDragging
                ? "border-accent bg-accent/5"
                : "border-border bg-surface hover:border-accent/60"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,application/pdf"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileSelect(file);
              }}
            />

            <div className="mx-auto flex h-12 w-12 items-center justify-center border border-border bg-surface-muted text-accent mb-4">
              <Upload className="h-6 w-6" />
            </div>

            <div className="space-y-1.5">
              <p className="text-sm sm:text-base font-semibold text-text">
                Drag and drop your new PDF here, or{" "}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-accent underline hover:text-accent-hover font-semibold cursor-pointer"
                >
                  browse from computer
                </button>
              </p>
              <p className="mono text-xs text-text-muted">
                Accepts genuine PDF files up to 15MB
              </p>
            </div>

            {/* Selected File Card */}
            {selectedFile && (
              <div className="mt-5 inline-flex items-center gap-3 border border-border bg-surface-muted px-4 py-2 text-left shadow-2xs">
                <FileText className="h-4 w-4 text-accent shrink-0" />
                <div>
                  <div className="text-sm font-semibold text-text truncate max-w-xs sm:max-w-md">
                    {selectedFile.name}
                  </div>
                  <div className="mono text-xs text-text-muted">
                    {formatFileSize(selectedFile.size)} • application/pdf
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFile(null);
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }}
                  className="ml-2 text-text-muted hover:text-danger cursor-pointer"
                  title="Remove selected file"
                  aria-label="Remove selected file"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          {/* Feedback messages */}
          {uploadError && (
            <div className="flex items-start gap-3 border border-rose-200 bg-rose-50 p-4 text-rose-800">
              <AlertCircle className="h-5 w-5 shrink-0 mt-0.5 text-rose-600" />
              <div className="text-sm leading-relaxed font-medium">
                {uploadError}
              </div>
            </div>
          )}

          {uploadSuccess && (
            <div className="flex items-start gap-3 border border-emerald-200 bg-emerald-50 p-4 text-emerald-800">
              <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5 text-emerald-600" />
              <div className="text-sm leading-relaxed font-medium">
                {uploadSuccess}
              </div>
            </div>
          )}

          {/* Action Button */}
          <div className="flex items-center gap-4 pt-2">
            <button
              type="button"
              disabled={!selectedFile || isUploading}
              onClick={handleUpload}
              className={`mono inline-flex items-center gap-2 px-6 py-3.5 text-sm sm:text-base font-bold tracking-wider text-text-on-accent uppercase transition-all shadow-xs ${
                !selectedFile || isUploading
                  ? "bg-text-muted/40 cursor-not-allowed opacity-60"
                  : "bg-accent hover:bg-accent-hover cursor-pointer active:scale-[0.98]"
              }`}
            >
              {isUploading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>VALIDATING &amp; REPLACING…</span>
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" />
                  <span>REPLACE CURRENT RÉSUMÉ</span>
                </>
              )}
            </button>

            {selectedFile && !isUploading && (
              <button
                type="button"
                onClick={() => {
                  setSelectedFile(null);
                  if (fileInputRef.current) fileInputRef.current.value = "";
                  setUploadError(null);
                }}
                className="mono text-xs text-text-muted hover:text-text cursor-pointer underline"
              >
                Cancel
              </button>
            )}
          </div>
        </div>
      </Panel>
    </div>
  );
}
