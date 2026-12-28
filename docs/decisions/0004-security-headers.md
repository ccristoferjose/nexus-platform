# 0004. Static pages with a non-nonce Content Security Policy

Status: accepted (December 2026)

## Context

A strict CSP needs a per-request nonce, which forces every page to render dynamically. The site's pages are otherwise fully static.

## Decision

Keep static rendering and ship a CSP that restricts sources to the site and Google Tag Manager or Analytics but allows 'unsafe-inline' for scripts and styles. eval stays blocked; Zod's eval probe is disabled (jitless).

## Consequences

Best performance and simplest hosting. The CSP does not stop an injected inline script; the site renders no user-provided HTML, which limits that risk. Tags added in GTM that load other domains will be blocked until the CSP is extended.

## Alternatives considered

Nonce-based CSP with dynamic rendering (stronger, slower, more expensive). Hash-based CSP (experimental support, brittle with third-party tags).
