"use client";

import Image from "next/image";
import { useRef, useState, useSyncExternalStore } from "react";
import { cn } from "@nexus/ui";

interface HeroMediaProps {
  poster: string;
  video: string;
}

const MOTION_QUERY = "(prefers-reduced-motion: no-preference)";

function subscribe(onChange: () => void) {
  const media = window.matchMedia(MOTION_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

/** Motion allowed and the visitor has not asked to save data. */
function videoAllowed() {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return window.matchMedia(MOTION_QUERY).matches && !connection?.saveData;
}

/**
 * Hero media: a still image that is always present, and a silent looping
 * video layered over it as an enhancement.
 *
 * The video is only requested in the browser, when motion is allowed and
 * data saving is off. Without JavaScript, with reduced motion or if the
 * video fails, the still remains. A pause control is provided because the
 * video plays on its own.
 */
export function HeroMedia({ poster, video }: HeroMediaProps) {
  const allowed = useSyncExternalStore(subscribe, videoAllowed, () => false);
  const element = useRef<HTMLVideoElement>(null);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);

  function toggle() {
    const current = element.current;
    if (!current) return;
    if (current.paused) {
      void current.play().catch(() => undefined);
      setPaused(false);
    } else {
      current.pause();
      setPaused(true);
    }
  }

  return (
    <>
      <div data-parallax className="absolute inset-x-0 -top-[10%] h-[110%]">
        <Image
          src={poster}
          alt=""
          fill
          priority
          sizes="(min-width: 80rem) 72rem, 100vw"
          className="object-cover"
        />
        {allowed ? (
          <video
            ref={element}
            src={video}
            muted
            loop
            autoPlay
            playsInline
            preload="auto"
            aria-hidden="true"
            tabIndex={-1}
            onPlaying={() => setVisible(true)}
            className={cn(
              "absolute inset-0 size-full object-cover transition-opacity duration-500",
              visible ? "opacity-100" : "opacity-0",
            )}
          />
        ) : null}
      </div>
      {allowed && visible ? (
        <button
          type="button"
          onClick={toggle}
          aria-pressed={paused}
          className="on-dark absolute right-4 bottom-4 inline-flex size-11 items-center justify-center rounded-full bg-primary text-on-dark transition-colors hover:bg-secondary sm:right-5 sm:bottom-5"
        >
          <span className="sr-only">Pausar el video</span>
          <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="currentColor">
            {paused ? <path d="M4 2.5v11l9-5.5z" /> : <path d="M3.5 2.5h3v11h-3zM9.5 2.5h3v11h-3z" />}
          </svg>
        </button>
      ) : null}
    </>
  );
}
