import { useState, useEffect } from "react";
import { GITHUB, LINKEDIN, EMAIL, SUPPORT_EMAIL, PHONE } from "@/lib/site";
import {
  ArrowUp,
  ArrowUpRight,
  Github,
  Linkedin,
  Mail,
  FileText,
  BookOpen,
  MapPin,
  Clock,
  Terminal,
  ShieldCheck,
  Check,
  Copy,
  Cpu,
} from "lucide-react";
import { toast } from "sonner";
import brandLogo from "@/assets/piyush-logo.png";

interface SectionLink {
  num: string;
  label: string;
  href: string;
}

const SECTION_LINKS: SectionLink[] = [
  { num: "00", label: "Home", href: "/#hero" },
  { num: "01", label: "Featured Projects", href: "/#projects" },
  { num: "02", label: "Experience", href: "/#experience" },
  { num: "03", label: "Technical Skills", href: "/#skills" },
  { num: "04", label: "Architecture", href: "/#architecture" },
  { num: "05", label: "Certifications & Education", href: "/#certifications" },
  { num: "06", label: "Contact", href: "/#contact" },
];

const OPEN_FOR_ROLES_EMAIL = "piyush@piyushprasad.in";

export function Footer() {
  const [copied, setCopied] = useState(false);
  const [copiedSupport, setCopiedSupport] = useState(false);
  const [istTime, setIstTime] = useState<string>("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const formatted = new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
      }).format(now);
      setIstTime(formatted);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(OPEN_FOR_ROLES_EMAIL);
      setCopied(true);
      toast.success("Email copied to clipboard!", { description: OPEN_FOR_ROLES_EMAIL });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy email");
    }
  };

  const handleCopySupportEmail = async () => {
    try {
      await navigator.clipboard.writeText(SUPPORT_EMAIL);
      setCopiedSupport(true);
      toast.success("Support email copied to clipboard!", { description: SUPPORT_EMAIL });
      setTimeout(() => setCopiedSupport(false), 2000);
    } catch {
      toast.error("Failed to copy support email");
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative border-t border-border bg-surface-muted/90 pt-12 pb-8 text-text">
      {/* Subtle blueprint grid pattern */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.03] text-text"
        style={{
          backgroundImage:
            "linear-gradient(currentColor 1px, transparent 1px), linear-gradient(90deg, currentColor 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />

      <div className="relative mx-auto max-w-[1280px] px-4 sm:px-6 md:px-10">
        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-8 pb-10 border-b border-border/80">
          {/* Identity & Bio Column */}
          <div className="flex flex-col justify-between space-y-6 lg:col-span-5">
            <div>
              {/* Monogram Brand Header */}
              <div className="flex items-center gap-3">
                <div className="flex h-9 items-center justify-center border border-border bg-surface px-2.5 shadow-2xs">
                  <img
                    src={brandLogo}
                    alt="Piyush Prasad"
                    className="h-5 sm:h-6 w-auto object-contain"
                    onError={(e) => {
                      const target = e.currentTarget;
                      target.style.display = "none";
                      if (target.parentElement) {
                        target.parentElement.innerHTML =
                          '<span class="mono font-bold text-accent text-[12px]">PP</span>';
                      }
                    }}
                  />
                </div>
                <div>
                  <h3 className="text-base font-bold tracking-tight text-text">Piyush Prasad</h3>
                  <p className="mono text-xs text-muted-foreground uppercase tracking-wider">
                    Cloud &amp; DevOps Engineer
                  </p>
                </div>
              </div>

              {/* Bio summary */}
              <p className="mt-4 max-w-md text-sm leading-relaxed text-text-muted measure-readable">
                Specializing in AWS cloud infrastructure, Linux server hardening, automated CI/CD
                pipelines, Docker containerization, and production observability with Prometheus
                &amp; Grafana.
              </p>

              {/* Status pill & 1-click copy */}
              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                <div className="inline-flex items-center gap-1.5 border border-border bg-surface px-3 py-1.5 text-xs font-mono shadow-2xs">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
                  </span>
                  <span className="text-text-muted font-medium">OPEN FOR ROLES</span>
                </div>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 border border-border bg-surface px-3.5 py-1.5 text-xs sm:text-sm font-mono text-text/80 transition-all hover:border-accent hover:text-accent shadow-2xs cursor-pointer"
                  title="Copy primary email to clipboard"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-success" />
                      <span className="text-success font-semibold">COPIED!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-accent" />
                      <span>{OPEN_FOR_ROLES_EMAIL}</span>
                    </>
                  )}
                </button>
              </div>

              {/* Secondary Support Query Email Option */}
              <div className="mt-3.5 border-t border-border/70 pt-3">
                <span className="mono text-xs text-muted-foreground uppercase tracking-wider block">
                  For any queries, feel free to contact me:
                </span>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  <a
                    href={`mailto:${SUPPORT_EMAIL}`}
                    className="group inline-flex items-center gap-1.5 border border-border bg-surface px-3.5 py-1.5 text-xs sm:text-sm font-mono font-bold text-text transition-all hover:border-accent hover:text-accent shadow-2xs cursor-pointer"
                    title={`Send query to ${SUPPORT_EMAIL}`}
                  >
                    <Mail className="h-3.5 w-3.5 text-accent" />
                    <span>{SUPPORT_EMAIL}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-text/40 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent" />
                  </a>

                  <button
                    type="button"
                    onClick={handleCopySupportEmail}
                    className="inline-flex items-center gap-1.5 border border-border bg-surface px-3 py-1.5 text-xs sm:text-sm font-mono font-semibold text-text/80 transition-all hover:border-accent hover:text-accent shadow-2xs cursor-pointer"
                    title="Copy support email address"
                    aria-label="Copy support email address"
                  >
                    {copiedSupport ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-success" />
                        <span className="text-success font-semibold">COPIED!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 text-accent" />
                        <span>COPY</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Social & Contact Channels */}
            <div className="flex items-center gap-2 pt-2">
              <a
                href={GITHUB}
                target="_blank"
                rel="noreferrer"
                className="flex h-9 w-9 items-center justify-center border border-border bg-surface text-text-muted shadow-2xs transition-all hover:-translate-y-0.5 hover:border-accent hover:text-accent"
                aria-label="GitHub Profile"
              >
                <Github className="h-4 w-4" />
              </a>

              <a
                href={LINKEDIN}
                target="_blank"
                rel="noreferrer"
                className="flex h-9 w-9 items-center justify-center border border-border bg-surface text-text-muted shadow-2xs transition-all hover:-translate-y-0.5 hover:border-accent hover:text-accent"
                aria-label="LinkedIn Profile"
              >
                <Linkedin className="h-4 w-4" />
              </a>

              <a
                href={`mailto:${EMAIL}`}
                className="flex h-9 w-9 items-center justify-center border border-border bg-surface text-text-muted shadow-2xs transition-all hover:-translate-y-0.5 hover:border-accent hover:text-accent"
                aria-label={`Send Email to Primary Address (${EMAIL})`}
                title={`Primary Email: ${EMAIL}`}
              >
                <Mail className="h-4 w-4" />
              </a>

              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="flex h-9 w-9 items-center justify-center border border-border bg-surface text-text-muted shadow-2xs transition-all hover:-translate-y-0.5 hover:border-accent hover:text-accent"
                aria-label={`Send Query to Support Address (${SUPPORT_EMAIL})`}
                title={`Support Queries: ${SUPPORT_EMAIL}`}
              >
                <Mail className="h-4 w-4 text-accent" />
              </a>
            </div>
          </div>

          {/* Quick Navigation Directory */}
          <div className="lg:col-span-3">
            <div className="mono mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-accent">
              <span>INDEX // DIRECTORY</span>
              <span className="h-px flex-1 bg-border/80" />
            </div>

            <ul className="space-y-2 text-xs sm:text-sm font-mono">
              {SECTION_LINKS.map((item) => (
                <li key={item.num}>
                  <a
                    href={item.href}
                    className="group flex items-center justify-between border-b border-border/40 py-1.5 text-text-muted transition-colors hover:text-accent hover:border-accent/40"
                  >
                    <span className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground group-hover:text-accent transition-colors">
                        {item.num}
                      </span>
                      <span className="font-medium text-text group-hover:text-accent transition-colors">
                        {item.label}
                      </span>
                    </span>
                    <ArrowUpRight className="h-3 w-3 text-border transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources & Technical Infrastructure Column */}
          <div className="flex flex-col justify-between space-y-6 lg:col-span-4">
            <div>
              <div className="mono mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-accent">
                <span>RESOURCES &amp; DOCS</span>
                <span className="h-px flex-1 bg-border/80" />
              </div>

              <div className="space-y-2.5">
                {/* Technical Blog & Learning Center Hub Card */}
                <a
                  href="/blog"
                  className="group flex items-center justify-between border border-accent/40 bg-accent/5 p-3 shadow-2xs transition-all hover:-translate-y-0.5 hover:border-accent"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-7 w-7 items-center justify-center rounded-xs bg-surface border border-accent/40 text-accent">
                      <BookOpen className="h-3.5 w-3.5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs sm:text-sm font-bold text-text group-hover:text-accent transition-colors">
                          Technical Blog &amp; Learning Center
                        </span>
                        <span className="mono text-[9px] font-bold px-1.5 py-0.2 border border-accent/30 bg-accent/10 text-accent uppercase">
                          Hub
                        </span>
                      </div>
                      <div className="mono text-xs text-muted-foreground">
                        Tutorials, architectures &amp; engineering guides
                      </div>
                    </div>
                  </div>
                  <ArrowUpRight className="h-3.5 w-3.5 text-accent transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>

                {/* Architecture Explorer Card */}
                <a
                  href="/architecture"
                  className="group flex items-center justify-between border border-border bg-surface p-3 shadow-2xs transition-all hover:-translate-y-0.5 hover:border-accent"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-7 w-7 items-center justify-center rounded-xs bg-surface border border-border text-accent">
                      <Cpu className="h-3.5 w-3.5" />
                    </div>
                    <div>
                      <div className="text-xs sm:text-sm font-semibold text-text group-hover:text-accent transition-colors">
                        Interactive Architecture Explorer
                      </div>
                      <div className="mono text-xs text-muted-foreground">
                        Live deployment topology &amp; flow inspection
                      </div>
                    </div>
                  </div>
                  <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent" />
                </a>

                {/* Resume Card */}
                <a
                  href="/resume"
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center justify-between border border-border bg-surface p-3 shadow-2xs transition-all hover:-translate-y-0.5 hover:border-accent"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-7 w-7 items-center justify-center rounded-xs bg-surface border border-border text-accent">
                      <FileText className="h-3.5 w-3.5" />
                    </div>
                    <div>
                      <div className="text-xs sm:text-sm font-semibold text-text group-hover:text-accent transition-colors">
                        Interactive Resume Document
                      </div>
                      <div className="mono text-xs text-muted-foreground">
                        Web viewer &amp; printable PDF
                      </div>
                    </div>
                  </div>
                  <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent" />
                </a>

                {/* Compact Secondary Feature Links */}
                <div className="grid grid-cols-2 gap-2 pt-1 text-xs font-mono">
                  <a
                    href="/deployments"
                    className="flex items-center justify-between rounded-xs border border-border bg-surface px-3 py-2 text-text hover:border-accent hover:text-accent transition-colors"
                  >
                    <span>Deployments</span>
                    <ArrowUpRight className="h-3 w-3 shrink-0" />
                  </a>
                  <a
                    href="/card"
                    className="flex items-center justify-between rounded-xs border border-border bg-surface px-3 py-2 text-text hover:border-accent hover:text-accent transition-colors"
                  >
                    <span>Digital Card</span>
                    <ArrowUpRight className="h-3 w-3 shrink-0" />
                  </a>
                  <a
                    href="/recruiter"
                    className="flex items-center justify-between rounded-xs border border-border bg-surface px-3 py-2 text-text hover:border-accent hover:text-accent transition-colors"
                  >
                    <span>Recruiter View</span>
                    <ArrowUpRight className="h-3 w-3 shrink-0" />
                  </a>
                  <a
                    href="/architecture?mode=simulation"
                    className="flex items-center justify-between rounded-xs border border-border bg-surface px-3 py-2 text-text hover:border-accent hover:text-accent transition-colors"
                  >
                    <span>Failure Simulator</span>
                    <ArrowUpRight className="h-3 w-3 shrink-0" />
                  </a>
                </div>
              </div>
            </div>

            {/* Location & Live IST Clock */}
            <div className="flex items-center justify-between border-t border-border/70 pt-3 text-xs font-mono text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-accent" />
                <span>Navi Mumbai, MH, India</span>
              </span>
              <span className="inline-flex items-center gap-1.5 border border-border bg-surface px-2.5 py-0.5 text-xs text-text-muted shadow-2xs font-mono font-medium">
                <Clock className="h-3.5 w-3.5 text-accent" />
                <span className="tabular-nums">{istTime || "IST"}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Technical Bar (right & bottom clearance prevents floating AI launcher overlap) */}
        <div className="mt-8 flex flex-col items-center justify-between gap-4 pb-16 sm:pb-0 sm:pr-20 text-xs font-mono text-muted-foreground sm:flex-row">
          <div>
            &copy; {new Date().getFullYear()}{" "}
            <span className="font-semibold text-text">PIYUSH PRASAD</span> &mdash; ALL RIGHTS
            RESERVED
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center justify-center sm:justify-end gap-2.5 sm:gap-3">
            {/* AWS Logo Tile */}
            <span
              className="inline-flex h-9 w-12 shrink-0 items-center justify-center rounded-xs border border-border bg-surface px-2 shadow-2xs"
              title="Amazon Web Services"
            >
              <img
                src="/tech-logos/aws.svg"
                alt="Amazon Web Services logo"
                width={36}
                height={23}
                className="h-auto w-auto max-h-[22px] sm:max-h-6 max-w-full object-contain dark:hidden"
                loading="lazy"
              />
              <img
                src="/tech-logos/aws-dark.svg"
                alt="Amazon Web Services logo"
                width={36}
                height={23}
                className="hidden h-auto w-auto max-h-[22px] sm:max-h-6 max-w-full object-contain dark:block"
                loading="lazy"
              />
            </span>

            {/* Microsoft Azure Logo Tile */}
            <span
              className="inline-flex h-9 w-12 shrink-0 items-center justify-center rounded-xs border border-border bg-surface px-2 shadow-2xs"
              title="Microsoft Azure"
            >
              <img
                src="/tech-logos/azure.svg"
                alt="Microsoft Azure logo"
                width={24}
                height={24}
                className="h-auto w-auto max-h-[22px] sm:max-h-6 max-w-full object-contain"
                loading="lazy"
              />
            </span>

            {/* Linux (Tux) Logo Tile */}
            <span
              className="inline-flex h-9 w-12 shrink-0 items-center justify-center rounded-xs border border-border bg-surface px-2 shadow-2xs"
              title="Linux"
            >
              <img
                src="/tech-logos/linux.svg"
                alt="Linux Tux penguin logo"
                width={21}
                height={24}
                className="h-auto w-auto max-h-[22px] sm:max-h-6 max-w-full object-contain"
                loading="lazy"
              />
            </span>

            {/* Terraform Logo Tile */}
            <span
              className="inline-flex h-9 w-12 shrink-0 items-center justify-center rounded-xs border border-border bg-surface px-2 shadow-2xs"
              title="Terraform"
            >
              <img
                src="/tech-logos/terraform.svg"
                alt="Terraform logo"
                width={21}
                height={24}
                className="h-auto w-auto max-h-[22px] sm:max-h-6 max-w-full object-contain"
                loading="lazy"
              />
            </span>

            {/* GitHub Octocat Logo Tile */}
            <span
              className="inline-flex h-9 w-12 shrink-0 items-center justify-center rounded-xs border border-border bg-surface px-2 shadow-2xs"
              title="GitHub"
            >
              <img
                src="/tech-logos/github.svg"
                alt="GitHub Octocat logo"
                width={24}
                height={23}
                className="h-auto w-auto max-h-[22px] sm:max-h-6 max-w-full object-contain"
                loading="lazy"
              />
            </span>

            {/* Smooth Scroll to Top Button */}
            <button
              type="button"
              onClick={scrollToTop}
              className="ml-1 sm:ml-2 inline-flex shrink-0 items-center gap-1 border border-border bg-surface px-3 py-1.5 text-xs font-bold text-text transition-all hover:border-accent hover:text-accent shadow-2xs cursor-pointer"
              title="Back to Top"
              aria-label="Back to top"
            >
              <span>TOP</span>
              <ArrowUp className="h-3.5 w-3.5 text-accent" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
