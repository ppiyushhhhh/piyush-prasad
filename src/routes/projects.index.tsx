import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  FolderGit2,
  Search,
  Filter,
  ArrowUpDown,
  Sparkles,
  Server,
  Terminal,
  Shield,
  Layers,
  CheckCircle2,
  ExternalLink,
  Github,
  X,
  RefreshCw,
  AlertTriangle,
} from "lucide-react";

import { Navigation } from "@/components/portfolio/Navigation";
import { Footer } from "@/components/portfolio/Footer";
import { CommandPalette } from "@/components/portfolio/CommandPalette";
import { AskPiyushAI } from "@/components/portfolio/AskPiyushAI";
import { ProjectCard } from "@/components/portfolio/ProjectCard";
import {
  fetchPublishedProjects,
  PROJECT_CATEGORIES,
  type PortfolioProject,
  type ProjectStatus,
} from "@/lib/portfolio-projects";
import { SITE_URL } from "@/lib/site";

export const Route = createFileRoute("/projects/")({
  head: () => ({
    meta: [
      { title: "Engineering Projects & Technical Case Studies | Piyush Prasad" },
      {
        name: "description",
        content:
          "Explore real-world cloud engineering projects, CI/CD pipelines, AWS architectures, DevSecOps implementations, and Docker monitoring systems by Piyush Prasad.",
      },
      {
        property: "og:title",
        content: "Engineering Projects & Technical Case Studies | Piyush Prasad",
      },
      {
        property: "og:description",
        content:
          "Explore real-world cloud engineering projects, CI/CD pipelines, AWS architectures, DevSecOps implementations, and Docker monitoring systems by Piyush Prasad.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `${SITE_URL}/projects` },
      { property: "og:image", content: `${SITE_URL}/og-image.png` },
      { name: "twitter:card", content: "summary_large_image" },
      {
        name: "twitter:title",
        content: "Engineering Projects & Technical Case Studies | Piyush Prasad",
      },
      {
        name: "twitter:description",
        content:
          "Explore real-world cloud engineering projects, CI/CD pipelines, AWS architectures, DevSecOps implementations, and Docker monitoring systems by Piyush Prasad.",
      },
      { name: "twitter:image", content: `${SITE_URL}/og-image.png` },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/projects` }],
  }),

  component: ProjectsIndexPage,
});

function ProjectsIndexPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedTech, setSelectedTech] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"featured" | "order" | "title">("featured");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sync filters from URL query params on mount & popstate
  useEffect(() => {
    const syncFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      setSearchQuery(params.get("q") ?? "");
      setSelectedCategory(params.get("category") ?? "all");
      setSelectedTech(params.get("tech") ?? "all");
      setSelectedStatus(params.get("status") ?? "all");
    };
    syncFromUrl();
    window.addEventListener("popstate", syncFromUrl);
    return () => window.removeEventListener("popstate", syncFromUrl);
  }, []);

  // Push filter changes to URL query params without full navigation
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set("q", searchQuery.trim());
    if (selectedCategory !== "all") params.set("category", selectedCategory);
    if (selectedTech !== "all") params.set("tech", selectedTech);
    if (selectedStatus !== "all") params.set("status", selectedStatus);
    const nextSearch = params.toString();
    const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ""}`;
    if (`${window.location.pathname}${window.location.search}` !== nextUrl) {
      window.history.replaceState(null, "", nextUrl);
    }
  }, [searchQuery, selectedCategory, selectedTech, selectedStatus]);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    selectedCategory !== "all" ||
    selectedTech !== "all" ||
    selectedStatus !== "all";

  const clearAllFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
    setSelectedTech("all");
    setSelectedStatus("all");
  };

  const { data, isLoading, isError, isFetching, refetch } = useQuery({
    queryKey: ["portfolio-projects-public"],
    queryFn: fetchPublishedProjects,
    staleTime: 10 * 60_000,
    retry: 1,
  });

  const projects = useMemo(() => data ?? [], [data]);
  const hasLoadedData = data !== undefined;
  const showInitialSkeleton = isLoading && !hasLoadedData;

  // Extract all unique technology tags across projects
  const allTechnologies = useMemo(() => {
    const set = new Set<string>();
    projects.forEach((p) => p.technologies.forEach((t) => set.add(t)));
    return Array.from(set).sort();
  }, [projects]);

  // Filter and sort projects
  const filteredProjects = useMemo(() => {
    return projects
      .filter((project) => {
        // Search query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const matchesTitle = project.title.toLowerCase().includes(q);
          const matchesDesc = project.short_description.toLowerCase().includes(q);
          const matchesCategory = project.category.toLowerCase().includes(q);
          const matchesTech = project.technologies.some((t) => t.toLowerCase().includes(q));
          if (!matchesTitle && !matchesDesc && !matchesCategory && !matchesTech) {
            return false;
          }
        }

        // Category filter
        if (selectedCategory !== "all" && project.category !== selectedCategory) {
          return false;
        }

        // Tech filter
        if (selectedTech !== "all" && !project.technologies.includes(selectedTech)) {
          return false;
        }

        // Status filter
        if (selectedStatus !== "all" && project.status !== selectedStatus) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === "featured") {
          if (a.is_featured && !b.is_featured) return -1;
          if (!a.is_featured && b.is_featured) return 1;
          return a.display_order - b.display_order;
        }
        if (sortBy === "order") {
          return a.display_order - b.display_order;
        }
        return a.title.localeCompare(b.title);
      });
  }, [projects, searchQuery, selectedCategory, selectedTech, selectedStatus, sortBy]);

  const featuredProjects = useMemo(() => projects.filter((p) => p.is_featured), [projects]);

  return (
    <div className="relative min-h-screen bg-background text-text selection:bg-accent selection:text-text-on-accent">
      <Navigation />

      <main className="relative z-10 pt-28 pb-24">
        <div className="mx-auto max-w-[1400px] px-6 md:px-10">
          {/* Header Introduction */}
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 mb-3">
              <span className="mono text-[11px] font-bold uppercase tracking-widest text-accent">
                Engineering Showcase
              </span>
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              <span className="mono text-[11px] text-muted-foreground">
                Verified Architectures & Deployments
              </span>
            </div>

            <h1 className="text-3xl md:text-5xl font-black tracking-tight text-text">
              Engineering Projects & Case Studies
            </h1>

            <p className="mt-4 text-sm md:text-base text-muted-foreground leading-relaxed">
              Explore in-depth technical case studies detailing production AWS cloud deployments,
              zero-downtime CI/CD delivery pipelines, Trivy DevSecOps controls, Docker observability
              stacks, and Infrastructure as Code.
            </p>

            {/* Quick Metrics Bar */}
            <div className="mt-6 flex flex-wrap items-center gap-4 text-xs">
              {showInitialSkeleton ? (
                <>
                  <div className="h-8 w-44 animate-pulse rounded-md border border-border bg-surface" />
                  <div className="h-8 w-40 animate-pulse rounded-md border border-border bg-surface" />
                  <div className="h-8 w-40 animate-pulse rounded-md border border-border bg-surface" />
                </>
              ) : isError && !hasLoadedData ? null : (
                <>
                  <div className="flex items-center gap-2 rounded-md border border-border bg-surface px-3 py-1.5 shadow-2xs">
                    <CheckCircle2 className="h-4 w-4 text-success" />
                    <span className="font-semibold text-text">
                      {projects.filter((p) => p.status === "Production").length} Production
                      Deployments
                    </span>
                  </div>
                  <div className="flex items-center gap-2 rounded-md border border-border bg-surface px-3 py-1.5 shadow-2xs">
                    <FolderGit2 className="h-4 w-4 text-accent" />
                    <span className="font-semibold text-text">
                      {projects.length} Documented Systems
                    </span>
                  </div>
                  <div className="flex items-center gap-2 rounded-md border border-border bg-surface px-3 py-1.5 shadow-2xs">
                    <Shield className="h-4 w-4 text-warning" />
                    <span className="font-semibold text-text">100% Real Repositories</span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Search, Filter & Controls Bar */}
          <div className="mt-10 rounded-xl border border-border bg-surface p-4 sm:p-5 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              {/* Search Bar */}
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by title, technology, or keywords..."
                  aria-label="Search projects"
                  className="w-full rounded-md border border-border bg-surface-muted pl-10 pr-9 py-2 text-xs focus:border-accent focus:outline-hidden"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-text"
                    aria-label="Clear search"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Mobile Filter Drawer Toggle */}
              <div className="flex items-center justify-between gap-2 md:hidden">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen((prev) => !prev)}
                  aria-expanded={mobileFiltersOpen}
                  className="mono inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-muted px-3 py-2 text-xs font-medium text-text hover:border-accent cursor-pointer"
                >
                  <Filter className="h-3.5 w-3.5 text-accent" />
                  <span>{mobileFiltersOpen ? "Hide Filters" : "Filters"}</span>
                  {hasActiveFilters && (
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                  )}
                </button>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="mono text-xs text-accent hover:underline cursor-pointer"
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            </div>

            <div
              className={`${mobileFiltersOpen ? "grid" : "hidden"} md:grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-3.5 mt-3.5`}
            >
              {/* Category Dropdown */}
              <div className="md:col-span-4">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  aria-label="Filter by project category"
                  className="w-full rounded-md border border-border bg-surface-muted px-3 py-2 text-xs focus:border-accent focus:outline-hidden"
                >
                  <option value="all">All Categories ({projects.length})</option>
                  {PROJECT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Technology Dropdown */}
              <div className="md:col-span-3">
                <select
                  value={selectedTech}
                  onChange={(e) => setSelectedTech(e.target.value)}
                  aria-label="Filter by technology"
                  className="w-full rounded-md border border-border bg-surface-muted px-3 py-2 text-xs focus:border-accent focus:outline-hidden"
                >
                  <option value="all">All Technologies ({allTechnologies.length})</option>
                  {allTechnologies.map((tech) => (
                    <option key={tech} value={tech}>
                      {tech}
                    </option>
                  ))}
                </select>
              </div>

              {/* Status Dropdown */}
              <div className="md:col-span-3">
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  aria-label="Filter by project status"
                  className="w-full rounded-md border border-border bg-surface-muted px-3 py-2 text-xs focus:border-accent focus:outline-hidden"
                >
                  <option value="all">All Statuses</option>
                  <option value="Production">Production</option>
                  <option value="UAT">UAT</option>
                  <option value="Personal Project">Personal Project</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Lab Exploration">Lab Exploration</option>
                  <option value="Development">Development</option>
                  <option value="Archived">Archived</option>
                </select>
              </div>

              {/* Sort By Dropdown */}
              <div className="md:col-span-2">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as "featured" | "order" | "title")}
                  aria-label="Sort projects"
                  className="w-full rounded-md border border-border bg-surface-muted px-3 py-2 text-xs focus:border-accent focus:outline-hidden"
                >
                  <option value="featured">Featured First</option>
                  <option value="order">Curated Order</option>
                  <option value="title">Alphabetical (A-Z)</option>
                </select>
              </div>
            </div>

            {/* Quick-Filter Tabs */}
            <div className="mt-4 flex flex-wrap items-center gap-1.5 pt-3 border-t border-border/70">
              <span className="mono text-[10px] font-bold text-muted-foreground mr-1 uppercase">
                Filter:
              </span>
              {[
                {
                  label: "All Projects",
                  active:
                    selectedCategory === "all" &&
                    selectedStatus === "all" &&
                    selectedTech === "all",
                  onClick: () => clearAllFilters(),
                },
                {
                  label: "Production",
                  active: selectedStatus === "Production",
                  onClick: () => {
                    setSelectedCategory("all");
                    setSelectedStatus(selectedStatus === "Production" ? "all" : "Production");
                  },
                },
                {
                  label: "Personal Projects",
                  active: selectedStatus === "Personal Project",
                  onClick: () => {
                    setSelectedCategory("all");
                    setSelectedStatus(
                      selectedStatus === "Personal Project" ? "all" : "Personal Project",
                    );
                  },
                },
                {
                  label: "AWS Labs",
                  active: selectedCategory === "AWS Hands-on Lab",
                  onClick: () => {
                    setSelectedStatus("all");
                    setSelectedCategory(
                      selectedCategory === "AWS Hands-on Lab" ? "all" : "AWS Hands-on Lab",
                    );
                  },
                },
                {
                  label: "Infrastructure as Code",
                  active: selectedCategory === "Infrastructure as Code",
                  onClick: () => {
                    setSelectedStatus("all");
                    setSelectedCategory(
                      selectedCategory === "Infrastructure as Code"
                        ? "all"
                        : "Infrastructure as Code",
                    );
                  },
                },
                {
                  label: "DevOps & Automation",
                  active: selectedCategory === "CI/CD & DevSecOps",
                  onClick: () => {
                    setSelectedStatus("all");
                    setSelectedCategory(
                      selectedCategory === "CI/CD & DevSecOps" ? "all" : "CI/CD & DevSecOps",
                    );
                  },
                },
                {
                  label: "Monitoring",
                  active: selectedCategory === "Monitoring & Observability",
                  onClick: () => {
                    setSelectedStatus("all");
                    setSelectedCategory(
                      selectedCategory === "Monitoring & Observability"
                        ? "all"
                        : "Monitoring & Observability",
                    );
                  },
                },
                {
                  label: "Security",
                  active: selectedCategory === "Security & Networking",
                  onClick: () => {
                    setSelectedStatus("all");
                    setSelectedCategory(
                      selectedCategory === "Security & Networking"
                        ? "all"
                        : "Security & Networking",
                    );
                  },
                },
              ].map((tab) => (
                <button
                  key={tab.label}
                  type="button"
                  onClick={tab.onClick}
                  className={`mono rounded-full px-3 py-1 text-[10px] font-medium transition-colors cursor-pointer ${
                    tab.active
                      ? "bg-accent text-text-on-accent font-bold"
                      : "border border-border bg-surface-muted text-text/80 hover:border-accent"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="mono ml-auto hidden md:inline-flex items-center gap-1 text-[11px] font-medium text-accent hover:underline cursor-pointer"
                >
                  <X className="h-3 w-3" />
                  <span>Clear Filters</span>
                </button>
              )}
            </div>
          </div>

          {/* Results Summary & Refresh Button */}
          <div className="mt-8 flex items-center justify-between text-xs text-muted-foreground">
            <span>
              {showInitialSkeleton ? (
                <span className="inline-block h-4 w-36 animate-pulse rounded bg-surface-muted align-middle" />
              ) : (
                <>
                  Showing <strong className="text-text">{filteredProjects.length}</strong> of{" "}
                  {projects.length} projects
                </>
              )}
            </span>
            <button
              type="button"
              onClick={() => refetch()}
              disabled={isFetching}
              className="mono inline-flex items-center gap-1.5 text-xs text-accent hover:underline disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`h-3 w-3 ${isFetching ? "animate-spin" : ""}`} />
              <span>{isFetching ? "Refreshing..." : "Refresh Projects"}</span>
            </button>
          </div>

          {/* Inline Error Banner during background refresh when cards already exist */}
          {isError && hasLoadedData && (
            <div
              role="alert"
              className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-danger/30 bg-danger/10 px-4 py-3 text-xs text-danger"
            >
              <div className="flex items-center gap-2 font-medium">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>Could not refresh projects. Showing previously loaded deployments.</span>
              </div>
              <button
                type="button"
                onClick={() => refetch()}
                className="mono inline-flex items-center gap-1.5 rounded border border-danger/40 bg-surface px-3 py-1 text-xs font-semibold text-danger hover:bg-danger/10 cursor-pointer"
              >
                <RefreshCw className="h-3 w-3" />
                <span>Retry</span>
              </button>
            </div>
          )}

          {/* Projects Grid / Loading / Error / Empty States */}
          {showInitialSkeleton ? (
            <div
              aria-busy="true"
              aria-label="Loading engineering projects"
              className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {[1, 2, 3, 4, 5, 6].map((idx) => (
                <div
                  key={idx}
                  className="flex flex-col justify-between rounded-xl border border-border bg-surface overflow-hidden shadow-2xs animate-pulse"
                >
                  <div>
                    <div className="h-[120px] w-full border-b border-border bg-surface-muted" />
                    <div className="p-5 space-y-3">
                      <div className="h-3 w-24 rounded bg-surface-muted" />
                      <div className="h-5 w-4/5 rounded bg-surface-muted" />
                      <div className="space-y-1.5 pt-1">
                        <div className="h-3.5 w-full rounded bg-surface-muted" />
                        <div className="h-3.5 w-5/6 rounded bg-surface-muted" />
                      </div>
                      <div className="flex gap-1.5 pt-2">
                        <div className="h-7 w-20 rounded-md bg-surface-muted" />
                        <div className="h-7 w-24 rounded-md bg-surface-muted" />
                        <div className="h-7 w-10 rounded-md bg-surface-muted" />
                      </div>
                    </div>
                  </div>
                  <div className="border-t border-border bg-surface-muted/40 px-5 py-3 flex justify-between">
                    <div className="h-4 w-24 rounded bg-surface-muted" />
                    <div className="h-4 w-20 rounded bg-surface-muted" />
                  </div>
                </div>
              ))}
            </div>
          ) : isError && !hasLoadedData ? (
            <div
              role="alert"
              className="mt-12 rounded-xl border border-danger/30 bg-surface p-12 text-center shadow-2xs"
            >
              <AlertTriangle className="mx-auto h-10 w-10 text-danger mb-3" />
              <h3 className="text-base font-bold text-text">Unable to load engineering projects</h3>
              <p className="mt-1 text-xs text-muted-foreground">
                There was a problem fetching the project catalog. Please check your connection and
                try again.
              </p>
              <button
                type="button"
                onClick={() => refetch()}
                className="mono mt-4 inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2 text-xs font-semibold text-text-on-accent hover:bg-accent-hover transition-colors cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Retry</span>
              </button>
            </div>
          ) : filteredProjects.length > 0 ? (
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProjects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          ) : (
            <div className="mt-12 rounded-xl border border-dashed border-border bg-surface p-12 text-center">
              <FolderGit2 className="mx-auto h-10 w-10 text-muted-foreground/60 mb-3" />
              <h3 className="text-base font-bold text-text">No matching engineering projects</h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Try adjusting your search query, clearing filters, or switching categories.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("all");
                  setSelectedTech("all");
                  setSelectedStatus("all");
                }}
                className="mt-4 inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-muted px-3 py-1.5 text-xs font-semibold text-text hover:border-accent hover:text-accent transition-colors cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          )}
        </div>
      </main>

      <Footer />
      <CommandPalette />
      <AskPiyushAI />
    </div>
  );
}
