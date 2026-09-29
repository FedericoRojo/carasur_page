import type { ReactNode } from "react";

interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
  /** El primer paso usa h1, el resto h2. */
  as?: "h1" | "h2";
  children?: ReactNode;
}

export function SectionHeader({ eyebrow, title, description, as: Heading = "h2", children }: SectionHeaderProps) {
  return (
    <div>
      <span className="font-label-caps text-label-caps text-on-surface-variant block mb-2 uppercase">
        {eyebrow}
      </span>
      <Heading className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-ink tracking-tight">
        {title}
      </Heading>
      {description && <p className="font-body-md text-on-surface-variant mt-2 max-w-2xl">{description}</p>}
      {children}
    </div>
  );
}
