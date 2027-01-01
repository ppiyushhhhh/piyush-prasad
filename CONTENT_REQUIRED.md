# Content & Owner Confirmation Required

1. **Employment Date Verification**:
   - Confirm whether **Runtime Solutions** employment dates should read `Dec 2024 – Present` or `Dec 2024 – Aug 2026` before updating `src/data/portfolio-data.ts` and the `/resume` Recruiter Summary.
2. **AWS Hands-on Labs Evidence (`DRAFT_AWS_LABS` in `src/data/project-engineering-details.ts`)**:
   - The 4 AWS Hands-on Lab templates (Serverless Shipment Tracking, Multi-Tier Service Desk, MLOps with Amazon SageMaker, and AWS Incident Response) are kept unpublished (`is_published: false`) until you provide verified lab notes, confirmed services, and sanitized screenshots/diagrams.
3. **Project Screenshots / Artifacts**:
   - Projects without `screenshots` entries currently hide the `08 / ARTIFACTS` gallery. Upload verified, sanitized screenshots (e.g., GitHub Actions runs, Grafana dashboards, Prometheus metrics, Terraform outputs) via `/dashboard` or `INITIAL_PORTFOLIO_PROJECTS` to populate the lightbox gallery.
4. **Live Monitoring Credentials**:
   - Ensure `SUPABASE_SERVICE_ROLE_KEY` is configured in the deployment environment so `/api/public/status` returns live `website_health_checks` and `deployment_history` data rather than `websiteStatus: "unknown"`.
