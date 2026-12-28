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
  /** Animate in on scroll (see components/motion/ScrollReveal). */
  reveal?: boolean;
  /** `title` for the larger editorial size. */
  size?: "heading" | "title";
}

export function SectionHeading({ id, eyebrow, title, lead, className, reveal = false, size = "heading" }: SectionHeadingProps) {
  return (
    <div className={cn("flex max-w-3xl flex-col gap-4", className)}>
      {eyebrow ? (
        <p data-reveal={reveal ? "fade" : undefined} className="eyebrow">
          {eyebrow}
        </p>
      ) : null}
      <div data-reveal={reveal ? "mask" : undefined}>
        <h2 id={id} className={size === "title" ? "text-title" : "text-heading"}>
          {title}
        </h2>
      </div>
      {lead ? (
        <p
          data-reveal={reveal ? "fade" : undefined}
          className="text-lead text-muted [.on-dark_&]:text-on-dark-muted"
        >
          {lead}
        </p>
      ) : null}
    </div>
  );
}
