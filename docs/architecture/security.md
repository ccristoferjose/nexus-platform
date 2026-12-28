# Security and privacy

## Implemented

- **Headers** (`next.config.ts`): Content-Security-Policy, HSTS, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`; `X-Powered-By` removed.
- **Lead endpoint** (`POST /api/leads`): same-origin check, 10 kB body cap, per-IP rate limit (5 per 10 minutes), Zod validation, honeypot field, minimum fill time, idempotency by submission id, `Cache-Control: no-store`, generic error codes. Delivery failures are logged without lead contents.
- **Email**: plain-text body, subject without user input, provider key read only on the server (`server-only` module).
- **Secrets**: only `NEXT_PUBLIC_*` values reach the browser; `.env*` files are git-ignored except `.env.example`.
- **External links**: `rel="noopener noreferrer"`.
- **Data minimisation**: the form asks for name, email, optional phone, client type, optional service and a message. It tells visitors not to send their NIT, financial or banking data. The service finder stores nothing.
- **Analytics**: off until consent; see the measurement plan for the personal-data rules.

## Known limitations

1. **Rate limiting is in memory.** On serverless hosting each instance has its own counters and they reset on cold start. Before launch add a durable limit, for example an AWS WAF rate-based rule on `/api/leads`.
2. **CSP allows `'unsafe-inline'` scripts.** Pages are static, so per-request nonces are unavailable. See decision 0004.
3. **No CAPTCHA.** Honeypot, timing and rate limit stop simple bots. If spam appears, add a challenge such as Cloudflare Turnstile behind the existing handler.
4. **The client IP comes from `X-Forwarded-For`**, which is trustworthy only behind the hosting platform's proxy.
5. **The privacy policy text is a draft** and needs approval (`business.approvals.privacyPolicy`).
