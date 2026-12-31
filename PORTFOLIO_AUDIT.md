# Portfolio Production Audit

**Site:** https://www.piyushprasad.in  
**Owner:** Piyush Prasad (Cloud & DevOps Engineer)  
**Audit Date:** 2027-01-01  

---

## 1. Complete Audit Summary
A full-stack audit was conducted across `src/components/`, `src/routes/`, `src/lib/`, `src/data/`, `public/`, `supabase/`, and `.github/workflows/`. Core functionality (Supabase integration, admin dashboard, authentication, email contact/reports, and interactive diagrams) was intact, while several UX, asset resolution, copy accuracy, SEO, and navigation gaps were identified and resolved without altering the portfolio's visual identity.

---

## 2. Issues Discovered

### Navigation & Structure
- `Home` link was missing from the top desktop and mobile navigation menus (`src/components/portfolio/Navigation.tsx`).
- Footer `INDEX // DIRECTORY` numbering (`00–07`) did not match the updated homepage section sequence (`00–06`).
- Mobile navigation drawer lacked explicit `Escape` key dismissal and `overflow-y-auto` scrolling on very short viewports.

### Missing Technology Logos
- `src/components/portfolio/TechLogos.tsx` maintained an isolated 13-item `LOGO_CONFIG` instead of delegating to `src/lib/tech-logo-registry.ts`, causing **Cloudflare**, **Linux (Ubuntu)**, **PostgreSQL**, and **Let's Encrypt** logos to return `null` (empty icon boxes) in `SkillsGrid.tsx` despite local SVGs existing in `public/tech-logos/`.
- `github` in `TechLogos.tsx` mapped to `githubactions.svg` instead of `github.svg`.

### Content & Technical Accuracy
- Several project entries in `src/lib/portfolio-projects.ts` and `src/data/portfolio-data.ts` contained unverified marketing/metric phrasing (`"100% automated release velocity"`, `"100% visibility"`, `"Sub-100ms response latencies"`, `"zero-downtime"`, `"enterprise-grade"`).
- `How This Portfolio Works` (`#architecture`) did not explicitly distinguish the illustrative AWS reference workflow from the live portfolio deployment stack (Vercel / Cloudflare, Supabase, GitHub Actions) and lacked a contextual link to `/architecture`.

### Résumé & API Resilience
- `/api/resume` (`src/routes/api/resume.ts`) had no explicit timeout around `getActiveResume()`, creating potential hanging if remote storage stalled.

### SEO & Accessibility
- `public/sitemap.xml` omitted `/architecture`, `/guides/devsecops-pipeline`, and `/guides/devsecops-tools`.
- Homepage `<title>` and meta description did not match the target `Piyush Prasad | Cloud & DevOps Engineer` format.
- Homepage lacked a keyboard `Skip to main content` link targeting `<main id="main-content">`.

---

## 3. Information Requiring Owner Confirmation
1. **Employment Date Discrepancy (NOT auto-modified):**
   - **Portfolio (`src/data/portfolio-data.ts`)**: `IT Support & Service Management` (`Dec 2024 – Aug 2026`), `Junior Cloud Engineer` (`Sep 2026 – Present`).
   - **Bundled `public/resume.pdf`**: `Junior Cloud Engineer` (`Dec 2024 – Present`).
   - Please confirm which timeline is authoritative before updating either source.
2. **Response-Time Promise:**
   - `ContactSection.tsx` displays `REPLY < 24H` on the Primary Email card. Please confirm if you want to keep or soften this SLA commitment.

---

## 4. Additional Evidence Recommended to Provide
- Real Grafana & Prometheus dashboard screenshots (sanitized) for `onixmall` and `sentinel-cloud-view` case studies.
- Sanitized GitHub Actions workflow run screenshots and Terraform `plan`/`apply` output screenshots for `aws-infrastructure-templates`.
- Future technical blog articles recommended:
  - How I deployed an application on AWS EC2
  - Automating deployments using GitHub Actions
  - Monitoring Linux servers using Grafana
  - Managing DNS and SSL with Cloudflare
  - Provisioning AWS infrastructure using Terraform
  - Docker deployment troubleshooting
  - AWS serverless architecture walkthrough
  - AWS incident response lab
  - AWS MLOps deployment workflow
