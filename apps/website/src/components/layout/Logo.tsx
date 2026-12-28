import Link from "next/link";
import { cn } from "@nexus/ui";
import { business } from "@/config/business";

/**
 * Typographic brand lockup. Replace with the approved logo asset
 * (public/brand) once NEXUS provides it.
 */
export function Logo({ onDark = false }: { onDark?: boolean }) {
  return (
    <Link
      href="/"
      className="inline-flex flex-col gap-1 leading-none"
    >
      <span
        className={cn(
          "font-heading text-[1.375rem] font-extrabold tracking-[0.2em]",
          onDark ? "text-on-dark" : "text-primary",
        )}
      >
        {business.shortName}
      </span>{" "}
      <span
        className={cn(
          "font-heading text-[0.6875rem] font-semibold uppercase tracking-[0.14em]",
          onDark ? "text-accent" : "text-secondary",
        )}
      >
        {business.descriptor}
      </span>
      <span className="sr-only">, ir al inicio</span>
    </Link>
  );
}
