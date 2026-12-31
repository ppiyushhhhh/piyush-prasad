import { lazy, Suspense } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Navigation } from "@/components/portfolio/Navigation";
import { Hero } from "@/components/portfolio/Hero";
import { GithubProjects } from "@/components/portfolio/GithubProjects";
import { ExperienceTimeline } from "@/components/portfolio/ExperienceTimeline";
import { SkillsGrid } from "@/components/portfolio/SkillsGrid";
import { SectionHeader } from "@/components/portfolio/SectionHeader";
import { Certifications } from "@/components/portfolio/Certifications";
import { ContactSection } from "@/components/portfolio/ContactSection";
import { Footer } from "@/components/portfolio/Footer";
import { AskPiyushAI } from "@/components/portfolio/AskPiyushAI";
import { CommandPalette } from "@/components/portfolio/CommandPalette";
import { SITE_URL } from "@/lib/site";

const HowItRuns = lazy(() => import("@/components/portfolio/HowItRuns"));

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Cloud & DevOps Engineer | Piyush Prasad" },
      {
        name: "description",
        content:
          "Portfolio of Piyush Prasad, Cloud & DevOps Engineer specializing in AWS cloud infrastructure, automated CI/CD pipelines, Docker containerization, and DevSecOps.",
      },
      { property: "og:title", content: "Cloud & DevOps Engineer | Piyush Prasad" },
      {
        property: "og:description",
        content:
          "Portfolio of Piyush Prasad, Cloud & DevOps Engineer specializing in AWS cloud infrastructure, automated CI/CD pipelines, Docker containerization, and DevSecOps.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `${SITE_URL}/` },
      { property: "og:image", content: `${SITE_URL}/og-image.png` },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: "Piyush Prasad — Cloud & DevOps Engineer Portfolio" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Cloud & DevOps Engineer | Piyush Prasad" },
      {
        name: "twitter:description",
        content:
          "Portfolio of Piyush Prasad, Cloud & DevOps Engineer specializing in AWS cloud infrastructure, automated CI/CD pipelines, Docker containerization, and DevSecOps.",
      },
      { name: "twitter:image", content: `${SITE_URL}/og-image.png` },
      { name: "twitter:image:alt", content: "Piyush Prasad — Cloud & DevOps Engineer Portfolio" },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/` }],
  }),

  component: PortfolioPage,
});

function PortfolioPage() {
  return (
    <div className="relative min-h-screen bg-background text-carbon selection:bg-cobalt selection:text-white">
      {/* Sticky Top Navigation */}
      <Navigation />

      {/* Main Content Sections */}
      <main className="relative z-10">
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
              description="End-to-end automated CI/CD, Terraform AWS provisioning, Ansible SSH deployment, and production observability."
            />
            <Suspense
              fallback={
                <div className="h-[420px] w-full animate-pulse rounded-[12px] border border-border bg-surface-muted" />
              }
            >
              <HowItRuns />
            </Suspense>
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
