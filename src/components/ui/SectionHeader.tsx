interface SectionHeaderProps {
  eyebrow?: string | null;
  title: string;
  /** El primer paso usa h1, el resto h2. */
  as?: "h1" | "h2";
  className?: string;
}

export function SectionHeader({ eyebrow, title, as: Heading = "h2", className }: SectionHeaderProps) {
  return (
    <div className={className}>
      {eyebrow && (
        <span className="font-label-caps text-label-caps text-on-surface-variant block mb-1.5 uppercase font-bold">
          {eyebrow}
        </span>
      )}
      <Heading className="font-display-lg-mobile text-headline-sm md:text-display-lg-mobile font-bold text-ink tracking-tight">
        {title}
      </Heading>
    </div>
  );
}
