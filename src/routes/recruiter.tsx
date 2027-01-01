import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Award,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Github,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  Printer,
  UserPlus,
} from "lucide-react";
import { toast } from "sonner";

import { Navigation } from "@/components/portfolio/Navigation";
import { Footer } from "@/components/portfolio/Footer";
import { CommandPalette } from "@/components/portfolio/CommandPalette";
import { AskPiyushAI } from "@/components/portfolio/AskPiyushAI";
import {
  CERTS_DATA,
  EDUCATION_DATA,
  EXPERIENCE_DATA,
  SKILL_CATEGORIES_DATA,
} from "@/data/portfolio-data";
import { INITIAL_PORTFOLIO_PROJECTS } from "@/lib/portfolio-projects";
import { GITHUB, LINKEDIN, SITE_URL } from "@/lib/site";

const RECRUITER_URL = `${SITE_URL}/recruiter`;
const RECRUITER_EMAIL = "piyush@piyushprasad.in";

export const Route = createFileRoute("/recruiter")({
  head: () => ({
    meta: [
      { title: "Recruiter Profile | Piyush Prasad" },
      {
        name: "description",
        content:
          "Concise 30-second recruiter summary of Piyush Prasad — Cloud & DevOps Engineer experienced in AWS, Linux, Terraform, Docker, GitHub Actions, Prometheus, and Grafana.",
      },
      { property: "og:type", content: "profile" },
      { property: "og:title", content: "Recruiter Profile | Piyush Prasad" },
      {
        property: "og:description",
        content: "Concise 30-second recruiter summary of Piyush Prasad — Cloud & DevOps Engineer.",
      },
      { property: "og:url", content: RECRUITER_URL },
      { property: "og:image", content: `${SITE_URL}/og/portfolio-preview-v2.png` },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Recruiter Profile | Piyush Prasad" },
      {
        name: "twitter:description",
        content: "Concise 30-second recruiter summary of Piyush Prasad — Cloud & DevOps Engineer.",
      },
      { name: "twitter:image", content: `${SITE_URL}/og/portfolio-preview-v2.png` },
    ],
    links: [{ rel: "canonical", href: RECRUITER_URL }],
  }),
  component: RecruiterPage,
});

