import { motion, useReducedMotion } from "framer-motion";
import { Link } from "@tanstack/react-router";
import { SectionHeader } from "./SectionHeader";
import {
  Cloud,
  Terminal,
  Layers,
  Activity,
  Shield,
  Database,
  GitBranch,
  Boxes,
} from "lucide-react";
import { TechLogo } from "./TechLogos";
import { SKILL_PROJECT_LINKS } from "@/data/project-engineering-details";

interface TechItem {
  name: string;
  logoName?: string;
  detail: string;
}

interface SkillCategoryGroup {
  label: string;
  icon: typeof Cloud;
  items: TechItem[];
}

const CATEGORIZED_SKILLS: SkillCategoryGroup[] = [
  {
    label: "Cloud Infrastructure",
    icon: Cloud,
    items: [
      {
        name: "AWS EC2 / S3 / IAM",
        logoName: "AWS",
        detail: "Compute, storage & access management",
      },
      { name: "Cloudflare", logoName: "Cloudflare", detail: "DNS, CDN & edge TLS" },
    ],
  },
  {
    label: "Infrastructure as Code",
    icon: Boxes,
    items: [
      { name: "Terraform", logoName: "Terraform", detail: "VPC, security groups & provisioning" },
      { name: "Bash Scripting", logoName: "Linux", detail: "Provisioning & scheduled automation" },
    ],
  },
  {
    label: "Systems & Version Control",
    icon: Terminal,
    items: [
      { name: "Linux (Ubuntu)", logoName: "Ubuntu", detail: "System administration & hardening" },
      { name: "Git", logoName: "Git", detail: "Branching, version control & SSH" },
    ],
  },
  {
    label: "Containers & Orchestration",
    icon: Layers,
    items: [
      {
        name: "Docker & Compose",
        logoName: "Docker",
        detail: "Containerized application deployment",
      },
      { name: "Kubernetes", logoName: "Kubernetes", detail: "Workloads, services & deployments" },
    ],
  },
  {
    label: "CI/CD & Deployment",
    icon: GitBranch,
    items: [
      {
        name: "GitHub Actions",
        logoName: "GitHub Actions",
        detail: "Automated build, test & deployment",
      },
      { name: "Nginx", logoName: "Nginx", detail: "Reverse proxy & SSL termination" },
    ],
  },
  {
    label: "Monitoring & Observability",
    icon: Activity,
    items: [
      { name: "Prometheus", logoName: "Prometheus", detail: "Metrics collection & Node Exporter" },
      { name: "Grafana", logoName: "Grafana", detail: "Dashboards, visualization & alerts" },
    ],
  },
  {
    label: "Databases",
    icon: Database,
    items: [
      { name: "PostgreSQL", logoName: "PostgreSQL", detail: "Relational database management" },
      { name: "MySQL & SQLite", logoName: "MySQL", detail: "Queries, backups & data persistence" },
    ],
  },
  {
    label: "Security & Networking",
    icon: Shield,
    items: [
      { name: "Trivy", logoName: "Trivy", detail: "Vulnerability & secret scanning" },
      {
        name: "UFW & Certbot SSL",
        logoName: "Let's Encrypt",
        detail: "Firewall rules & HTTPS configuration",
      },
    ],
  },
];

export function SkillsGrid() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      id="skills"
      className="relative border-b border-border bg-surface-muted/60 py-12 md:py-16 scroll-mt-20"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 md:px-10">
        <SectionHeader
          n="03"
          label="TECHNICAL SKILLS"
          title="Skills &amp; Technologies"
          description="Core cloud, automation, container, and observability tools used across my infrastructure projects."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {CATEGORIZED_SKILLS.map((cat, i) => {
            const Icon = cat.icon;
            return (
              <motion.div
                key={cat.label}
                initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-30px" }}
                transition={{ duration: 0.3, delay: i * 0.03 }}
                className="flex flex-col rounded-[10px] border border-border bg-surface p-4 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/50"
              >
                <div className="flex items-center gap-2 border-b border-border/70 pb-2.5 mb-3">
                  <Icon className="h-4 w-4 text-accent shrink-0" />
                  <h3 className="text-xs sm:text-sm font-bold text-text">{cat.label}</h3>
                </div>

                <div className="space-y-2.5">
                  {cat.items.map((item) => {
                    const linkTarget =
                      SKILL_PROJECT_LINKS[item.name] ??
                      (item.logoName ? SKILL_PROJECT_LINKS[item.logoName] : undefined);
                    const content = (
                      <>
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] border border-border bg-surface-muted p-1.5 mt-0.5 transition-colors group-hover:border-accent/60">
                          <TechLogo name={item.logoName || item.name} className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-text leading-tight group-hover:text-accent transition-colors">
                            {item.name}
                          </div>
                          <div className="text-xs text-text-muted leading-snug mt-0.5">
                            {item.detail}
                          </div>
                        </div>
                      </>
                    );

                    if (linkTarget) {
                      return (
                        <Link
                          key={item.name}
                          to={linkTarget.to}
                          search={linkTarget.search}
                          className="group flex items-start gap-2.5 rounded-[6px] -mx-1.5 px-1.5 py-1 transition-colors hover:bg-surface-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                          title={`View projects using ${item.name}`}
                        >
                          {content}
                        </Link>
                      );
                    }

                    return (
                      <div key={item.name} className="flex items-start gap-2.5">
                        {content}
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
