# 0002. Content as typed, version-controlled data

Status: accepted (December 2026)

## Context

The site has eight services, three categories and a small amount of supporting copy. No CMS is a confirmed requirement.

## Decision

Content lives in TypeScript modules with explicit models and lookup functions. Service pages are generated from the data. Unconfirmed business facts are null and are not rendered.

## Consequences

Changes need a commit and a deploy, which also gives review and history. Moving to a CMS or the future API means reimplementing the lookup functions only. Non-technical editing is not possible yet.

## Alternatives considered

Headless CMS (unjustified cost and complexity today). MDX files (useful once the blog has real articles; the block-based article model can be replaced then).
