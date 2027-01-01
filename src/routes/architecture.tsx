import { useState, useMemo, useEffect, useCallback, lazy, Suspense } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import type { SimulationScenarioId } from "@/lib/simulator/simulation-types";

const InfrastructureSimulator = lazy(
  () => import("@/components/simulator/InfrastructureSimulator"),
);
import { useQuery } from "@tanstack/react-query";
import {
  Layers,
  Network,
  Shield,
  Server,
  Terminal,
  Activity,
  ArrowRight,
  ExternalLink,
  FolderGit2,
  CheckCircle2,
  Info,
  RefreshCw,
  Sparkles,
  Bot,
  Globe,
  Maximize2,
  Minimize2,
  X,
} from "lucide-react";

import { Navigation } from "@/components/portfolio/Navigation";
import { Footer } from "@/components/portfolio/Footer";
import { CommandPalette } from "@/components/portfolio/CommandPalette";
import { CustomCursor } from "@/components/portfolio/CustomCursor";
import { AskPiyushAI } from "@/components/portfolio/AskPiyushAI";
import { ArchitectureCanvas } from "@/components/architecture/ArchitectureCanvas";
import { ComponentInspector } from "@/components/architecture/ComponentInspector";
import { ArchitectureLegend } from "@/components/architecture/ArchitectureLegend";
import {
  fetchPublishedArchitectures,
  INITIAL_ARCHITECTURES,
  type ArchitectureDiagram,
  type ArchitectureNode,
  type ArchitectureEdge,
  type ArchitectureViewMode,
} from "@/lib/architecture-diagrams";
import { SITE_URL } from "@/lib/site";

