const dateFormatter = new Intl.DateTimeFormat("es-GT", { dateStyle: "long", timeZone: "UTC" });

/** Formats an ISO date (YYYY-MM-DD) for display in Spanish. */
export function formatDate(isoDate: string): string {
  return dateFormatter.format(new Date(isoDate));
}
