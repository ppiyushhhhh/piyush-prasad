interface CaseStudySectionHeaderProps {
  label: string;
  title: string;
  description?: string;
  className?: string;
}

export function CaseStudySectionHeader({
  label,
  title,
  description,
  className = "",
}: CaseStudySectionHeaderProps) {
  return (
    <div className={`pt-12 pb-4 ${className}`}>
      <span className="mono text-xs font-bold uppercase tracking-widest text-cobalt block mb-2">
        {label}
      </span>
      <h2 className="heading-card text-xl md:text-2xl font-bold tracking-tight text-carbon dark:text-white">
        {title}
      </h2>
      {description && (
        <p className="mt-2 text-sm md:text-base text-muted-foreground leading-relaxed max-w-4xl measure-readable">
          {description}
        </p>
      )}
    </div>
  );
}
