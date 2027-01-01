import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

function toDataUri(filePath, mime) {
  const buf = fs.readFileSync(filePath);
  return `data:${mime};base64,${buf.toString("base64")}`;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const PORTRAIT_DATA_URI = toDataUri(
  path.join(ROOT, "public/images/piyush-prasad-portrait.jpg"),
  "image/jpeg",
);
const LOGO_DATA_URI = toDataUri(path.join(ROOT, "src/assets/piyush-logo.png"), "image/png");

function loadSvgDataUri(relPath) {
  return toDataUri(path.join(ROOT, "public", relPath.replace(/^\//, "")), "image/svg+xml");
}

const HOME_LOGOS = [
  { name: "AWS", src: loadSvgDataUri("/tech-logos/aws.svg") },
  { name: "Microsoft Azure", src: loadSvgDataUri("/tech-logos/azure.svg") },
  { name: "Linux", src: loadSvgDataUri("/tech-logos/linux.svg") },
  { name: "Terraform", src: loadSvgDataUri("/tech-logos/terraform.svg") },
  { name: "Docker", src: loadSvgDataUri("/tech-logos/docker.svg") },
  { name: "Kubernetes", src: loadSvgDataUri("/tech-logos/kubernetes.svg") },
  { name: "GitHub", src: loadSvgDataUri("/tech-logos/github.svg") },
];

const TECH_SVG_MAP = [
  ["lambda", "/tech-logos/aws/lambda.svg"],
  ["dynamodb", "/tech-logos/aws/dynamodb.svg"],
  ["eventbridge", "/tech-logos/aws/eventbridge.svg"],
  ["step function", "/tech-logos/aws/step-functions.svg"],
  ["sqs", "/tech-logos/aws/sqs.svg"],
  ["cloudfront", "/tech-logos/aws/cloudfront.svg"],
  ["load balancer", "/tech-logos/aws/elb.svg"],
  ["ecs", "/tech-logos/aws/ecs.svg"],
  ["rds", "/tech-logos/aws/rds.svg"],
  ["cloudwatch", "/tech-logos/aws/cloudwatch.svg"],
  ["sagemaker", "/tech-logos/aws/sagemaker.svg"],
  ["s3", "/tech-logos/aws/s3.svg"],
  ["ecr", "/tech-logos/aws/ecr.svg"],
  ["eks", "/tech-logos/aws/eks.svg"],
  ["ec2", "/tech-logos/aws/ec2.svg"],
  ["vpc", "/tech-logos/aws/vpc.svg"],
  ["iam", "/tech-logos/aws/iam.svg"],
  ["cloudformation", "/tech-logos/aws/cloudformation.svg"],
  ["terraform", "/tech-logos/terraform.svg"],
  ["docker", "/tech-logos/docker.svg"],
  ["kubernetes", "/tech-logos/kubernetes.svg"],
  ["nginx", "/tech-logos/nginx.svg"],
  ["prometheus", "/tech-logos/prometheus.svg"],
  ["grafana", "/tech-logos/grafana.svg"],
  ["trivy", "/tech-logos/trivy.svg"],
  ["github actions", "/tech-logos/githubactions.svg"],
  ["github", "/tech-logos/github.svg"],
  ["cloudflare", "/tech-logos/cloudflare.svg"],
  ["postgresql", "/tech-logos/postgresql.svg"],
  ["sqlite", "/tech-logos/sqlite.svg"],
  ["python", "/tech-logos/python.svg"],
  ["linux", "/tech-logos/linux.svg"],
  ["ubuntu", "/tech-logos/ubuntu.svg"],
  ["aws", "/tech-logos/aws.svg"],
];

function resolveProjectIcons(technologies, limit = 6) {
  const icons = [];
  const seen = new Set();
  for (const tech of technologies) {
    const lower = tech.toLowerCase();
    for (const [needle, svgPath] of TECH_SVG_MAP) {
      if (lower.includes(needle) && !seen.has(svgPath)) {
        seen.add(svgPath);
        icons.push({ name: tech, src: loadSvgDataUri(svgPath) });
        break;
      }
    }
    if (icons.length >= limit) break;
  }
  return icons;
}

const FONT_LINKS = `
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600&display=swap" rel="stylesheet" />
`;

function renderHomepageHtml() {
  const logosHtml = HOME_LOGOS.map(
    (logo) => `
      <div class="logo-tile" title="${escapeHtml(logo.name)}">
        <img src="${logo.src}" alt="${escapeHtml(logo.name)}" />
      </div>`,
  ).join("");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  ${FONT_LINKS}
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 1200px;
      height: 630px;
      overflow: hidden;
      background: #FAF9F6;
      color: #141414;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    .canvas {
      width: 1200px;
      height: 630px;
      padding: 60px 68px;
      display: flex;
      align-items: stretch;
      justify-content: space-between;
      gap: 48px;
      background: #FAF9F6;
    }
    .left {
      flex: 0 0 62%;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      min-width: 0;
    }
    .brand-row {
      display: flex;
      align-items: center;
      gap: 14px;
    }
    .brand-logo {
      height: 38px;
      width: auto;
      display: block;
    }
    .brand-sep {
      width: 1px;
      height: 20px;
      background: #E4E4DF;
    }
    .brand-tag {
      font-family: 'JetBrains Mono', monospace;
      font-size: 13px;
      font-weight: 600;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: #575D68;
    }
    .center-copy {
      margin: auto 0;
      padding: 8px 0;
    }
    h1 {
      font-family: 'Instrument Serif', Georgia, serif;
      font-size: 74px;
      font-weight: 400;
      line-height: 1.02;
      letter-spacing: -0.02em;
      color: #141414;
    }
    .designation {
      margin-top: 12px;
      font-size: 34px;
      font-weight: 700;
      line-height: 1.2;
      letter-spacing: -0.015em;
      color: #2454FF;
    }
    .desc {
      margin-top: 16px;
      font-size: 24px;
      font-weight: 400;
      line-height: 1.4;
      color: #575D68;
      max-width: 600px;
    }
    .logos-row {
      margin-top: 28px;
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .logo-tile {
      width: 54px;
      height: 54px;
      border-radius: 10px;
      border: 1px solid #E4E4DF;
      background: #FFFFFF;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 8px;
    }
    .logo-tile img {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }
    .domain {
      font-family: 'JetBrains Mono', monospace;
      font-size: 18px;
      font-weight: 600;
      color: #141414;
      letter-spacing: 0.01em;
    }
    .right {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: flex-end;
    }
    .portrait-frame {
      width: 348px;
      height: 460px;
      border-radius: 12px;
      border: 3px solid #141414;
      background: #FFFFFF;
      overflow: hidden;
    }
    .portrait-frame img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center top;
      display: block;
    }
  </style>
</head>
<body>
  <div class="canvas">
    <div class="left">
      <div class="brand-row">
        <img class="brand-logo" src="${LOGO_DATA_URI}" alt="Piyush Prasad" />
        <span class="brand-sep"></span>
        <span class="brand-tag">Portfolio</span>
      </div>

      <div class="center-copy">
        <h1>Piyush Prasad</h1>
        <div class="designation">Cloud &amp; DevOps Engineer</div>
        <p class="desc">Building reliable cloud infrastructure and automating deployments.</p>
        <div class="logos-row">${logosHtml}</div>
      </div>

      <div class="domain">www.piyushprasad.in</div>
    </div>

    <div class="right">
      <div class="portrait-frame">
        <img src="${PORTRAIT_DATA_URI}" alt="Piyush Prasad" />
      </div>
    </div>
  </div>
</body>
</html>`;
}

function renderProjectHtml(project) {
  const icons = resolveProjectIcons(project.technologies, 6);
  const logosHtml = icons
    .map(
      (logo) => `
      <div class="logo-tile" title="${escapeHtml(logo.name)}">
        <img src="${logo.src}" alt="${escapeHtml(logo.name)}" />
      </div>`,
    )
    .join("");

  const titleSize = project.title.length > 46 ? 48 : 54;

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  ${FONT_LINKS}
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 1200px;
      height: 630px;
      overflow: hidden;
      background: #FAF9F6;
      color: #141414;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    .canvas {
      width: 1200px;
      height: 630px;
      padding: 58px 68px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      background: #FAF9F6;
    }
    .top-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 20px;
    }
    .brand-row {
      display: flex;
      align-items: center;
      gap: 14px;
    }
    .brand-logo { height: 34px; width: auto; }
    .category-pill {
      font-family: 'JetBrains Mono', monospace;
      font-size: 13px;
      font-weight: 600;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #2454FF;
      border: 1px solid rgba(36, 84, 255, 0.25);
      background: rgba(36, 84, 255, 0.07);
      padding: 6px 14px;
      border-radius: 999px;
    }
    .middle {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 44px;
      margin: auto 0;
    }
    .left {
      flex: 1;
      min-width: 0;
    }
    h1 {
      font-family: 'Instrument Serif', Georgia, serif;
      font-size: ${titleSize}px;
      font-weight: 400;
      line-height: 1.08;
      letter-spacing: -0.02em;
      color: #141414;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .desc {
      margin-top: 16px;
      font-size: 22px;
      line-height: 1.42;
      color: #575D68;
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .logos-row {
      margin-top: 24px;
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .logo-tile {
      width: 50px;
      height: 50px;
      border-radius: 10px;
      border: 1px solid #E4E4DF;
      background: #FFFFFF;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 8px;
    }
    .logo-tile img {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }
    .portrait-card {
      width: 220px;
      height: 276px;
      flex-shrink: 0;
      border-radius: 12px;
      border: 2.5px solid #141414;
      background: #FFFFFF;
      overflow: hidden;
    }
    .portrait-card img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center top;
      display: block;
    }
    .footer-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-top: 1px solid #E4E4DF;
      padding-top: 18px;
      font-size: 16px;
    }
    .author {
      font-weight: 600;
      color: #141414;
    }
    .author span {
      color: #575D68;
      font-weight: 400;
    }
    .domain {
      font-family: 'JetBrains Mono', monospace;
      font-size: 16px;
      font-weight: 600;
      color: #141414;
    }
  </style>
</head>
<body>
  <div class="canvas">
    <div class="top-row">
      <div class="brand-row">
        <img class="brand-logo" src="${LOGO_DATA_URI}" alt="Piyush Prasad" />
      </div>
      <div class="category-pill">${escapeHtml(project.category)}</div>
    </div>

    <div class="middle">
      <div class="left">
        <h1>${escapeHtml(project.title)}</h1>
        <p class="desc">${escapeHtml(project.short_description)}</p>
        <div class="logos-row">${logosHtml}</div>
      </div>
      <div class="portrait-card">
        <img src="${PORTRAIT_DATA_URI}" alt="Piyush Prasad" />
      </div>
    </div>

    <div class="footer-row">
      <div class="author">Piyush Prasad <span>· Cloud &amp; DevOps Engineer</span></div>
      <div class="domain">www.piyushprasad.in</div>
    </div>
  </div>
</body>
</html>`;
}

const PUBLISHED_PROJECTS = [
  {
    slug: "kamlesh-prasad",
    title: "Kamlesh Prasad Production Portfolio & Cloud Infrastructure",
    category: "AWS & Cloud Infrastructure",
    short_description:
      "Production-hosted client portfolio deployed on AWS EC2 behind Cloudflare Edge, Nginx reverse proxy, SSL automation, and automated GitHub Actions CI/CD.",
    technologies: ["AWS EC2", "Nginx", "Cloudflare", "GitHub Actions", "Ubuntu", "Docker"],
  },
  {
    slug: "onixmall",
    title: "OnixMall Cloud & Observability Stack",
    category: "Docker & Monitoring",
    short_description:
      "Full-stack containerized platform hosted on AWS EC2 with Docker Compose, Prometheus/Grafana telemetry, daily Trivy CVE scanning, and UFW hardening.",
    technologies: ["AWS EC2", "Docker", "Nginx", "Prometheus", "Grafana", "Trivy"],
  },
  {
    slug: "sentinel-cloud-view",
    title: "CloudOps Sentinel — Infrastructure Monitoring",
    category: "Docker & Monitoring",
    short_description:
      "Real-time infrastructure observability dashboard monitoring Docker containers, Linux hosts, SSL certificates, and database metrics.",
    technologies: ["Docker", "Linux", "Nginx", "SQLite", "Prometheus", "GitHub Actions"],
  },
  {
    slug: "piyush-prasad",
    title: "PP·OPS Cloud Operations Portfolio",
    category: "CI/CD & Automation",
    short_description:
      "Full-stack cloud engineering portfolio with automated daily health PDF reports, AI assistant grounded in verified data, and PostgreSQL persistence.",
    technologies: ["AWS", "PostgreSQL", "GitHub Actions", "Docker", "Nginx", "Linux"],
  },
  {
    slug: "devsecops-pipeline-scripts",
    title: "DevSecOps Pipeline & Security Gate Suite",
    category: "DevSecOps & Security",
    short_description:
      "Reusable CI/CD security scanning pipelines integrating Trivy vulnerability audits, secret detection, and automated compliance gates.",
    technologies: ["GitHub Actions", "Trivy", "Docker", "Linux", "AWS", "GitHub"],
  },
  {
    slug: "aws-infrastructure-templates",
    title: "AWS Infrastructure-as-Code Templates",
    category: "AWS & Cloud Infrastructure",
    short_description:
      "Modular Terraform and CloudFormation templates for provisioning multi-tier AWS VPCs, subnets, security groups, IAM roles, and EC2 workloads.",
    technologies: ["Terraform", "AWS CloudFormation", "AWS VPC", "AWS EC2", "AWS IAM", "GitHub Actions"],
  },
  {
    slug: "aws-serverless-shipment-tracking",
    title: "AWS Serverless Shipment Tracking Platform",
    category: "AWS Hands-on Lab",
    short_description:
      "Investigated and restored components of a serverless shipment-tracking platform using AWS Lambda, DynamoDB, EventBridge, SQS, and Step Functions.",
    technologies: ["AWS Lambda", "Amazon DynamoDB", "Amazon EventBridge", "AWS Step Functions", "Amazon SQS", "Amazon CloudWatch"],
  },
  {
    slug: "aws-multi-tier-service-desk",
    title: "AWS Multi-Tier Service Desk & Incident Response",
    category: "AWS Hands-on Lab",
    short_description:
      "Investigated a multi-tier service desk application hosted on AWS across CloudFront, Application Load Balancer, ECS workloads, and Amazon RDS for MySQL.",
    technologies: ["Amazon CloudFront", "Application Load Balancer", "Amazon ECS", "Amazon RDS for MySQL", "Amazon CloudWatch", "Amazon VPC"],
  },
  {
    slug: "aws-sagemaker-mlops-pipeline",
    title: "AWS MLOps Pipeline with Amazon SageMaker",
    category: "AWS Hands-on Lab",
    short_description:
      "Explored an end-to-end machine learning workflow using Amazon SageMaker, including preprocessing, training, model registry, and endpoint configuration.",
    technologies: ["Amazon SageMaker", "Amazon S3", "Amazon ECR", "Python", "Amazon CloudWatch", "AWS IAM"],
  },
];

async function renderToPng(page, html, outPath) {
  await page.setViewportSize({ width: 1200, height: 630 });
  await page.setContent(html, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(150);

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  await page.screenshot({ path: outPath, type: "png" });
  const bytes = fs.statSync(outPath).size;
  console.log(`Generated ${path.relative(ROOT, outPath)} (${Math.round(bytes / 1024)} KB)`);
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();

    // 1. Homepage OG Preview
    const homeOut = path.join(ROOT, "public/og/portfolio-preview-v2.png");
    await renderToPng(page, renderHomepageHtml(), homeOut);

    // 2. Published Project Previews
    for (const project of PUBLISHED_PROJECTS) {
      const projOut = path.join(ROOT, `public/og/projects/${project.slug}.png`);
      await renderToPng(page, renderProjectHtml(project), projOut);
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
