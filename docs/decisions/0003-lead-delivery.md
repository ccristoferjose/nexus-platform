# 0003. Lead delivery through a replaceable submitter, email first

Status: accepted (December 2026)

## Context

The site must generate leads now, without a backend or database, and must not report success unless the inquiry was delivered.

## Decision

A route handler validates and protects the request, then calls a LeadSubmitter interface. The first implementation sends a plain-text email through the Resend HTTP API using fetch, with no SDK. When the three email variables are not set, the contact page shows a notice instead of the form and the endpoint answers 503.

## Consequences

No new dependency. Leads exist only in the inbox: there is no storage, so a provider outage means the visitor sees an error and must retry. Switching to Amazon SES, a CRM or the platform API means writing another submitter.

## Alternatives considered

Amazon SES (fits AWS hosting but needs the AWS SDK or request signing and IAM setup; a good follow-up). Storing leads in a database (out of scope). A form SaaS (third-party data handling, less control).
