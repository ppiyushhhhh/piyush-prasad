import { useState, useMemo, useRef, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { SectionHeader } from "./SectionHeader";
import {
  ArrowUpRight,
  Award,
  GraduationCap,
  ExternalLink,
  Calendar,
  CheckCircle2,
  ShieldCheck,
  Tag,
  AlertCircle,
  RefreshCw,
  Building2,
  X,
} from "lucide-react";
import { fetchPublishedBadges, type CredlyBadge } from "@/lib/credly-badges";
import { CREDLY_PROFILE } from "@/lib/site";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";

import { CERTS_DATA, EDUCATION_DATA } from "@/data/portfolio-data";
import mibLogo from "@/assets/mib-logo.svg";
import openaiLogo from "@/assets/openai-logo.png";

/**
 * Extracts a 4-digit year from issue_date or falls back to "Other Achievements"
 */
function getBadgeYear(issueDate?: string | null): string {
  if (!issueDate) return "Other Achievements";
  const str = String(issueDate).trim();
  const match = str.match(/^(\d{4})/);
  if (match) {
    const y = parseInt(match[1], 10);
    if (y >= 1990 && y <= 2100) return String(y);
  }
  const parsed = new Date(str);
  if (!isNaN(parsed.getTime())) {
    const y = parsed.getFullYear();
    if (y >= 1990 && y <= 2100) return String(y);
  }
  return "Other Achievements";
}

/**
 * Formats ISO date string (e.g. "2024-04-15") into human-readable format without timezone offset.
 */
function formatBadgeDate(dateStr?: string | null): string {
  if (!dateStr) return "Date not specified";
  const str = String(dateStr).trim();
  const match = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    const y = match[1];
    const m = months[parseInt(match[2], 10) - 1] || match[2];
    const d = parseInt(match[3], 10);
    return `${m} ${d}, ${y}`;
  }
  return str;
}

/**
 * Centered, properly sized badge artwork container with error handling & fallback.
 */
