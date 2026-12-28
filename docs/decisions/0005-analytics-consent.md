# 0005. Analytics loads only after consent

Status: accepted (December 2026)

## Context

The site uses GTM and GA4, which set cookies. The brief asks for privacy-conscious measurement.

## Decision

GTM is not loaded until the visitor accepts. Commercial events raised before the decision are held in memory and sent on acceptance or discarded on rejection. page_view is left to GA4 enhanced measurement as the single source. Only generate_lead is a key event.

## Consequences

No tracking without consent and no cookies before it. Traffic from visitors who ignore the banner is not measured, so totals are under-counted. A banner is shown on first visit when analytics is configured.

## Alternatives considered

Consent Mode advanced (GTM loads immediately and sends cookieless pings; more data, weaker privacy position). No banner (simplest; not privacy-conscious). Server-side lead event through the Measurement Protocol (more robust, adds a secret and complexity; revisit with a backend).
