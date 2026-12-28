"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@nexus/ui";

export interface StageItem {
  /** Id of the content block (in `children`) this visual belongs to. */
  id: string;
  label: string;
  visual: ReactNode;
}

interface StickyStageProps {
  items: StageItem[];
  /** Accessible name of the index navigation. */
  indexLabel: string;
  /** Content blocks, each with `id` matching an item and `data-stage-item`. */
  children: ReactNode;
}

/**
 * Sticky media with scrolling content (desktop only).
 *
 * The media column uses CSS `position: sticky`; the content column is in
 * normal document flow and its natural height provides the scroll distance.
 * The visual changes when a content block crosses the middle of the
 * viewport. Below the `lg` breakpoint the sticky column is not rendered
 * visually and each block shows its own visual instead.
 *
 * Without JavaScript the first visual stays in place and all content
 * remains readable.
 */
export function StickyStage({ items, indexLabel, children }: StickyStageProps) {
  const content = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const container = content.current;
    if (!container || !("IntersectionObserver" in window)) return;
    const blocks = Array.from(container.querySelectorAll<HTMLElement>("[data-stage-item]"));

    // A thin band at the middle of the viewport: the block crossing it is active.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const index = items.findIndex((item) => item.id === entry.target.id);
          if (index >= 0) setActive(index);
        }
      },
      { rootMargin: "-50% 0px -50% 0px", threshold: 0 },
    );
    blocks.forEach((block) => observer.observe(block));
    return () => observer.disconnect();
  }, [items]);

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-16 xl:gap-24">
      <div className="hidden lg:block">
        <div className="on-dark sticky top-28 h-[min(34rem,calc(100svh-9rem))] overflow-clip rounded-xl bg-primary">
          {items.map((item, index) => (
            <div
              key={item.id}
              data-stage-visual
              aria-hidden="true"
              className="absolute inset-0"
              // Later visuals wipe upward over earlier ones.
              style={{ clipPath: index <= active ? "inset(0)" : "inset(100% 0 0 0)" }}
            >
              {item.visual}
            </div>
          ))}
          <nav aria-label={indexLabel} className="absolute inset-x-0 bottom-0 bg-primary px-8 py-5">
            <ol className="flex gap-6">
              {items.map((item, index) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    aria-current={index === active ? "location" : undefined}
                    className={cn(
                      "inline-flex min-h-8 items-center gap-2 font-heading text-sm font-semibold underline-offset-4 hover:underline",
                      index === active ? "text-on-dark" : "text-on-dark-muted",
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "h-px transition-[width] duration-300",
                        index === active ? "w-6 bg-accent" : "w-3 bg-on-dark-muted",
                      )}
                    />
                    {item.label}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </div>
      </div>
      <div ref={content}>{children}</div>
    </div>
  );
}
