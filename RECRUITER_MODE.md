# Recruiter Mode

- **Route**: `/recruiter` (`https://www.piyushprasad.in/recruiter`, `src/routes/recruiter.tsx`)
- **Data Grounding**: Imports directly from `src/data/portfolio-data.ts` (`EXPERIENCE_DATA`, `SKILL_CATEGORIES_DATA`, `CERTS_DATA`, `EDUCATION_DATA`) and `src/lib/portfolio-projects.ts` (`INITIAL_PORTFOLIO_PROJECTS`).
- **Actions**: `Download Résumé` (`/api/resume`), `Save Contact` (`/api/contact/vcard`), `Print Profile` (`window.print()` with `print:hidden` chrome), `Summary PDF` (lazy `jspdf` generating `Piyush-Prasad-Professional-Summary.pdf`), and `Copy Link`.
