import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { SectionHeader } from "./SectionHeader";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { EXPERIENCE_DATA, calculateExperienceDuration } from "@/data/portfolio-data";

const INITIAL_BULLETS = 3;

export function ExperienceTimeline() {
  const shouldReduceMotion = useReducedMotion();
  const [expandedRoles, setExpandedRoles] = useState<Record<string, boolean>>({});

  const toggleRole = (key: string) => {
    setExpandedRoles((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <section
      id="experience"
      className="relative border-b border-border bg-background py-12 md:py-16 scroll-mt-20"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 md:px-10">
        <SectionHeader
          n="02"
          label="EXPERIENCE"
          title="Professional Experience"
          description="Chronological progression from IT service management into production Cloud & DevOps engineering."
        />

        {/* Compact Vertical Timeline */}
        <div className="space-y-6">
          {EXPERIENCE_DATA.map((companyExp, companyIndex) => {
            const totalExp = companyExp.showTotalExperience
              ? calculateExperienceDuration(
                  companyExp.startDate,
                  companyExp.endDate,
                  companyExp.inclusive ?? true,
                )
              : null;

            return (
              <motion.div
                key={companyExp.company}
                initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.35, delay: companyIndex * 0.08 }}
                className="rounded-[10px] border border-border bg-surface p-5 sm:p-6 shadow-2xs"
              >
                {/* Company Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-4">
                  <div className="flex items-start sm:items-center gap-3.5">
                    {companyExp.logo ? (
                      <a
                        href={companyExp.url}
                        target="_blank"
                        rel="noreferrer"
                        title={`Visit ${companyExp.company}`}
                        aria-label={`Visit ${companyExp.company} website`}
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[8px] border border-border bg-surface p-1.5 shadow-2xs transition-colors hover:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      >
                        <img
                          src={
                            typeof companyExp.logo === "string"
                              ? companyExp.logo
                              : companyExp.logo?.url
                          }
                          alt={companyExp.company}
                          className="h-full w-full object-contain"
                          loading="lazy"
                        />
                      </a>
                    ) : (
                      <a
                        href={companyExp.url}
                        target="_blank"
                        rel="noreferrer"
                        title={`Visit ${companyExp.company}`}
                        aria-label={`Visit ${companyExp.company} website`}
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[8px] border border-border bg-surface-muted text-accent font-mono font-bold transition-colors hover:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      >
                        <span className="text-sm">
                          {companyExp.company.slice(0, 2).toUpperCase()}
                        </span>
                      </a>
                    )}

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href={companyExp.url}
                          target="_blank"
                          rel="noreferrer"
                          className="group/name inline-flex items-center gap-1 text-text hover:text-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-[4px]"
                          title={`Visit ${companyExp.company}`}
                        >
                          <h3 className="text-lg sm:text-xl font-bold">{companyExp.company}</h3>
                          <ArrowUpRight className="h-4 w-4 opacity-50 transition-transform group-hover/name:translate-x-0.5 group-hover/name:-translate-y-0.5 text-accent" />
                        </a>

                        {totalExp && (
                          <span className="rounded-full border border-accent/25 bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent">
                            {totalExp}
                          </span>
                        )}
                      </div>

                      <div className="text-xs sm:text-sm text-text-muted mt-0.5 flex flex-wrap items-center gap-2">
                        <span className="font-medium">{companyExp.period}</span>
                        {companyExp.location && (
                          <>
                            <span className="text-border select-none">·</span>
                            <span>{companyExp.location}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mono text-xs text-text-muted font-medium shrink-0">
                    <span className="text-accent font-bold">{companyExp.positions.length}</span>{" "}
                    {companyExp.positions.length === 1 ? "Role" : "Progressive Roles"}
                  </div>
                </div>

                {/* Roles Timeline */}
                <div className="relative mt-6 ml-2 sm:ml-3 border-l-2 border-border pl-5 sm:pl-7 space-y-7">
                  {companyExp.positions.map((pos) => {
                    const roleKey = `${companyExp.company}:${pos.role}`;
                    const isExpanded = !!expandedRoles[roleKey];
                    const hasMore = pos.bullets.length > INITIAL_BULLETS;
                    const visibleBullets = isExpanded
                      ? pos.bullets
                      : pos.bullets.slice(0, INITIAL_BULLETS);
                    const roleDuration = calculateExperienceDuration(
                      pos.startDate,
                      pos.endDate,
                      pos.inclusive ?? true,
                    );

                    return (
                      <div key={pos.role} className="relative">
                        {/* Timeline Bullet */}
                        <div
                          className={`absolute -left-[27px] sm:-left-[35px] top-1.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-surface ring-2 ${
                            pos.isCurrent ? "ring-accent" : "ring-border"
                          }`}
                        >
                          <div
                            className={`h-1.5 w-1.5 rounded-full ${
                              pos.isCurrent ? "bg-accent" : "bg-text/40"
                            }`}
                          />
                        </div>

                        {/* Role Header */}
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-base sm:text-lg font-bold text-text">{pos.role}</h4>

                          <span className="rounded-[4px] border border-border bg-surface-muted px-2 py-0.5 text-xs font-medium text-text-muted">
                            {pos.type}
                          </span>

                          {pos.isCurrent && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-600/25 bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-success">
                              <span className="h-1.5 w-1.5 rounded-full bg-success" />
                              Current
                            </span>
                          )}
                        </div>

                        {/* Dates & Duration */}
                        <div className="flex flex-wrap items-center gap-2 mt-1 text-xs sm:text-sm text-text-muted">
                          <span>{pos.period}</span>
                          {roleDuration && (
                            <>
                              <span className="text-border select-none">·</span>
                              <span className="font-medium text-text/80">{roleDuration}</span>
                            </>
                          )}
                        </div>

                        {/* Responsibilities */}
                        <ul className="mt-3 space-y-2">
                          {visibleBullets.map((bullet, bIndex) => (
                            <li
                              key={bIndex}
                              className="flex items-start gap-2.5 text-sm sm:text-[15px] leading-relaxed text-text/85"
                            >
                              <span className="mt-1 text-accent text-xs font-bold select-none shrink-0">
                                →
                              </span>
                              <span>{bullet}</span>
                            </li>
                          ))}
                        </ul>

                        {hasMore && (
                          <button
                            type="button"
                            onClick={() => toggleRole(roleKey)}
                            aria-expanded={isExpanded}
                            className="mt-2.5 inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-accent hover:text-accent-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-[4px] cursor-pointer"
                          >
                            <span>
                              {isExpanded
                                ? "Show Less"
                                : `Show More (${pos.bullets.length - INITIAL_BULLETS})`}
                            </span>
                            <ChevronDown
                              className={`h-3.5 w-3.5 transition-transform duration-200 ${
                                isExpanded ? "rotate-180" : ""
                              }`}
                            />
                          </button>
                        )}

                        {/* Skills */}
                        {pos.skills && pos.skills.length > 0 && (
                          <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
                            {pos.skills.map((skill) => (
                              <span
                                key={skill}
                                className="rounded-[6px] border border-border bg-surface-muted px-2.5 py-0.5 text-xs font-medium text-text/80"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        )}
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
