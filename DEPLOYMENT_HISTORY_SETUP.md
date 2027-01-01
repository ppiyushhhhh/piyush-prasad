# Deployment History Setup

- **Public Endpoint**: `GET /api/public/deployments` (`src/routes/api/public/deployments.ts`)
- **Data Source**: Queries Supabase `deployment_history` via `supabaseAdmin` (requires `SUPABASE_SERVICE_ROLE_KEY` on the server; never exposed to the browser).
- **Workflow Filtering**: Automatically excludes non-deployment workflows (`health`, `report`, `backup`, `lighthouse`, `codeql`, `trivy`, `security scan`).
- **Caching & Polling**: 5-minute server cache + 5-minute TanStack Query refresh (paused when the browser tab is hidden).
- **Unavailable State**: Displays `"Deployment history is currently unavailable."` when `SUPABASE_SERVICE_ROLE_KEY` or deployment records are absent.
