import type {
  ArchitectureDecision,
  CostProfile,
  ImplementationStage,
  IncidentRecord,
  PipelineStage,
  PortfolioProject,
} from "@/lib/portfolio-projects";

export interface ProjectEngineeringDetails {
  pipelineStages?: PipelineStage[];
  costProfile?: CostProfile;
  implementationStages?: ImplementationStage[];
  architectureDecisions?: ArchitectureDecision[];
  incidentRecords?: IncidentRecord[];
  relatedArticles?: Array<{ title: string; to: string }>;
}

export const PROJECT_ENGINEERING_DETAILS: Record<string, ProjectEngineeringDetails> = {
  "kamlesh-prasad": {
    pipelineStages: [
      {
        stage: "Source Code",
        tool: "Git / GitHub",
        purpose: "Track application and infrastructure configuration changes on release tags.",
        output: "Tagged commit on repository",
        verification: "Git branch & tag protection",
      },
      {
        stage: "Build",
        tool: "GitHub Actions",
        purpose: "Install dependencies and compile production static assets.",
        output: "Minified production bundle",
        verification: "Zero build or TypeScript errors",
      },
      {
        stage: "Deployment",
        tool: "SSH + Nginx",
        purpose: "Sync build artifacts to AWS EC2 Ubuntu host and reload Nginx.",
        output: "Updated live web root",
        verification: "HTTP 200 & TLS 1.3 handshake",
      },
      {
        stage: "Monitoring",
        tool: "Cloudflare + Let's Encrypt",
        purpose: "Cache static edge assets and renew TLS certificates automatically.",
        output: "Active HTTPS & DNS edge routing",
        verification: "Certbot renewal timer & DNS check",
      },
    ],
    costProfile: {
      provider: "AWS + Cloudflare",
      region: "ap-south-1 (Mumbai)",
      compute: "Amazon EC2 (Ubuntu 24.04 LTS)",
      networking: "Cloudflare DNS & Edge Proxy",
      optimizations: [
        "Offloaded static asset caching to Cloudflare edge to reduce origin EC2 bandwidth",
        "Automated Let's Encrypt certificate renewals via Certbot systemd timer",
      ],
    },
    implementationStages: [
      {
        step: "01",
        title: "Host & Firewall Setup",
        description:
          "Provisioned Ubuntu 24.04 LTS on AWS EC2 with Security Group rules for HTTP/HTTPS and SSH.",
        technology: "AWS EC2 · UFW",
        status: "Completed",
      },
      {
        step: "02",
        title: "Reverse Proxy & TLS",
        description:
          "Configured Nginx reverse proxy with Let's Encrypt SSL and Cloudflare edge caching.",
        technology: "Nginx · Certbot · Cloudflare",
        status: "Completed",
      },
      {
        step: "03",
        title: "CI/CD Automation",
        description:
          "Connected GitHub Actions to build and deploy updates over SSH keys on release pushes.",
        technology: "GitHub Actions · SSH",
        status: "Completed",
      },
    ],
    architectureDecisions: [
      {
        title: "Nginx Reverse Proxy with Cloudflare Edge vs. Direct Node Exposure",
        requirement:
          "Serve static/SSR application securely over HTTPS with minimal origin exposure.",
        selected: "Nginx behind Cloudflare Edge + EC2 Security Group",
        alternatives: ["Direct Node.js port 80/443 exposure"],
        rationale:
          "Separates TLS termination, security headers, and graceful reloads from the application process.",
        tradeoffs: "Requires maintaining Nginx virtual-host config alongside Cloudflare SSL mode.",
      },
    ],
    relatedArticles: [
      { title: "Understanding DNS & Records", to: "/blog/dns-explained" },
      { title: "Linux Server Administration Basics", to: "/blog/linux-server-administration" },
    ],
  },
  onixmall: {
    pipelineStages: [
      {
        stage: "Security Scanning",
        tool: "Trivy",
        purpose: "Run scheduled CVE scans on OS packages and container layers.",
        output: "Daily Markdown vulnerability summary",
        verification: "Zero unaddressed Critical/High CVEs",
      },
      {
        stage: "Infrastructure Provisioning",
        tool: "Bash + Ansible",
        purpose: "Harden non-root SSH access, sysctl kernel parameters, and UFW rules.",
        output: "Hardened Ubuntu LTS host",
        verification: "UFW status & Fail2ban active",
      },
      {
        stage: "Deployment",
        tool: "Docker Compose",
        purpose: "Run Nginx, frontend, Express API, and MongoDB services in isolated containers.",
        output: "Running multi-container stack",
        verification: "Container health checks passing",
      },
      {
        stage: "Monitoring",
        tool: "Prometheus + Grafana + Node Exporter",
        purpose: "Scrape localhost:9100 host metrics and render resource dashboards.",
        output: "Time-series metrics & alert rules",
        verification: "Active Prometheus scrape targets",
      },
    ],
    costProfile: {
      provider: "Amazon Web Services",
      region: "ap-south-1 (Mumbai)",
      compute: "Amazon EC2 (Ubuntu LTS)",
      database: "MongoDB 7.0 Community (Containerized)",
      monitoring: "Self-hosted Prometheus & Grafana",
      optimizations: [
        "Tuned Prometheus TSDB retention (--storage.tsdb.retention.time=15d) to control memory and disk usage on EC2",
        "Restricted Prometheus and Grafana ports to localhost, avoiding extra public load balancer costs",
      ],
    },
    implementationStages: [
      {
        step: "01",
        title: "OS & Network Hardening",
        description:
          "Disabled SSH password auth, configured UFW default-deny ingress, and enabled Fail2ban.",
        technology: "Ubuntu · UFW · Fail2ban",
        status: "Completed",
      },
      {
        step: "02",
        title: "Containerized App Stack",
        description:
          "Packaged Nginx, React/Vite frontend, Express backend, and MongoDB with Docker Compose.",
        technology: "Docker Compose · Nginx",
        status: "Completed",
      },
      {
        step: "03",
        title: "Observability & Daily Trivy Audits",
        description:
          "Deployed Node Exporter, Prometheus, Grafana dashboards, and cron-based Trivy reports.",
        technology: "Prometheus · Grafana · Trivy",
        status: "Completed",
      },
    ],
    architectureDecisions: [
      {
        title: "Self-Hosted Prometheus & Grafana vs. Managed Monitoring",
        requirement: "Track CPU, RAM, disk I/O, and container health on a single EC2 host.",
        selected: "Prometheus + Node Exporter + Grafana bound to localhost",
        alternatives: ["External SaaS APM agents"],
        rationale:
          "Keeps telemetry local with predictable resource footprint and customizable alert thresholds.",
        tradeoffs: "Requires explicit TSDB retention tuning to prevent memory/disk growth.",
      },
    ],
    relatedArticles: [
      { title: "AWS Cloud Infrastructure Guide", to: "/blog/aws-cloud-infrastructure-guide" },
      { title: "Linux Server Administration", to: "/blog/linux-server-administration" },
    ],
  },
  "sentinel-cloud-view": {
    costProfile: {
      provider: "Amazon Web Services",
      region: "ap-south-1 (Mumbai)",
      compute: "Amazon EC2 + PM2",
      database: "SQLite with automated retention dumps",
      optimizations: [
        "Implemented automated SQLite retention cleanup with pre-deletion SQL dumps to bound disk usage",
      ],
    },
    implementationStages: [
      {
        step: "01",
        title: "Telemetry & Docker Socket API",
        description:
          "Connected Node.js/Express backend to /proc metrics and Docker UNIX domain socket.",
        technology: "Node.js · Docker Socket",
        status: "Completed",
      },
      {
        step: "02",
        title: "Web Cockpit & Retention Jobs",
        description:
          "Built React dashboard for container lifecycle actions and scheduled SQLite retention dumps.",
        technology: "React · SQLite",
        status: "Completed",
      },
    ],
    architectureDecisions: [
      {
        title: "SQLite with Retention Dumps vs. Dedicated External RDS",
        requirement:
          "Persist lightweight operational telemetry and audit logs on a single cockpit host.",
        selected: "SQLite with scheduled pre-cleanup SQL backups",
        alternatives: ["Managed PostgreSQL / RDS instance"],
        rationale:
          "Minimizes infrastructure overhead and operational cost for single-node cockpit telemetry.",
        tradeoffs: "Single-host write concurrency; mitigated via scheduled retention and backups.",
      },
    ],
  },
  "piyush-prasad": {
    pipelineStages: [
      {
        stage: "Source Code",
        tool: "Git / GitHub",
        purpose: "Manage application code across dev, staging, and main branches.",
        output: "Pull requests & commits",
        verification: "Branch protection & review",
      },
      {
        stage: "Testing",
        tool: "TypeScript + ESLint",
        purpose: "Run strict type checking and static code analysis on every change.",
        output: "Verified type-safe codebase",
        verification: "tsc --noEmit & eslint pass",
      },
      {
        stage: "Security Scanning",
        tool: "CodeQL + Secret Audit",
        purpose:
          "Scan source code for security vulnerabilities and prevent client-side secret leaks.",
        output: "SARIF security report",
        verification: "Zero leaked VITE_ server secrets",
      },
      {
        stage: "Build",
        tool: "Vite + Nitro",
        purpose: "Compile SSR and client assets for deployment.",
        output: "Production bundle (.output)",
        verification: "Successful build completion",
      },
      {
        stage: "Monitoring",
        tool: "Scheduled Health Workflow + Email PDF",
        purpose: "Run daily HTTP/SSL/DNS checks and dispatch a 1-page A4 PDF report.",
        output: "Daily health record & PDF email",
        verification: "Website health check ingestion",
      },
    ],
    costProfile: {
      provider: "Vercel + Cloudflare + Supabase",
      region: "Global Edge / Serverless",
      compute: "Serverless SSR & API Routes",
      database: "Supabase PostgreSQL (RLS-protected)",
      optimizations: [
        "Server-side 60s caching on public monitoring summary to avoid redundant database queries",
        "Lazy-loaded heavy secondary UI (ChatPanel, HowItRuns, PDF generator) to reduce client bandwidth",
      ],
    },
    architectureDecisions: [
      {
        title: "PostgreSQL Atomic Rate Limiting vs. In-Memory Counters",
        requirement:
          "Protect public contact and AI chat endpoints consistently across serverless instances.",
        selected: "Supabase PostgreSQL row-level atomic rate limiting",
        alternatives: ["Process-local memory map"],
        rationale:
          "In-memory counters reset on serverless cold starts; PostgreSQL enforces consistent limits.",
        tradeoffs: "Adds one small DB round-trip per rate-limited request.",
      },
    ],
    relatedArticles: [
      { title: "DevSecOps Pipeline Guide", to: "/guides/devsecops-pipeline" },
      { title: "DevSecOps Tools Reference", to: "/guides/devsecops-tools" },
    ],
  },
  "devsecops-pipeline-scripts": {
    relatedArticles: [
      { title: "DevSecOps Pipeline Guide", to: "/guides/devsecops-pipeline" },
      { title: "DevSecOps Tools Reference", to: "/guides/devsecops-tools" },
    ],
  },
  "aws-infrastructure-templates": {
    costProfile: {
      provider: "Amazon Web Services",
      region: "ap-south-1 (Mumbai)",
      compute: "Terraform-provisioned EC2 modules",
      networking: "VPC, Public/Private Subnets, IGW, Security Groups",
      optimizations: [
        "Reusable Terraform destroy workflows to tear down lab environments after testing",
        "Least-privilege IAM roles and parameterized instance types for right-sizing",
      ],
    },
    architectureDecisions: [
      {
        title: "Modular Terraform IaC vs. Manual AWS Console Provisioning",
        requirement: "Provision repeatable VPC, subnet, Security Group, and EC2 topologies.",
        selected: "Parameterized Terraform modules with state tracking",
        alternatives: ["Manual AWS Console clicks"],
        rationale:
          "Enables peer-reviewable infrastructure diffs, repeatable teardown, and drift detection.",
        tradeoffs: "Requires remote/locked state discipline when collaborating.",
      },
    ],
    relatedArticles: [
      { title: "AWS Cloud Infrastructure Guide", to: "/blog/aws-cloud-infrastructure-guide" },
    ],
  },
};

