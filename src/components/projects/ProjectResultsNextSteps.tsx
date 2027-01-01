import { useState, useEffect } from "react";
import { Award, ArrowRight, X, ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from "lucide-react";
import { Link } from "@tanstack/react-router";
import type { PortfolioProject } from "@/lib/portfolio-projects";
import { ProjectCard } from "@/components/portfolio/ProjectCard";
import { CaseStudySectionHeader } from "./CaseStudySectionHeader";

interface ProjectResultsNextStepsProps {
  project: PortfolioProject;
  prevProject: PortfolioProject | null;
  nextProject: PortfolioProject | null;
  relatedProjects: PortfolioProject[];
}

export function ProjectResultsNextSteps({
  project,
  prevProject,
  nextProject,
  relatedProjects,
}: ProjectResultsNextStepsProps) {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [zoomed, setZoomed] = useState(false);

  const screenshots = project.screenshots ?? [];

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxIdx(null);
        setZoomed(false);
      } else if (e.key === "ArrowRight" && screenshots.length > 1) {
        setLightboxIdx((prev) => (prev === null ? null : (prev + 1) % screenshots.length));
      } else if (e.key === "ArrowLeft" && screenshots.length > 1) {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev - 1 + screenshots.length) % screenshots.length,
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIdx, screenshots.length]);
  return (
    <div className="space-y-12 pb-12">
      {/* Challenges & Results */}
      {(project.challenges || project.results) && (
        <section id="results" className="space-y-4 scroll-mt-24">
          <CaseStudySectionHeader label="07 / OUTCOMES" title="Measurable Results &amp; Impact" />

          <div className="space-y-6">
            {project.results && (
              <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 dark:border-emerald-900/40 dark:bg-emerald-950/20 p-6 shadow-2xs">
                <div className="flex items-center gap-2.5 mb-3">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    <Award className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="mono text-xs font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400 block">
                      Production Outcomes
                    </span>
                    <h3 className="heading-card text-lg sm:text-xl font-bold text-carbon dark:text-white">
                      Measurable Results
                    </h3>
                  </div>
                </div>
                <p className="text-sm md:text-base text-neutral-700 dark:text-neutral-300 leading-relaxed whitespace-pre-line measure-readable">
                  {project.results}
                </p>
              </div>
            )}

            {project.challenges && (
              <div
                id="challenges"
                className="rounded-xl border border-[#E5E5DF] dark:border-white/10 bg-white dark:bg-neutral-900 p-6 shadow-2xs scroll-mt-24"
              >
                <span className="mono text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-2">
                  Lessons Learned &amp; Challenges Overcome
                </span>
                <p className="text-sm md:text-base text-muted-foreground leading-relaxed whitespace-pre-line measure-readable">
                  {project.challenges}
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Screenshots / Artifacts */}
      {screenshots.length > 0 && (
        <section id="screenshots" className="space-y-4 scroll-mt-24">
          <CaseStudySectionHeader
            label="08 / ARTIFACTS"
            title="Technical Verification &amp; Screenshots"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {screenshots.map((url, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setZoomed(false);
                  setLightboxIdx(idx);
                }}
                className="group relative overflow-hidden rounded-xl border border-[#E5E5DF] dark:border-white/10 bg-white dark:bg-neutral-900 shadow-2xs text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                aria-label={`Open ${project.title} technical artifact ${idx + 1} in lightbox`}
              >
                <img
                  src={url}
                  alt={`${project.title} technical artifact ${idx + 1}`}
                  className="w-full object-cover transition-transform duration-200 group-hover:scale-[1.01]"
                  loading="lazy"
                />
                <span className="mono absolute bottom-2.5 right-2.5 rounded bg-black/75 px-2 py-0.5 text-[10px] font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">
                  Click to inspect
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Accessible Artifact Lightbox */}
      {lightboxIdx !== null && screenshots[lightboxIdx] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${project.title} artifact preview`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
          onClick={() => {
            setLightboxIdx(null);
            setZoomed(false);
          }}
        >
          <div
            className="relative flex max-h-[90dvh] w-full max-w-[90vw] flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
              <span className="mono text-xs font-semibold text-text">
                {project.title} · Artifact {lightboxIdx + 1} of {screenshots.length}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setZoomed((z) => !z)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-surface-muted text-text hover:border-accent cursor-pointer"
                  aria-label={zoomed ? "Reset zoom" : "Zoom in"}
                >
                  {zoomed ? <ZoomOut className="h-4 w-4" /> : <ZoomIn className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLightboxIdx(null);
                    setZoomed(false);
                  }}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-surface-muted text-text hover:border-accent cursor-pointer"
                  aria-label="Close artifact preview"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="relative flex-1 overflow-auto bg-black/5 p-4 flex items-center justify-center">
              <img
                src={screenshots[lightboxIdx]}
                alt={`${project.title} technical artifact ${lightboxIdx + 1}`}
                className={`max-h-[75dvh] rounded object-contain transition-transform duration-200 ${
                  zoomed ? "scale-150 cursor-zoom-out" : "cursor-zoom-in"
                }`}
                onClick={() => setZoomed((z) => !z)}
              />
            </div>

            {screenshots.length > 1 && (
              <div className="flex items-center justify-between border-t border-border px-4 py-2.5">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx((lightboxIdx - 1 + screenshots.length) % screenshots.length)
                  }
                  className="mono inline-flex items-center gap-1 rounded-md border border-border px-3 py-1 text-xs font-medium text-text hover:border-accent cursor-pointer"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxIdx((lightboxIdx + 1) % screenshots.length)}
                  className="mono inline-flex items-center gap-1 rounded-md border border-border px-3 py-1 text-xs font-medium text-text hover:border-accent cursor-pointer"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Prev / Next Case Study Links */}
      <nav
        aria-label="Previous and Next Case Studies"
        className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-8 border-t border-[#E5E5DF] dark:border-white/10"
      >
        {prevProject ? (
          <Link
            to="/projects/$slug"
            params={{ slug: prevProject.slug }}
            className="group flex flex-col p-5 rounded-xl border border-[#E5E5DF] dark:border-white/10 bg-white dark:bg-neutral-900 shadow-2xs hover:border-cobalt transition-colors"
          >
            <span className="mono text-xs text-muted-foreground uppercase font-semibold">
              &larr; Previous Case Study
            </span>
            <span className="text-sm sm:text-base font-bold text-carbon dark:text-white group-hover:text-cobalt transition-colors truncate mt-1">
              {prevProject.title}
            </span>
          </Link>
        ) : (
          <div />
        )}

        {nextProject ? (
          <Link
            to="/projects/$slug"
            params={{ slug: nextProject.slug }}
            className="group flex flex-col items-end p-5 rounded-xl border border-[#E5E5DF] dark:border-white/10 bg-white dark:bg-neutral-900 shadow-2xs hover:border-cobalt transition-colors text-right"
          >
            <span className="mono text-xs text-muted-foreground uppercase font-semibold">
              Next Case Study &rarr;
            </span>
            <span className="text-sm sm:text-base font-bold text-carbon dark:text-white group-hover:text-cobalt transition-colors truncate mt-1">
              {nextProject.title}
            </span>
          </Link>
        ) : (
          <div />
        )}
      </nav>

      {/* Related Projects Showcase */}
      {relatedProjects.length > 0 && (
        <section id="related" className="space-y-4 pt-4 scroll-mt-24">
          <div className="flex items-center justify-between">
            <CaseStudySectionHeader
              label="RELATED WORK"
              title="More Cloud &amp; DevOps Case Studies"
            />
            <Link
              to="/projects"
              className="mono text-xs font-semibold text-cobalt hover:underline inline-flex items-center gap-1 shrink-0 pt-8"
            >
              <span>All Projects</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedProjects.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
