import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ContactForm } from "@/components/ContactForm";
import { EMAIL, GITHUB, LINKEDIN, PHONE } from "@/lib/site";
import {
  ArrowUpRight,
  Copy,
  Check,
  Github,
  Linkedin,
  Mail,
  Phone as PhoneIcon,
  MapPin,
  Clock,
  QrCode,
  UserPlus,
  FileText,
} from "lucide-react";

export function ContactSection() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  return (
    <section
      id="contact"
      className="relative border-b border-border bg-background py-12 md:py-16 scroll-mt-20"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 md:px-10">
        {/* Section Heading Bar */}
        <div className="mb-8 md:mb-10 border-b border-border pb-6">
          <div className="mono mb-3 flex items-center gap-3 text-xs font-medium text-text-muted">
            <span className="font-bold text-accent">06</span>
            <span className="text-text-muted/40">/</span>
            <span className="tracking-[0.16em] text-text uppercase">GET IN TOUCH</span>
            <span className="ml-3 h-px flex-1 bg-border" />
          </div>

          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-xl">
              <h2 className="heading-section font-bold tracking-tight text-text leading-tight">
                Let&apos;s work together.
              </h2>
            </div>
            <p className="max-w-md lg:max-w-lg text-base leading-relaxed text-text-muted measure-readable">
              Available for Cloud Engineering, DevOps and infrastructure automation opportunities.
            </p>
          </div>
        </div>

        {/* Two-Column Layout: Mobile shows direct contact options before the form; Desktop shows Form (left) + Direct Contact (right) */}
        <div className="grid grid-cols-1 lg:grid-cols-[55%_1fr] gap-6 lg:gap-8 items-start">
          {/* Contact Form Card (2nd on mobile, 1st on desktop) */}
          <div className="order-2 lg:order-1 rounded-[10px] border border-border bg-surface p-5 sm:p-6 shadow-2xs">
            <div className="border-b border-border pb-4">
              <h3 className="heading-card text-xl sm:text-2xl font-bold text-text tracking-tight">
                Start a Conversation
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-text-muted leading-relaxed">
                Fill out the form below to connect directly with Piyush. Messages are delivered to
                the primary inbox.
              </p>
            </div>

            <ContactForm />
          </div>

          {/* Direct Contact Cards (1st on mobile, 2nd on desktop) */}
          <div className="order-1 lg:order-2 space-y-3.5">
            {/* Card 1 — Primary Email */}
            <div className="border border-border bg-surface p-4 sm:p-5 shadow-2xs rounded-xs">
              <div className="mono flex items-center justify-between text-xs text-text-muted uppercase tracking-wider mb-2">
                <span className="flex items-center gap-1.5 font-bold text-text">
                  <Mail className="h-3.5 w-3.5 text-accent" />
                  PRIMARY EMAIL
                </span>
                <span className="mono text-xs font-bold px-2.5 py-0.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-700">
                  REPLY &lt; 24H
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
                <a
                  href={`mailto:${EMAIL}`}
                  className="text-sm sm:text-base font-bold text-text hover:text-accent transition-colors break-all"
                >
                  {EMAIL}
                </a>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="mono inline-flex items-center gap-1.5 border border-border bg-surface-muted px-3 py-1.5 text-xs sm:text-sm font-semibold text-text transition-all hover:border-accent hover:text-accent cursor-pointer shadow-2xs rounded-xs"
                  aria-label="Copy primary email address"
                  title="Copy email to clipboard"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      <span className="text-emerald-700">COPIED</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>COPY EMAIL</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Card 2 — Telephone */}
            <div className="border border-border bg-surface p-4 sm:p-5 shadow-2xs rounded-xs">
              <div className="mono flex items-center justify-between text-xs text-text-muted uppercase tracking-wider mb-2">
                <span className="flex items-center gap-1.5 font-bold text-text">
                  <PhoneIcon className="h-3.5 w-3.5 text-accent" />
                  TELEPHONE
                </span>
                <span className="mono text-xs text-text-muted">DIRECT LINE</span>
              </div>

              <div className="pt-1">
                <a
                  href={`tel:${PHONE.replace(/\s/g, "")}`}
                  className="text-sm sm:text-base font-bold text-text hover:text-accent transition-colors"
                >
                  {PHONE}
                </a>
              </div>
            </div>

            {/* Card 3 — LinkedIn */}
            <a
              href={LINKEDIN}
              target="_blank"
              rel="noreferrer"
              className="group block border border-border bg-surface p-4 sm:p-5 shadow-2xs rounded-xs transition-all hover:border-accent hover:-translate-y-0.5"
            >
              <div className="mono flex items-center justify-between text-xs text-text-muted uppercase tracking-wider mb-2">
                <span className="flex items-center gap-1.5 font-bold text-text">
                  <Linkedin className="h-3.5 w-3.5 text-accent" />
                  LINKEDIN
                </span>
                <span className="mono text-xs font-bold text-accent group-hover:underline">
                  CONNECT
                </span>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-sm sm:text-base font-bold text-text group-hover:text-accent transition-colors">
                  linkedin.com/in/ppiyushhhh
                </span>
                <ArrowUpRight className="h-4 w-4 text-text-muted group-hover:text-accent transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0 ml-2" />
              </div>
            </a>

            {/* Card 4 — GitHub */}
            <a
              href={GITHUB}
              target="_blank"
              rel="noreferrer"
              className="group block border border-border bg-surface p-4 sm:p-5 shadow-2xs rounded-xs transition-all hover:border-accent hover:-translate-y-0.5"
            >
              <div className="mono flex items-center justify-between text-xs text-text-muted uppercase tracking-wider mb-2">
                <span className="flex items-center gap-1.5 font-bold text-text">
                  <Github className="h-4 w-4 text-accent" />
                  GITHUB
                </span>
                <span className="mono text-xs font-bold text-accent group-hover:underline">
                  REPOSITORIES
                </span>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-sm sm:text-base font-bold text-text group-hover:text-accent transition-colors">
                  github.com/ppiyushhhhh
                </span>
                <ArrowUpRight className="h-4 w-4 text-text-muted group-hover:text-accent transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0 ml-2" />
              </div>
            </a>

            {/* Card 5 — Location & Timezone */}
            <div className="border border-border bg-surface p-4 sm:p-5 shadow-2xs rounded-xs">
              <div className="mono flex items-center justify-between text-xs text-text-muted uppercase tracking-wider mb-2">
                <span className="flex items-center gap-1.5 font-bold text-text">
                  <MapPin className="h-3.5 w-3.5 text-accent" />
                  LOCATION &amp; TIMEZONE
                </span>
                <span className="flex items-center gap-1 text-xs text-text-muted">
                  <Clock className="h-3.5 w-3.5 text-accent" />
                  <span>UTC +05:30</span>
                </span>
              </div>

              <div className="pt-1">
                <div className="text-sm sm:text-base font-bold text-text">
                  Navi Mumbai, Maharashtra, India
                </div>
                <div className="mono mt-1 text-xs text-text-muted">
                  Timezone: IST (UTC+05:30) &bull; Open to Remote &amp; Relocation
                </div>
              </div>
            </div>

            {/* Compact Quick Actions: Save Contact, Digital Business Card, Recruiter View */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <a
                href="/api/contact/vcard"
                download="Piyush-Prasad.vcf"
                className="inline-flex items-center gap-1.5 rounded-[6px] border border-border bg-surface px-3 py-2 text-xs font-semibold text-text hover:border-accent hover:text-accent transition-colors shadow-2xs"
              >
                <UserPlus className="h-3.5 w-3.5 text-accent" />
                <span>Save Contact</span>
              </a>
              <Link
                to="/card"
                className="inline-flex items-center gap-1.5 rounded-[6px] border border-border bg-surface px-3 py-2 text-xs font-semibold text-text hover:border-accent hover:text-accent transition-colors shadow-2xs"
              >
                <QrCode className="h-3.5 w-3.5 text-accent" />
                <span>Digital Business Card</span>
              </Link>
              <Link
                to="/recruiter"
                className="inline-flex items-center gap-1.5 rounded-[6px] border border-border bg-surface px-3 py-2 text-xs font-semibold text-text hover:border-accent hover:text-accent transition-colors shadow-2xs"
              >
                <FileText className="h-3.5 w-3.5 text-accent" />
                <span>Recruiter View</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
