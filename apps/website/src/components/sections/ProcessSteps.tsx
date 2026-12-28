import { cn } from "@nexus/ui";
import type { ProcessStep } from "@/content/types";

interface ProcessStepsProps {
  steps: ProcessStep[];
  /** `row` lays steps side by side on wide screens. */
  layout?: "row" | "column";
  /** Heading level of each step title. */
  headingLevel?: "h3" | "h4";
  /** Stagger the steps in on scroll. */
  reveal?: boolean;
}

export function ProcessSteps({ steps, layout = "column", headingLevel: Heading = "h3", reveal = false }: ProcessStepsProps) {
  return (
    <ol
      data-reveal-group={reveal ? "" : undefined}
      className={cn(
        "grid",
        layout === "row" ? "gap-4 sm:grid-cols-2 lg:grid-cols-4" : "max-w-prose gap-8",
      )}
    >
      {steps.map((step, index) => (
        <li key={step.title} data-reveal={reveal ? "fade" : undefined} className={cn(
            "flex",
            layout === "row"
              ? "flex-col gap-8 rounded-lg border border-border bg-surface p-6"
              : "gap-4 border-t-2 border-secondary pt-4",
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              "font-heading font-extrabold leading-none text-secondary",
              layout === "row" ? "text-5xl tracking-tight" : "text-2xl",
            )}
          >
            {String(index + 1).padStart(2, "0")}
          </span>
          <div className="flex flex-col gap-1.5">
            <Heading className="font-heading text-[1.0625rem] font-semibold leading-snug">
              <span className="sr-only">Paso {index + 1}: </span>
              {step.title}
            </Heading>
            <p className="text-muted">{step.description}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
