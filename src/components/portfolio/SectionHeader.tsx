import { motion } from "framer-motion";

interface SectionHeaderProps {
  n: string;
  label: string;
  title: string;
  subtitle?: string;
  description?: string;
  className?: string;
}

export function SectionHeader({
  n,
  label,
  title,
  subtitle,
  description,
  className = "",
}: SectionHeaderProps) {
  return (
    <div className={`mb-8 md:mb-10 ${className}`}>
      {/* Category Eyebrow / Number */}
      <div className="mono mb-4 flex items-center gap-3 text-xs font-medium text-text-muted">
        <span className="font-bold text-accent">
          {n}
        </span>
        <span className="text-text-muted/40">/</span>
        <span className="tracking-[0.16em] text-text">{label}</span>
        <span className="ml-3 h-px flex-1 bg-border" />
      </div>

      {/* Main Section Heading (30–48px fluid clamp) */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="display heading-section text-text tracking-tight">
            {title}
          </h2>
          {subtitle && (
            <p className="mono mt-2 text-accent text-xs tracking-widest">
              {subtitle}
            </p>
          )}
        </div>
        {description && (
          <p className="max-w-xl text-sm md:text-base leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}
