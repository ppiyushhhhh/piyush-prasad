# Implementation Report

## Modified & Created Files
- `src/routes/api/public/status.ts` *(new)* — Sanitized read-only public infrastructure status API (`/api/public/status`) with 60s cache.
- `src/components/portfolio/InfrastructureStatus.tsx` *(new)* — Live infrastructure status bar mounted in `#architecture`.
- `src/routes/index.tsx` — Mounted `<InfrastructureStatus />` inside `#architecture` between `<SectionHeader>` and `<HowItRuns />`.
- `src/lib/portfolio-projects.ts` — Added `"In Progress"` status, `"AWS Hands-on Lab"` category, and typed interfaces (`IncidentRecord`, `CostProfile`, `PipelineStage`, `ImplementationStage`, `ArchitectureDecision`).
- `src/data/project-engineering-details.ts` *(new)* — Added `PROJECT_ENGINEERING_DETAILS` (derived from verified project data), `DRAFT_AWS_LABS` (`is_published: false`), and `SKILL_PROJECT_LINKS`.
- `src/routes/projects.index.tsx` — Added URL query parameter sync (`q`, `category`, `tech`, `status`), quick-filter tabs, technology dropdown, mobile filter drawer toggle, and Clear Filters.
- `src/components/projects/ProjectEngineeringSections.tsx` *(new)* — Expandable Pipeline, Incidents, Cost, Timeline, Architecture Decisions, and Related Technical Articles panels.
- `src/routes/projects.$slug.tsx` — Wired `<ProjectEngineeringSections />` and added `Pipeline & Decisions` to the Table of Contents.
- `src/components/projects/ProjectHero.tsx` — Added lazy `jspdf` **Download Case Study** PDF export button.
- `src/components/projects/ProjectResultsNextSteps.tsx` — Added accessible `90vw × 90dvh` artifact lightbox with keyboard navigation and zoom toggle.
- `src/components/portfolio/HowItRuns.tsx` — Added node click/keyboard inspector panel, **Replay**, and **Download SVG** controls.
- `src/components/portfolio/Hero.tsx` — Added **Currently Exploring** tag list inside `#hero-about-me`.
- `src/components/portfolio/SkillsGrid.tsx` — Linked skill items to filtered `/projects?...` routes via `SKILL_PROJECT_LINKS`.
- `src/components/portfolio/ChatPanel.tsx` — Added `Show More (1)` toggle for suggested questions and internal route link handling.
- `src/components/portfolio/CommandPalette.tsx` — Added `/projects`, Production, AWS Labs, `#architecture`, and published case study commands.
- `src/routes/blog.$slug.tsx` — Added **Related Case Studies** sidebar card.
- `src/routes/resume.tsx` — Added **Recruiter Summary** toggle and **Print** action alongside the PDF viewer.

## Notes & Constraints Followed
- No commits, pushes, or deployments were executed.
- No fake metrics, uptime figures, costs, or unverified AWS lab completions were invented.
- Both contact email addresses (`hello@piyushprasad.in` for general enquiries, `piyush@piyushprasad.in` for recruitment) were preserved.
