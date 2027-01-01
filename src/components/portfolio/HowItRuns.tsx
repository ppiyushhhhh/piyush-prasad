import { useCallback, useEffect, useRef, useState } from "react";
import { TECH_LOGO_REGISTRY } from "@/lib/tech-logo-registry";

/**
 * "How it runs": Production architecture workflow diagram with distinct colored connectors,
 * container image deployment progression, continuous timeline advancement, and running EC2 host demonstration.
 *
 * Logical Data & Deployment Flows:
 * 1. Developer → GitHub → GitHub Actions → Trivy security scan. (Builds Container image artifact)
 * 2. GitHub Actions → Terraform → AWS VPC, subnet, Security Group, IAM role, and EC2 host preparation.
 * 3. GitHub Actions → Ansible over SSH (port 22) → Deploys container image along wire into Docker Compose.
 * 4. Users → HTTPS port 443 → Nginx → App → Database. (Container running live on ubuntu-app-01)
 */

export const HOW_IT_RUNS_TIMING = {
  phase0DurationMs: 4500, // Code & Security Scan: Build image & scan CVEs
  phase1DurationMs: 4500, // AWS Provisioning: Terraform provisions VPC, SG, and prepares EC2
  phase2DurationMs: 6500, // Deployment via SSH: Container travels along wire into Docker Compose (~4.8s travel)
  phase3DurationMs: 7000, // Traffic, Telemetry & Alerts: Running state held long enough to read
} as const;

export const PHASE_STATUSES = [
  "Building container image",
  "Preparing EC2 host",
  "Deploying to ubuntu-app-01",
  "Running in Docker Compose",
] as const;

// ---------------------------------------------------------------------------
// Analytical Deployment Route Coordinates (GitHub Actions -> Ansible -> EC2 -> Docker Compose)
// ---------------------------------------------------------------------------
function getDeployCoords(progress: number): { x: number; y: number } {
  const p = Math.max(0, Math.min(1, progress));
  const dist = p * 743;
  if (dist <= 16) {
    return { x: 560, y: 96 + dist };
  }
  if (dist <= 361) {
    return { x: 560 - (dist - 16), y: 112 };
  }
  if (dist <= 399) {
    return { x: 215, y: 112 + (dist - 361) };
  }
  if (dist <= 455) {
    return { x: 215, y: 150 + (dist - 399) };
  }
  if (dist <= 519) {
    return { x: 215, y: 206 + (dist - 455) };
  }
  if (dist <= 601) {
    return { x: 215, y: 270 + (dist - 519) };
  }
  return { x: 215 + (dist - 601), y: 352 };
}

// ---------------------------------------------------------------------------
// Desktop Topology Data (1040 x 820 Canvas with zero overlaps)
// ---------------------------------------------------------------------------
type Node = {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  name: string;
  sub: string;
  logo?: string;
  fb: string;
  step: number;
  tip: string;
};

const NODES: Node[] = [
  // Tier 1: CI/CD Pipeline (y: 24)
  {
    id: "dev",
    x: 30,
    y: 24,
    w: 180,
    h: 56,
    name: "Developer",
    sub: "git push feature/infra",
    fb: "DEV",
    step: 0,
    tip: "Developer writes code and pushes commits to GitHub",
  },
  {
    id: "gh",
    x: 270,
    y: 24,
    w: 180,
    h: 56,
    name: "GitHub",
    sub: "repository · PR branch",
    logo: "github",
    fb: "GH",
    step: 0,
    tip: "Source repository and pull request automation",
  },
  {
    id: "ci",
    x: 520,
    y: 24,
    w: 220,
    h: 56,
    name: "GitHub Actions",
    sub: "CI/CD workflow runner",
    logo: "githubactions",
    fb: "CI",
    step: 0,
    tip: "Orchestrates automated build, scan, provisioning, and deployment stages",
  },
  {
    id: "trivy",
    x: 820,
    y: 24,
    w: 190,
    h: 56,
    name: "Trivy",
    sub: "security & CVE scan",
    logo: "trivy",
    fb: "TR",
    step: 0,
    tip: "Scans repository dependencies and container images for vulnerabilities",
  },

  // Tier 2: Infrastructure Provisioning & Deployment Automation (y: 150)
  {
    id: "ans",
    x: 120,
    y: 150,
    w: 190,
    h: 56,
    name: "Ansible",
    sub: "SSH deploy · playbook",
    logo: "ansible",
    fb: "AN",
    step: 2,
    tip: "Configures the Ubuntu EC2 host via SSH and deploys the container stack",
  },
  {
    id: "tf",
    x: 450,
    y: 150,
    w: 200,
    h: 56,
    name: "Terraform",
    sub: "IaC AWS provisioner",
    logo: "terraform",
    fb: "TF",
    step: 1,
    tip: "Provisions VPC, subnets, Security Groups, IAM role, and EC2",
  },
  {
    id: "aws_infra",
    x: 730,
    y: 150,
    w: 280,
    h: 56,
    name: "AWS VPC, Subnet & IAM",
    sub: "isolated network · EC2 role",
    logo: "aws-vpc",
    fb: "AWS",
    step: 1,
    tip: "Isolated VPC network, security firewall, and IAM instance role",
  },

  // Tier 4: External Users & Cloud Destinations (y: 730)
  {
    id: "users",
    x: 30,
    y: 730,
    w: 180,
    h: 56,
    name: "Users",
    sub: "browser clients · HTTPS",
    fb: "WEB",
    step: 3,
    tip: "Visitors access the web application securely over HTTPS (port 443)",
  },
  {
    id: "s3",
    x: 260,
    y: 730,
    w: 200,
    h: 56,
    name: "Amazon S3",
    sub: "encrypted PDF archive",
    logo: "aws-s3",
    fb: "S3",
    step: 3,
    tip: "Amazon S3 bucket stores encrypted daily compliance and audit PDF reports",
  },
  {
    id: "cw",
    x: 520,
    y: 730,
    w: 240,
    h: 56,
    name: "Amazon CloudWatch",
    sub: "host logs & metrics",
    logo: "aws-cloudwatch",
    fb: "CW",
    step: 3,
    tip: "CloudWatch captures EC2 system metrics and operational host logs",
  },
  {
    id: "mail",
    x: 800,
    y: 730,
    w: 210,
    h: 56,
    name: "Email Alerts",
    sub: "hello@piyushprasad.in",
    logo: "mail",
    fb: "@",
    step: 3,
    tip: "Automated PDF reports and workflow alerts dispatched to hello@piyushprasad.in",
  },
];

