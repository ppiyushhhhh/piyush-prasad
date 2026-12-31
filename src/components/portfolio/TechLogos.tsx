import { useState } from "react";
import { resolveLogo, TECH_LOGO_REGISTRY } from "@/lib/tech-logo-registry";

interface LogoProps {
  className?: string;
  alt?: string;
}

const EXACT_ALIAS_KEYS: Record<string, string> = {
  aws: "aws",
  "amazon web services": "aws",
  azure: "aws", // handled below if local azure SVG exists
  "microsoft azure": "azure",
  linux: "linux",
  ubuntu: "ubuntu",
  "linux (ubuntu)": "ubuntu",
  docker: "docker",
  "docker & compose": "docker",
  kubernetes: "kubernetes",
  "github actions": "githubactions",
  github: "github",
  nginx: "nginx",
  mysql: "mysql",
  postgresql: "postgresql",
  sqlite: "sqlite",
  prometheus: "prometheus",
  grafana: "grafana",
  terraform: "terraform",
  git: "git",
  trivy: "trivy",
  cloudflare: "cloudflare",
  "let's encrypt": "letsencrypt",
  "lets encrypt": "letsencrypt",
  letsencrypt: "letsencrypt",
  ansible: "ansible",
  supabase: "supabase",
  vercel: "vercel",
  "node.js": "nodejs",
  nodejs: "nodejs",
  react: "react",
  typescript: "typescript",
  bash: "linux",
};

/**
 * Dynamic resolver for technology logos by name.
 * Uses the centralized TECH_LOGO_REGISTRY, handles aliases/apostrophes,
 * and falls back gracefully if an asset fails to load.
 */
export function TechLogo({
  name,
  className = "h-5 w-5",
  alt,
}: {
  name: string;
  className?: string;
  alt?: string;
}) {
  const [failed, setFailed] = useState(false);

  const rawLower = name.toLowerCase().trim();
  const aliasKey = EXACT_ALIAS_KEYS[rawLower];

  let resolved =
    aliasKey && aliasKey === "azure"
      ? { src: "/tech-logos/azure.svg", label: "Microsoft Azure", brandColor: "#0078D4" }
      : aliasKey && TECH_LOGO_REGISTRY[aliasKey]
        ? TECH_LOGO_REGISTRY[aliasKey]
        : resolveLogo(name);

  if (!resolved && rawLower.includes("bash")) {
    resolved = TECH_LOGO_REGISTRY["linux"];
  }

  if (!resolved || failed) {
    const initials = name
      .replace(/[^a-zA-Z0-9\s]/g, "")
      .trim()
      .slice(0, 2)
      .toUpperCase();
    return (
      <span
        aria-hidden="true"
        className={`inline-flex items-center justify-center font-mono text-[10px] font-bold text-accent select-none ${className}`}
      >
        {initials || "⚙"}
      </span>
    );
  }

  return (
    <img
      src={resolved.src}
      alt={alt || `${resolved.label} logo`}
      width={20}
      height={20}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={`object-contain select-none pointer-events-none ${className}`}
    />
  );
}

export function AwsLogo({ className, alt }: LogoProps) {
  return <TechLogo name="AWS" className={className} alt={alt} />;
}
export function LinuxLogo({ className, alt }: LogoProps) {
  return <TechLogo name="Linux" className={className} alt={alt} />;
}
export function DockerLogo({ className, alt }: LogoProps) {
  return <TechLogo name="Docker" className={className} alt={alt} />;
}
export function KubernetesLogo({ className, alt }: LogoProps) {
  return <TechLogo name="Kubernetes" className={className} alt={alt} />;
}
export function GitHubActionsLogo({ className, alt }: LogoProps) {
  return <TechLogo name="GitHub Actions" className={className} alt={alt} />;
}
export function NginxLogo({ className, alt }: LogoProps) {
  return <TechLogo name="Nginx" className={className} alt={alt} />;
}
export function MySqlLogo({ className, alt }: LogoProps) {
  return <TechLogo name="MySQL" className={className} alt={alt} />;
}
export function PrometheusLogo({ className, alt }: LogoProps) {
  return <TechLogo name="Prometheus" className={className} alt={alt} />;
}
export function GrafanaLogo({ className, alt }: LogoProps) {
  return <TechLogo name="Grafana" className={className} alt={alt} />;
}
export function TerraformLogo({ className, alt }: LogoProps) {
  return <TechLogo name="Terraform" className={className} alt={alt} />;
}
export function GitLogo({ className, alt }: LogoProps) {
  return <TechLogo name="Git" className={className} alt={alt} />;
}
export function TrivyLogo({ className, alt }: LogoProps) {
  return <TechLogo name="Trivy" className={className} alt={alt} />;
}
