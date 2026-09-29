interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  /** El primer paso usa h1, el resto h2. */
  as?: "h1" | "h2";
}

export function SectionHeader({ eyebrow, title, as: Heading = "h2" }: SectionHeaderProps) {
  return (
    <div>
      <span className="font-label-caps text-label-caps text-on-surface-variant block mb-1.5 uppercase">
        {eyebrow}
      </span>
      <Heading className="font-display-lg-mobile text-headline-sm md:text-display-lg-mobile font-bold text-ink tracking-tight">
        {title}
      </Heading>
    </div>
  );
}
