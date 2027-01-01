import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ChevronDown,
  GitBranch,
  AlertCircle,
  DollarSign,
  CalendarClock,
  Scale,
  BookOpen,
  ArrowRight,
} from "lucide-react";
import {
  PROJECT_ENGINEERING_DETAILS,
  type ProjectEngineeringDetails,
} from "@/data/project-engineering-details";
import type { PortfolioProject } from "@/lib/portfolio-projects";
import { CaseStudySectionHeader } from "./CaseStudySectionHeader";

interface ExpandablePanelProps {
  id: string;
  icon: React.ReactNode;
  title: string;
  summary: string;
  children: React.ReactNode;
}

function ExpandablePanel({ id, icon, title, summary, children }: ExpandablePanelProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div
      id={id}
      className="rounded-xl border border-[#E5E5DF] dark:border-white/10 bg-white dark:bg-neutral-900 shadow-2xs scroll-mt-24 overflow-hidden"
    >
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-controls={`${id}-content`}
        className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-neutral-50/70 dark:hover:bg-neutral-800/40 transition-colors cursor-pointer"
      >
        <div className="flex items-start gap-3 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-muted text-accent mt-0.5">
            {icon}
          </div>
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-bold text-carbon dark:text-white">
              {title}
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5 truncate sm:whitespace-normal">
              {summary}
            </p>
          </div>
        </div>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 ${
            isOpen ? "rotate-180 text-accent" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div
          id={`${id}-content`}
          className="px-5 pb-5 pt-2 border-t border-[#E5E5DF]/70 dark:border-white/10"
        >
          {children}
        </div>
      )}
    </div>
  );
}

interface ProjectEngineeringSectionsProps {
  project: PortfolioProject;
}

