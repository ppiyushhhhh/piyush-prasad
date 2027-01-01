import { useState } from "react";
import { EMAIL, GITHUB, LINKEDIN } from "@/lib/site";
import { ArrowDown, ChevronDown, FileText, Github, Linkedin, Mail, MapPin } from "lucide-react";

const HERO_TECH_BADGES = [
  { name: "AWS", src: "/tech-logos/aws.svg", alt: "Amazon Web Services" },
  { name: "Linux", src: "/tech-logos/linux.svg", alt: "Linux" },
  { name: "Docker", src: "/tech-logos/docker.svg", alt: "Docker" },
  { name: "Terraform", src: "/tech-logos/terraform.svg", alt: "Terraform" },
  { name: "GitHub", src: "/tech-logos/github.svg", alt: "GitHub" },
];

function HeroActionButtons() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <a
        href="#projects"
        className="inline-flex min-h-[44px] items-center gap-2 rounded-[6px] bg-accent px-5 py-2.5 text-sm font-semibold text-text-on-accent transition-colors duration-200 hover:bg-accent-hover shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
      >
        <span>View Projects</span>
        <ArrowDown className="h-4 w-4" />
      </a>

      <a
        href="/api/resume"
        target="_blank"
        rel="noreferrer"
        className="inline-flex min-h-[44px] items-center gap-2 rounded-[6px] border border-border bg-surface px-5 py-2.5 text-sm font-semibold text-text transition-colors duration-200 hover:border-accent hover:text-accent shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
      >
        <FileText className="h-4 w-4" />
        <span>View Résumé</span>
      </a>
    </div>
  );
}

function HeroSocialLinks() {
  return (
    <div className="flex flex-wrap items-center gap-4 text-sm text-text-muted font-medium">
      <a
        href={GITHUB}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1.5 text-text/85 transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-[4px]"
      >
        <Github className="h-4 w-4" />
        <span>GitHub</span>
      </a>
      <span className="text-border" aria-hidden="true">
        ·
      </span>
      <a
        href={LINKEDIN}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1.5 text-text/85 transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-[4px]"
      >
        <Linkedin className="h-4 w-4" />
        <span>LinkedIn</span>
      </a>
      <span className="text-border" aria-hidden="true">
        ·
      </span>
      <a
        href={`mailto:${EMAIL}`}
        className="inline-flex items-center gap-1.5 text-text/85 transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-[4px]"
      >
        <Mail className="h-4 w-4" />
        <span>{EMAIL}</span>
      </a>
    </div>
  );
}