function RecruiterPage() {
  const [copied, setCopied] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const selectedProjects = INITIAL_PORTFOLIO_PROJECTS.filter((p) => p.is_published).slice(0, 4);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(RECRUITER_URL);
      setCopied(true);
      toast.success("Recruiter profile link copied.");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy link");
    }
  };

  const handleDownloadSummaryPdf = async () => {
    if (downloadingPdf) return;
    setDownloadingPdf(true);
    try {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const margin = 16;
      const maxWidth = 178;
      let y = 18;

      const writeLine = (text: string, size: number, bold = false, gap = 4.5) => {
        doc.setFont("helvetica", bold ? "bold" : "normal");
        doc.setFontSize(size);
        const lines = doc.splitTextToSize(text, maxWidth) as string[];
        for (const line of lines) {
          if (y > 276) {
            doc.addPage();
            y = 18;
          }
          doc.text(line, margin, y);
          y += size * 0.43;
        }
        y += gap;
      };

      doc.setTextColor(20, 20, 20);
      writeLine("Piyush Prasad", 20, true, 2);
      doc.setTextColor(36, 84, 255);
      writeLine("Cloud & DevOps Engineer · Navi Mumbai, India", 11, true, 2);
      doc.setTextColor(87, 93, 104);
      writeLine(
        `Email: ${RECRUITER_EMAIL} · Portfolio: ${SITE_URL} · GitHub: ${GITHUB} · LinkedIn: ${LINKEDIN}`,
        9,
        false,
        6,
      );

      doc.setTextColor(20, 20, 20);
      writeLine("Professional Summary", 12, true, 2);
      writeLine(
        "Cloud and DevOps Engineer with hands-on experience in infrastructure administration, AWS cloud services, Linux environments, CI/CD automation and monitoring. Experienced in managing DNS, hosting services, IT operations and infrastructure maintenance, with practical projects involving Terraform, Docker, GitHub Actions, Prometheus and Grafana.",
        10,
        false,
        5,
      );

      writeLine("Experience", 12, true, 2);
      for (const comp of EXPERIENCE_DATA) {
        for (const pos of comp.positions) {
          writeLine(`${pos.role} — ${comp.company} (${pos.period})`, 10, true, 1.5);
          for (const bullet of pos.bullets.slice(0, 4)) {
            writeLine(`• ${bullet}`, 9.5, false, 1.5);
          }
          y += 2;
        }
      }

      writeLine("Selected Projects", 12, true, 2);
      for (const proj of selectedProjects) {
        writeLine(`${proj.title} [${proj.status}]`, 10, true, 1);
        writeLine(proj.short_description, 9.5, false, 3);
      }

      writeLine("Education & Certifications", 12, true, 2);
      for (const edu of EDUCATION_DATA) {
        writeLine(`${edu.degree} — ${edu.school} (${edu.period})`, 9.5, false, 1.5);
      }

      doc.save("Piyush-Prasad-Professional-Summary.pdf");
    } finally {
      setDownloadingPdf(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-background text-text selection:bg-accent selection:text-text-on-accent">
      <div className="print:hidden">
        <Navigation />
      </div>

      <main className="relative z-10 pt-28 pb-24 print:pt-4 print:pb-4">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 space-y-8 print:space-y-5">
          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4 print:hidden">
            <span className="mono text-xs font-bold uppercase tracking-widest text-accent">
              Recruiter Profile · 30-Second Overview
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="mono inline-flex items-center gap-1.5 rounded-[6px] border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-text hover:border-accent cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Print Profile</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadSummaryPdf}
                disabled={downloadingPdf}
                className="mono inline-flex items-center gap-1.5 rounded-[6px] border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-text hover:border-accent cursor-pointer disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{downloadingPdf ? "Exporting..." : "Summary PDF"}</span>
              </button>
              <button
                type="button"
                onClick={handleCopyLink}
                className="mono inline-flex items-center gap-1.5 rounded-[6px] border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-text hover:border-accent cursor-pointer"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>{copied ? "Copied" : "Copy Link"}</span>
              </button>
            </div>
          </div>

          {/* 01. Professional Header */}
          <section className="rounded-[12px] border border-border bg-surface p-6 shadow-2xs print:border-0 print:p-0 print:shadow-none">
            <div className="flex flex-col sm:flex-row items-start gap-5">
              <div className="h-28 w-24 shrink-0 overflow-hidden rounded-[10px] border-2 border-[#141414] bg-surface">
                <img
                  src="/images/piyush-prasad-portrait.jpg"
                  alt="Piyush Prasad"
                  className="h-full w-full object-cover object-top"
                />
              </div>

              <div className="flex-1 min-w-0">
                <h1 className="font-serif text-3xl sm:text-4xl font-normal tracking-tight text-text">
                  Piyush Prasad
                </h1>
                <p className="text-base font-semibold text-accent mt-0.5">
                  Cloud &amp; DevOps Engineer
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-text-muted">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-accent" />
                    Navi Mumbai, India
                  </span>
                  <a
                    href={`mailto:${RECRUITER_EMAIL}`}
                    className="hover:text-accent inline-flex items-center gap-1"
                  >
                    <Mail className="h-3.5 w-3.5 text-accent" />
                    {RECRUITER_EMAIL}
                  </a>
                  <a
                    href={LINKEDIN}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-accent inline-flex items-center gap-1"
                  >
                    <Linkedin className="h-3.5 w-3.5 text-accent" />
                    LinkedIn
                  </a>
                  <a
                    href={GITHUB}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-accent inline-flex items-center gap-1"
                  >
                    <Github className="h-3.5 w-3.5 text-accent" />
                    GitHub
                  </a>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2.5 print:hidden">
                  <a
                    href="/api/resume"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-[6px] bg-accent px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-accent-hover transition-colors"
                  >
                    <FileText className="h-4 w-4" />
                    <span>Download Résumé</span>
                  </a>
                  <a
                    href="/api/contact/vcard"
                    download="Piyush-Prasad.vcf"
                    className="inline-flex items-center gap-1.5 rounded-[6px] border border-border bg-surface px-3.5 py-2 text-xs sm:text-sm font-semibold text-text hover:border-accent hover:text-accent transition-colors"
                  >
                    <UserPlus className="h-4 w-4" />
                    <span>Save Contact</span>
                  </a>
                  <Link
                    to="/"
                    className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-accent hover:underline px-2 py-1"
                  >
                    <span>View Full Portfolio</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </section>

          {/* 02. Professional Summary */}
          <section className="rounded-[12px] border border-border bg-surface p-6 shadow-2xs print:border-0 print:p-0 print:shadow-none">
            <h2 className="mono text-xs font-bold uppercase tracking-widest text-accent mb-2">
              Professional Summary
            </h2>
            <p className="text-sm sm:text-base text-text/90 leading-relaxed">
              Cloud and DevOps Engineer with hands-on experience in infrastructure administration,
              AWS cloud services, Linux environments, CI/CD automation and monitoring. Experienced
              in managing DNS, hosting services, IT operations and infrastructure maintenance, with
              practical projects involving Terraform, Docker, GitHub Actions, Prometheus and
              Grafana.
            </p>
          </section>

          {/* 03. Core Technical Skills */}
          <section className="rounded-[12px] border border-border bg-surface p-6 shadow-2xs print:border-0 print:p-0 print:shadow-none">
            <h2 className="mono text-xs font-bold uppercase tracking-widest text-accent mb-3">
              Core Technical Skills
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {SKILL_CATEGORIES_DATA.map((cat) => (
                <div key={cat.label} className="space-y-1.5">
                  <div className="text-xs font-bold text-text">{cat.label}</div>
                  <div className="flex flex-wrap gap-1.5">
                    {cat.tags.map((tag) => (
                      <span
                        key={tag}
                        className="mono rounded border border-border bg-surface-muted px-2 py-0.5 text-[11px] text-text/90"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 04. Professional Experience */}
          <section className="rounded-[12px] border border-border bg-surface p-6 shadow-2xs space-y-5 print:border-0 print:p-0 print:shadow-none">
            <h2 className="mono text-xs font-bold uppercase tracking-widest text-accent">
              Professional Experience
            </h2>
            {EXPERIENCE_DATA.map((comp) => (
              <div key={comp.company} className="space-y-4 print:break-inside-avoid">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border/70 pb-2">
                  <div>
                    <h3 className="text-base font-bold text-text">{comp.company}</h3>
                    {comp.location && (
                      <span className="text-xs text-text-muted">{comp.location}</span>
                    )}
                  </div>
                  <span className="mono text-xs font-semibold text-text-muted">{comp.period}</span>
                </div>
                <div className="space-y-3">
                  {comp.positions.map((pos) => (
                    <div key={`${pos.role}-${pos.period}`} className="print:break-inside-avoid">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="text-sm font-bold text-text">{pos.role}</span>
                        <span className="mono text-xs text-text-muted">{pos.period}</span>
                      </div>
                      <ul className="mt-1.5 list-disc pl-5 space-y-1 text-xs sm:text-sm text-text/90">
                        {pos.bullets.slice(0, 4).map((b) => (
                          <li key={b}>{b}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </section>

          {/* 05. Selected Engineering Projects */}
          <section className="rounded-[12px] border border-border bg-surface p-6 shadow-2xs space-y-4 print:border-0 print:p-0 print:shadow-none">
            <h2 className="mono text-xs font-bold uppercase tracking-widest text-accent">
              Selected Engineering Projects
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {selectedProjects.map((proj) => (
                <div
                  key={proj.slug}
                  className="rounded-[8px] border border-border bg-surface-muted/40 p-4 flex flex-col justify-between gap-3 print:break-inside-avoid"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="mono text-[10px] font-bold uppercase tracking-wider text-accent">
                        {proj.category}
                      </span>
                      <span className="mono text-[10px] text-text-muted">{proj.status}</span>
                    </div>
                    <h3 className="text-sm font-bold text-text">{proj.title}</h3>
                    <p className="mt-1 text-xs text-text-muted leading-relaxed">
                      {proj.short_description}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-border/60">
                    <span className="mono text-[11px] text-text-muted truncate">
                      {proj.technologies.slice(0, 3).join(" · ")}
                    </span>
                    <Link
                      to="/projects/$slug"
                      params={{ slug: proj.slug }}
                      className="mono inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline shrink-0 print:hidden"
                    >
                      <span>Case Study</span>
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 06 & 07. Certifications & Education */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <section className="rounded-[12px] border border-border bg-surface p-6 shadow-2xs space-y-3 print:border-0 print:p-0 print:shadow-none print:break-inside-avoid">
              <div className="flex items-center gap-2">
                <Award className="h-4 w-4 text-accent" />
                <h2 className="mono text-xs font-bold uppercase tracking-widest text-accent">
                  Certifications &amp; Courses
                </h2>
              </div>
              <ul className="space-y-2 text-xs sm:text-sm">
                {CERTS_DATA.slice(0, 5).map((cert) => (
                  <li key={cert.name} className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-semibold text-text">{cert.name}</div>
                      <div className="text-xs text-text-muted">{cert.issuer}</div>
                    </div>
                    {cert.url && (
                      <a
                        href={cert.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Verify ${cert.name}`}
                        className="text-accent hover:underline shrink-0 print:hidden"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-[12px] border border-border bg-surface p-6 shadow-2xs space-y-3 print:border-0 print:p-0 print:shadow-none print:break-inside-avoid">
              <div className="flex items-center gap-2">
                <GraduationCap className="h-4 w-4 text-accent" />
                <h2 className="mono text-xs font-bold uppercase tracking-widest text-accent">
                  Education
                </h2>
              </div>
              <ul className="space-y-2.5 text-xs sm:text-sm">
                {EDUCATION_DATA.map((edu) => (
                  <li key={edu.degree}>
                    <div className="font-semibold text-text">{edu.degree}</div>
                    <div className="text-xs text-text-muted">
                      {edu.school} · {edu.period}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </main>

      <div className="print:hidden">
        <Footer />
        <CommandPalette />
        <AskPiyushAI />
      </div>
    </div>
  );
}
