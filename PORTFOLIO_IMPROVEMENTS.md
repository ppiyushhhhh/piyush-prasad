# Portfolio Improvements Log

**Audit & Implementation Date:** 2027-01-01  
**Design Identity:** Preserved (`#FAF9F6` background, `#FFFFFF` cards, `#141414` primary text, `#575D68` secondary text, `#2454FF` blue accent, `#E4E4DF` border, `#15803D` success).

---

## 1. Navigation & Footer Consistency
- **Files:** `src/components/portfolio/Navigation.tsx`, `src/components/portfolio/Footer.tsx`
- Added **Home** (`/#hero`) as the first item in both desktop and mobile navigation (`Home | Projects | Experience | Skills | Certifications | Contact | GitHub | View Résumé`).
- Added `Escape` key dismissal and `overflow-y-auto overscroll-contain` to the mobile menu drawer.
- Updated `Footer.tsx` directory numbering to match homepage sections (`00 Home` through `06 Contact`).

## 2. Centralized Tech Logo Resolution & Missing Logos Restored
- **Files:** `src/components/portfolio/TechLogos.tsx`, `src/components/portfolio/SkillsGrid.tsx`
- Refactored `TechLogo` to use the centralized `TECH_LOGO_REGISTRY` and `resolveLogo()` helper with case-insensitive alias matching (including apostrophes like `Let's Encrypt` and `Linux (Ubuntu)` -> `ubuntu.svg`, `GitHub` -> `github.svg`, `GitHub Actions` -> `githubactions.svg`).
- Restored all missing logos in `SkillsGrid.tsx`: **Cloudflare**, **Linux (Ubuntu)**, **PostgreSQL**, and **UFW & Certbot SSL (Let's Encrypt)**.
- Added `width`/`height` attributes and an `onError` monogram fallback so no icon container ever renders empty.

## 3. Hero, About Me & Project Accuracy
- **Files:** `src/components/portfolio/Hero.tsx`, `src/lib/portfolio-projects.ts`, `src/data/portfolio-data.ts`
- Updated Hero introduction to concise, recruiter-focused copy covering AWS, Terraform, Docker, GitHub Actions, Prometheus, and Grafana.
- Updated the expandable **About Me** section with authentic career progression from IT service management into Cloud & DevOps engineering.
- Removed unverified marketing/metric claims (`100% automated release velocity`, `100% visibility`, `Sub-100ms`, `zero-downtime`, `enterprise-grade`) and replaced them with specific, verifiable engineering descriptions.

## 4. Architecture Clarification, Résumé Resilience, SEO & Accessibility
- **Files:** `src/routes/index.tsx`, `src/routes/api/resume.ts`, `public/sitemap.xml`
- Clarified in `#architecture` (`How This Portfolio Works`) that the interactive diagram demonstrates a reference AWS Cloud & DevOps workflow while the live portfolio uses Vercel/Cloudflare, Supabase, and GitHub Actions, and added a contextual link to `/architecture`.
- Added an 8-second `Promise.race` timeout with fallback to `public/resume.pdf` in `GET` and `HEAD /api/resume` to prevent infinite loading.
- Updated homepage `<title>` (`Piyush Prasad | Cloud & DevOps Engineer`) and meta description, added a keyboard `Skip to main content` link (`#main-content`), and added `/architecture`, `/guides/devsecops-pipeline`, and `/guides/devsecops-tools` to `public/sitemap.xml`.
