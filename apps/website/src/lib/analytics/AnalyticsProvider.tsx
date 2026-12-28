"use client";

import Link from "next/link";
import Script from "next/script";
import { useEffect, useSyncExternalStore } from "react";
import { Button } from "@nexus/ui";
import { WHATSAPP_URL_PREFIX } from "@/lib/whatsapp";
import { analyticsConfig } from "./config";
import {
  getConsentSnapshot,
  getServerConsentSnapshot,
  subscribeToConsent,
  writeConsent,
} from "./consent";
import type { AnalyticsEventParams } from "./events";
import { discardPendingEvents, flushPendingEvents, gtag, track } from "./tracking";

export function useAnalyticsConsent() {
  return useSyncExternalStore(subscribeToConsent, getConsentSnapshot, getServerConsentSnapshot);
}

/** Consent default and GA4 configuration are sent once per page load. */
let initialised = false;

/**
 * One delegated listener for every WhatsApp link, keyed on the URL prefix
 * produced by `buildWhatsAppUrl`. It measures contact intent only. The
 * destination URL (which carries the phone number) is never sent.
 */
function useWhatsAppClickTracking(): void {
  useEffect(() => {
    if (!analyticsConfig.enabled) return;

    function handleClick(event: MouseEvent) {
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>(`a[href^="${WHATSAPP_URL_PREFIX}"]`);
      if (!link) return;
      track("whatsapp_click", {
        placement: link.dataset.placement,
        service_category: link.dataset.serviceCategory,
        service_type: link.dataset.serviceType,
      } as AnalyticsEventParams<"whatsapp_click">);
    }

    // `auxclick` covers middle-click (open in a new tab).
    document.addEventListener("click", handleClick);
    document.addEventListener("auxclick", handleClick);
    return () => {
      document.removeEventListener("click", handleClick);
      document.removeEventListener("auxclick", handleClick);
    };
  }, []);
}

/**
 * Loads Google Analytics (directly or through Google Tag Manager) only when
 * an id is configured and the visitor has accepted analytics, and shows the consent banner until the
 * visitor decides.
 */
export function AnalyticsProvider() {
  const consent = useAnalyticsConsent();
  useWhatsAppClickTracking();

  useEffect(() => {
    if (!analyticsConfig.enabled) return;
    if (consent === "granted") {
      if (initialised) {
        gtag("consent", "update", { analytics_storage: "granted" });
      } else {
        initialised = true;
        gtag("consent", "default", {
          analytics_storage: "granted",
          ad_storage: "denied",
          ad_user_data: "denied",
          ad_personalization: "denied",
        });
        if (analyticsConfig.gaId) {
          gtag("js", new Date());
          gtag("config", analyticsConfig.gaId);
        }
      }
      flushPendingEvents();
    } else if (consent === "denied") {
      discardPendingEvents();
      if (window.dataLayer) gtag("consent", "update", { analytics_storage: "denied" });
    }
  }, [consent]);

  if (!analyticsConfig.enabled) return null;

  return (
    <>
      {consent === "granted" && analyticsConfig.gtmId ? (
        <Script id="gtm-loader" strategy="afterInteractive">
          {`window.dataLayer=window.dataLayer||[];window.dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtm.js?id=${analyticsConfig.gtmId}';document.head.appendChild(s);`}
        </Script>
      ) : null}
      {consent === "granted" && analyticsConfig.gaId ? (
        <Script
          id="ga4-loader"
          strategy="afterInteractive"
          src={`https://www.googletagmanager.com/gtag/js?id=${analyticsConfig.gaId}`}
        />
      ) : null}
      {consent === "undecided" ? <ConsentBanner /> : null}
    </>
  );
}

function ConsentBanner() {
  return (
    <section
      aria-label="Preferencias de analítica"
      className="on-dark fixed inset-x-0 bottom-0 z-40 border-t border-primary-soft bg-primary text-on-dark"
    >
      <div className="mx-auto flex w-full max-w-page flex-col gap-4 px-5 py-4 sm:px-8 md:flex-row md:items-center md:justify-between">
        <p className="max-w-3xl text-sm text-on-dark-muted">
          Usamos analítica para entender qué contenidos son útiles y mejorar el sitio. No
          recopilamos datos personales con este fin. Consulte la{" "}
          <Link href="/privacidad" className="text-on-dark underline underline-offset-4">
            política de privacidad
          </Link>
          .
        </p>
        <div className="flex shrink-0 gap-3">
          <Button variant="on-dark" onClick={() => writeConsent("denied")}>
            Rechazar
          </Button>
          <Button variant="on-dark-solid" onClick={() => writeConsent("granted")}>
            Aceptar
          </Button>
        </div>
      </div>
    </section>
  );
}

/** Lets visitors change their analytics choice from the privacy page. */
export function ConsentPreferences() {
  const consent = useAnalyticsConsent();
  if (!analyticsConfig.enabled) {
    return <p>Actualmente este sitio no tiene activa ninguna herramienta de analítica.</p>;
  }
  const label =
    consent === "granted" ? "aceptada" : consent === "denied" ? "rechazada" : "sin definir";
  return (
    <div className="flex flex-col gap-3">
      <p>
        Su preferencia actual: <strong>{label}</strong>.
      </p>
      <div className="flex flex-wrap gap-3">
        <Button variant="secondary" onClick={() => writeConsent("granted")}>
          Aceptar analítica
        </Button>
        <Button variant="secondary" onClick={() => writeConsent("denied")}>
          Rechazar analítica
        </Button>
      </div>
    </div>
  );
}