export type Edge = {
  n: number;
  step: number;
  d: string;
  len: number;
  bx: number;
  by: number;
  tip: string;
  label: { x: number; y: number; t: string; w: number };
};

export const EDGES: Edge[] = [
  // -------------------------------------------------------------------------
  // Phase 1: Code & Security Scan
  // -------------------------------------------------------------------------
  {
    n: 1,
    step: 0,
    d: "M 210 52 H 270",
    len: 60,
    bx: 240,
    by: 52,
    tip: "Developer pushes code commits to GitHub repository",
    label: { x: 240, y: 26, t: "git push", w: 68 },
  },
  {
    n: 2,
    step: 0,
    d: "M 450 52 H 520",
    len: 70,
    bx: 485,
    by: 52,
    tip: "Push / PR webhook triggers GitHub Actions CI/CD workflow",
    label: { x: 485, y: 26, t: "trigger CI", w: 80 },
  },
  {
    n: 3,
    step: 0,
    d: "M 740 52 H 820",
    len: 80,
    bx: 780,
    by: 52,
    tip: "GitHub Actions executes Trivy security and vulnerability scan",
    label: { x: 780, y: 26, t: "security scan", w: 96 },
  },

  // -------------------------------------------------------------------------
  // Phase 2: AWS Provisioning
  // -------------------------------------------------------------------------
  {
    n: 4,
    step: 1,
    d: "M 620 80 V 150",
    len: 70,
    bx: 620,
    by: 115,
    tip: "GitHub Actions executes Terraform plan and apply",
    label: { x: 686, y: 115, t: "plan & apply", w: 90 },
  },
  {
    n: 5,
    step: 1,
    d: "M 650 178 H 730",
    len: 80,
    bx: 690,
    by: 178,
    tip: "Terraform provisions AWS VPC, Subnet, and IAM instance role",
    label: { x: 690, y: 146, t: "provision & attach", w: 130 },
  },
  {
    n: 6,
    step: 1,
    d: "M 550 206 V 270",
    len: 64,
    bx: 550,
    by: 238,
    tip: "Terraform provisions ubuntu-app-01 EC2 host and attaches Security Group",
    label: { x: 642, y: 238, t: "provisions EC2 & SG", w: 138 },
  },

  // -------------------------------------------------------------------------
  // Phase 3: Application Deployment
  // -------------------------------------------------------------------------
  {
    n: 7,
    step: 2,
    d: "M 560 80 V 104 Q 560 112 552 112 H 223 Q 215 112 215 120 V 150",
    len: 415,
    bx: 430,
    by: 112,
    tip: "GitHub Actions triggers Ansible deployment playbook",
    label: { x: 330, y: 112, t: "trigger deploy", w: 104 },
  },
  {
    n: 8,
    step: 2,
    d: "M 215 206 V 270",
    len: 64,
    bx: 215,
    by: 238,
    tip: "Ansible configures ubuntu-app-01 via SSH (port 22) and deploys containers",
    label: { x: 280, y: 238, t: "SSH port 22", w: 86 },
  },

  // -------------------------------------------------------------------------
  // Phase 4: Traffic, Telemetry & Alerts
  // -------------------------------------------------------------------------
  {
    n: 9,
    step: 3,
    d: "M 120 730 V 703 Q 120 695 112 695 H 50 Q 42 695 42 687 V 408 Q 42 400 50 400 H 70",
    len: 442,
    bx: 120,
    by: 715,
    tip: "Users connect securely over HTTPS via Security Group port 443 into Nginx",
    label: { x: 82, y: 682, t: "HTTPS 443", w: 76 },
  },
  {
    n: 10,
    step: 3,
    d: "M 235 400 H 275",
    len: 40,
    bx: 255,
    by: 400,
    tip: "Nginx terminates TLS and reverse proxies HTTP requests to the App",
    label: { x: 255, y: 372, t: "proxy", w: 52 },
  },
  {
    n: 11,
    step: 3,
    d: "M 440 400 H 480",
    len: 40,
    bx: 460,
    by: 400,
    tip: "App handles business logic and queries database collections",
    label: { x: 460, y: 372, t: "queries", w: 62 },
  },
  {
    n: 12,
    step: 3,
    d: "M 235 530 H 275",
    len: 40,
    bx: 255,
    by: 530,
    tip: "Node Exporter exposes host kernel telemetry scraped by Prometheus on port 9100",
    label: { x: 255, y: 502, t: "scrape :9100", w: 92 },
  },
  {
    n: 13,
    step: 3,
    d: "M 440 530 H 480",
    len: 40,
    bx: 460,
    by: 530,
    tip: "Prometheus metrics feed visual dashboards in Grafana on port 3001",
    label: { x: 460, y: 502, t: "dashboards", w: 82 },
  },
  {
    n: 14,
    step: 3,
    d: "M 915 454 V 500",
    len: 46,
    bx: 915,
    by: 477,
    tip: "Isolated host crontab executes daily compliance and security report script",
    label: { x: 962, y: 477, t: "triggers", w: 62 },
  },
  {
    n: 15,
    step: 3,
    d: "M 845 554 V 678 Q 845 686 837 686 H 368 Q 360 686 360 694 V 730",
    len: 736,
    bx: 360,
    by: 708,
    tip: "Generated PDF report is encrypted and archived in Amazon S3",
    label: { x: 430, y: 686, t: "archive PDF", w: 88 },
  },
  {
    n: 16,
    step: 3,
    d: "M 742 554 V 730",
    len: 176,
    bx: 742,
    by: 686,
    tip: "CloudWatch Agent on EC2 streams host logs and metrics to Amazon CloudWatch",
    label: { x: 670, y: 686, t: "host telemetry", w: 106 },
  },
  {
    n: 17,
    step: 3,
    d: "M 915 554 V 730",
    len: 176,
    bx: 915,
    by: 686,
    tip: "Automated PDF reports and workflow alerts dispatched to hello@piyushprasad.in",
    label: { x: 978, y: 686, t: "email alerts", w: 92 },
  },
];

const STEPS = [
  {
    title: "Code & Security Scan",
    text: "Developer pushes code to GitHub. GitHub Actions builds the container image and initiates automated Trivy CVE vulnerability scans.",
  },
  {
    title: "AWS Provisioning",
    text: "While the container image is staged, Terraform provisions the isolated AWS VPC, subnets, Security Groups, and prepares the ubuntu-app-01 EC2 server.",
  },
  {
    title: "Deployment via SSH",
    text: "GitHub Actions triggers Ansible over SSH (port 22) to deploy the container image directly into the Docker Compose stack on ubuntu-app-01.",
  },
  {
    title: "Traffic, Telemetry & Alerts",
    text: "Application container is live and running on ubuntu-app-01. Nginx proxies HTTPS (443) traffic, Prometheus scrapes metrics, S3 archives reports, and email alerts stream to hello@piyushprasad.in.",
  },
];

