import { useState } from "react";
import { Github, ExternalLink, Share2, Check, CheckCircle2, Wrench, FileDown } from "lucide-react";
import type { PortfolioProject } from "@/lib/portfolio-projects";
import { STATUS_STYLES } from "@/lib/portfolio-projects";
import { resolveLogo } from "@/lib/tech-logo-registry";

interface ProjectHeroProps {
  project: PortfolioProject;
  copiedLink: boolean;
  onCopyLink: () => void;
}

export function ProjectHero({ project, copiedLink, onCopyLink }: ProjectHeroProps) {
  const [exportingPdf, setExportingPdf] = useState(false);

  const handleDownloadCaseStudy = async () => {
    if (exportingPdf) return;
    setExportingPdf(true);
    try {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const margin = 16;
      const maxWidth = 178;
      let y = 18;

      const addWrappedText = (text: string, size: number, bold = false, gap = 6) => {
        if (!text.trim()) return;
        doc.setFont("helvetica", bold ? "bold" : "normal");
        doc.setFontSize(size);
        const lines = doc.splitTextToSize(text, maxWidth) as string[];
        for (const line of lines) {
          if (y > 276) {
            doc.addPage();
            y = 18;
          }
          doc.text(line, margin, y);
          y += size * 0.45;
        }
        y += gap;
      };

      doc.setTextColor(36, 84, 255);
      addWrappedText(`PIYUSH PRASAD · CLOUD & DEVOPS CASE STUDY`, 9, true, 3);
      doc.setTextColor(20, 20, 20);
      addWrappedText(project.title, 18, true, 4);
      doc.setTextColor(87, 93, 104);
      addWrappedText(`${project.category} · Status: ${project.status}`, 10, false, 6);
      doc.setTextColor(20, 20, 20);
      addWrappedText("Overview", 12, true, 2);
      addWrappedText(project.short_description, 10, false, 5);
      if (project.problem_solved) {
        addWrappedText("Problem Statement", 12, true, 2);
        addWrappedText(project.problem_solved, 10, false, 5);
      }
      if (project.solution) {
        addWrappedText("Solution", 12, true, 2);
        addWrappedText(project.solution, 10, false, 5);
      }
      if (project.technologies.length > 0) {
        addWrappedText("Technology Stack", 12, true, 2);
        addWrappedText(project.technologies.join(", "), 10, false, 5);
      }
      if (project.results) {
        addWrappedText("Verified Outcomes", 12, true, 2);
        addWrappedText(project.results, 10, false, 5);
      }
      doc.setTextColor(87, 93, 104);
      addWrappedText(
        `Source: https://www.piyushprasad.in/projects/${project.slug}${project.repository_url ? ` · Repo: ${project.repository_url}` : ""}`,
        8.5,
        false,
        2,
      );

      doc.save(`Piyush-Prasad-${project.slug}-Case-Study.pdf`);
    } finally {
      setExportingPdf(false);
    }
  };
  const statusConfig = STATUS_STYLES[project.status] || STATUS_STYLES["Personal Project"];

  // OnixMall opening summary: bring contribution & one verifiable result above stack badges
  const isOnixMall = project.slug.toLowerCase() === "onixmall";
  const firstVerifiedResult = project.results
    ? project.results.split(/(?<=\.)\s+/)[0]?.trim() || project.results
    : null;
  const heroLogos = project.technologies.map((tech) => ({
    tech,
    logo: resolveLogo(tech),
  }));

  return (
    <div className="border-b border-[#E5E5DF] dark:border-white/10 pb-10">
      {/* Category & Status Pill */}
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <span className="mono text-xs font-bold uppercase tracking-widest text-cobalt">
          {project.category}
        </span>
        <span className="h-1.5 w-1.5 rounded-full bg-cobalt" />
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold tracking-wide border shadow-2xs ${statusConfig.bg} ${statusConfig.text} ${statusConfig.border}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${statusConfig.dot}`} />
          {statusConfig.label}
        </span>
        {project.deployment_environment && (
          <span className="mono text-xs text-muted-foreground">
            &bull; {project.deployment_environment}
          </span>
        )}
      </div>

      {/* Main Title */}
      <h1 className="heading-section text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-carbon dark:text-white leading-tight">
        {project.title}
      </h1>

      {/* Short Technical Description */}
      <p className="mt-4 text-base md:text-lg text-muted-foreground max-w-4xl leading-relaxed measure-readable">
        {project.short_description}
      </p>

      {/* Opening Contribution & Verifiable Result Summary (above stack badges for OnixMall) */}
      {isOnixMall && (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl">
          <div className="rounded-lg border border-border bg-surface p-4 shadow-2xs">
            <div className="flex items-center gap-2 text-accent mb-1.5">
              <Wrench className="h-3.5 w-3.5 shrink-0" />
              <span className="mono text-xs font-bold uppercase tracking-wider">
                My Contribution
              </span>
            </div>
            <p className="text-sm text-text/90 leading-relaxed">
              Designed and deployed the production-hardened AWS EC2 Linux cloud infrastructure,
              Prometheus &amp; Grafana telemetry stack, automated daily Trivy CVE scanning, and
              strict UFW firewall isolation.
            </p>
          </div>

          {firstVerifiedResult && (
            <div className="rounded-lg border border-emerald-200/80 bg-emerald-50/40 p-4 shadow-2xs">
              <div className="flex items-center gap-2 text-emerald-700 mb-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                <span className="mono text-xs font-bold uppercase tracking-wider">
                  Verified Result
                </span>
              </div>
              <p className="text-sm text-text/90 leading-relaxed">{firstVerifiedResult}</p>
            </div>
          )}
        </div>
      )}

      {/* Hero Technology Logos & Action Links */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-6 pt-6 border-t border-[#E5E5DF]/70 dark:border-white/5">
        {/* Tech Stack Logos Bar - Exact same technologies as Tech Stack section */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="mono text-xs font-bold uppercase tracking-wider text-muted-foreground mr-1">
            Stack:
          </span>
          {heroLogos.map(({ tech, logo }) => (
            <div
              key={tech}
              className="flex items-center gap-1.5 rounded-lg border border-[#E5E5DF] dark:border-white/10 bg-white dark:bg-neutral-900 px-2.5 py-1.5 shadow-2xs"
              title={logo ? logo.label : tech}
            >
              {logo && (
                <img
                  src={logo.src}
                  alt={logo.label}
                  className="h-4 w-4 object-contain shrink-0"
                  loading="lazy"
                />
              )}
              <span className="mono text-xs font-medium text-carbon dark:text-neutral-200">
                {tech}
              </span>
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {project.repository_url && (
            <a
              href={project.repository_url}
              target="_blank"
              rel="noopener noreferrer"
              className="mono inline-flex items-center gap-2 rounded-md border border-[#E5E5DF] dark:border-white/10 bg-white dark:bg-neutral-900 px-4 py-2.5 text-xs sm:text-sm font-semibold text-carbon dark:text-white hover:border-cobalt hover:text-cobalt transition-colors shadow-2xs"
              aria-label={`View ${project.title} repository on GitHub`}
            >
              <Github className="h-4 w-4" />
              <span>GitHub Repository</span>
            </a>
          )}

          {project.live_demo_url && (
            <a
              href={project.live_demo_url}
              target="_blank"
              rel="noopener noreferrer"
              className="mono inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2.5 text-xs sm:text-sm font-semibold text-text-on-accent hover:bg-accent-hover transition-colors shadow-2xs"
              aria-label={`Open live demonstration for ${project.title}`}
            >
              <ExternalLink className="h-4 w-4" />
              <span>Live Demonstration</span>
            </a>
          )}

          <button
            type="button"
            onClick={handleDownloadCaseStudy}
            disabled={exportingPdf}
            className="mono inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-text hover:border-accent hover:text-accent transition-colors shadow-2xs cursor-pointer disabled:opacity-60"
            aria-label={`Download ${project.title} case study PDF`}
          >
            <FileDown className="h-3.5 w-3.5" />
            <span>{exportingPdf ? "Generating PDF..." : "Download Case Study"}</span>
          </button>

          <button
            type="button"
            onClick={onCopyLink}
            className="mono inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-text hover:border-accent hover:text-accent transition-colors shadow-2xs cursor-pointer"
            aria-label="Share this case study"
          >
            {copiedLink ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-500" />
                <span className="text-emerald-600 dark:text-emerald-400">Link Copied!</span>
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5" />
                <span>Share</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
