import { motion, useReducedMotion, type Variants } from "framer-motion";
import { EMAIL, GITHUB, LINKEDIN } from "@/lib/site";
import {
  ArrowDown,
  Download,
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
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12 xl:gap-16 items-center">
          {/* Desktop Left Third (lg:col-span-4): Portrait & Location
              On mobile (<lg), this appears second (order-2) below actions */}
          <div className="order-2 lg:order-1 lg:col-span-4 xl:col-span-4 flex flex-col items-start">
            <motion.div
              variants={fadeIn}
              initial="hidden"
              animate="show"
              transition={{ delay: 0.2 }}
              className="w-full max-w-[320px] sm:max-w-[340px] lg:max-w-none"
            >
              {/* Clean near-square cropped portrait keeping hair and shoulders visible */}
              <div className="relative w-full aspect-square overflow-hidden rounded-md border border-border bg-surface shadow-2xs">
                <img
                  src="/images/piyush-prasad-portrait.jpg"
                  alt="Piyush Prasad"
                  width={819}
                  height={1024}
                  className="h-full w-full object-cover object-top"
                  loading="eager"
                  fetchPriority="high"
                />
              </div>

              {/* Location readout under portrait */}
              <div className="mt-3.5 flex items-center gap-1.5 text-xs text-text-muted font-medium">
                <MapPin className="h-3.5 w-3.5 text-accent shrink-0" />
                <span>Navi Mumbai, India</span>
              </div>
            </motion.div>
          </div>

          {/* Desktop Right Two-Thirds (lg:col-span-8): Role, H1 Name, Description, Actions
              On mobile (<lg), this appears first (order-1) */}
          <div className="order-1 lg:order-2 lg:col-span-8 xl:col-span-8 flex flex-col items-start">
            {/* Role above name in small blue type */}
            <motion.div
              variants={fadeIn}
              initial="hidden"
              animate="show"
              transition={{ delay: 0.05 }}
              className="text-xs sm:text-sm font-semibold tracking-wider text-accent uppercase mb-2.5 sm:mb-3"
            >
              Cloud &amp; DevOps Engineer
            </motion.div>

            {/* Piyush Prasad as the only H1, large serif font */}
            <motion.h1
              variants={fadeIn}
              initial="hidden"
              animate="show"
              transition={{ delay: 0.1 }}
              className="font-serif text-5xl sm:text-6xl md:text-7xl lg:text-[76px] xl:text-[88px] text-carbon leading-[1.04] tracking-tight font-normal"
            >
              Piyush Prasad
            </motion.h1>

            {/* Description with comfortable two- to three-line measure */}
            <motion.p
              variants={fadeIn}
              initial="hidden"
              animate="show"
              transition={{ delay: 0.15 }}
              className="mt-4 sm:mt-5 max-w-xl text-base sm:text-lg md:text-xl text-text-muted leading-relaxed font-normal"
            >
              I build on AWS, automate deployments, and monitor the systems that keep applications running.
            </motion.p>

            {/* Actions: Solid blue View projects button + Download résumé link */}
            <motion.div
              variants={fadeIn}
              initial="hidden"
              animate="show"
              transition={{ delay: 0.2 }}
              className="mt-6 sm:mt-8 flex flex-wrap items-center gap-3.5 sm:gap-4"
            >
              <a
                href="#projects"
                className="inline-flex items-center gap-2 bg-accent px-5 py-3 text-sm font-semibold text-text-on-accent transition-all hover:bg-accent-hover shadow-xs rounded-sm active:scale-[0.98]"
              >
                <span>View projects</span>
                <ArrowDown className="h-4 w-4" />
              </a>

              <a
                href="/resume.pdf"
                target="_blank"
                rel="noreferrer"
                download="Piyush_Prasad_Resume.pdf"
                className="inline-flex items-center gap-2 border border-border bg-surface px-5 py-3 text-sm font-semibold text-text transition-all hover:border-accent hover:text-accent shadow-2xs rounded-sm active:scale-[0.98]"
              >
                <Download className="h-4 w-4" />
                <span>Download résumé</span>
              </a>
            </motion.div>

            {/* Compact GitHub and LinkedIn links */}
            <motion.div
              variants={fadeIn}
              initial="hidden"
              animate="show"
              transition={{ delay: 0.25 }}
              className="mt-6 flex flex-wrap items-center gap-4 text-xs text-text-muted font-medium"
            >
              <span className="mono text-[10px] uppercase tracking-wider text-text-muted/80">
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
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