export function Hero() {
  const [aboutExpanded, setAboutExpanded] = useState(false);

  return (
    <section
      id="hero"
      className="relative border-b border-border bg-[#FAF9F6] pt-24 pb-12 sm:pt-28 sm:pb-14 md:pt-32 md:pb-16 scroll-mt-20"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 md:px-10">
        {/* Responsive Grid:
            Desktop: Left column has Portrait, Location & Tech Logos; Right column has Designation, Name, Intro, Actions, Socials & expandable About Me.
            Mobile order: 1) Designation -> 2) Name -> 3) Short Intro -> 4) Primary Actions -> 5) Portrait -> 6) Location & Tech Logos -> 7) Social Links & About Me */}
        <div className="grid grid-cols-1 gap-y-6 lg:grid-cols-12 lg:gap-x-12 xl:gap-x-14 items-start">
          {/* Block 1: Designation, Name, Intro & Primary Actions */}
          <div className="lg:col-span-8 lg:col-start-5 lg:row-start-1 flex flex-col items-start">
            <div className="inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent-soft px-3 py-1 text-xs sm:text-sm font-semibold text-accent mb-3">
              <span>Cloud &amp; DevOps Engineer</span>
            </div>

            <h1 className="font-serif heading-hero text-carbon tracking-tight font-normal">
              Piyush Prasad
            </h1>

            <p className="mt-4 max-w-[65ch] text-base sm:text-lg text-text-muted leading-relaxed">
              I build and automate AWS cloud infrastructure, CI/CD pipelines and containerized
              applications using Terraform, Docker and GitHub Actions, with monitoring through
              Prometheus and Grafana.
            </p>

            <div className="mt-6">
              <HeroActionButtons />
            </div>
          </div>

          {/* Block 2: Portrait, Location & Tech Logos */}
          <div className="lg:col-span-4 lg:col-start-1 lg:row-start-1 lg:row-span-2 flex flex-col items-start">
            <div className="w-full max-w-[260px] sm:max-w-[280px] lg:max-w-[300px]">
              <div className="relative overflow-hidden rounded-[10px] border-2 border-[#141414] bg-surface shadow-2xs">
                <img
                  src="/images/piyush-prasad-portrait.jpg"
                  alt="Piyush Prasad"
                  width={819}
                  height={1024}
                  className="block w-full h-auto"
                  loading="eager"
                  fetchPriority="high"
                />
              </div>

              {/* Location */}
              <div className="mt-3.5 flex items-center gap-1.5 text-sm text-text-muted font-medium">
                <MapPin className="h-4 w-4 text-accent shrink-0" />
                <span>Navi Mumbai, India</span>
              </div>

              {/* Compact SVG Tech Stack Row */}
              <div
                className="mt-3 flex flex-wrap items-center gap-2"
                aria-label="Core technologies"
              >
                {HERO_TECH_BADGES.map((tech) => (
                  <span
                    key={tech.name}
                    title={tech.name}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-border bg-surface p-1.5 shadow-2xs"
                  >
                    <img
                      src={tech.src}
                      alt={tech.alt}
                      width={20}
                      height={20}
                      className="h-full w-full object-contain"
                      loading="eager"
                    />
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Block 3: Social Links & Expandable About Me */}
          <div className="lg:col-span-8 lg:col-start-5 lg:row-start-2 flex flex-col items-start lg:mt-6">
            <HeroSocialLinks />

            {/* Expandable About Me preserving personal storytelling */}
            <div className="mt-5 w-full max-w-[65ch]">
              <button
                type="button"
                onClick={() => setAboutExpanded((prev) => !prev)}
                aria-expanded={aboutExpanded}
                aria-controls="hero-about-me"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:text-accent-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-[4px] cursor-pointer"
              >
                <span>{aboutExpanded ? "Hide About Me" : "About Me"}</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${aboutExpanded ? "rotate-180" : ""}`}
                />
              </button>

              {aboutExpanded && (
                <div
                  id="hero-about-me"
                  className="mt-3 space-y-3 rounded-[10px] border border-border bg-surface p-4 text-sm sm:text-base text-text-muted leading-relaxed shadow-2xs"
                >
                  <p>
                    My journey into cloud engineering started with IT service management, where I
                    gained experience in incident handling, technical support, infrastructure
                    maintenance and resolving operational issues.
                  </p>
                  <p>
                    As I moved into cloud engineering, I developed a strong interest in AWS
                    infrastructure, Linux server administration, infrastructure automation and
                    DevOps practices.
                  </p>
                  <p>
                    My projects focus on provisioning infrastructure with Terraform, deploying
                    containerized applications with Docker, automating delivery through GitHub
                    Actions and monitoring systems using Prometheus and Grafana.
                  </p>
                  <p>
                    I enjoy understanding how applications move from source code to reliable running
                    systems and how automation can simplify everyday infrastructure operations.
                  </p>
                  <div className="pt-2 border-t border-border/70">
                    <div className="mono text-[11px] font-bold uppercase tracking-widest text-accent mb-2">
                      Currently Exploring
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        "Kubernetes & Amazon EKS",
                        "Terraform modules & remote state",
                        "AWS serverless architecture",
                        "AWS MLOps & Amazon SageMaker",
                        "Cloud cost optimization",
                        "Advanced monitoring & observability",
                      ].map((topic) => (
                        <span
                          key={topic}
                          className="mono rounded-md border border-border bg-surface-muted px-2.5 py-1 text-xs font-medium text-text/90"
                        >
                          {topic}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