const logo = (key?: string) => (key ? TECH_LOGO_REGISTRY[key]?.src : undefined);

// ---------------------------------------------------------------------------
// SVG Building Blocks
// ---------------------------------------------------------------------------
function Tile({
  x,
  y,
  size = 30,
  href,
  fb,
}: {
  x: number;
  y: number;
  size?: number;
  href?: string;
  fb: string;
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={size}
        height={size}
        rx={7}
        className={href ? "hir-tile hir-tile-img" : "hir-tile"}
      />
      {href ? (
        <image
          href={href}
          x={x + 4.5}
          y={y + 4.5}
          width={size - 9}
          height={size - 9}
          preserveAspectRatio="xMidYMid meet"
        />
      ) : (
        <text
          x={x + size / 2}
          y={y + size / 2 + 3.5}
          textAnchor="middle"
          className="hir-mono hir-ink"
          fontSize={fb.length > 3 ? 8 : fb.length > 2 ? 8.5 : 10}
          fontWeight={700}
        >
          {fb}
        </text>
      )}
    </g>
  );
}

function Badge({ x, y, n, on }: { x: number; y: number; n: number; on: boolean }) {
  const edgeColor = `var(--hir-edge-${n})`;
  return (
    <g className={on ? "hir-badge hir-badge-on" : "hir-badge"}>
      <circle
        cx={x}
        cy={y}
        r={12}
        style={{
          stroke: edgeColor,
          fill: on ? edgeColor : "var(--hir-bg)",
          strokeWidth: on ? 2 : 1.5,
        }}
      />
      <text
        x={x}
        y={y + 4}
        textAnchor="middle"
        style={{
          fill: on ? "var(--hir-on, #FFFFFF)" : edgeColor,
          fontWeight: 700,
          fontFamily: "ui-monospace, Menlo, monospace",
          fontSize: "11px",
        }}
      >
        {n}
      </text>
    </g>
  );
}

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------
export default function HowItRuns() {
  const [step, setStep] = useState(0);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const [deployProgress, setDeployProgress] = useState(0);
  const [paused, setPaused] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const rootRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (!selectedNodeId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedNodeId(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedNodeId]);

  const handleDownloadSvg = useCallback(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svg);
    const blob = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "piyush-portfolio-how-it-runs.svg";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }, []);

  // Check reduced motion preference
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduced(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  // Observers for viewport visibility and document tab focus
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    const onVis = () => setTabHidden(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  // Continuous auto-advance loop: pauses when offscreen, tab hidden, reduced motion, or user-paused
  const running = visible && !tabHidden && !reduced && !paused;

  // Single unified timeline: loops continuously through all 4 phases
  useEffect(() => {
    if (!running) return;

    const durations = [
      HOW_IT_RUNS_TIMING.phase0DurationMs,
      HOW_IT_RUNS_TIMING.phase1DurationMs,
      HOW_IT_RUNS_TIMING.phase2DurationMs,
      HOW_IT_RUNS_TIMING.phase3DurationMs,
    ];

    const duration = durations[step] || 5000;

    const timer = setTimeout(() => {
      setStep((prev) => (prev + 1) % STEPS.length);
    }, duration);

    return () => clearTimeout(timer);
  }, [running, step]);

  // Container journey animation along deployment path during Phase 2
  useEffect(() => {
    if (step !== 2) {
      setDeployProgress(step === 3 ? 1 : 0);
      return;
    }

    if (reduced) {
      setDeployProgress(1);
      return;
    }

    let rafId: number;
    const startTime = performance.now();
    const delayMs = 300; // Brief pause upon phase entry so user observes start
    const travelDurationMs = 5000; // Slow, steady journey along deployment route

    const tick = (now: number) => {
      const elapsed = now - startTime;
      if (elapsed < delayMs) {
        setDeployProgress(0);
      } else if (elapsed < delayMs + travelDurationMs) {
        setDeployProgress((elapsed - delayMs) / travelDurationMs);
      } else {
        setDeployProgress(1);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [step, reduced]);

  // Manual jump to a phase continues playback smoothly from there
  const jump = useCallback((i: number) => {
    setStep(i);
  }, []);

  // Arrow keys move focus and selection together across workflow tabs
  const handleTabKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
      let nextIndex: number | null = null;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        nextIndex = (index + 1) % STEPS.length;
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        nextIndex = (index - 1 + STEPS.length) % STEPS.length;
      } else if (e.key === "Home") {
        nextIndex = 0;
      } else if (e.key === "End") {
        nextIndex = STEPS.length - 1;
      }

      if (nextIndex !== null) {
        e.preventDefault();
        jump(nextIndex);
        tabRefs.current[nextIndex]?.focus();
      }
    },
    [jump],
  );

  const s = step;
  const isOn = (steps: number[]) => steps.includes(s);

  const ariaLabel =
    "Architecture workflow diagram: Developer pushes to GitHub, GitHub Actions runs Trivy scanning, Terraform provisions AWS VPC, subnet, Security Group, IAM role, and EC2, Ansible configures ubuntu-app-01 via SSH (port 22) and launches Docker Compose (Nginx, App, Database, Node Exporter, Prometheus, Grafana), CloudWatch Agent streams host logs & metrics to Amazon CloudWatch, and scheduled reports generate PDF archives in Amazon S3 with email alerts sent to hello@piyushprasad.in.";

  return (
    <section
      ref={rootRef}
      id="how-it-runs"
      className="hir"
      aria-label="How it runs architectural workflow"
    >
      <style>{CSS}</style>

      {/* Header Bar with Pause/Play control */}
      <header className="hir-head">
        <div>
          <p className="hir-eyebrow">Production Architecture Workflow</p>
          <h3 className="hir-title">How it runs</h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!reduced && (
            <>
              <button
                type="button"
                onClick={() => {
                  setPaused(false);
                  jump(0);
                }}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[6px] border border-[var(--hir-border)] bg-[var(--hir-surf)] px-3 py-1.5 text-xs font-semibold text-[var(--hir-text)] transition-colors hover:border-[var(--hir-acc)] hover:text-[var(--hir-acc)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hir-acc)] cursor-pointer"
              >
                <span>Replay</span>
              </button>
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-pressed={paused}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[6px] border border-[var(--hir-border)] bg-[var(--hir-surf)] px-3 py-1.5 text-xs font-semibold text-[var(--hir-text)] transition-colors hover:border-[var(--hir-acc)] hover:text-[var(--hir-acc)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hir-acc)] cursor-pointer"
              >
                <span>{paused ? "Resume Animation" : "Pause Animation"}</span>
              </button>
            </>
          )}
          <button
            type="button"
            onClick={handleDownloadSvg}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[6px] border border-[var(--hir-border)] bg-[var(--hir-surf)] px-3 py-1.5 text-xs font-semibold text-[var(--hir-text)] transition-colors hover:border-[var(--hir-acc)] hover:text-[var(--hir-acc)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hir-acc)] cursor-pointer"
          >
            <span>Download SVG</span>
          </button>
        </div>
      </header>

      {/* Step Tabs */}
      <div className="hir-steps" role="tablist" aria-label="Workflow phases">
        {STEPS.map((st, i) => (
          <button
            key={st.title}
            ref={(el) => {
              tabRefs.current[i] = el;
            }}
            id={`hir-tab-${i}`}
            type="button"
            role="tab"
            tabIndex={i === s ? 0 : -1}
            aria-selected={i === s}
            aria-controls="hir-tabpanel"
            aria-label={`Phase ${i + 1}: ${st.title}`}
            className={`hir-seg ${i < s ? "hir-seg-done" : ""} ${i === s ? "hir-seg-on" : ""}`}
            onClick={() => jump(i)}
            onKeyDown={(e) => handleTabKeyDown(e, i)}
          >
            <span className="hir-seg-label">
              <b>{String(i + 1).padStart(2, "0")}</b> {st.title}
            </span>
          </button>
        ))}
      </div>

      {/* Synchronized Phase Panel (status, caption, and topology) */}
      <div id="hir-tabpanel" role="tabpanel" aria-labelledby={`hir-tab-${s}`}>
        {/* Compact Status Line beneath the phase tabs: Derived from the same timeline */}
        <div className="hir-status-line" aria-live="polite">
          <span
            className={`hir-status-dot ${s === 3 ? "hir-status-dot-running" : ""}`}
            aria-hidden="true"
          />
          <span className="hir-status-label">STATUS:</span>
          <span className="hir-status-text">{PHASE_STATUSES[s]}</span>
        </div>

        {/* Explanatory Caption */}
        <p className="hir-caption" aria-live="polite">
          {STEPS[s].text}
        </p>

        {/* Horizontal Scroll Hint for narrow screens */}
        <div className="hir-scroll-hint" aria-hidden="true">
          <span>↔ Scroll horizontally to explore full architecture</span>
        </div>

        {/* Responsive Architecture Canvas: Full container width on desktop, horizontal scroll on narrow screens */}
        <div
          className="hir-svg-container"
          tabIndex={0}
          role="region"
          aria-label="Interactive architecture topology diagram"
        >
          <svg
            ref={svgRef}
            className="hir-svg"
            viewBox="0 0 1040 820"
            role="img"
            aria-label={ariaLabel}
            preserveAspectRatio="xMidYMin meet"
          >
            <defs>
              {EDGES.map((e) => (
                <marker
                  key={`marker-${e.n}`}
                  id={`hir-ah-${e.n}`}
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="5.5"
                  markerHeight="5.5"
                  orient="auto-start-reverse"
                >
                  <path
                    d="M0,1.5 L8.5,5 L0,8.5 z"
                    className="hir-arrow"
                    style={{ fill: `var(--hir-edge-${e.n})` }}
                  />
                </marker>
              ))}
            </defs>

            {/* ============================================================= */}
            {/* 1. CENTRAL AWS EC2 SERVER BOUNDARY & INTERNAL COMPONENTS      */}
            {/*    (Rendered first so connectors draw cleanly above backgrounds) */}
            {/* ============================================================= */}
            <g className={isOn([1, 2, 3]) ? "" : "hir-dim"}>
              {/* Outer Server Boundary Container */}
              <rect
                x="30"
                y="270"
                width="980"
                height="390"
                rx="14"
                className={`hir-server-boundary ${s === 2 || s === 3 ? "hir-server-boundary-on" : ""}`}
              >
                <title>AWS EC2 Linux Server: ubuntu-app-01 (Ubuntu Linux 22.04 LTS)</title>
              </rect>

              {/* Server Header Bar */}
              <Tile x={46} y={282} size={28} href={logo("ubuntu")} fb="UB" />
              <text x="82" y="298" className="hir-server-title" fontSize={13.5} fontWeight={700}>
                AWS EC2 Server: ubuntu-app-01
              </text>
              <text x="82" y="314" className="hir-mono hir-muted" fontSize={9.5}>
                Ubuntu Linux 22.04 LTS · Private Subnet (10.0.1.50) · ap-south-1
              </text>

              {/* Security Group Firewall Status Badge */}
              <rect x="480" y="284" width="310" height="26" rx="6" className="hir-sg-badge" />
              <text x="492" y="301" className="hir-mono hir-acc" fontSize={9.5} fontWeight={600}>
                Security Group Firewall: 443 (HTTPS) · 22 (SSH)
              </text>

              {/* Host Execution Status: Shows "Running on ubuntu-app-01" in Phase 3 */}
              <g className={`hir-host-status ${s === 3 ? "hir-host-status-on" : ""}`}>
                <rect
                  x="805"
                  y="284"
                  width="190"
                  height="26"
                  rx="6"
                  className="hir-host-status-pill"
                  style={{
                    fill: s === 3 ? "var(--hir-acc-soft)" : "var(--hir-surf)",
                    stroke: s === 3 ? "#16A34A" : "var(--hir-border)",
                    strokeWidth: s === 3 ? 1.5 : 1,
                    transition: "all 0.3s ease",
                  }}
                />
                <circle
                  cx="820"
                  cy="297"
                  r={3.5}
                  style={{
                    fill: s === 3 ? "#16A34A" : "var(--hir-muted)",
                    transition: "fill 0.3s ease",
                  }}
                />
                <text
                  x="830"
                  y="300"
                  className="hir-mono"
                  style={{
                    fontSize: "9px",
                    fontWeight: 700,
                    fill: s === 3 ? "var(--hir-text)" : "var(--hir-muted)",
                    transition: "fill 0.3s ease",
                  }}
                >
                  {s === 3 ? "Running on ubuntu-app-01" : "EC2 Host: ubuntu-app-01"}
                </text>
              </g>

              {/* Sub-container A: Docker Compose Stack (Web, App, DB, Monitoring) */}
              <rect x="54" y="330" width="590" height="310" rx="10" className="hir-block" />
              <image
                href={logo("docker")}
                x="68"
                y="342"
                width="18"
                height="18"
                preserveAspectRatio="xMidYMid meet"
              />
              <text x="92" y="354" className="hir-name" fontSize={12} fontWeight={700}>
                Docker Compose Stack
              </text>
              <text x="92" y="368" className="hir-mono hir-muted" fontSize={8.5}>
                6 containerized microservices
              </text>

              {/* Row 1: Core Web & Application Pipeline */}
              {[
                { x: 70, name: "Nginx", sub: "reverse proxy · TLS 443", logo: "nginx", fb: "NG" },
                { x: 275, name: "App", sub: "React + Node.js API", logo: "nodejs", fb: "APP" },
                { x: 480, name: "Database", sub: "MongoDB / SQLite", logo: "mongodb", fb: "DB" },
              ].map((c) => (
                <g key={c.name} className={isOn([2, 3]) ? "hir-in" : "hir-off"}>
                  <rect
                    x={c.x}
                    y={373}
                    width={165}
                    height={54}
                    rx={8}
                    className={`hir-chip ${c.name === "App" && s === 3 ? "hir-chip-running" : ""}`}
                  />
                  <circle cx={c.x + 153} cy={385} r={2.5} className="hir-dot" />
                  <Tile x={c.x + 8} y={383} size={26} href={logo(c.logo)} fb={c.fb} />
                  <text x={c.x + 40} y={398} className="hir-name" fontSize={11.5} fontWeight={600}>
                    {c.name}
                  </text>
                  <text x={c.x + 40} y={414} className="hir-mono hir-muted" fontSize={8}>
                    {c.sub}
                  </text>
                </g>
              ))}

              {/* Row 2: Observability Pipeline (Node Exporter -> Prometheus -> Grafana) */}
              <g className={isOn([2, 3]) ? "hir-in" : "hir-off"}>
                {/* Node Exporter */}
                <rect x="70" y="503" width={165} height={54} rx={8} className="hir-chip" />
                <circle cx={223} cy={515} r={2.5} className="hir-dot" />
                <Tile x={78} y={513} size={26} href={logo("linux")} fb="NODE" />
                <text x={110} y={528} className="hir-name" fontSize={11.5} fontWeight={600}>
                  Node Exporter
                </text>
                <text x={110} y={544} className="hir-mono hir-muted" fontSize={8}>
                  host kernel telemetry :9100
                </text>

                {/* Prometheus */}
                <rect x="275" y="503" width={165} height={54} rx={8} className="hir-chip" />
                <circle cx={428} cy={515} r={2.5} className="hir-dot" />
                <Tile x={283} y={513} size={26} href={logo("prometheus")} fb="PROM" />
                <text x={315} y={528} className="hir-name" fontSize={11.5} fontWeight={600}>
                  Prometheus
                </text>
                <text x={315} y={544} className="hir-mono hir-muted" fontSize={8}>
                  metrics collector :9090
                </text>

                {/* Grafana */}
                <rect x="480" y="503" width={150} height={54} rx={8} className="hir-chip" />
                <circle cx={618} cy={515} r={2.5} className="hir-dot" />
                <Tile x={488} y={513} size={26} href={logo("grafana")} fb="GRAF" />
                <text x={520} y={528} className="hir-name" fontSize={11.5} fontWeight={600}>
                  Grafana
                </text>
                <text x={520} y={544} className="hir-mono hir-muted" fontSize={8}>
                  visual dashboards :3001
                </text>
              </g>

              {/* Sub-container B: Host Services & Scheduled Automation */}
              <rect x="660" y="330" width="336" height="310" rx="10" className="hir-block" />
              <text x="676" y="354" className="hir-name" fontSize={12} fontWeight={700}>
                Host Daemons & Scheduled Tasks
              </text>
              <text x="676" y="368" className="hir-mono hir-muted" fontSize={8.5}>
                systemd service & isolated crontab execution
              </text>

              {/* Host Scheduled Task 1: Cron Job */}
              <g className={isOn([3]) ? "hir-in" : "hir-off"}>
                <rect x="835" y="400" width="145" height="54" rx={8} className="hir-chip" />
                <Tile x={843} y={410} size={26} href={logo("linux")} fb="CRON" />
                <text x={875} y={424} className="hir-name" fontSize={11} fontWeight={600}>
                  Scheduled Job
                </text>
                <text x={875} y={440} className="hir-mono hir-muted" fontSize={8}>
                  daily cron trigger
                </text>
              </g>

              {/* Host Scheduled Task 2: PDF Report Generator */}
              <g className={isOn([3]) ? "hir-in" : "hir-off"}>
                <rect x="835" y="500" width="145" height="54" rx={8} className="hir-chip" />
                <Tile x={843} y={510} size={26} href={logo("pdf")} fb="PDF" />
                <text x={875} y={524} className="hir-name" fontSize={11} fontWeight={600}>
                  PDF Generator
                </text>
                <text x={875} y={540} className="hir-mono hir-muted" fontSize={8}>
                  compliance audit
                </text>
              </g>

              {/* Host Daemon: CloudWatch Agent */}
              <g className={isOn([2, 3]) ? "hir-in" : "hir-off"}>
                <rect x="670" y="500" width="145" height="54" rx={8} className="hir-chip" />
                <Tile x={678} y={510} size={26} href={logo("aws-cloudwatch")} fb="CW" />
                <text x={710} y={524} className="hir-name" fontSize={11} fontWeight={600}>
                  CloudWatch Agent
                </text>
                <text x={710} y={540} className="hir-mono hir-muted" fontSize={8}>
                  host telemetry
                </text>
              </g>
            </g>

            {/* ============================================================= */}
            {/* 2. EXTERNAL SERVICE NODES                                      */}
            {/* ============================================================= */}
            {NODES.map((n) => {
              const isSelected = selectedNodeId === n.id;
              return (
                <g
                  key={n.id}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isSelected}
                  aria-label={`${n.name}: ${n.tip}`}
                  onClick={() => setSelectedNodeId((prev) => (prev === n.id ? null : n.id))}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedNodeId((prev) => (prev === n.id ? null : n.id));
                    }
                  }}
                  style={{ cursor: "pointer", outline: "none" }}
                  className={isOn([n.step]) || isSelected ? "" : "hir-dim"}
                >
                  <rect
                    x={n.x}
                    y={n.y}
                    width={n.w}
                    height={n.h}
                    rx={10}
                    className={`hir-node ${isOn([n.step]) && !reduced ? "hir-node-on" : ""}`}
                    style={
                      isSelected
                        ? { stroke: "var(--accent, #2454FF)", strokeWidth: 2.2 }
                        : undefined
                    }
                  >
                    <title>{n.tip}</title>
                  </rect>
                  <Tile x={n.x + 10} y={n.y + 13} size={30} href={logo(n.logo)} fb={n.fb} />
                  <text
                    x={n.x + 48}
                    y={n.y + 27}
                    className="hir-name"
                    fontSize={12.5}
                    fontWeight={600}
                  >
                    {n.name}
                  </text>
                  <text x={n.x + 48} y={n.y + 44} className="hir-mono hir-muted" fontSize={9}>
                    {n.sub}
                  </text>
                </g>
              );
            })}

            {/* ============================================================= */}
            {/* 3. CONNECTOR LINES (Thin dashed lines with subtle active flow) */}
            {/* ============================================================= */}
            {EDGES.map((e) => {
              const isStepActive = s === e.step;
              const selectedNode = selectedNodeId
                ? NODES.find((node) => node.id === selectedNodeId)
                : null;
              const isNodeConnected = Boolean(selectedNode && e.step === selectedNode.step);
              const isHighlighted = isStepActive || isNodeConnected;
              const edgeColor = `var(--hir-edge-${e.n})`;
              const playState = visible && !tabHidden && !paused ? "running" : "paused";

              return (
                <g
                  key={e.n}
                  className={`hir-edge-group ${isHighlighted ? "hir-edge-active" : "hir-edge-inactive"}`}
                >
                  <path
                    d={e.d}
                    className={`hir-line ${isHighlighted && !reduced ? "hir-line-active" : ""}`}
                    style={{
                      stroke: edgeColor,
                      strokeWidth: isNodeConnected ? 2.4 : isStepActive ? 1.85 : 1.4,
                      opacity: selectedNodeId
                        ? isNodeConnected
                          ? 1.0
                          : 0.25
                        : isStepActive
                          ? 1.0
                          : 0.65,
                      animationPlayState: isHighlighted && !reduced ? playState : undefined,
                    }}
                    markerEnd={`url(#hir-ah-${e.n})`}
                  >
                    <title>{e.tip}</title>
                  </path>
                </g>
              );
            })}

            {/* ============================================================= */}
            {/* 4. CONNECTOR LABELS (With background pill to prevent line bleed) */}
            {/* ============================================================= */}
            {EDGES.map((e) => {
              const isStepActive = s === e.step;
              const pillW = e.label.w;
              const edgeColor = `var(--hir-edge-${e.n})`;

              return (
                <g key={`lbl-${e.n}`}>
                  <rect
                    x={e.label.x - pillW / 2}
                    y={e.label.y - 9}
                    width={pillW}
                    height={18}
                    rx={5}
                    className="hir-label-bg"
                    style={{
                      stroke: isStepActive ? edgeColor : "var(--hir-border)",
                      strokeWidth: isStepActive ? 1.25 : 0.75,
                    }}
                  />
                  <text
                    x={e.label.x}
                    y={e.label.y + 3.5}
                    className="hir-mono"
                    style={{
                      fill: isStepActive ? edgeColor : "var(--hir-muted)",
                      fontWeight: isStepActive ? 700 : 600,
                      fontSize: "9.5px",
                    }}
                    textAnchor="middle"
                  >
                    {e.label.t}
                  </text>
                </g>
              );
            })}

            {/* ============================================================= */}
            {/* 5. NUMBERED CONNECTOR BADGES (Stationary, readable markers)     */}
            {/* ============================================================= */}
            {EDGES.map((e) => (
              <Badge key={`bdg-${e.n}`} x={e.bx} y={e.by} n={e.n} on={s === e.step} />
            ))}

            {/* ============================================================= */}
            {/* 6. CONTAINER LIFECYCLE BADGE (Traveling artifact to running state) */}
            {/* ============================================================= */}
            {(() => {
              const coords = getDeployCoords(deployProgress);
              const isRunning = s === 3;
              const badgeW = isRunning ? 150 : 120;
              const badgeH = 24;

              return (
                <g
                  className="hir-container-badge"
                  transform={`translate(${coords.x}, ${coords.y})`}
                  aria-label={
                    isRunning
                      ? "App container running on ubuntu-app-01"
                      : "Container image artifact"
                  }
                >
                  {/* Pill base card */}
                  <rect
                    x={-badgeW / 2}
                    y={-badgeH / 2}
                    width={badgeW}
                    height={badgeH}
                    rx={6}
                    className={`hir-badge-pill ${isRunning ? "hir-badge-pill-running" : ""}`}
                  />

                  {/* Status indicator: Container box icon or Live green dot */}
                  {isRunning ? (
                    <>
                      <circle
                        cx={-badgeW / 2 + 13}
                        cy={0}
                        r={5}
                        fill="#16A34A"
                        opacity={0.25}
                        className="hir-pulse-ring"
                      />
                      <circle cx={-badgeW / 2 + 13} cy={0} r={3} fill="#16A34A" />
                    </>
                  ) : (
                    <g
                      transform={`translate(${-badgeW / 2 + 8}, -6.5)`}
                      className="hir-container-icon"
                    >
                      <rect
                        x="0"
                        y="1.5"
                        width="12"
                        height="10"
                        rx="1.5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.25"
                      />
                      <line
                        x1="4"
                        y1="1.5"
                        x2="4"
                        y2="11.5"
                        stroke="currentColor"
                        strokeWidth="0.75"
                        opacity="0.6"
                      />
                      <line
                        x1="8"
                        y1="1.5"
                        x2="8"
                        y2="11.5"
                        stroke="currentColor"
                        strokeWidth="0.75"
                        opacity="0.6"
                      />
                      <line
                        x1="0"
                        y1="6.5"
                        x2="12"
                        y2="6.5"
                        stroke="currentColor"
                        strokeWidth="0.75"
                        opacity="0.6"
                      />
                    </g>
                  )}

                  {/* Status label text */}
                  <text
                    x={isRunning ? -badgeW / 2 + 25 : -badgeW / 2 + 25}
                    y={3.5}
                    className="hir-mono"
                    style={{
                      fontSize: "9px",
                      fontWeight: 700,
                      fill: isRunning ? "var(--hir-text)" : "var(--hir-text)",
                    }}
                  >
                    {isRunning ? (
                      <>
                        App container <tspan fill="#16A34A">· Running</tspan>
                      </>
                    ) : (
                      "Container image"
                    )}
                  </text>
                </g>
              );
            })()}
          </svg>
        </div>

        {/* Selected Node Inspector Panel */}
        {selectedNodeId &&
          (() => {
            const selectedNode = NODES.find((n) => n.id === selectedNodeId);
            if (!selectedNode) return null;
            const connectedEdges = EDGES.filter((e) => e.step === selectedNode.step);
            return (
              <div
                role="region"
                aria-label={`${selectedNode.name} component details`}
                className="mt-3 rounded-[8px] border border-accent/40 bg-surface-muted p-4 text-xs sm:text-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-text">{selectedNode.name}</span>
                      <span className="mono text-[11px] text-muted-foreground">
                        ({selectedNode.sub})
                      </span>
                    </div>
                    <p className="mt-1 text-text-muted">{selectedNode.tip}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedNodeId(null)}
                    className="mono rounded border border-border bg-surface px-2.5 py-1 text-[11px] font-semibold text-text hover:border-accent cursor-pointer shrink-0"
                    aria-label="Close component inspector"
                  >
                    Close
                  </button>
                </div>
                {connectedEdges.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5 pt-2.5 border-t border-border/70">
                    {connectedEdges.map((edge) => (
                      <span
                        key={edge.n}
                        className="mono rounded bg-surface px-2 py-0.5 text-[11px] border border-border text-text/90"
                      >
                        #{edge.n} {edge.label.t}: {edge.tip}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}

        {/* Expandable Technical Explanation */}
        <div className="mt-3 flex flex-col items-center gap-2">
          <p className="text-center font-mono text-[11px] text-muted-foreground">
            Interactive workflow demonstration — not a live server health readout.
          </p>
          <button
            type="button"
            onClick={() => setDetailsOpen((o) => !o)}
            aria-expanded={detailsOpen}
            className="text-xs font-semibold text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-[4px] cursor-pointer"
          >
            {detailsOpen ? "Hide Technical Explanation" : "Show Technical Explanation"}
          </button>
          {detailsOpen && (
            <div className="w-full max-w-3xl rounded-[8px] border border-border bg-surface-muted p-4 text-xs sm:text-sm text-text-muted leading-relaxed">
              Code pushes to GitHub trigger GitHub Actions to run Trivy CVE scans and stage the
              container artifact while Terraform provisions the isolated AWS VPC, Security Group,
              and EC2 host. Ansible connects over SSH (port 22) to launch the Docker Compose stack
              (Nginx, App, Database, Node Exporter, Prometheus, Grafana), while CloudWatch and
              scheduled S3/email reporting monitor host health.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* Scoped styles */
const CSS = `
.hir{
  --hir-bg:var(--card,#FFFFFF); --hir-surf:var(--background,#FAF9F6); --hir-soft-bg:var(--surface-muted,#F3F3ED);
  --hir-text:var(--foreground,#121316); --hir-muted:var(--muted-foreground,#5A5C66);
  --hir-border:var(--border,#E5E5DF); --hir-acc:var(--accent-teal,#0F766E); --hir-acc-soft:#E4F2F0;
  --hir-ok:#16A34A; --hir-on:#FFFFFF; --hir-line-inactive:#64748B;

  /* Workflow type color mapping (consistent across the diagram):
     Blue (#2563EB)       - Git push, CI build & security scan (1-3)
     Teal (#0F766E)       - Terraform AWS Network & IAM and EC2 (4-6)
     Purple (#7C3AED)     - Deployment triggers & Ansible SSH (7-8)
     Amber (#D97706)      - HTTPS traffic, reverse proxy & DB queries (9-11)
     Muted Gray (#64748B) - Telemetry, dashboards, CloudWatch, cron & PDF/S3/email alerts (12-17) */
  --hir-edge-1: #2563EB;
  --hir-edge-2: #2563EB;
  --hir-edge-3: #2563EB;
  --hir-edge-4: #0F766E;
  --hir-edge-5: #0F766E;
  --hir-edge-6: #0F766E;
  --hir-edge-7: #7C3AED;
  --hir-edge-8: #7C3AED;
  --hir-edge-9: #D97706;
  --hir-edge-10: #D97706;
  --hir-edge-11: #D97706;
  --hir-edge-12: #64748B;
  --hir-edge-13: #64748B;
  --hir-edge-14: #64748B;
  --hir-edge-15: #64748B;
  --hir-edge-16: #64748B;
  --hir-edge-17: #64748B;

  background:var(--hir-bg); border:1px solid var(--hir-border); border-radius:14px; padding:22px 22px 18px;
  color:var(--hir-text); width:100%; box-sizing:border-box; overflow:hidden;
  scroll-margin-top:calc(var(--site-header-h,60px) + 12px);
}
.dark .hir,[data-theme="dark"] .hir{
  --hir-bg:var(--card,#121316); --hir-surf:var(--background,#0E0F12); --hir-soft-bg:var(--surface-muted,#1A1B20);
  --hir-text:var(--foreground,#EDEDED); --hir-muted:var(--muted-foreground,#9E9E9E);
  --hir-border:var(--border,#262626); --hir-acc:var(--accent-teal,#2DD4BF); --hir-acc-soft:#0F2A27;
  --hir-ok:#22C55E; --hir-on:#0B1412; --hir-line-inactive:#94A3B8;

  /* Dark mode crisp adjustments for edge colors */
  --hir-edge-1: #60A5FA;
  --hir-edge-2: #A78BFA;
  --hir-edge-3: #34D399;
  --hir-edge-4: #FBBF24;
  --hir-edge-5: #2DD4BF;
  --hir-edge-6: #F87171;
  --hir-edge-7: #C084FC;
  --hir-edge-8: #38BDF8;
  --hir-edge-9: #818CF8;
  --hir-edge-10: #22D3EE;
  --hir-edge-11: #4ADE80;
  --hir-edge-12: #FB923C;
  --hir-edge-13: #E879F9;
  --hir-edge-14: #FCD34D;
  --hir-edge-15: #93C5FD;
  --hir-edge-16: #5EEAD4;
  --hir-edge-17: #FB7185;
}
.hir-head{display:flex;align-items:flex-start;gap:16px;flex-wrap:wrap;justify-content:space-between}
.hir-head>div:first-child{flex:1 1 auto}
.hir-eyebrow{margin:0 0 4px;font:600 10px/1 ui-monospace,Menlo,monospace;letter-spacing:.14em;text-transform:uppercase;color:var(--hir-acc)}
.hir-title{margin:0;font-size:20px;font-weight:700;line-height:1.2;color:var(--hir-text)}

/* Steps bar */
.hir-steps{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:16px 0 6px}
.hir-seg{border:0;padding:2px 0;background:none;cursor:pointer;text-align:left;color:var(--hir-muted);border-radius:4px;transition:opacity .2s ease}
.hir-seg:focus-visible{outline:2px solid var(--hir-acc);outline-offset:3px}
.hir-seg::before{content:"";display:block;height:4px;border-radius:2px;background:var(--hir-border);margin-bottom:6px;transition:background .2s ease, opacity .2s ease}
.hir-seg-done::before{background:var(--hir-acc);opacity:.45}
.hir-seg-on::before{background:var(--hir-acc);opacity:1}
.hir-seg-label{font:500 11.5px system-ui,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block}
.hir-seg-label b{font:600 10px ui-monospace,Menlo,monospace;color:var(--hir-acc);margin-right:4px}
.hir-seg-on .hir-seg-label{color:var(--hir-text);font-weight:600}

/* Compact Status Line beneath the phase tabs */
.hir-status-line{
  display:inline-flex;
  align-items:center;
  gap:8px;
  margin:4px 0 10px;
  padding:3px 10px 3px 8px;
  background:var(--hir-soft-bg);
  border:1px solid var(--hir-border);
  border-radius:6px;
  font-family:ui-monospace,Menlo,monospace;
  font-size:11.5px;
  color:var(--hir-muted);
}
.hir-status-dot{
  width:7px;
  height:7px;
  border-radius:50%;
  background:var(--hir-acc);
  box-shadow:0 0 0 2px var(--hir-acc-soft);
  animation:hir-status-blink 2s ease-in-out infinite;
}
.hir-status-dot-running{
  background:#16A34A !important;
  box-shadow:0 0 0 2px rgba(22,163,74,0.2) !important;
}
.hir-status-label{
  font-weight:700;
  font-size:10px;
  letter-spacing:.08em;
  color:var(--hir-acc);
}
.hir-status-text{
  font-weight:600;
  color:var(--hir-text);
}
@keyframes hir-status-blink{
  0%,100%{opacity:1;transform:scale(1)}
  50%{opacity:.5;transform:scale(.9)}
}

.hir-caption{margin:0 0 14px;min-height:22px;font-size:12.5px;line-height:1.5;color:var(--hir-muted)}

/* Responsive SVG Container: Full width on desktop, horizontal scroll on narrow screens */
.hir-svg-container{
  width:100%;
  overflow-x:auto;
  overflow-y:hidden;
  -webkit-overflow-scrolling:touch;
  border-radius:10px;
}
.hir-svg{
  display:block;
  width:100%;
  height:auto;
  min-width:920px;
}

.hir-scroll-hint{
  display:none;
  align-items:center;
  gap:6px;
  font-size:11px;
  font-family:ui-monospace,Menlo,monospace;
  color:var(--hir-muted);
  margin-bottom:8px;
}

.hir-mono{font-family:ui-monospace,Menlo,monospace}
.hir-name{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;fill:var(--hir-text)}
.hir-server-title{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;fill:var(--hir-text)}
.hir-ink{fill:var(--hir-text)}
.hir-muted{fill:var(--hir-muted)}
.hir-acc{fill:var(--hir-acc)}

/* Nodes & Server Boundary */
.hir-node{fill:var(--hir-bg);stroke:var(--hir-border);stroke-width:1.25;transition:all .3s ease}
.hir-node-on{stroke:var(--hir-acc);stroke-width:1.75;filter:drop-shadow(0 2px 6px rgba(15,118,110,.12))}
.hir-server-boundary{fill:var(--hir-surf);stroke:var(--hir-border);stroke-width:1.5;transition:stroke .3s}
.hir-server-boundary-on{stroke:var(--hir-acc);stroke-width:2}
.hir-sg-badge{fill:var(--hir-acc-soft);stroke:var(--hir-acc);stroke-width:1}
.hir-block{fill:var(--hir-bg);stroke:var(--hir-border);stroke-width:1}
.hir-chip{fill:var(--hir-soft-bg);stroke:var(--hir-border);stroke-width:1}
.hir-chip-running{stroke:#16A34A !important;stroke-width:1.5px !important}
.hir-dot{fill:var(--hir-ok)}
.hir-tile{fill:var(--hir-surf);stroke:var(--hir-border);stroke-width:1}
.hir-tile-img{fill:var(--hir-bg)}

/* Connector Lines: Thin dashed lines with subtle directional flow on active phase */
.hir-line{
  fill:none;
  stroke-linecap:round;
  stroke-linejoin:round;
  stroke-dasharray:5 5;
  stroke-dashoffset:0;
  transition:stroke-width .25s ease, opacity .25s ease;
}
.hir-line-active{
  animation:hir-dash-flow 0.9s linear infinite;
}
@keyframes hir-dash-flow{
  from{stroke-dashoffset:0}
  to{stroke-dashoffset:-10}
}

.hir-arrow{
  transition:fill .3s;
}

.hir-label-bg{
  fill:var(--hir-bg);
  transition:stroke .3s, stroke-width .3s;
}

/* Badges */
.hir-badge circle{
  transition:fill .3s, stroke .3s;
}
.hir-badge text{
  transition:fill .3s;
}

/* Container Image Lifecycle Badge */
.hir-container-badge{
  pointer-events:none;
  transition:filter .3s ease;
}
.hir-badge-pill{
  fill:var(--hir-bg);
  stroke:var(--hir-acc);
  stroke-width:1.5;
  filter:drop-shadow(0 2px 6px rgba(15,118,110,.18));
  transition:stroke .3s, fill .3s;
}
.hir-badge-pill-running{
  stroke:#16A34A;
  fill:var(--hir-bg);
  filter:drop-shadow(0 2px 8px rgba(22,163,74,.24));
}
.dark .hir-badge-pill, [data-theme="dark"] .hir-badge-pill{
  fill:var(--hir-soft-bg);
}
.hir-container-icon{
  color:var(--hir-acc);
}
.hir-pulse-ring{
  animation:hir-pulse 1.8s ease-out infinite;
  transform-origin:center;
}
@keyframes hir-pulse{
  0%{r:3px;opacity:.8}
  50%{r:6.5px;opacity:0}
  100%{r:3px;opacity:0}
}

/* Animation & Transitions */
.hir-dim{opacity:.45;transition:opacity .35s ease}
.hir-off{opacity:.35}
.hir-in{animation:hir-in .45s both}
@keyframes hir-in{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}

@media (max-width:940px){
  .hir-scroll-hint{
    display:flex;
  }
}

@media (max-width:760px){
  .hir{padding:16px 14px 14px}
  .hir-head{gap:12px}
  .hir-steps{
    display:flex;
    overflow-x:auto;
    gap:8px;
    padding-bottom:4px;
    -webkit-overflow-scrolling:touch;
  }
  .hir-seg{
    flex:0 0 auto;
    min-width:145px;
  }
}

@media (prefers-reduced-motion:reduce){
  .hir-dim{opacity:1}
  .hir-off{opacity:1}
  .hir-line-active{
    animation:none !important;
  }
  .hir-pulse-ring{
    animation:none !important;
  }
}
`;