export const Route = createFileRoute("/architecture")({
  validateSearch: (
    search: Record<string, unknown>,
  ): { diagram?: string; workspace?: string; mode?: string; scenario?: string } => ({
    diagram: typeof search.diagram === "string" ? search.diagram : undefined,
    workspace: typeof search.workspace === "string" ? search.workspace : undefined,
    mode: typeof search.mode === "string" ? search.mode : undefined,
    scenario: typeof search.scenario === "string" ? search.scenario : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Interactive Infrastructure Architecture Explorer | Piyush Prasad" },
      {
        name: "description",
        content:
          "Explore interactive cloud infrastructure topologies, deployment pipelines, network flows, and security boundaries behind production engineering projects by Piyush Prasad.",
      },
      {
        property: "og:title",
        content: "Interactive Infrastructure Architecture Explorer | Piyush Prasad",
      },
      {
        property: "og:description",
        content:
          "Explore interactive cloud infrastructure topologies, deployment pipelines, network flows, and security boundaries behind production engineering projects by Piyush Prasad.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `${SITE_URL}/architecture` },
      { property: "og:image", content: `${SITE_URL}/og-image.png` },
      { name: "twitter:card", content: "summary_large_image" },
      {
        name: "twitter:title",
        content: "Interactive Infrastructure Architecture Explorer | Piyush Prasad",
      },
      {
        name: "twitter:description",
        content:
          "Explore interactive cloud infrastructure topologies, deployment pipelines, network flows, and security boundaries behind production engineering projects by Piyush Prasad.",
      },
      { name: "twitter:image", content: `${SITE_URL}/og-image.png` },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/architecture` }],
  }),

  component: ArchitectureExplorerPage,
});

const VIEW_MODES: { id: ArchitectureViewMode; label: string; icon: typeof Layers }[] = [
  { id: "topology", label: "Topology View", icon: Layers },
  { id: "request_flow", label: "Request Flow", icon: ArrowRight },
  { id: "dns_network", label: "DNS & Network", icon: Globe },
  { id: "security", label: "Security & RLS", icon: Shield },
  { id: "deployment", label: "CI/CD & Deploy", icon: Terminal },
  { id: "data_flow", label: "Data Flow", icon: Activity },
];

function ArchitectureExplorerPage() {
  const { diagram, workspace, mode, scenario } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [simMode, setSimMode] = useState(() => mode === "simulation");

  useEffect(() => {
    setSimMode(mode === "simulation");
  }, [mode]);

  const { data: architectures = INITIAL_ARCHITECTURES, isLoading } = useQuery({
    queryKey: ["published-architectures"],
    queryFn: fetchPublishedArchitectures,
    initialData: INITIAL_ARCHITECTURES,
  });

  const [selectedSlug, setSelectedSlug] = useState<string>(() => diagram || "personal-portfolio");
  const [viewMode, setViewMode] = useState<ArchitectureViewMode>("topology");
  const [selectedNode, setSelectedNode] = useState<ArchitectureNode | null>(null);
  const [selectedEdge, setSelectedEdge] = useState<ArchitectureEdge | null>(null);
  const [isIsolated, setIsIsolated] = useState<boolean>(false);
  const [isWorkspaceOpen, setIsWorkspaceOpen] = useState<boolean>(() => workspace === "fullscreen");
  const [isBrowserFullscreen, setIsBrowserFullscreen] = useState<boolean>(false);

  // Sync if URL query param changes
  useEffect(() => {
    if (diagram && diagram !== selectedSlug) {
      setSelectedSlug(diagram);
      setSelectedNode(null);
      setSelectedEdge(null);
      setIsIsolated(false);
    }
  }, [diagram, selectedSlug]);

  useEffect(() => {
    if (workspace === "fullscreen") {
      setIsWorkspaceOpen(true);
    }
  }, [workspace]);

  // Active architecture
  const currentArchitecture = useMemo(() => {
    return (
      architectures.find((a) => a.slug === selectedSlug) ||
      architectures[0] ||
      INITIAL_ARCHITECTURES[0]
    );
  }, [architectures, selectedSlug]);

  const openWorkspace = (slug?: string) => {
    const targetSlug = slug || selectedSlug;
    setIsWorkspaceOpen(true);
    navigate({
      search: { diagram: targetSlug, workspace: "fullscreen" },
      replace: true,
    });
  };

  const closeWorkspace = useCallback(() => {
    setIsWorkspaceOpen(false);
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    navigate({ search: { diagram: selectedSlug }, replace: true });
  }, [selectedSlug, navigate]);

  const toggleBrowserFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsBrowserFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsBrowserFullscreen(false);
    }
  };

  useEffect(() => {
    const onFsChange = () => {
      setIsBrowserFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  // Keyboard shortcut: Escape closes full-screen workspace
  useEffect(() => {
    if (!isWorkspaceOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeWorkspace();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isWorkspaceOpen, closeWorkspace]);

  // Handle switching architecture tab
  const handleSelectArchitecture = (slug: string) => {
    setSelectedSlug(slug);
    setSelectedNode(null);
    setSelectedEdge(null);
    navigate({
      search: {
        diagram: slug,
        ...(isWorkspaceOpen ? { workspace: "fullscreen" } : {}),
      },
      replace: true,
    });
  };

  return (
    <div className="relative min-h-screen bg-background text-text selection:bg-accent selection:text-text-on-accent">
      <CustomCursor />
      <Navigation />

      <main className="pt-24 md:pt-32 pb-24">
        <div className="mx-auto max-w-[1400px] px-6 md:px-10">
          {/* Header Introduction */}
          <div className="border-b border-border/80 pb-8 mb-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="mono text-[10px] font-bold uppercase tracking-[0.2em] text-accent">
                    SYSTEM.03 // INFRASTRUCTURE EXPLORER
                  </span>
                  <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse" />
                  <span className="mono text-[9px] font-semibold text-success uppercase">
                    [ PRODUCTION VERIFIED ]
                  </span>
                </div>
                <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-text">
                  Interactive Infrastructure Architecture Explorer
                </h1>
                <p className="mt-3 text-sm md:text-base text-muted-foreground max-w-3xl leading-relaxed">
                  Inspect the real-world cloud infrastructure, application runtime topologies,
                  automated deployment pipelines, and security boundaries behind my engineering
                  projects. Click any component to inspect live technical specifications, active
                  ports, and security controls.
                </p>
              </div>

              {/* Related Projects Link & Open Full Screen Action */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const next = !simMode;
                    setSimMode(next);
                    navigate({
                      search: (prev) => ({
                        ...prev,
                        mode: next ? "simulation" : undefined,
                      }),
                      replace: true,
                    });
                  }}
                  aria-pressed={simMode}
                  className={`mono inline-flex items-center gap-1.5 border px-3.5 py-2 text-xs font-semibold transition-colors shadow-2xs cursor-pointer rounded-md ${
                    simMode
                      ? "border-amber-400 bg-amber-50 text-amber-800 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-300"
                      : "border-border bg-surface text-text hover:border-accent hover:text-accent"
                  }`}
                >
                  <Activity className="h-3.5 w-3.5" />
                  <span>{simMode ? "Normal Operations" : "Simulate Failure"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => openWorkspace()}
                  className="mono inline-flex items-center gap-1.5 border border-accent bg-accent px-4 py-2 text-xs font-bold text-text-on-accent transition-all hover:bg-accent-hover shadow-xs cursor-pointer rounded-md"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  <span>OPEN FULL SCREEN</span>
                </button>
                <Link
                  to="/projects"
                  className="mono inline-flex items-center gap-1.5 border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-text transition-colors hover:border-accent hover:text-accent shadow-2xs rounded-md"
                >
                  <FolderGit2 className="h-3.5 w-3.5 text-accent" />
                  <span>ALL CASE STUDIES</span>
                </Link>
              </div>
            </div>

            {simMode && (
              <div className="mt-8">
                <Suspense
                  fallback={
                    <div className="h-[360px] w-full animate-pulse rounded-[12px] border border-border bg-surface" />
                  }
                >
                  <InfrastructureSimulator
                    initialScenarioId={(scenario as SimulationScenarioId) || "ec2-failure"}
                    onExit={() => {
                      setSimMode(false);
                      navigate({
                        search: (prev) => ({ ...prev, mode: undefined, scenario: undefined }),
                        replace: true,
                      });
                    }}
                  />
                </Suspense>
              </div>
            )}

            {/* Architecture Selector Pills */}
            <div className="mt-8 flex flex-wrap items-center gap-2 pt-6 border-t border-border/60">
              <span className="mono text-[10px] uppercase font-bold tracking-wider text-muted-foreground mr-2">
                SELECT ARCHITECTURE:
              </span>
              {architectures.map((arch) => {
                const isSelected = arch.slug === selectedSlug;
                return (
                  <button
                    key={arch.id}
                    type="button"
                    onClick={() => handleSelectArchitecture(arch.slug)}
                    className={`mono text-xs px-3.5 py-1.5 rounded-md border transition-all cursor-pointer ${
                      isSelected
                        ? "border-accent bg-accent text-text-on-accent font-bold shadow-xs"
                        : "border-border bg-surface text-text hover:border-accent/60 hover:text-accent"
                    }`}
                  >
                    {arch.title}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Architecture Overview Strip */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-6">
            <div className="lg:col-span-3 p-4 rounded-lg border border-border bg-surface shadow-2xs">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="mono text-[10px] font-bold uppercase tracking-wider text-accent">
                  {currentArchitecture.architecture_type}
                </span>
                <span className="mono text-[10px] text-muted-foreground">&bull;</span>
                <span className="mono text-[10px] text-muted-foreground font-semibold">
                  {currentArchitecture.diagram_data.nodes.length} Components
                </span>
                <span className="mono text-[10px] text-muted-foreground">&bull;</span>
                <span className="mono text-[10px] text-muted-foreground font-semibold">
                  {currentArchitecture.diagram_data.edges.length} Data Connections
                </span>
              </div>
              <h2 className="text-lg md:text-xl font-bold text-text">
                {currentArchitecture.title}
              </h2>
              <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                {currentArchitecture.description}
              </p>
            </div>

            {/* View Mode Switcher */}
            <div className="p-4 rounded-lg border border-border bg-surface shadow-2xs flex flex-col justify-between">
              <span className="mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2 block">
                LAYER VIEW MODES:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1.5">
                {VIEW_MODES.map((mode) => {
                  const Icon = mode.icon;
                  const isActive = viewMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setViewMode(mode.id)}
                      className={`flex items-center justify-between px-2.5 py-1.5 rounded text-left transition-all cursor-pointer ${
                        isActive
                          ? "bg-accent text-text-on-accent font-semibold"
                          : "text-muted-foreground hover:bg-surface-muted hover:text-text"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Icon className="h-3.5 w-3.5" />
                        <span className="mono text-[11px]">{mode.label}</span>
                      </div>
                      <span className="mono text-[9px] opacity-80">
                        {isActive ? "[ACTIVE]" : "→"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Interactive Canvas + Inspector Workspace */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Main Interactive Diagram Canvas */}
            <div
              className={`${selectedNode || selectedEdge ? "lg:col-span-8" : "lg:col-span-12"} transition-all`}
            >
              <ArchitectureCanvas
                data={currentArchitecture.diagram_data}
                viewMode={viewMode}
                selectedNode={selectedNode}
                selectedEdge={selectedEdge}
                isIsolated={isIsolated}
                onToggleIsolate={() => setIsIsolated((prev) => !prev)}
                onSelectNode={(node) => {
                  setSelectedNode(node);
                  if (node) setSelectedEdge(null);
                  if (!node) setIsIsolated(false);
                }}
                onSelectEdge={(edge) => {
                  setSelectedEdge(edge);
                  if (edge) setSelectedNode(null);
                }}
                onOpenWorkspace={openWorkspace}
                isEditable={false}
              />
            </div>

            {/* Component Inspector Panel */}
            {(selectedNode || selectedEdge) && (
              <div className="lg:col-span-4 rounded-lg overflow-hidden border border-border bg-white dark:bg-[#121316] shadow-md sticky top-28">
                <ComponentInspector
                  node={selectedNode}
                  edge={selectedEdge}
                  edges={currentArchitecture.diagram_data.edges}
                  allNodes={currentArchitecture.diagram_data.nodes}
                  isIsolated={isIsolated}
                  onToggleIsolateRelated={() => setIsIsolated((prev) => !prev)}
                  onClose={() => {
                    setSelectedNode(null);
                    setSelectedEdge(null);
                    setIsIsolated(false);
                  }}
                  onSelectNode={(node) => {
                    setSelectedNode(node);
                    setSelectedEdge(null);
                  }}
                />
              </div>
            )}
          </div>

          {/* Technical Legend */}
          <div className="mt-8">
            <ArchitectureLegend />
          </div>

          {/* Infrastructure Layer Deep-Dive Cards */}
          <div className="mt-12 space-y-4">
            <div className="flex items-center gap-2">
              <span className="mono text-[10px] font-bold uppercase tracking-widest text-accent">
                VERIFIED TECHNICAL SPECIFICATIONS
              </span>
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            </div>
            <h3 className="text-xl md:text-2xl font-bold text-text">
              Component Inventory &amp; Node Specifications
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
              {currentArchitecture.diagram_data.nodes.map((node) => {
                const isSelected = selectedNode?.id === node.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => {
                      setSelectedNode(node);
                      window.scrollTo({ top: 320, behavior: "smooth" });
                    }}
                    className={`p-4 rounded-lg border text-left bg-surface transition-all cursor-pointer ${
                      isSelected
                        ? "border-accent ring-2 ring-accent/20 shadow-md"
                        : "border-border hover:border-accent/60 hover:shadow-2xs"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="mono text-[9px] uppercase font-bold text-accent">
                        {node.category}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {node.verification && (
                          <span
                            className={`mono text-[8.5px] font-bold px-1.5 py-0.5 rounded border ${
                              node.verification === "code"
                                ? "bg-success/10 text-success border-success/30"
                                : "bg-warning/10 text-warning border-warning/30"
                            }`}
                          >
                            {node.verification === "code" ? "Code" : "Docs"}
                          </span>
                        )}
                        {node.port && (
                          <span className="mono text-[9px] text-muted-foreground">{node.port}</span>
                        )}
                      </div>
                    </div>
                    <h4 className="text-sm font-bold text-text">{node.name}</h4>
                    <p className="mono text-[11px] text-accent font-semibold mt-0.5">{node.tech}</p>
                    <p className="mt-2 text-xs text-muted-foreground line-clamp-2">
                      {node.description}
                    </p>
                    <div className="mt-3 pt-2 border-t border-border/70 flex items-center justify-between text-[10px] text-muted-foreground">
                      <span className="mono truncate max-w-[150px]">{node.provider}</span>
                      <span className="text-accent font-semibold">Inspect &rarr;</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Verified Data Flow & Connection Matrix Table */}
          <div className="mt-12 space-y-4">
            <div className="flex items-center gap-2">
              <span className="mono text-[10px] font-bold uppercase tracking-widest text-accent">
                VERIFIED INTERACTION MATRIX
              </span>
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            </div>
            <h3 className="text-xl md:text-2xl font-bold text-text">
              Data Flow Connections &amp; Protocols
            </h3>

            <div className="overflow-x-auto rounded-lg border border-border bg-surface shadow-2xs">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-border bg-surface-muted mono text-[10px] uppercase text-muted-foreground">
                    <th className="p-3.5 font-bold">Source Node</th>
                    <th className="p-3.5 font-bold">Target Node</th>
                    <th className="p-3.5 font-bold">Connection Label</th>
                    <th className="p-3.5 font-bold">Protocol / Wire</th>
                    <th className="p-3.5 font-bold">Category</th>
                    <th className="p-3.5 font-bold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {currentArchitecture.diagram_data.edges.map((edge) => {
                    const sourceNode = currentArchitecture.diagram_data.nodes.find(
                      (n) => n.id === edge.source,
                    );
                    const targetNode = currentArchitecture.diagram_data.nodes.find(
                      (n) => n.id === edge.target,
                    );
                    const isSelected = selectedEdge?.id === edge.id;

                    return (
                      <tr
                        key={edge.id}
                        className={`transition-colors hover:bg-surface-muted/50 ${
                          isSelected ? "bg-accent-soft font-semibold" : ""
                        }`}
                      >
                        <td className="p-3.5">
                          <span className="font-bold text-text block">
                            {sourceNode?.name || edge.source}
                          </span>
                          <span className="mono text-[10px] text-muted-foreground">
                            {sourceNode?.tech}
                          </span>
                        </td>
                        <td className="p-3.5">
                          <span className="font-bold text-text block">
                            {targetNode?.name || edge.target}
                          </span>
                          <span className="mono text-[10px] text-muted-foreground">
                            {targetNode?.tech}
                          </span>
                        </td>
                        <td className="p-3.5">
                          <span className="text-text">{edge.label || edge.protocol}</span>
                          {edge.description && (
                            <span className="text-[11px] text-muted-foreground block line-clamp-1 mt-0.5">
                              {edge.description}
                            </span>
                          )}
                        </td>
                        <td className="p-3.5 mono text-[11px] text-accent font-semibold">
                          {edge.protocol || "TCP/IP"}
                        </td>
                        <td className="p-3.5">
                          <span className="mono text-[9px] uppercase px-2 py-0.5 rounded font-bold border border-border/80 bg-surface-muted text-text">
                            {edge.category}
                          </span>
                        </td>
                        <td className="p-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedEdge(edge);
                              setSelectedNode(null);
                              window.scrollTo({ top: 320, behavior: "smooth" });
                            }}
                            className="mono text-xs text-accent font-bold hover:underline cursor-pointer"
                          >
                            Inspect &rarr;
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>

      {/* Dedicated Full-Screen Architecture Workspace Overlay */}
      {isWorkspaceOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col h-screen w-screen bg-background overflow-hidden animate-in fade-in duration-200"
          role="dialog"
          aria-modal="true"
          aria-label="Dedicated Full-Screen Architecture Workspace"
        >
          {/* Top Workspace Navigation Bar */}
          <header className="shrink-0 border-b border-border bg-surface px-4 md:px-6 py-2.5 flex items-center justify-between gap-3 z-30 shadow-xs">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={closeWorkspace}
                className="mono inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-border bg-surface-muted text-xs font-bold text-text hover:border-accent hover:text-accent cursor-pointer transition-colors shadow-2xs shrink-0"
                title="Close Workspace (Escape)"
              >
                <X className="h-4 w-4 text-accent" />
                <span className="hidden sm:inline">CLOSE WORKSPACE (ESC)</span>
                <span className="sm:hidden">EXIT</span>
              </button>

              <div className="h-5 w-[1px] bg-border hidden sm:block shrink-0" />

              {/* Project Header Info */}
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="mono text-[9px] font-bold text-accent uppercase tracking-wider">
                    {currentArchitecture.architecture_type}
                  </span>
                  <span className="mono text-[9px] text-muted-foreground hidden lg:inline">
                    &bull; {currentArchitecture.diagram_data.nodes.length} Components &bull;{" "}
                    {currentArchitecture.diagram_data.edges.length} Connections
                  </span>
                </div>
                <h2 className="text-xs md:text-sm font-bold text-text truncate">
                  {currentArchitecture.title}
                </h2>
              </div>
            </div>

            {/* Project Switcher + View Modes + Fullscreen Toggle */}
            <div className="flex items-center gap-2 overflow-x-auto max-w-full">
              {/* Project Switcher Pills */}
              <div className="flex items-center gap-1 overflow-x-auto py-0.5">
                {architectures.map((arch) => {
                  const isSelected = arch.slug === selectedSlug;
                  return (
                    <button
                      key={arch.id}
                      type="button"
                      onClick={() => handleSelectArchitecture(arch.slug)}
                      className={`mono text-[11px] px-2.5 py-1 rounded whitespace-nowrap border transition-all cursor-pointer ${
                        isSelected
                          ? "border-accent bg-accent text-text-on-accent font-bold"
                          : "border-border bg-surface text-text hover:border-accent/60 hover:text-accent"
                      }`}
                    >
                      {arch.title.split("—")[0].trim()}
                    </button>
                  );
                })}
              </div>

              {/* View Mode Switcher in Workspace */}
              <div className="hidden xl:flex items-center gap-1 border-l border-border pl-2">
                {VIEW_MODES.map((mode) => {
                  const isActive = viewMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setViewMode(mode.id)}
                      className={`mono text-[10px] px-2 py-1 rounded border transition-colors cursor-pointer ${
                        isActive
                          ? "border-accent bg-accent-soft text-accent font-bold"
                          : "border-transparent text-muted-foreground hover:text-text"
                      }`}
                    >
                      {mode.label.replace(" View", "")}
                    </button>
                  );
                })}
              </div>

              {/* Fullscreen Button */}
              <button
                type="button"
                onClick={toggleBrowserFullscreen}
                className="p-1.5 rounded border border-border bg-white dark:bg-neutral-900 text-muted-foreground hover:text-carbon cursor-pointer transition-colors shrink-0"
                title={isBrowserFullscreen ? "Exit Browser Fullscreen" : "Enter Browser Fullscreen"}
                aria-label="Toggle Browser Fullscreen"
              >
                {isBrowserFullscreen ? (
                  <Minimize2 className="h-4 w-4" />
                ) : (
                  <Maximize2 className="h-4 w-4" />
                )}
              </button>
            </div>
          </header>

          {/* Workspace Canvas and Inspector */}
          <div className="flex-1 relative overflow-hidden flex min-h-0 w-full h-full">
            <div className="flex-1 h-full w-full min-w-0 relative flex flex-col">
              <ArchitectureCanvas
                data={currentArchitecture.diagram_data}
                viewMode={viewMode}
                selectedNode={selectedNode}
                selectedEdge={selectedEdge}
                isIsolated={isIsolated}
                onToggleIsolate={() => setIsIsolated((prev) => !prev)}
                onSelectNode={(node) => {
                  setSelectedNode(node);
                  if (node) setSelectedEdge(null);
                  if (!node) setIsIsolated(false);
                }}
                onSelectEdge={(edge) => {
                  setSelectedEdge(edge);
                  if (edge) setSelectedNode(null);
                }}
                isEditable={false}
                className="h-full w-full border-none rounded-none"
              />
            </div>

            {/* Desktop Side Drawer Inspector */}
            {(selectedNode || selectedEdge) && (
              <div className="hidden lg:block w-[380px] xl:w-[420px] shrink-0 h-full border-l border-border bg-white dark:bg-[#121316] z-20 overflow-hidden shadow-xl animate-in slide-in-from-right-4 duration-150">
                <ComponentInspector
                  node={selectedNode}
                  edge={selectedEdge}
                  edges={currentArchitecture.diagram_data.edges}
                  allNodes={currentArchitecture.diagram_data.nodes}
                  isIsolated={isIsolated}
                  onToggleIsolateRelated={() => setIsIsolated((prev) => !prev)}
                  onClose={() => {
                    setSelectedNode(null);
                    setSelectedEdge(null);
                    setIsIsolated(false);
                  }}
                  onSelectNode={(node) => {
                    setSelectedNode(node);
                    setSelectedEdge(null);
                  }}
                  className="h-full border-none shadow-none"
                />
              </div>
            )}

            {/* Mobile Bottom Sheet Inspector */}
            {(selectedNode || selectedEdge) && (
              <div className="lg:hidden fixed inset-x-0 bottom-0 max-h-[80vh] z-50 border-t border-border rounded-t-2xl shadow-2xl bg-white dark:bg-[#121316] overflow-hidden flex flex-col animate-in slide-in-from-bottom duration-200">
                <ComponentInspector
                  node={selectedNode}
                  edge={selectedEdge}
                  edges={currentArchitecture.diagram_data.edges}
                  allNodes={currentArchitecture.diagram_data.nodes}
                  isIsolated={isIsolated}
                  onToggleIsolateRelated={() => setIsIsolated((prev) => !prev)}
                  onClose={() => {
                    setSelectedNode(null);
                    setSelectedEdge(null);
                    setIsIsolated(false);
                  }}
                  onSelectNode={(node) => {
                    setSelectedNode(node);
                    setSelectedEdge(null);
                  }}
                  className="h-full border-none shadow-none"
                />
              </div>
            )}
          </div>
        </div>
      )}

      <Footer />
      <CommandPalette />
      <AskPiyushAI />
    </div>
  );
}