export function ProjectEngineeringSections({ project }: ProjectEngineeringSectionsProps) {
  const details: ProjectEngineeringDetails | undefined =
    PROJECT_ENGINEERING_DETAILS[project.slug.toLowerCase()];

  if (!details) return null;

  const pipelineStages = details.pipelineStages ?? [];
  const incidentRecords = details.incidentRecords ?? [];
  const implementationStages = details.implementationStages ?? [];
  const architectureDecisions = details.architectureDecisions ?? [];
  const relatedArticles = details.relatedArticles ?? [];

  const hasAny =
    pipelineStages.length > 0 ||
    incidentRecords.length > 0 ||
    Boolean(details.costProfile) ||
    implementationStages.length > 0 ||
    architectureDecisions.length > 0 ||
    relatedArticles.length > 0;

  if (!hasAny) return null;

  return (
    <section id="engineering-depth" className="space-y-4 scroll-mt-24">
      <CaseStudySectionHeader
        label="06B / ENGINEERING DEPTH"
        title="Pipeline, Incidents &amp; Architecture Decisions"
      />

      <div className="space-y-3">
        {pipelineStages.length > 0 && (
          <ExpandablePanel
            id="pipeline-stages"
            icon={<GitBranch className="h-4 w-4" />}
            title="Deployment Pipeline"
            summary={`${pipelineStages.length}-stage automated delivery & verification workflow`}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
              {pipelineStages.map((stage, idx) => (
                <div
                  key={stage.stage}
                  className="rounded-lg border border-border bg-surface-muted/50 p-3.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="mono text-xs font-bold text-accent">
                      0{idx + 1}. {stage.stage}
                    </span>
                    <span className="mono text-[11px] rounded bg-surface px-2 py-0.5 border border-border text-muted-foreground">
                      {stage.tool}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-text/90 leading-relaxed">
                    {stage.purpose}
                  </p>
                  <div className="text-[11px] text-muted-foreground pt-1 border-t border-border/50">
                    <strong className="text-text">Verification:</strong> {stage.verification}
                  </div>
                </div>
              ))}
            </div>
          </ExpandablePanel>
        )}

        {incidentRecords.length > 0 && (
          <ExpandablePanel
            id="incident-resolution"
            icon={<AlertCircle className="h-4 w-4" />}
            title="Engineering Challenges &amp; Incident Resolution"
            summary={`${incidentRecords.length} documented root-cause investigations & fixes`}
          >
            <div className="space-y-3 pt-2">
              {incidentRecords.map((incident) => (
                <div
                  key={incident.title}
                  className="rounded-lg border border-border bg-surface-muted/50 p-4 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-sm font-bold text-carbon dark:text-white">
                      {incident.title}
                    </h4>
                    <span className="mono text-[11px] rounded bg-surface px-2 py-0.5 border border-border text-muted-foreground">
                      {incident.component}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm">
                    <div>
                      <span className="mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                        Symptoms
                      </span>
                      <p className="text-text/90 mt-0.5">{incident.symptoms}</p>
                    </div>
                    <div>
                      <span className="mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                        Root Cause
                      </span>
                      <p className="text-text/90 mt-0.5">{incident.rootCause}</p>
                    </div>
                    <div>
                      <span className="mono text-[10px] font-bold uppercase tracking-wider text-accent block">
                        Resolution
                      </span>
                      <p className="text-text/90 mt-0.5">{incident.resolution}</p>
                    </div>
                    <div>
                      <span className="mono text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 block">
                        Verification
                      </span>
                      <p className="text-text/90 mt-0.5">{incident.verification}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ExpandablePanel>
        )}

        {details.costProfile && (
          <ExpandablePanel
            id="cost-management"
            icon={<DollarSign className="h-4 w-4" />}
            title="Cost &amp; Resource Management"
            summary={`${details.costProfile.provider} (${details.costProfile.region}) — ${details.costProfile.compute}`}
          >
            <div className="space-y-3 pt-2 text-xs sm:text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <span className="mono text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Compute:
                </span>
                <span className="mono rounded-md border border-border bg-surface-muted px-2.5 py-0.5 font-semibold text-text">
                  {details.costProfile.compute}
                </span>
                {details.costProfile.networking && (
                  <span className="mono rounded-md border border-border bg-surface-muted px-2.5 py-0.5 text-text/90">
                    {details.costProfile.networking}
                  </span>
                )}
              </div>
              <ul className="space-y-1.5 list-disc pl-5 text-text/90">
                {details.costProfile.optimizations.map((measure) => (
                  <li key={measure}>{measure}</li>
                ))}
              </ul>
              {details.costProfile.estimationNote && (
                <p className="text-xs text-muted-foreground italic border-t border-border/60 pt-2">
                  {details.costProfile.estimationNote}
                </p>
              )}
            </div>
          </ExpandablePanel>
        )}

        {implementationStages.length > 0 && (
          <ExpandablePanel
            id="implementation-timeline"
            icon={<CalendarClock className="h-4 w-4" />}
            title="Project Implementation Timeline"
            summary={`${implementationStages.length} delivery phases from architecture to verification`}
          >
            <ol className="space-y-2.5 pt-2">
              {implementationStages.map((item) => (
                <li
                  key={item.step}
                  className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3 rounded-lg border border-border bg-surface-muted/40 px-3.5 py-2.5"
                >
                  <span className="mono text-xs font-bold text-accent shrink-0 sm:w-44">
                    {item.step} · {item.title}
                  </span>
                  <span className="text-xs sm:text-sm text-text/90">{item.description}</span>
                </li>
              ))}
            </ol>
          </ExpandablePanel>
        )}

        {architectureDecisions.length > 0 && (
          <ExpandablePanel
            id="architecture-decisions"
            icon={<Scale className="h-4 w-4" />}
            title="Architecture Decisions"
            summary={`${architectureDecisions.length} documented technology & infrastructure trade-offs`}
          >
            <div className="space-y-3 pt-2">
              {architectureDecisions.map((decision) => (
                <div
                  key={decision.title}
                  className="rounded-lg border border-border bg-surface-muted/40 p-3.5 space-y-1.5 text-xs sm:text-sm"
                >
                  <h4 className="font-bold text-carbon dark:text-white">{decision.title}</h4>
                  <p className="text-text/90">
                    <strong className="text-text">Selected:</strong> {decision.selected}
                  </p>
                  <p className="text-text/90">
                    <strong className="text-text">Rationale:</strong> {decision.rationale}
                  </p>
                  <p className="text-muted-foreground">
                    <strong className="text-text">Trade-offs:</strong> {decision.tradeoffs}
                  </p>
                </div>
              ))}
            </div>
          </ExpandablePanel>
        )}

        {relatedArticles.length > 0 && (
          <ExpandablePanel
            id="related-articles"
            icon={<BookOpen className="h-4 w-4" />}
            title="Related Technical Articles"
            summary={`${relatedArticles.length} deep-dive engineering write-up(s)`}
          >
            <div className="flex flex-col gap-2 pt-2">
              {relatedArticles.map((article) => (
                <Link
                  key={article.to}
                  to={article.to}
                  className="group flex items-center justify-between rounded-lg border border-border bg-surface-muted/50 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-text hover:border-accent hover:text-accent transition-colors"
                >
                  <span>{article.title}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </Link>
              ))}
            </div>
          </ExpandablePanel>
        )}
      </div>
    </section>
  );
}
