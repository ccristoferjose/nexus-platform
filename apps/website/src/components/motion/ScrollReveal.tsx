"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect } from "react";

const READY_CLASS = "motion-ready";
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const MAX_STAGGER = 5;

function reveal(element: Element, mode: "animated" | "instant") {
  if (!element.hasAttribute("data-revealed")) element.setAttribute("data-revealed", mode);
}

/** Position among revealed siblings, used to stagger a group. */
function setStaggerIndex(element: HTMLElement) {
  const group = element.parentElement;
  if (!group?.hasAttribute("data-reveal-group")) return;
  const index = Array.from(group.children).indexOf(element);
  element.style.setProperty("--reveal-index", String(Math.min(index, MAX_STAGGER)));
}

/**
 * Site-wide scroll entrances, declared in markup with data attributes:
 *
 *   data-reveal="fade"   the element fades in and rises
 *   data-reveal="mask"   the element's child rises from behind a mask
 *   data-reveal-group    on a parent: staggers its `data-reveal` children
 *
 * Progressive enhancement: content is visible by default. Hidden starting
 * states exist only under `html.motion-ready`, which is set here after the
 * observer has started, so a failure leaves everything visible. Nothing
 * runs when the visitor prefers reduced motion.
 */
export function ScrollReveal() {
  const pathname = usePathname();

  // Layout effect: starting states are applied before the browser paints.
  useLayoutEffect(() => {
    const root = document.documentElement;
    const preference = window.matchMedia(REDUCED_MOTION);
    let observer: IntersectionObserver | null = null;

    function showEverything() {
      observer?.disconnect();
      observer = null;
      root.classList.remove(READY_CLASS);
    }

    function start() {
      observer?.disconnect();
      if (preference.matches || !("IntersectionObserver" in window)) {
        showEverything();
        return;
      }
      try {
        const io = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (!entry.isIntersecting) continue;
              reveal(entry.target, "animated");
              io.unobserve(entry.target);
            }
          },
          { rootMargin: "0px 0px -10% 0px", threshold: 0.1 },
        );
        observer = io;

        const viewportHeight = window.innerHeight;
        for (const element of document.querySelectorAll<HTMLElement>("[data-reveal]")) {
          if (element.hasAttribute("data-revealed")) continue;
          // On screen or already scrolled past (reload mid-page): no animation.
          if (element.getBoundingClientRect().top < viewportHeight) {
            reveal(element, "instant");
          } else {
            setStaggerIndex(element);
            io.observe(element);
          }
        }
        root.classList.add(READY_CLASS);
      } catch {
        showEverything();
      }
    }

    // Keyboard focus must never land inside content that is still hidden.
    function revealFocused(event: FocusEvent) {
      if (!(event.target instanceof Element)) return;
      const hidden = event.target.closest("[data-reveal]:not([data-revealed])");
      if (hidden) reveal(hidden, "instant");
    }

    start();
    preference.addEventListener("change", start);
    document.addEventListener("focusin", revealFocused);

    return () => {
      observer?.disconnect();
      preference.removeEventListener("change", start);
      document.removeEventListener("focusin", revealFocused);
    };
  }, [pathname]);

  return null;
}
