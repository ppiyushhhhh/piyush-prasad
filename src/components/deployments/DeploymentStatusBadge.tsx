import { CheckCircle2, XCircle, Loader2, Clock, Ban, SkipForward, HelpCircle } from "lucide-react";
import type { NormalizedDeploymentStatus } from "@/routes/api/public/deployments";

const STATUS_CONFIG: Record<
  NormalizedDeploymentStatus,
  { label: string; classes: string; Icon: typeof CheckCircle2; spin?: boolean }
> = {
  Success: {
    label: "Success",
    classes:
      "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300",
    Icon: CheckCircle2,
  },
  Failed: {
    label: "Failed",
    classes:
      "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300",
    Icon: XCircle,
  },
  Running: {
    label: "Running",
    classes:
      "border-blue-200 bg-blue-50 text-accent dark:border-blue-800 dark:bg-blue-950/40 dark:text-blue-300",
    Icon: Loader2,
    spin: true,
  },
  Queued: {
    label: "Queued",
    classes:
      "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300",
    Icon: Clock,
  },
  Cancelled: {
    label: "Cancelled",
    classes: "border-border bg-surface-muted text-text-muted",
    Icon: Ban,
  },
  Skipped: {
    label: "Skipped",
    classes: "border-border bg-surface-muted text-text-muted",
    Icon: SkipForward,
  },
  Unknown: {
    label: "Unknown",
    classes: "border-border bg-surface-muted text-text-muted",
    Icon: HelpCircle,
  },
};

export function DeploymentStatusBadge({ status }: { status: NormalizedDeploymentStatus }) {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.Unknown;
  const Icon = cfg.Icon;
  return (
    <span
      className={`mono inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${cfg.classes}`}
    >
      <Icon className={`h-3 w-3 shrink-0 ${cfg.spin ? "animate-spin" : ""}`} aria-hidden="true" />
      <span>{cfg.label}</span>
    </span>
  );
}
