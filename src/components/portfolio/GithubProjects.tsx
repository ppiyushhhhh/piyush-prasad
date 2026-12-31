import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, FolderGit2 } from "lucide-react";

import { ProjectCard } from "./ProjectCard";
import {
  fetchPublishedProjects,
  INITIAL_PORTFOLIO_PROJECTS,
  type PortfolioProject,
} from "@/lib/portfolio-projects";

export function GithubProjects() {
  const { data: projects = INITIAL_PORTFOLIO_PROJECTS, isLoading } = useQuery<PortfolioProject[]>({
    queryKey: ["portfolio-projects-home"],
    queryFn: fetchPublishedProjects,
    staleTime: 10 * 60_000,
  });

  const featuredProjects = (
    projects.filter((p: PortfolioProject) => p.is_featured).length >= 3
      ? projects.filter((p: PortfolioProject) => p.is_featured)
      : projects
  ).slice(0, 3);

  const productionCount = projects.filter((p) => p.status === "Production").length;

  return (
    <section
      id="projects"
      className="relative border-b border-border bg-surface-muted/60 py-12 md:py-16 scroll-mt-20"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 md:px-10">
        {/* Section Header */}
        <div className="mb-8 md:mb-10">
          <div className="mono mb-3 flex items-center gap-3 text-xs font-medium text-text-muted">
            <span className="font-bold text-accent">01</span>
            <span className="text-border">/</span>
            <span className="tracking-[0.16em] text-text">FEATURED PROJECTS</span>
            <span className="ml-2 h-px flex-1 bg-border" />
          </div>

          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="heading-section font-bold tracking-tight text-text">
                Featured Projects
              </h2>
              <p className="mt-2 max-w-[65ch] text-base text-text-muted">
                Selected cloud infrastructure, automation and DevOps projects.
              </p>
            </div>
          </div>
        </div>

        {/* Loading Skeletons */}
        {isLoading && !projects.length && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="rounded-[10px] border border-border bg-surface p-6 animate-pulse space-y-4 shadow-2xs h-full"
              >
                <div className="h-[120px] w-full bg-surface-muted rounded-[8px]" />
                <div className="h-5 w-2/3 bg-surface-muted rounded" />
                <div className="h-10 w-full bg-surface-muted rounded" />
                <div className="flex gap-2">
                  <div className="h-5 w-16 bg-surface-muted rounded" />
                  <div className="h-5 w-20 bg-surface-muted rounded" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 3 Featured Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {featuredProjects.map((project: PortfolioProject) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>

        {/* View All Projects CTA Bar (uses internal /projects route via TanStack Router) */}
        <div className="mt-8 pt-6 border-t border-border/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:pr-20">
          <div className="flex items-center gap-2 text-sm text-text-muted">
            <FolderGit2 className="h-4 w-4 text-accent shrink-0" />
            <span>
              Showing <strong className="text-text font-semibold">{featuredProjects.length}</strong>{" "}
              of <strong className="text-text font-semibold">{projects.length}</strong> engineering
              projects{productionCount > 0 ? ` (${productionCount} in production)` : ""}.
            </span>
          </div>

          <Link
            to="/projects"
            className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-[6px] border border-text bg-text px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-accent hover:border-accent shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
          >
            <span>View All Projects</span>
            <ArrowUpRight className="h-4 w-4 shrink-0" />
          </Link>
        </div>
      </div>
    </section>
  );
}
