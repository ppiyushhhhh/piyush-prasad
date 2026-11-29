import { motion, useReducedMotion, type Variants } from "framer-motion";
import { EMAIL, GITHUB, LINKEDIN } from "@/lib/site";
import {
  ArrowDown,
  Download,
  Github,
  Linkedin,
  Mail,
} from "lucide-react";

export function Hero() {
  const shouldReduceMotion = useReducedMotion();

  const fadeIn: Variants = {
    hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 20 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: "easeOut" },
    },
  };

  return (
    <section
      id="hero"
      className="relative overflow-hidden border-b border-border bg-background pt-16 pb-12 md:pt-20 md:pb-14 scroll-mt-20"
    >
      {/* Subtle Technical Engineering Blueprint Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.035] text-text"
        style={{
          backgroundImage:
            "linear-gradient(currentColor 1px, transparent 1px), linear-gradient(90deg, currentColor 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      <div className="relative mx-auto max-w-[1400px] px-6 md:px-10">
        {/* Top Operational Status Ribbon */}
        <motion.div
          variants={fadeIn}
          initial="hidden"
          animate="show"
          className="mono mb-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-text-muted"
        >
          <div className="inline-flex items-center gap-2 border border-border bg-surface px-3 py-1 shadow-2xs">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
            </span>
            <span className="font-semibold text-text">SYSTEM STATUS: OPERATIONAL</span>
          </div>
          <span className="hidden text-border sm:inline">•</span>
          <span>NAVI MUMBAI, INDIA</span>
          <span className="hidden text-border sm:inline">•</span>
          <span className="text-accent font-medium">AWS & DEVOPS ENGINEERING</span>
        </motion.div>

        {/* Main Grid: Asymmetric Editorial Split */}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14 xl:gap-20 items-center">
          {/* Left Column: Headlines & Actions */}
          <div className="lg:col-span-7 xl:col-span-7">
            {/* Small Eyebrow */}
            <motion.div
              variants={fadeIn}
              initial="hidden"
              animate="show"
              transition={{ delay: 0.1 }}
              className="mono text-accent text-[11px] font-bold tracking-[0.2em] mb-4"
            >
              CLOUD &amp; DEVOPS ENGINEER
            </motion.div>

            {/* Large Editorial Headline */}
            <motion.h1
              variants={fadeIn}
              initial="hidden"
              animate="show"
              transition={{ delay: 0.2 }}
              className="display text-[38px] leading-[1.04] sm:text-[54px] md:text-[68px] xl:text-[76px] text-text tracking-tight"
            >
              Building Reliable
              <br />
              Infrastructure for
              <br />
              <span className="text-accent">a Scalable Tomorrow</span>
            </motion.h1>

            {/* Concise Description */}
            <motion.p
              variants={fadeIn}
              initial="hidden"
              animate="show"
              transition={{ delay: 0.3 }}
              className="mt-4 md:mt-5 max-w-xl text-base md:text-lg leading-relaxed text-muted-foreground"
            >
              Specializing in AWS cloud infrastructure, Linux server administration, Docker
              containerization, automated CI/CD pipelines, Prometheus &amp; Grafana monitoring,
              security hardening, and infrastructure automation.
            </motion.p>

            {/* CTAs */}
            <motion.div
              variants={fadeIn}
              initial="hidden"
              animate="show"
              transition={{ delay: 0.4 }}
              className="mt-6 flex flex-wrap items-center gap-4"
            >
              <a
                href="#projects"
                className="mono inline-flex items-center gap-2.5 bg-accent px-6 py-3.5 text-[11px] font-semibold tracking-wider text-text-on-accent transition-all hover:bg-accent-hover hover:shadow-sm"
              >
                <span>VIEW GITHUB PROJECTS</span>
                <ArrowDown className="h-3.5 w-3.5" />
              </a>

              <a
                href="/resume.pdf"
                target="_blank"
                rel="noreferrer"
                download="Piyush_Prasad_Resume.pdf"
                className="mono inline-flex items-center gap-2.5 border border-border bg-surface px-6 py-3.5 text-[11px] font-semibold tracking-wider text-text transition-all hover:border-accent hover:text-accent"
              >
                <Download className="h-3.5 w-3.5" />
                <span>DOWNLOAD RESUME</span>
              </a>
            </motion.div>

            {/* Social & Contact Direct Links */}
            <motion.div
              variants={fadeIn}
              initial="hidden"
              animate="show"
              transition={{ delay: 0.5 }}
              className="mt-6 md:mt-8 flex flex-wrap items-center gap-5 border-t border-border pt-4 md:pt-5 text-xs text-text/80 font-medium"
            >
              <span className="mono text-[10px] text-muted-foreground uppercase tracking-wider">
                CONNECT:
              </span>
              <a
                href={GITHUB}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 transition-colors hover:text-accent"
              >
                <Github className="h-4 w-4" />
                <span>GitHub</span>
              </a>
              <span className="text-border">/</span>
              <a
                href={LINKEDIN}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 transition-colors hover:text-accent"
              >
                <Linkedin className="h-4 w-4" />
                <span>LinkedIn</span>
              </a>
              <span className="text-border">/</span>
              <a
                href={`mailto:${EMAIL}`}
                className="inline-flex items-center gap-1.5 transition-colors hover:text-accent"
              >
                <Mail className="h-4 w-4" />
                <span>{EMAIL}</span>
              </a>
            </motion.div>
          </div>

          {/* Right Column: Framed Editorial Portrait with Caption */}
          <div className="lg:col-span-5 xl:col-span-5 flex justify-center items-center">
            <motion.div
              variants={fadeIn}
              initial="hidden"
              animate="show"
              transition={{ delay: 0.35 }}
              className="w-full flex justify-center"
            >
              {/* Figure wrapping portrait and caption as a unified aligned unit */}
              <figure className="m-0 relative w-full max-w-[300px] lg:max-w-[400px]">
                {/* Photo container reserving space for the 8px (mobile) / 12px (desktop) offset */}
                <div className="relative w-full pr-[8px] pb-[8px] lg:pr-[12px] lg:pb-[12px]">
                  {/* 1px Accent Outline Offset Behind Photo (page grid shows through the gap) */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-[8px] left-[8px] lg:top-[12px] lg:left-[12px] right-0 bottom-0 border border-accent bg-transparent rounded-none"
                  />

                  {/* Framed Photograph: 4:5 proportions with 6px white border and square corners */}
                  <div className="relative z-10 w-full aspect-[4/5] overflow-hidden border-[6px] border-white bg-white rounded-none">
                    <img
                      src="/images/piyush-prasad-portrait.jpg"
                      alt="Piyush Prasad"
                      width={819}
                      height={1024}
                      className="block h-full w-full object-cover rounded-none"
                      loading="eager"
                      fetchPriority="high"
                    />
                  </div>
                </div>

                {/* Figcaption: 12px below photo, 32px accent line, name & title aligned to photo left edge */}
                <figcaption className="m-0 mt-[12px] flex flex-col items-start text-left">
                  {/* Thin 32px-wide line in site's accent blue */}
                  <div
                    aria-hidden="true"
                    className="w-[32px] h-[1px] bg-accent"
                  />

                  {/* Name: 22px semibold charcoal text */}
                  <div className="mt-2.5 text-[22px] font-semibold text-text leading-snug">
                    Piyush Prasad
                  </div>

                  {/* Role: 12px blue monospace text */}
                  <div className="mt-1 mono text-[12px] text-accent font-medium">
                    Cloud &amp; DevOps Engineer
                  </div>
                </figcaption>
              </figure>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