function BadgeArtwork({
  src,
  alt,
  size = "md",
  className = "",
}: {
  src?: string;
  alt: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const [hasError, setHasError] = useState(false);

  const containerSizes = {
    sm: "h-14 w-14",
    md: "h-20 w-20 sm:h-24 sm:w-24",
    lg: "cert-modal-badge",
  }[size];

  if (hasError || !src) {
    return (
      <div
        className={`relative flex ${containerSizes} ${className} shrink-0 items-center justify-center border border-border bg-surface-muted p-2.5 shadow-2xs`}
        aria-hidden="true"
      >
        <Award className="h-8 w-8 text-cobalt/60" />
      </div>
    );
  }

  return (
    <div
      data-allow-light-tile="true"
      className={`relative flex ${containerSizes} ${className} shrink-0 items-center justify-center rounded-lg border border-border bg-white p-2.5 shadow-2xs transition-all duration-300 group-hover:scale-105 group-hover:border-cobalt`}
    >
      <img
        src={src}
        alt={alt}
        className="max-h-full max-w-full object-contain drop-shadow-xs transition-transform duration-300"
        loading="lazy"
        onError={() => setHasError(true)}
      />
    </div>
  );
}

export function Certifications() {
  const [showAllCerts, setShowAllCerts] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  // Selected badge for detail modal interaction
  const [selectedBadge, setSelectedBadge] = useState<CredlyBadge | null>(null);
  const modalBodyRef = useRef<HTMLDivElement | null>(null);

  // Reset modal scroll position whenever a new credential is opened
  useEffect(() => {
    if (selectedBadge && modalBodyRef.current) {
      modalBodyRef.current.scrollTop = 0;
    }
  }, [selectedBadge]);

  const {
    data: credlyBadges = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["public-credly-badges"],
    queryFn: fetchPublishedBadges,
    staleTime: 1000 * 60 * 5, // 5 minutes cache
  });

  const INITIAL_BADGE_LIMIT = 6;
  const [showAllBadges, setShowAllBadges] = useState(false);
  const credlySectionRef = useRef<HTMLDivElement>(null);

  // 1. Sort all published badges by issue date (newest first), secondary by display_order
  const sortedBadges = useMemo(() => {
    return [...credlyBadges].sort((a, b) => {
      const timeA = a.issue_date ? new Date(a.issue_date).getTime() : 0;
      const timeB = b.issue_date ? new Date(b.issue_date).getTime() : 0;
      const validTimeA = isNaN(timeA) ? 0 : timeA;
      const validTimeB = isNaN(timeB) ? 0 : timeB;
      if (validTimeA !== validTimeB) {
        return validTimeB - validTimeA; // Descending: newest first
      }
      return (a.display_order ?? 0) - (b.display_order ?? 0);
    });
  }, [credlyBadges]);

  // 2. Initial 6 badges across the entire section, or all badges when expanded
  const displayedBadges = useMemo(() => {
    if (showAllBadges) return sortedBadges;
    return sortedBadges.slice(0, INITIAL_BADGE_LIMIT);
  }, [sortedBadges, showAllBadges]);

  const remainingCount = Math.max(0, sortedBadges.length - INITIAL_BADGE_LIMIT);

  // 3. Group displayed badges by year
  const yearGroups = useMemo(() => {
    const map = new Map<string, CredlyBadge[]>();
    for (const badge of displayedBadges) {
      const year = getBadgeYear(badge.issue_date);
      if (!map.has(year)) {
        map.set(year, []);
      }
      map.get(year)!.push(badge);
    }

    const groups = Array.from(map.entries()).map(([year, badges]) => ({
      year,
      badges,
    }));

    // Sort year headings: newest year first (e.g. 2026, 2025, 2024), "Other Achievements" at end
    groups.sort((a, b) => {
      if (a.year === "Other Achievements") return 1;
      if (b.year === "Other Achievements") return -1;
      return Number(b.year) - Number(a.year);
    });

    return groups;
  }, [displayedBadges]);

  function handleToggleBadgesView() {
    if (showAllBadges) {
      setShowAllBadges(false);
      if (credlySectionRef.current) {
        credlySectionRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    } else {
      setShowAllBadges(true);
    }
  }

  // Prioritize: 1. AWS & cloud credentials -> 2. DevOps & technical -> 3. Additional learning
  const prioritizedCerts = useMemo(() => {
    const getPriority = (cert: (typeof CERTS_DATA)[number]) => {
      const text = `${cert.name} ${cert.issuer}`.toLowerCase();
      if (text.includes("aws") || text.includes("amazon web services")) return 0;
      if (
        text.includes("devops") ||
        text.includes("docker") ||
        text.includes("ubuntu") ||
        text.includes("linux") ||
        text.includes("github") ||
        text.includes("dns")
      ) {
        return 1;
      }
      return 2;
    };
    return [...CERTS_DATA].sort((a, b) => getPriority(a) - getPriority(b));
  }, []);

  const INITIAL_CERT_LIMIT = 4;
  const displayedCerts = showAllCerts
    ? prioritizedCerts
    : prioritizedCerts.slice(0, INITIAL_CERT_LIMIT);

  return (
    <section
      id="certifications"
      className="relative border-b border-border bg-surface-muted/60 py-12 md:py-16 scroll-mt-24"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 md:px-10">
        <SectionHeader
          n="05"
          label="CREDENTIALS & EDUCATION"
          title="Certifications & Education"
          description="Verified professional certifications in AWS cloud, Linux, containerization, and academic background."
        />

        {/* 2-Column Editorial Grid on Desktop */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Column 1: Certifications */}
          <div className="lg:col-span-7">
            <div className="flex items-center justify-between border-b border-border pb-4 mb-6">
              <div className="flex items-center gap-2">
                <Award className="h-4 w-4 text-cobalt" />
                <h3 className="mono text-xs font-bold tracking-wider text-carbon uppercase">
                  Professional Certifications
                </h3>
              </div>
              <span className="mono text-xs text-muted-foreground">
                {CERTS_DATA.length} CREDENTIALS
              </span>
            </div>

            <div className="divide-y divide-border border-b border-border bg-surface">
              {displayedCerts.map((cert) => (
                <div
                  key={cert.name}
                  className="group flex items-start gap-4 p-4 sm:p-5 transition-colors hover:bg-surface-muted"
                >
                  {/* Issuer Logo or Monogram with dynamic hover micro-interaction */}
                  <div className="relative flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center overflow-hidden border border-border bg-surface p-1 shadow-2xs transition-all duration-300 ease-out hover:scale-110 hover:-translate-y-0.5 hover:border-cobalt hover:shadow-md hover:ring-2 hover:ring-cobalt/20 group-hover:border-cobalt/70 cursor-pointer">
                    {cert.logo ? (
                      <img
                        src={cert.logo}
                        alt={cert.issuer}
                        className={`h-full w-full transition-transform duration-300 ease-out group-hover:scale-105 hover:scale-115 ${
                          cert.logo === mibLogo || cert.logo === openaiLogo
                            ? "object-contain p-0.5"
                            : "object-cover"
                        }`}
                      />
                    ) : (
                      <span className="mono text-cobalt font-bold text-xs transition-transform duration-300 group-hover:scale-110">
                        {cert.issuer.slice(0, 2).toUpperCase()}
                      </span>
                    )}
                  </div>

                  {/* Certification Info */}
                  <div className="min-w-0 flex-1">
                    {cert.url ? (
                      <a
                        href={cert.url}
                        target="_blank"
                        rel="noreferrer"
                        className="group/link inline-flex items-center gap-1.5 text-sm sm:text-base font-semibold text-carbon hover:text-cobalt transition-colors"
                      >
                        <span className="leading-snug">{cert.name}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-carbon/40 group-hover/link:text-cobalt transition-transform group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
                      </a>
                    ) : (
                      <div className="text-sm sm:text-base font-semibold text-carbon leading-snug">
                        {cert.name}
                      </div>
                    )}
                    <div className="mono mt-1 text-xs text-cobalt font-medium">{cert.issuer}</div>
                  </div>
                </div>
              ))}
            </div>

            {prioritizedCerts.length > INITIAL_CERT_LIMIT && (
              <button
                type="button"
                onClick={() => setShowAllCerts(!showAllCerts)}
                aria-expanded={showAllCerts}
                className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-[6px] border border-border bg-surface px-4 py-2 text-xs sm:text-sm font-semibold text-accent transition-colors hover:border-accent hover:bg-surface-muted cursor-pointer shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span>
                  {showAllCerts
                    ? "Show Fewer Certifications"
                    : `View All Certifications (${prioritizedCerts.length})`}
                </span>
                <span className="text-carbon/40">{showAllCerts ? "↑" : "↓"}</span>
              </button>
            )}
          </div>

          {/* Column 2: Education */}
          <div className="lg:col-span-5">
            <div className="flex items-center justify-between border-b border-border pb-4 mb-6">
              <div className="flex items-center gap-2">
                <GraduationCap className="h-4 w-4 text-cobalt" />
                <h3 className="mono text-xs font-bold tracking-wider text-carbon uppercase">
                  Education History
                </h3>
              </div>
              <span className="mono text-xs text-muted-foreground">3 MILESTONES</span>
            </div>

            <div className="space-y-4">
              {EDUCATION_DATA.map((edu) => (
                <div
                  key={edu.degree}
                  className="group border border-border bg-surface p-5 sm:p-6 transition-all hover:border-cobalt/60 hover:shadow-2xs"
                >
                  <div className="mono text-xs font-bold text-cobalt mb-2">{edu.period}</div>

                  <div className="flex items-start gap-3.5">
                    {edu.logo && (
                      <div className="relative flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center overflow-hidden border border-border bg-surface p-1 shadow-2xs transition-all duration-300 ease-out hover:scale-110 hover:-translate-y-0.5 hover:border-cobalt hover:shadow-md hover:ring-2 hover:ring-cobalt/20 group-hover:border-cobalt/70 cursor-pointer">
                        <img
                          src={edu.logo}
                          alt={edu.school}
                          className="h-full w-full object-contain transition-transform duration-300 ease-out group-hover:scale-105 hover:scale-115"
                        />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="text-base sm:text-lg font-bold text-carbon">{edu.degree}</div>
                      <div className="mt-1 text-sm text-carbon/80 leading-snug">{edu.school}</div>
                      <div className="mono mt-2 text-xs text-muted-foreground uppercase">
                        {edu.extra}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ------------------------------------------------------------- */}
        {/* Credly Digital Credentials Section */}
        {/* ------------------------------------------------------------- */}
        <div
          ref={credlySectionRef}
          id="credly-badges"
          className="mt-10 md:mt-12 border-t border-border pt-8 md:pt-10 scroll-mt-24"
        >
          {/* Section Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-6 md:mb-8">
            <div>
              <div className="flex items-center gap-2 mb-2.5">
                <Award className="h-4 w-4 text-cobalt" />
                <span className="mono text-xs font-bold tracking-widest text-cobalt uppercase">
                  CREDLY DIGITAL CREDENTIALS
                </span>
              </div>
              <h3 className="heading-section text-2xl sm:text-3xl font-bold tracking-tight text-carbon">
                Professional achievements and verified digital certifications.
              </h3>
              <p className="mt-2 text-sm sm:text-base text-muted-foreground max-w-2xl leading-relaxed measure-readable">
                Cryptographically verifiable digital credentials earned through Credly, validating
                competency in cloud architecture, infrastructure automation, systems engineering,
                and DevSecOps.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <span className="mono border border-border bg-surface px-3 py-1.5 text-xs sm:text-sm font-bold text-carbon uppercase shadow-2xs">
                <span className="text-cobalt font-extrabold">{sortedBadges.length}</span>{" "}
                {sortedBadges.length === 1 ? "CREDENTIAL VERIFIED" : "CREDENTIALS VERIFIED"}
              </span>

              {CREDLY_PROFILE && (
                <a
                  href={CREDLY_PROFILE}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group/credly mono inline-flex items-center gap-1.5 border border-cobalt/30 bg-cobalt/5 hover:border-cobalt hover:bg-cobalt/10 px-3.5 py-1.5 text-xs sm:text-sm font-bold text-cobalt transition-all shadow-2xs cursor-pointer"
                  title="View verified profile on Credly"
                >
                  <span>View Credly Profile</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover/credly:translate-x-0.5 group-hover/credly:-translate-y-0.5" />
                </a>
              )}
            </div>
          </div>

          {/* 1. Loading Skeleton State */}
          {isLoading && sortedBadges.length === 0 && (
            <div className="space-y-12">
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-border pb-3">
                  <Skeleton className="h-6 w-32 rounded-none" />
                  <Skeleton className="h-4 w-24 rounded-none" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[1, 2, 3, 4, 5, 6].map((idx) => (
                    <div
                      key={idx}
                      className="flex flex-col justify-between border border-border bg-surface p-6 sm:p-7 space-y-4"
                    >
                      <div className="flex justify-center mb-2">
                        <Skeleton className="h-24 w-24 rounded-none" />
                      </div>
                      <Skeleton className="h-3 w-28 rounded-none mx-auto sm:mx-0" />
                      <Skeleton className="h-5 w-4/5 rounded-none mx-auto sm:mx-0" />
                      <div className="space-y-2 pt-2">
                        <Skeleton className="h-3 w-full rounded-none" />
                        <Skeleton className="h-3 w-5/6 rounded-none" />
                        <Skeleton className="h-3 w-2/3 rounded-none" />
                      </div>
                      <div className="flex gap-2 pt-2">
                        <Skeleton className="h-5 w-16 rounded-none" />
                        <Skeleton className="h-5 w-20 rounded-none" />
                      </div>
                      <div className="flex justify-between items-center border-t border-border pt-4 mt-auto">
                        <Skeleton className="h-3 w-20 rounded-none" />
                        <Skeleton className="h-4 w-24 rounded-none" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 2. Error State with Retry Button */}
          {isError && sortedBadges.length === 0 && (
            <div className="border border-border bg-surface p-8 text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-6 shadow-2xs">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center border border-border bg-surface-muted text-cobalt">
                  <AlertCircle className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-carbon">Unable to load credentials</h4>
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                    A temporary network interruption prevented loading digital badges from the
                    registry.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => refetch()}
                className="mono inline-flex items-center gap-2 border border-border bg-surface px-4 py-2.5 text-xs font-bold text-carbon transition-colors hover:bg-surface-muted shrink-0 cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Retry Connection</span>
              </button>
            </div>
          )}

          {/* 3. Empty State */}
          {!isLoading && !isError && sortedBadges.length === 0 && (
            <div className="border border-border bg-surface p-10 text-center shadow-2xs">
              <div className="mx-auto flex h-14 w-14 items-center justify-center border border-border bg-surface-muted text-cobalt mb-4">
                <Award className="h-7 w-7" />
              </div>
              <h4 className="text-lg font-bold text-carbon">No Digital Badges Published Yet</h4>
              <p className="text-xs text-muted-foreground max-w-md mx-auto mt-1.5 leading-relaxed">
                Credly digital badges are being synchronized with the portfolio registry and will
                appear here once published.
              </p>
            </div>
          )}

          {/* 4. Year-Wise Grouped Badges Showcase */}
          {sortedBadges.length > 0 && (
            <div className="space-y-8 md:space-y-10">
              <AnimatePresence mode="sync">
                {yearGroups.map((group) => (
                  <motion.div
                    key={group.year}
                    layout
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0, y: -12 }}
                    transition={{ duration: 0.35, ease: "easeOut" }}
                    className="space-y-6"
                  >
                    {/* Year Heading & Badge Count */}
                    <div className="flex items-center justify-between border-b border-border pb-3">
                      <div className="flex items-center gap-2.5">
                        <span className="h-2 w-2 bg-cobalt shrink-0" />
                        <h4 className="mono text-base sm:text-lg font-bold tracking-tight text-carbon">
                          {group.year}
                        </h4>
                      </div>
                      <span className="mono text-xs text-muted-foreground uppercase font-semibold tracking-wider">
                        {group.badges.length}{" "}
                        {group.badges.length === 1 ? "CREDENTIAL" : "CREDENTIALS"}
                      </span>
                    </div>

                    {/* Responsive Badges Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {group.badges.map((badge, idx) => (
                        <motion.div
                          key={badge.id || `${badge.name}-${idx}`}
                          layout
                          initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.95 }}
                          transition={{ duration: 0.3, delay: idx * 0.04 }}
                          whileHover={shouldReduceMotion ? {} : { y: -4 }}
                          role="button"
                          tabIndex={0}
                          aria-haspopup="dialog"
                          aria-label={`View credential details for ${badge.name}`}
                          onClick={() => setSelectedBadge(badge)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              setSelectedBadge(badge);
                            }
                          }}
                          className="group relative flex flex-col justify-between border border-border bg-surface p-6 sm:p-7 transition-all duration-300 hover:border-cobalt hover:shadow-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt focus-visible:ring-offset-2 h-full text-left"
                        >
                          <div>
                            {/* Centered Badge Artwork */}
                            <div className="flex justify-center mb-5">
                              <BadgeArtwork
                                src={badge.badge_image_url}
                                alt={badge.name}
                                size="md"
                              />
                            </div>

                            {/* Issuer Typography */}
                            <div className="mono text-center sm:text-left text-xs font-semibold text-cobalt uppercase tracking-wider mb-1.5">
                              {badge.issuer}
                            </div>

                            {/* Badge Title (Supports multiple lines) */}
                            <h5 className="text-center sm:text-left text-base sm:text-lg font-bold text-carbon leading-snug group-hover:text-cobalt transition-colors mb-3">
                              {badge.name}
                            </h5>

                            {/* Full Description (Never truncated, wraps naturally) */}
                            {badge.description && badge.description.trim() ? (
                              <p className="text-sm text-carbon/80 leading-relaxed whitespace-pre-line break-words mb-5">
                                {badge.description}
                              </p>
                            ) : (
                              <p className="text-sm italic text-muted-foreground/70 leading-relaxed mb-5">
                                Description not provided.
                              </p>
                            )}

                            {/* Skills Tag Pills */}
                            {badge.skills && badge.skills.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 mb-6">
                                {badge.skills.map((skill) => (
                                  <span
                                    key={skill}
                                    className="mono inline-flex items-center gap-1 border border-border bg-surface-muted px-2 py-0.5 text-xs font-medium text-carbon"
                                  >
                                    <Tag className="h-2.5 w-2.5 text-cobalt/70 shrink-0" />
                                    <span>{skill}</span>
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Bottom Row: Issue Date & Direct Verification Link */}
                          <div className="flex items-center justify-between border-t border-border pt-4 mt-auto">
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-mono">
                              <Calendar className="h-3.5 w-3.5 text-carbon/40 shrink-0" />
                              <span>{formatBadgeDate(badge.issue_date)}</span>
                            </div>

                            <a
                              href={badge.credly_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="group/link inline-flex items-center gap-1 text-xs font-semibold text-cobalt hover:text-carbon transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-cobalt"
                              title={`Verify ${badge.name} credential on Credly`}
                              aria-label={`Verify ${badge.name} credential on Credly (opens in new tab)`}
                            >
                              <span>Verify Credential</span>
                              <ExternalLink className="h-3 w-3 transition-transform group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
                            </a>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* View More / Show Less Button */}
              {sortedBadges.length > INITIAL_BADGE_LIMIT && (
                <div className="mt-12 flex justify-center">
                  <button
                    type="button"
                    onClick={handleToggleBadgesView}
                    aria-expanded={showAllBadges}
                    className="mono inline-flex items-center gap-2.5 border border-border bg-surface px-6 py-3.5 text-xs font-bold tracking-wider text-cobalt uppercase transition-all duration-200 hover:border-cobalt hover:bg-surface-muted hover:shadow-xs active:scale-[0.99] cursor-pointer"
                  >
                    <span>
                      {showAllBadges ? "SHOW LESS" : `VIEW MORE CREDENTIALS (${remainingCount})`}
                    </span>
                    <span className="text-carbon/40">{showAllBadges ? "↑" : "↓"}</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* 5. Detail Modal Interaction (Radix Dialog) */}
      {/* ------------------------------------------------------------- */}
      <Dialog open={!!selectedBadge} onOpenChange={(open) => !open && setSelectedBadge(null)}>
        <DialogContent
          showCloseButton={false}
          className="cert-modal flex flex-col gap-0 overflow-hidden max-w-2xl w-[calc(100vw-16px)] sm:w-[calc(100vw-32px)] max-h-[min(90dvh,calc(100dvh-16px))] sm:max-h-[min(90dvh,calc(100dvh-32px))] bg-surface p-0 border border-border rounded-[10px] shadow-xl"
        >
          {selectedBadge && (
            <>
              {/* Sticky Header with always-visible accessible Close button */}
              <div className="cert-modal-header shrink-0 border-b border-border bg-surface">
                <div className="flex items-start justify-between gap-3">
                  <DialogHeader className="min-w-0 flex-1 text-left space-y-1">
                    <div className="flex items-center gap-2 mono text-xs font-bold text-cobalt uppercase tracking-wider min-w-0">
                      <Building2 className="h-3.5 w-3.5 text-cobalt shrink-0" />
                      <span className="truncate">{selectedBadge.issuer}</span>
                    </div>
                    <DialogTitle className="cert-modal-title font-bold text-carbon leading-snug break-words">
                      {selectedBadge.name}
                    </DialogTitle>
                    <DialogDescription className="mono text-xs text-muted-foreground uppercase">
                      Verified Credly Digital Credential
                    </DialogDescription>
                  </DialogHeader>

                  <DialogClose
                    aria-label="Close credential details"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-border bg-surface-muted/70 text-carbon opacity-85 ring-offset-background cursor-pointer transition-colors hover:bg-surface-muted hover:opacity-100 hover:border-cobalt focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                  >
                    <X className="h-4 w-4" />
                    <span className="sr-only">Close</span>
                  </DialogClose>
                </div>
              </div>

              {/* Single Scrollable Body (no nested scrollbars) */}
              <div
                ref={modalBodyRef}
                data-testid="cert-modal-body"
                className="cert-modal-body flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain"
              >
                {/* Centered Badge Artwork */}
                <div className="flex justify-center">
                  <BadgeArtwork
                    src={selectedBadge.badge_image_url}
                    alt={selectedBadge.name}
                    size="lg"
                  />
                </div>

                {/* Modal Description */}
                <div className="cert-modal-section border-t border-border">
                  <h4 className="mono text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                    Credential Overview
                  </h4>
                  <p className="text-sm sm:text-base text-carbon/85 leading-relaxed whitespace-pre-line break-words">
                    {selectedBadge.description || "Description not provided."}
                  </p>
                </div>

                {/* Modal Metadata Grid */}
                <div className="cert-modal-section grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 border-t border-border text-xs sm:text-sm font-mono">
                  <div className="flex items-center gap-2.5 border border-border bg-surface-muted p-2.5 min-w-0">
                    <Calendar className="h-4 w-4 text-cobalt shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs text-muted-foreground uppercase">Issue Date</div>
                      <div className="font-semibold text-carbon break-words">
                        {formatBadgeDate(selectedBadge.issue_date)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 border border-border bg-surface-muted p-2.5 min-w-0">
                    <ShieldCheck className="h-4 w-4 text-cobalt shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs text-muted-foreground uppercase">Validity Period</div>
                      <div className="font-semibold text-carbon break-words">
                        {selectedBadge.expiry_date
                          ? formatBadgeDate(selectedBadge.expiry_date)
                          : "Valid Indefinitely"}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Modal Associated Skills */}
                {selectedBadge.skills && selectedBadge.skills.length > 0 && (
                  <div className="cert-modal-section border-t border-border">
                    <h4 className="mono text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                      Verified Competencies & Skills ({selectedBadge.skills.length})
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedBadge.skills.map((skill) => (
                        <span
                          key={skill}
                          className="mono inline-flex items-center gap-1 border border-border bg-surface-muted px-2.5 py-1 text-xs font-medium text-carbon max-w-full break-words"
                        >
                          <Tag className="h-2.5 w-2.5 text-cobalt/70 shrink-0" />
                          <span>{skill}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Sticky Footer with Verify on Credly Action */}
              <div className="cert-modal-footer shrink-0 border-t border-border bg-surface flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4">
                <div className="flex items-center gap-2 text-xs mono text-muted-foreground min-w-0">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span className="truncate">Cryptographically Verified Badge</span>
                </div>

                <a
                  href={selectedBadge.credly_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mono inline-flex w-full sm:w-auto items-center justify-center gap-2 border border-cobalt bg-cobalt px-5 py-2.5 text-xs sm:text-sm font-bold text-white transition-all hover:bg-cobalt/90 hover:shadow-xs active:scale-[0.99] cursor-pointer shrink-0"
                >
                  <span>Verify on Credly</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
