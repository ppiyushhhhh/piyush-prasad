import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Github, ArrowUpRight } from "lucide-react";
import type { PortfolioProject } from "@/lib/portfolio-projects";
import { STATUS_STYLES } from "@/lib/portfolio-projects";
import { resolveLogo } from "@/lib/tech-logo-registry";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface ProjectCardProps {
  project: PortfolioProject;
  className?: string;
}

/**
 * Unified ProjectCard Component
 *
 * Used across the home page (/), projects index (/projects), and related project sections.
 * Features a compact 120px branded logo header, balanced 2-line title, 3-line description,
 * uniform tech chips with hover/tap tooltip, and anchored bottom footer.
 */
export function ProjectCard({ project, className = "" }: ProjectCardProps) {
  const [tooltipOpen, setTooltipOpen] = useState(false);
  const statusConfig = STATUS_STYLES[project.status] || STATUS_STYLES["Personal Project"];

  // Resolve up to 5 technology logos for the branded fallback banner
  const bannerLogos = project.technologies
    .map((tech) => ({ tech, logo: resolveLogo(tech) }))
    .filter(
      (item): item is { tech: string; logo: NonNullable<typeof item.logo> } => item.logo !== null,
    )
    .slice(0, 5);

  // Maximum of 5 visible primary technology badges on AWS Hands-on Labs (4 on other cards), with +N showing remainder
  const maxPrimaryChips = project.category === "AWS Hands-on Lab" ? 5 : 4;
  const displayTechs = project.technologies.slice(0, maxPrimaryChips);
  const remainingTechs = project.technologies.slice(maxPrimaryChips);

  return (
    <article
      className={`group relative flex flex-col justify-between h-full overflow-hidden rounded-[10px] border border-border bg-surface shadow-2xs hover:-translate-y-0.5 hover:border-accent/60 hover:shadow-md transition-all duration-200 ${className}`}
    >
      <div className="flex flex-col flex-1">
        {/* Top Media / Logo Area (Fixed 120px height) */}
        <div className="relative h-[120px] w-full overflow-hidden border-b border-border bg-surface-muted shrink-0 flex flex-col justify-between p-3.5">
          {project.cover_image_url ? (
            <>
              <img
                src={project.cover_image_url}
                alt={project.title}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                loading="lazy"
              />
              <div className="relative flex items-center justify-end w-full z-10">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold tracking-wide border shadow-2xs backdrop-blur-md ${statusConfig.bg} ${statusConfig.text} ${statusConfig.border}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${statusConfig.dot}`} />
                  {statusConfig.label}
                </span>
              </div>
            </>
          ) : (
            <>
              {/* Header Row: Category label on left, Status Pill on right (guaranteed zero overlap) */}
              <div className="flex items-center justify-between w-full z-10">
                <span className="mono text-xs text-muted-foreground uppercase tracking-wider font-semibold">
                  {project.category}
                </span>

                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold tracking-wide border shadow-2xs backdrop-blur-md ${statusConfig.bg} ${statusConfig.text} ${statusConfig.border}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${statusConfig.dot}`} />
                  {statusConfig.label}
                </span>
              </div>

              {/* Center: Row of up to 4 Tech Logos in crisp tiles centered */}
              <div className="flex items-center justify-center gap-2.5 pb-1">
                {bannerLogos.length > 0 ? (
                  bannerLogos.map(({ tech, logo }) => (
                    <div
                      key={tech}
                      className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-surface p-1.5 shadow-2xs transition-transform group-hover:scale-105"
                      title={logo.label}
                    >
                      <img
                        src={logo.src}
                        alt={logo.label}
                        className="h-full w-full object-contain pointer-events-none"
                        loading="lazy"
                      />
                    </div>
                  ))
                ) : (
                  <div className="mono text-xs font-bold text-accent uppercase tracking-widest">
                    {project.category}
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Card Body */}
        <div className="p-5 flex-1 flex flex-col justify-between">
          <div>
            {/* Title (Fluid Card Heading, clickable, wraps cleanly without clipping) */}
            <h3 className="heading-card font-bold text-text leading-snug group-hover:text-accent transition-colors">
              <Link
                to="/projects/$slug"
                params={{ slug: project.slug }}
                className="hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-[4px]"
              >
                {project.title}
              </Link>
            </h3>

            {/* Three-line Description */}
            <p className="mt-2.5 text-sm text-muted-foreground leading-relaxed line-clamp-3">
              {project.short_description}
            </p>
          </div>

          {/* Tech Chips with Tiny Logos (Wraps cleanly so neither badges nor +N ever clip) */}
          <div className="mt-4 flex flex-wrap items-center gap-1.5">
            {displayTechs.map((tech) => {
              const logo = resolveLogo(tech);
              return (
                <span
                  key={tech}
                  className="mono inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-muted px-2.5 py-1 text-xs font-medium text-text/80 max-w-full"
                >
                  {logo && (
                    <img
                      src={logo.src}
                      alt={logo.label}
                      className="h-3.5 w-3.5 object-contain shrink-0"
                      loading="lazy"
                    />
                  )}
                  <span className="truncate">{tech}</span>
                </span>
              );
            })}
            {remainingTechs.length > 0 && (
              <TooltipProvider delayDuration={100}>
                <Tooltip open={tooltipOpen} onOpenChange={setTooltipOpen}>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      onClick={() => setTooltipOpen((prev) => !prev)}
                      aria-expanded={tooltipOpen}
                      className="mono inline-flex items-center justify-center rounded-md border border-border bg-surface-muted px-2.5 py-1 text-xs font-semibold text-muted-foreground hover:border-accent hover:bg-surface hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-1 cursor-pointer transition-colors shrink-0"
                      aria-label={`View ${remainingTechs.length} more technologies`}
                    >
                      +{remainingTechs.length}
                    </button>
                  </TooltipTrigger>
                  <TooltipContent
                    side="top"
                    className="p-3 bg-surface text-text border border-border shadow-lg rounded-lg max-w-[280px]"
                  >
                    <div className="mono text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">
                      Additional Technologies ({remainingTechs.length})
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {remainingTechs.map((tech) => {
                        const logo = resolveLogo(tech);
                        return (
                          <span
                            key={tech}
                            className="mono inline-flex items-center gap-1 rounded border border-border bg-surface-muted px-2 py-0.5 text-xs font-medium text-text/80"
                          >
                            {logo && (
                              <img
                                src={logo.src}
                                alt={logo.label}
                                className="h-3 w-3 object-contain shrink-0"
                                loading="lazy"
                              />
                            )}
                            <span>{tech}</span>
                          </span>
                        );
                      })}
                    </div>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
          </div>
        </div>
      </div>

      {/* Card Footer - Anchored to bottom */}
      <div className="flex items-center justify-between border-t border-border bg-surface-muted/50 px-5 py-3 text-xs mt-auto">
        {/* GitHub Link */}
        {project.repository_url ? (
          <a
            href={project.repository_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-[6px] border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-text-muted hover:text-accent hover:border-accent transition-colors shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            title={`View ${project.title} on GitHub`}
            aria-label={`View ${project.title} on GitHub`}
          >
            <Github className="h-3.5 w-3.5" />
            <span>Code</span>
          </a>
        ) : project.started_at ? (
          <span className="mono text-xs text-muted-foreground">
            {new Date(`${project.started_at}T00:00:00Z`).toLocaleDateString("en-US", {
              month: "short",
              year: "numeric",
              timeZone: "UTC",
            })}
          </span>
        ) : (
          <div className="h-8" />
        )}

        {/* View Case Study CTA */}
        <Link
          to="/projects/$slug"
          params={{ slug: project.slug }}
          className="inline-flex items-center gap-1.5 rounded-[6px] px-2.5 py-1.5 text-xs sm:text-sm font-semibold text-accent hover:bg-accent-soft transition-colors group/link focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <span>View Case Study</span>
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
        </Link>
      </div>
    </article>
  );
}
