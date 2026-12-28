import { analyticsConfig } from "./config";
import { getConsentSnapshot } from "./consent";
import {
  buildEvent,
  type AnalyticsEventName,
  type AnalyticsEventParams,
  type AnalyticsEventPayload,
} from "./events";

/**
 * The only place that writes commercial events to the GTM dataLayer.
 * Components call `track()`; they never touch `window.dataLayer`.
 */

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

const MAX_PENDING_EVENTS = 20;
const DUPLICATE_WINDOW_MS = 1000;

/** Events raised before the visitor decides on consent. Never persisted. */
let pending: AnalyticsEventPayload[] = [];
const recentKeys = new Map<string, number>();
const sentLeadReferences = new Set<string>();

/** gtag commands must be pushed as an `arguments` object. */
export const gtag: (...args: unknown[]) => void = function () {
  window.dataLayer = window.dataLayer ?? [];
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer.push(arguments);
};

function push(payload: AnalyticsEventPayload): void {
  if (analyticsConfig.mode === "ga4") {
    // Direct GA4: send the event with its parameters.
    const { event, ...params } = payload;
    gtag("event", event, params);
    return;
  }
  // GTM: tags in the container read the event from the dataLayer.
  window.dataLayer = window.dataLayer ?? [];
  window.dataLayer.push(payload);
}

/** Drops an identical event repeated within a short window (double mounts, double clicks). */
function isDuplicate(payload: AnalyticsEventPayload): boolean {
  if (payload.event === "generate_lead" && payload.lead_reference) {
    if (sentLeadReferences.has(payload.lead_reference)) return true;
    sentLeadReferences.add(payload.lead_reference);
    return false;
  }
  const key = JSON.stringify(payload);
  const now = Date.now();
  const last = recentKeys.get(key);
  recentKeys.set(key, now);
  return last !== undefined && now - last < DUPLICATE_WINDOW_MS;
}

export function track<N extends AnalyticsEventName>(
  name: N,
  params: AnalyticsEventParams<N>,
): void {
  if (!analyticsConfig.enabled || typeof window === "undefined") return;

  const consent = getConsentSnapshot();
  if (consent === "denied") return;

  const payload = buildEvent(name, params, window.location.pathname);
  if (!payload) {
    if (process.env.NODE_ENV !== "production") {
      console.warn(`[analytics] Dropped invalid "${name}" event`, params);
    }
    return;
  }
  if (isDuplicate(payload)) return;

  if (consent === "granted") {
    push(payload);
  } else if (pending.length < MAX_PENDING_EVENTS) {
    pending.push(payload);
  }
}

/** Sends events held while consent was undecided. Call after consent is granted. */
export function flushPendingEvents(): void {
  if (typeof window === "undefined") return;
  const events = pending;
  pending = [];
  events.forEach(push);
}

/** Discards held events. Call when consent is denied. */
export function discardPendingEvents(): void {
  pending = [];
}
