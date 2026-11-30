import { motion, useReducedMotion, type Variants } from "framer-motion";
import { EMAIL, GITHUB, LINKEDIN } from "@/lib/site";
import {
  ArrowDown,
  FileText,
  Github,
  Linkedin,
  Mail,
  MapPin,
} from "lucide-react";

export function Hero() {
  const shouldReduceMotion = useReducedMotion();

  const fadeIn: Variants = {
    hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 16 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.45, ease: "easeOut" },
    },
  };

  return (
    <section
      id="hero"
      className="relative overflow-hidden border-b border-border bg-[#FAF9F6] py-14 sm:py-16 md:py-20 lg:py-24 scroll-mt-20"
    >
      <div className="relative mx-auto max-w-7xl px-6 md:px-10">
        {/* Responsive Grid:
            Desktop: Left third has Portrait & Location; Right two-thirds has Role, Name, Intro, Actions.
            Mobile: 1) Name & Role first -> 2) Portrait & Location second -> 3) Intro & Actions third. */}
        <div className="grid grid-cols-1 gap-y-8 lg:grid-cols-12 lg:gap-y-0 lg:gap-x-12 xl:gap-x-16 items-start">
          {/* Block 1: Role & Main Heading
              On mobile: 1st in visual order
              On desktop: Column 5..12, Row 1 */}
          <div className="lg:col-span-8 lg:col-start-5 lg:row-start-1 flex flex-col items-start">
            <motion.div
              variants={fadeIn}
              initial="hidden"
              animate="show"
              transition={{ delay: 0.05 }}
              className="w-full"
            >
              {/* Role in blue above main heading */}
              <div className="text-xs sm:text-sm font-semibold tracking-wider text-accent uppercase mb-2 sm:mb-2.5">
                Cloud &amp; DevOps Engineer
              </div>

              {/* Piyush Prasad as the only H1, large serif heading (40-72px fluid clamp) */}
              <h1 className="font-serif heading-hero text-carbon tracking-tight font-normal">
                Piyush Prasad
              </h1>
            </motion.div>
          </div>

          {/* Block 2: Full Portrait at Natural Aspect Ratio + Location
              On mobile: 2nd in visual order (stacked between Name and Intro)
              On desktop: Column 1..4, Row 1 (spanning rows 1 & 2 on the left) */}
          <div className="lg:col-span-4 lg:col-start-1 lg:row-start-1 lg:row-span-2 flex flex-col items-start">
            <motion.div
              variants={fadeIn}
              initial="hidden"
              animate="show"
              transition={{ delay: 0.15 }}
              className="w-full max-w-[260px] sm:max-w-[280px] lg:max-w-[310px] xl:max-w-[320px]"
            >
              {/* Natural aspect ratio photo container with clean solid 2px black border */}
              <div className="relative overflow-hidden rounded-md border-2 border-black bg-surface shadow-2xs">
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

              {/* Location readout directly beneath portrait */}
              <div className="mt-3 flex items-center gap-1.5 text-xs text-text-muted font-medium">
                <MapPin className="h-3.5 w-3.5 text-accent shrink-0" />
                <span>Navi Mumbai, India</span>
              </div>

              {/* Focus areas readout directly beneath location */}
              <div className="mt-3 text-xs text-text-muted">
                <div className="mono text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-text-muted">
                  FOCUS AREAS
                </div>
                <div className="mt-0.5 leading-relaxed">
                  AWS infrastructure · CI/CD · Observability
                </div>
              </div>
            </motion.div>
          </div>

          {/* Block 3: Introduction & Actions
              On mobile: 3rd in visual order (stacked after portrait & location)
              On desktop: Column 5..12, Row 2 (flows naturally below Name) */}
          <div className="lg:col-span-8 lg:col-start-5 lg:row-start-2 flex flex-col items-start lg:mt-5 xl:mt-6">
            <motion.div
              variants={fadeIn}
              initial="hidden"
              animate="show"
              transition={{ delay: 0.2 }}
              className="w-full"
            >
              {/* Introduction in two paragraphs with readable line length of about 65 characters */}
              <div className="space-y-4 max-w-[65ch] text-base sm:text-[17px] text-text-muted leading-relaxed font-normal">
                <p>
                  I like the part of software most people never see. What happens between a developer pushing code and an application going live? That’s where I work. I configure AWS environments, automate deployments, and build dashboards that show how an application is behaving.
                </p>
                <p>
                  My projects explore that journey from different angles. Some start with Terraform and a network built from scratch. Others start with a Docker container and a simple question: how do I get the next version into users’ hands reliably?
                </p>
              </div>

              {/* Actions: View projects & Download résumé buttons */}
              <div className="mt-6 sm:mt-8 flex flex-wrap items-center gap-3.5 sm:gap-4">
                <a
                  href="#projects"
                  className="inline-flex items-center gap-2 bg-accent px-5 py-3 text-sm font-semibold text-text-on-accent transition-all hover:bg-accent-hover shadow-xs rounded-sm active:scale-[0.98]"
                >
                  <span>View projects</span>
                  <ArrowDown className="h-4 w-4" />
                </a>

                <a
                  href="/api/resume"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 border border-border bg-surface px-5 py-3 text-sm font-semibold text-text transition-all hover:border-accent hover:text-accent shadow-2xs rounded-sm active:scale-[0.98]"
                >
                  <FileText className="h-4 w-4" />
                  <span>View résumé</span>
                </a>
              </div>

              {/* Compact GitHub and LinkedIn links */}
              <div className="mt-6 flex flex-wrap items-center gap-4 text-xs text-text-muted font-medium">
                <span className="mono text-xs uppercase tracking-wider text-text-muted/80">
                  Connect:
                </span>
                <a
                  href={GITHUB}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-text/80 transition-colors hover:text-accent"
                >
                  <Github className="h-3.5 w-3.5" />
                  <span>GitHub</span>
                </a>
                <span className="text-border">•</span>
                <a
                  href={LINKEDIN}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-text/80 transition-colors hover:text-accent"
                >
                  <Linkedin className="h-3.5 w-3.5" />
                  <span>LinkedIn</span>
                </a>
                <span className="text-border">•</span>
                <a
                  href={`mailto:${EMAIL}`}
                  className="inline-flex items-center gap-1.5 text-text/80 transition-colors hover:text-accent"
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>{EMAIL}</span>
                </a>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
