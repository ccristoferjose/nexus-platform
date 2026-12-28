/**
 * Analytics consent state, kept in localStorage. Analytics stays off until
 * the visitor explicitly accepts. No cookie is written by the site itself.
 */

export type ConsentState = "granted" | "denied" | "undecided";

const STORAGE_KEY = "nexus_analytics_consent";
const listeners = new Set<() => void>();

export function readConsent(): ConsentState {
  if (typeof window === "undefined") return "undecided";
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === "granted" || value === "denied" ? value : "undecided";
  } catch {
    return "undecided";
  }
}

export function writeConsent(state: Exclude<ConsentState, "undecided">): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, state);
  } catch {
    // Storage unavailable (private mode): the choice lasts for this page only.
    memoryFallback = state;
  }
  listeners.forEach((listener) => listener());
}

let memoryFallback: ConsentState | null = null;

export function getConsentSnapshot(): ConsentState {
  return memoryFallback ?? readConsent();
}

export function getServerConsentSnapshot(): ConsentState {
  return "undecided";
}

export function subscribeToConsent(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
