import type { ReactNode } from "react";
import { Container, cn } from "@nexus/ui";

type Tone = "default" | "surface" | "dark" | "accent";

const tones: Record<Tone, string> = {
  default: "",
  surface: "bg-surface border-y border-border",
  dark: "on-dark bg-primary",
  accent: "bg-accent",
};

interface SectionProps {
  tone?: Tone;
  /** Id of the heading that labels this section. */
  labelledBy?: string;
  className?: string;
  children: ReactNode;
}

/** Vertical rhythm and background for a page section. */
export function Section({ tone = "default", labelledBy, className, children }: SectionProps) {
  return (
    <section aria-labelledby={labelledBy} className={cn("py-16 sm:py-20 lg:py-24", tones[tone])}>
      <Container className={className}>{children}</Container>
    </section>
  );
}

interface SectionHeadingProps {
  id?: string;
  eyebrow?: string;
  title: string;
  lead?: ReactNode;
  className?: string;
}

export function SectionHeading({ id, eyebrow, title, lead, className }: SectionHeadingProps) {
  return (
    <div className={cn("flex max-w-3xl flex-col gap-4", className)}>
      {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
      <h2 id={id} className="text-heading">
        {title}
      </h2>
      {lead ? <p className="text-lead text-muted [.on-dark_&]:text-on-dark-muted">{lead}</p> : null}
    </div>
  );
}
