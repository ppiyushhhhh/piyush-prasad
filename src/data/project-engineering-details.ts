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
  "aws-serverless-shipment-tracking": {
    implementationStages: [
      {
        step: "01",
        title: "API & DynamoDB Lookup Investigation",
        description:
          "Reviewed API Gateway, Lambda environment variables, and DynamoDB GetItem/Query/Scan and Global Secondary Index access patterns.",
        technology: "API Gateway · Lambda · DynamoDB",
        status: "Completed",
      },
      {
        step: "02",
        title: "EventBridge & SQS Routing Review",
        description:
          "Investigated Kinesis Data Streams ingestion, EventBridge event rules, and SQS consumer triggers for delivery exception workflows.",
        technology: "Kinesis · EventBridge · SQS",
        status: "Completed",
      },
      {
        step: "03",
        title: "Step Functions, SNS & S3 Archival",
        description:
          "Validated Step Functions workflow activity, SNS notification integration, and IAM permissions affecting S3 event archival.",
        technology: "Step Functions · SNS · S3 · IAM",
        status: "Completed",
      },
      {
        step: "04",
        title: "Bedrock ETA & Parameter Store Review",
        description:
          "Explored AI-generated shipment ETA narratives via Amazon Bedrock and model configuration stored in SSM Parameter Store.",
        technology: "Amazon Bedrock · Parameter Store · CloudWatch",
        status: "Completed",
      },
    ],
    incidentRecords: [
      {
        title: "Serverless Configuration & Event Integration Investigation",
        component: "Lambda / DynamoDB / SQS / IAM",
        symptoms:
          "Shipment lookup, S3 event archival, exception workflow triggers, and ETA generation dependencies exhibited configuration errors.",
        investigation:
          "Inspected CloudWatch Logs, X-Ray traces, Lambda environment variables, DynamoDB GSI access patterns, and IAM execution policies.",
        rootCause:
          "Misconfigured Lambda environment variables, DynamoDB query/index access patterns, SQS/Step Functions exception routing, and S3 IAM permissions.",
        resolution:
          "Investigated and restored service configuration and integration paths across the training lab workflows.",
        verification: "Validated workflow activity through lab testing and CloudWatch monitoring.",
        prevention: "Standardize Parameter Store config keys and least-privilege IAM policies.",
        lessonsLearned:
          "Distributed serverless workflows require verifying IAM, event schemas, and environment configuration at each service boundary.",
      },
    ],
    relatedArticles: [
      { title: "AWS Cloud Infrastructure Guide", to: "/blog/aws-cloud-infrastructure-guide" },
    ],
  },
  "aws-multi-tier-service-desk": {
    implementationStages: [
      {
        step: "01",
        title: "Infrastructure Discovery",
        description:
          "Reviewed AWS CloudFormation outputs and identified resources supporting the multi-tier service desk application.",
        technology: "AWS CloudFormation",
        status: "Completed",
      },
      {
        step: "02",
        title: "Application Validation",
        description:
          "Accessed the Amazon CloudFront endpoint and investigated Application Load Balancer routing and application behavior.",
        technology: "CloudFront · ALB",
        status: "Completed",
      },
      {
        step: "03",
        title: "Compute Investigation",
        description:
          "Reviewed Amazon ECS clusters, running tasks, and frontend/backend service status.",
        technology: "Amazon ECS",
        status: "Completed",
      },
      {
        step: "04",
        title: "API Investigation",
        description:
          "Inspected API Gateway and Lambda API proxy integrations and tested backend application endpoints.",
        technology: "API Gateway · Lambda",
        status: "Completed",
      },
      {
        step: "05",
        title: "Database Investigation",
        description:
          "Reviewed Amazon RDS for MySQL configuration, VPC security group rules, and SQL query results.",
        technology: "Amazon RDS · MySQL · VPC",
        status: "Completed",
      },
      {
        step: "06",
        title: "Operational Validation",
        description:
          "Reviewed CloudWatch logs, SNS alerting resources, and S3 access logs to confirm investigated component behavior.",
        technology: "CloudWatch · SNS · S3",
        status: "Completed",
      },
    ],
    relatedArticles: [
      { title: "AWS Cloud Infrastructure Guide", to: "/blog/aws-cloud-infrastructure-guide" },
    ],
  },
  "aws-sagemaker-mlops-pipeline": {
    implementationStages: [
      {
        step: "01",
        title: "Dataset Preparation",
        description: "Reviewed the training dataset and associated Amazon S3 storage layout.",
        technology: "Amazon S3",
        status: "Completed",
      },
      {
        step: "02",
        title: "Data Processing",
        description:
          "Worked with SageMaker Processing and Scikit-learn container storage configuration.",
        technology: "SageMaker Processing · Scikit-learn",
        status: "Completed",
      },
      {
        step: "03",
        title: "Model Training",
        description:
          "Investigated model fine-tuning using Hugging Face and PyTorch training containers.",
        technology: "SageMaker Training · Hugging Face · PyTorch",
        status: "Completed",
      },
      {
        step: "04",
        title: "Model Registration",
        description: "Reviewed model artifacts and SageMaker Model Registry workflows.",
        technology: "SageMaker Model Registry",
        status: "Completed",
      },
      {
        step: "05",
        title: "Inference Configuration",
        description:
          "Investigated ECR inference images, endpoint configuration validation errors, and hosting options.",
        technology: "Amazon ECR · SageMaker Endpoints",
        status: "In Progress",
      },
      {
        step: "06",
        title: "Data Capture",
        description:
          "Reviewed S3 data capture configuration for inference monitoring (endpoint deployment unconfirmed).",
        technology: "Amazon S3 · CloudWatch",
        status: "In Progress",
      },
    ],
    relatedArticles: [
      { title: "AWS Cloud Infrastructure Guide", to: "/blog/aws-cloud-infrastructure-guide" },
    ],
  },
};

/**
 * Unverified AWS Hands-on Lab template kept strictly as an unpublished draft (is_published: false).
 */
export const DRAFT_AWS_LABS: PortfolioProject[] = [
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
