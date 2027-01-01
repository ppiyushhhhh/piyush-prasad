# Database Changes

- **Schema Migrations Executed**: **None**.
- **Design Choice**: No destructive or unmigrated Supabase table/column changes were applied. The enriched case study metadata (`PROJECT_ENGINEERING_DETAILS`), draft AWS lab templates (`DRAFT_AWS_LABS`), and skill-to-project links (`SKILL_PROJECT_LINKS`) are stored in typed application data (`src/data/project-engineering-details.ts`) alongside the existing `portfolio_projects` schema.
- **Public Status Endpoint**: `src/routes/api/public/status.ts` reads only from the existing `website_health_checks` and `deployment_history` tables via `supabaseAdmin` and exposes only sanitized, aggregated fields.
