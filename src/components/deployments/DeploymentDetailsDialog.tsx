import { useState } from "react";
import { Check, Copy, ExternalLink } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { PublicDeploymentRecord } from "@/routes/api/public/deployments";
import { DeploymentStatusBadge } from "./DeploymentStatusBadge";

interface DeploymentDetailsDialogProps {
  deployment: PublicDeploymentRecord | null;
  onClose: () => void;
}

export function DeploymentDetailsDialog({ deployment, onClose }: DeploymentDetailsDialogProps) {
  const [copiedSha, setCopiedSha] = useState(false);

  const handleCopySha = async () => {
    if (!deployment?.commitSha) return;
    try {
      await navigator.clipboard.writeText(deployment.commitSha);
      setCopiedSha(true);
      setTimeout(() => setCopiedSha(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <Dialog open={Boolean(deployment)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg max-h-[calc(100dvh-32px)] overflow-y-auto">
        {deployment && (
          <>
            <DialogHeader>
              <div className="flex items-center gap-2 mb-1">
                <DeploymentStatusBadge status={deployment.status} />
                <span className="mono text-xs text-text-muted">{deployment.environment}</span>
              </div>
              <DialogTitle className="text-lg font-bold text-text">
                {deployment.workflowName}
              </DialogTitle>
              <DialogDescription className="text-xs text-text-muted">
                Repository: ppiyushhhhh/piyush-prasad · Branch: {deployment.branch}
              </DialogDescription>
            </DialogHeader>

            <div className="mt-2 space-y-3 text-xs sm:text-sm">
              <div className="grid grid-cols-2 gap-3 rounded-[8px] border border-border bg-surface-muted/60 p-3.5">
                <div>
                  <span className="mono text-[10px] uppercase tracking-wider text-text-muted block">
                    Provider
                  </span>
                  <span className="font-semibold text-text">{deployment.provider}</span>
                </div>
                <div>
                  <span className="mono text-[10px] uppercase tracking-wider text-text-muted block">
                    Duration
                  </span>
                  <span className="font-semibold text-text">
                    {deployment.durationSeconds !== null
                      ? `${deployment.durationSeconds}s`
                      : "Unavailable"}
                  </span>
                </div>
                <div>
                  <span className="mono text-[10px] uppercase tracking-wider text-text-muted block">
                    Deployed At (IST)
                  </span>
                  <span className="font-semibold text-text">
                    {new Intl.DateTimeFormat("en-IN", {
                      timeZone: "Asia/Kolkata",
                      dateStyle: "medium",
                      timeStyle: "short",
                    }).format(new Date(deployment.occurredAt))}
                  </span>
                </div>
                <div>
                  <span className="mono text-[10px] uppercase tracking-wider text-text-muted block">
                    Trigger
                  </span>
                  <span className="font-semibold text-text">
                    {deployment.triggerType ?? "Workflow"}
                  </span>
                </div>
              </div>

              {deployment.commitSha && (
                <div className="flex items-center justify-between gap-2 rounded-[8px] border border-border bg-surface p-3">
                  <div className="min-w-0">
                    <span className="mono text-[10px] uppercase tracking-wider text-text-muted block">
                      Commit SHA
                    </span>
                    <span className="mono text-xs font-semibold text-text break-all">
                      {deployment.commitSha}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopySha}
                    className="mono inline-flex shrink-0 items-center gap-1 rounded-[6px] border border-border bg-surface-muted px-2.5 py-1 text-xs font-medium text-text hover:border-accent hover:text-accent cursor-pointer"
                  >
                    {copiedSha ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-600" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                {deployment.publicUrl && (
                  <a
                    href={deployment.publicUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-[6px] bg-accent px-3.5 py-2 text-xs font-semibold text-white hover:bg-accent-hover transition-colors"
                  >
                    <span>View Public Workflow</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
