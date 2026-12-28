import { cn } from "@nexus/ui";
import type { ProcessStep } from "@/content/types";

interface ProcessStepsProps {
  steps: ProcessStep[];
  /** `row` lays steps side by side on wide screens. */
  layout?: "row" | "column";
  /** Heading level of each step title. */
  headingLevel?: "h3" | "h4";
}

export function ProcessSteps({ steps, layout = "column", headingLevel: Heading = "h3" }: ProcessStepsProps) {
  return (
    <ol
      className={cn(
        "grid gap-x-8 gap-y-8",
        layout === "row" ? "sm:grid-cols-2 lg:grid-cols-4" : "max-w-prose",
      )}
    >
      {steps.map((step, index) => (
        <li key={step.title} className="flex gap-4 border-t-2 border-secondary pt-4">
          <span aria-hidden="true" className="font-heading text-2xl font-bold leading-none text-secondary">
            {String(index + 1).padStart(2, "0")}
          </span>
          <div className="flex flex-col gap-1.5">
            <Heading className="font-heading text-[1.0625rem] font-semibold leading-snug">
              <span className="sr-only">Paso {index + 1}: </span>
              {step.title}
            </Heading>
            <p className="text-muted [.on-dark_&]:text-on-dark-muted">{step.description}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
