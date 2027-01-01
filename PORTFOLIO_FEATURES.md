# Portfolio Features

Summary of engineering portfolio enhancements implemented in `piyush-prasad-main` while preserving the existing editorial light/dark design system (`#FAF9F6`, `#FFFFFF`, `#141414`, `#575D68`, `#2454FF`, `#E4E4DF`, `#15803D`).

## 1. Live Infrastructure Status (`#architecture` + `/api/public/status`)
- **Read-Only Public Endpoint**: `src/routes/api/public/status.ts` queries `website_health_checks` and `deployment_history` via `supabaseAdmin` with a 60-second in-memory cache, distinguishing deployment workflows from health/report/backup workflows.
- **Honest Fallback**: Returns `websiteStatus: "unknown"` / `"unavailable"` when `SUPABASE_SERVICE_ROLE_KEY` or recent checks are absent—never reports `"operational"` when data is missing.
- **Compact Status Bar**: `src/components/portfolio/InfrastructureStatus.tsx` displays Website Status (color dot + text label), Uptime, Response Time, SSL Certificate Status, Last Deployment, and Pipeline Status inside `#architecture`, pausing background polling when the browser tab is hidden.

## 2. Projects Directory, AWS Labs & Case Study Depth
- **URL-Synced Filtering**: `src/routes/projects.index.tsx` syncs `?q=`, `?category=`, `?tech=`, and `?status=` with `window.location.search` and `popstate`, adds quick-filter tabs (`All Projects`, `Production`, `Personal Projects`, `AWS Labs`, `Infrastructure as Code`, `DevOps & Automation`, `Monitoring`, `Security`), a technology `<select>` filter, mobile filter drawer toggle, and `Clear Filters`.
- **AWS Hands-on Labs Category & Drafts**: `src/lib/portfolio-projects.ts` adds `"AWS Hands-on Lab"` to `PROJECT_CATEGORIES` and `"In Progress"` to `ProjectStatus`. `src/data/project-engineering-details.ts` defines `DRAFT_AWS_LABS` (`is_published: false`) so unverified lab templates remain out of the public portfolio until completed.
- **Expandable Case Study Engineering Sections**: `src/components/projects/ProjectEngineeringSections.tsx` renders collapsed-by-default panels on `/projects/$slug` for **Deployment Pipeline**, **Engineering Challenges & Incident Resolution**, **Cost & Resource Management**, **Project Implementation Timeline**, **Architecture Decisions**, and **Related Technical Articles** from `PROJECT_ENGINEERING_DETAILS`.
- **Case Study PDF Export**: `src/components/projects/ProjectHero.tsx` adds a **Download Case Study** button using lazy-loaded `jspdf` (`Piyush-Prasad-${project.slug}-Case-Study.pdf`).
- **Artifact Lightbox**: `src/components/projects/ProjectResultsNextSteps.tsx` opens `project.screenshots` in an accessible `90vw × 90dvh` lightbox (`Escape`, `ArrowLeft`, `ArrowRight`, zoom toggle) when screenshots exist.

## 3. Interactive Architecture, Hero, Skills, Chat, Palette, Blog & Résumé
- **How It Runs Inspector & Export**: `src/components/portfolio/HowItRuns.tsx` adds click/keyboard (`Enter`/`Space`) node selection highlighting same-phase connectors and opening a compact component inspector panel (dismissible via Close or `Escape`), plus **Replay** and **Download SVG** buttons.
- **Currently Exploring**: `src/components/portfolio/Hero.tsx` includes a **Currently Exploring** tag list inside the expandable `#hero-about-me` panel.
- **Skills → Project Navigation**: `src/components/portfolio/SkillsGrid.tsx` links skills to filtered `/projects?...` routes via `SKILL_PROJECT_LINKS`.
- **AI Assistant**: `src/components/portfolio/ChatPanel.tsx` displays 4 initial suggested questions with a `Show More (1)` toggle and renders internal routes (`/projects`, `/architecture`, `/resume`) without forcing a new tab.
- **Command Palette**: `src/components/portfolio/CommandPalette.tsx` (`Ctrl+K` / `Cmd+K`) includes quick jumps to `/projects`, Production Deployments, AWS Hands-on Labs, `#architecture`, and all published `INITIAL_PORTFOLIO_PROJECTS` case studies.
- **Blog & Résumé**: `src/routes/blog.$slug.tsx` adds **Related Case Studies** in the article sidebar alongside the existing reading progress bar and copy-code buttons; `src/routes/resume.tsx` adds a toggleable **Recruiter Summary** view and **Print** button while keeping the `/api/resume` PDF viewer intact.
