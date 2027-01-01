import { lazy, Suspense } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Navigation } from "@/components/portfolio/Navigation";
import { Hero } from "@/components/portfolio/Hero";
import { GithubProjects } from "@/components/portfolio/GithubProjects";
import { ExperienceTimeline } from "@/components/portfolio/ExperienceTimeline";
import { SkillsGrid } from "@/components/portfolio/SkillsGrid";
import { SectionHeader } from "@/components/portfolio/SectionHeader";
import { Certifications } from "@/components/portfolio/Certifications";
import { InfrastructureStatus } from "@/components/portfolio/InfrastructureStatus";
import { RecentDeployments } from "@/components/deployments/RecentDeployments";
import { ContactSection } from "@/components/portfolio/ContactSection";
import { Footer } from "@/components/portfolio/Footer";
import { AskPiyushAI } from "@/components/portfolio/AskPiyushAI";
import { CommandPalette } from "@/components/portfolio/CommandPalette";
import { SITE_URL } from "@/lib/site";

const HowItRuns = lazy(() => import("@/components/portfolio/HowItRuns"));

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Piyush Prasad | Cloud & DevOps Engineer" },
      {
        name: "description",
        content:
          "Explore Piyush Prasad's Cloud and DevOps portfolio featuring AWS infrastructure, Terraform, Docker, Kubernetes, CI/CD automation and cloud monitoring.",
      },
      { property: "og:type", content: "website" },
      { property: "og:title", content: "Piyush Prasad | Cloud & DevOps Engineer" },
      {
        property: "og:description",
        content:
          "Building reliable cloud infrastructure and automating deployments with AWS, Terraform, Docker and GitHub Actions. Explore my projects and certifications.",
      },
      { property: "og:url", content: `${SITE_URL}/` },
      { property: "og:site_name", content: "Piyush Prasad" },
      { property: "og:image", content: `${SITE_URL}/og/portfolio-preview-v2.png` },
      { property: "og:image:secure_url", content: `${SITE_URL}/og/portfolio-preview-v2.png` },
      { property: "og:image:type", content: "image/png" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      {
        property: "og:image:alt",
        content:
          "Piyush Prasad — Cloud & DevOps Engineer specializing in AWS infrastructure and deployment automation.",
      },
      { property: "og:locale", content: "en_IN" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Piyush Prasad | Cloud & DevOps Engineer" },
      {
        name: "twitter:description",
        content:
          "Explore my AWS infrastructure, DevOps automation, containerization and cloud engineering projects.",
      },
      { name: "twitter:image", content: `${SITE_URL}/og/portfolio-preview-v2.png` },
      { name: "twitter:image:alt", content: "Piyush Prasad — Cloud & DevOps Engineer Portfolio" },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/` }],
  }),

  component: PortfolioPage,
});

function PortfolioPage() {
  return (
    <div className="relative min-h-screen bg-background text-carbon selection:bg-cobalt selection:text-white">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-[6px] focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-md"
      >
        Skip to main content
      </a>

      {/* Sticky Top Navigation */}
      <Navigation />

      {/* Main Content Sections */}
      <main id="main-content" className="relative z-10">
        <Hero />
        <GithubProjects />
        <ExperienceTimeline />
        <SkillsGrid />

        {/* Dedicated Interactive Architecture Section */}
        <section
          id="architecture"
          className="relative border-b border-border bg-background py-12 md:py-16 scroll-mt-20"
        >
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6 md:px-10">
            <SectionHeader
              n="04"
              label="INTERACTIVE ARCHITECTURE"
              title="How This Portfolio Works"
              description="Reference AWS Cloud & DevOps deployment workflow (GitHub Actions, Terraform, Ansible, Docker, Prometheus & Grafana). Live portfolio hosting runs via Vercel, Cloudflare, Supabase, and GitHub Actions."
            />
            <InfrastructureStatus />
            <Suspense
              fallback={
                <div className="h-[420px] w-full animate-pulse rounded-[12px] border border-border bg-surface-muted" />
              }
            >
              <HowItRuns />
            </Suspense>

            <div className="mt-5 flex flex-wrap items-center justify-end gap-4">
              <Link
                to="/architecture"
                search={{ mode: "simulation" }}
                className="inline-flex items-center gap-1.5 rounded-[6px] border border-border bg-surface px-3.5 py-2 text-xs sm:text-sm font-semibold text-text hover:border-accent hover:text-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span>Simulate Failure</span>
              </Link>
              <Link
                to="/architecture"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:text-accent-hover hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-[4px]"
              >
                <span>Open Interactive Architecture Explorer</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            <RecentDeployments />
          </div>
        </section>

        <Certifications />
        <ContactSection />
      </main>

      {/* Editorial Footer */}
      <Footer />

      {/* Interactive Command Palette (Cmd+K / Ctrl+K) */}
      <CommandPalette />

      {/* AI Portfolio Assistant Float */}
      <AskPiyushAI />
    </div>
  );
}
