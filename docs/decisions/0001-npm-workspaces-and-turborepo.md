# 0001. Monorepo with npm workspaces and Turborepo

Status: accepted (December 2026)

## Context

The platform will hold several independently deployable apps sharing brand and tooling. The original brief proposed pnpm; the project owner asked for npm.

## Decision

npm workspaces (declared in the root package.json, lockfile committed, version pinned through packageManager) with Turborepo as the task runner. Only apps/website and four packages exist; future apps are added when they are built.

## Consequences

No extra package manager to install; CI and Amplify use npm ci. npm hoists dependencies, so a package can import something it does not declare; lint and review must catch that. Internal packages are referenced with the * range.

## Alternatives considered

pnpm (stricter isolation, rejected by request). A single-package repository (cheaper now, costly to split later).