/**
 * Unverified AWS Hands-on Lab templates kept strictly as unpublished drafts (is_published: false)
 * so they remain out of public views until verified evidence and lab screenshots are supplied.
 */
export const DRAFT_AWS_LABS: PortfolioProject[] = [
  {
    id: "draft-aws-serverless-shipment",
    title: "Serverless Shipment Tracking & Event-Driven Architecture",
    slug: "aws-serverless-shipment-tracking",
    category: "AWS Hands-on Lab",
    status: "In Progress",
    short_description:
      "Investigated and improved a serverless shipment-tracking application using AWS event-driven services, asynchronous communication, workflow orchestration, and operational troubleshooting.",
    overview:
      "Guided AWS lab exploring event-driven shipment tracking with API Gateway, Lambda, DynamoDB, EventBridge, SQS, Step Functions, SNS, Cognito, Kinesis Data Streams, S3, CloudWatch, X-Ray, Systems Manager Parameter Store, and Bedrock ETA narratives.",
    technologies: [
      "AWS Lambda",
      "Amazon API Gateway",
      "Amazon DynamoDB",
      "Amazon EventBridge",
      "Amazon SQS",
      "AWS Step Functions",
      "Amazon SNS",
      "Amazon Cognito",
      "Amazon S3",
      "Amazon CloudWatch",
      "AWS X-Ray",
      "Amazon Bedrock",
    ],
    key_features: ["Draft — awaiting verified lab evidence before public publishing"],
    screenshots: [],
    is_featured: false,
    is_published: false,
    display_order: 101,
    created_at: "2027-01-01T00:00:00Z",
    updated_at: "2027-01-01T00:00:00Z",
  },
  {
    id: "draft-aws-service-desk",
    title: "Multi-Tier Service Desk Application on AWS",
    slug: "aws-multi-tier-service-desk",
    category: "AWS Hands-on Lab",
    status: "In Progress",
    short_description:
      "Investigated and validated a multi-tier service desk application hosted on AWS, including CloudFront delivery, load balancing, ECS containers, and RDS MySQL connectivity.",
    overview:
      "Guided AWS lab covering CloudFront, Application Load Balancer, Amazon ECS, API Gateway, Lambda, RDS for MySQL, VPC, Security Groups, S3, CloudWatch, and SNS.",
    technologies: [
      "Amazon CloudFront",
      "Application Load Balancer",
      "Amazon ECS",
      "Amazon API Gateway",
      "AWS Lambda",
      "Amazon RDS",
      "Amazon VPC",
      "Amazon CloudWatch",
      "Amazon SNS",
    ],
    key_features: ["Draft — awaiting verified lab evidence before public publishing"],
    screenshots: [],
    is_featured: false,
    is_published: false,
    display_order: 102,
    created_at: "2027-01-01T00:00:00Z",
    updated_at: "2027-01-01T00:00:00Z",
  },
  {
    id: "draft-aws-mlops-sagemaker",
    title: "Machine Learning Operations with Amazon SageMaker",
    slug: "aws-mlops-sagemaker",
    category: "AWS Hands-on Lab",
    status: "In Progress",
    short_description:
      "Explored an end-to-end machine learning workflow using Amazon SageMaker, including data preprocessing, training, model registration, and inference endpoint configuration.",
    overview:
      "Guided AWS MLOps lab exploring SageMaker Processing, Training, Model Registry, Endpoints, S3, ECR, IAM, and CloudWatch.",
    technologies: [
      "Amazon SageMaker",
      "Amazon S3",
      "Amazon ECR",
      "AWS IAM",
      "Amazon CloudWatch",
      "Python",
    ],
    key_features: ["Draft — awaiting verified lab evidence before public publishing"],
    screenshots: [],
    is_featured: false,
    is_published: false,
    display_order: 103,
    created_at: "2027-01-01T00:00:00Z",
    updated_at: "2027-01-01T00:00:00Z",
  },
  {
    id: "draft-aws-incident-response",
    title: "AWS Incident Response & Root Cause Investigation",
    slug: "aws-incident-response",
    category: "AWS Hands-on Lab",
    status: "In Progress",
    short_description:
      "Structured AWS incident investigation workflow covering incident identification, CloudWatch log analysis, infrastructure troubleshooting, and recovery verification.",
    overview:
      "Prepared structure for documenting verified AWS incident response and recovery exercises.",
    technologies: ["AWS IAM", "Amazon CloudWatch", "Amazon VPC", "Amazon EC2"],
    key_features: ["Draft — awaiting verified lab evidence before public publishing"],
    screenshots: [],
    is_featured: false,
    is_published: false,
    display_order: 104,
    created_at: "2027-01-01T00:00:00Z",
    updated_at: "2027-01-01T00:00:00Z",
  },
];

/**
 * Contextual navigation targets from SkillsGrid items to matching projects or filtered /projects view.
 */
export const SKILL_PROJECT_LINKS: Record<string, { to: string; search?: Record<string, string> }> =
  {
    "AWS EC2 / S3 / IAM": { to: "/projects", search: { tech: "AWS" } },
    Cloudflare: { to: "/projects/kamlesh-prasad" },
    Terraform: { to: "/projects/aws-infrastructure-templates" },
    "Bash Scripting": { to: "/projects", search: { tech: "Bash" } },
    "Linux (Ubuntu)": { to: "/projects", search: { tech: "Ubuntu" } },
    Git: { to: "/projects", search: { tech: "GitHub Actions" } },
    "Docker & Compose": { to: "/projects/sentinel-cloud-view" },
    Kubernetes: { to: "/projects" },
    "GitHub Actions": { to: "/projects/kamlesh-prasad" },
    Nginx: { to: "/projects/kamlesh-prasad" },
    Prometheus: { to: "/projects/onixmall" },
    Grafana: { to: "/projects/onixmall" },
    PostgreSQL: { to: "/projects/piyush-prasad" },
    "MySQL & SQLite": { to: "/projects/sentinel-cloud-view" },
    Trivy: { to: "/projects/devsecops-pipeline-scripts" },
    "UFW & Certbot SSL": { to: "/projects/onixmall" },
  };
