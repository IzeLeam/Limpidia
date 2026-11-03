# Changelog

All notable changes to this template. Format based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), versions follow
[Semantic Versioning](https://semver.org/). Projects update by merging a tag
(see README, "Updating a project from the template").

For each release, note anything a project must do after merging: new env
variables, new migrations, renamed files.

## [Unreleased]

## [1.0.0] - 2026-11-03

First tagged release.

### Added

- Next.js 16 (App Router), PostgreSQL, Drizzle ORM, Docker Compose behind Traefik,
  one-shot migration service.
- Better Auth: email/password, optional Google and GitHub (shown only when
  configured), roles, route protection in `proxy.ts` plus per-page checks.
- Admin page: paginated users, role changes, deletion (cancels the user's
  Stripe subscriptions first).
- Stripe subscriptions (`pro` plan), dashboard, Pro page with upsell.
- Optional SMTP (OVH MX Plan compatible): email verification and password reset.
- Light / dark / system theme without flash.
- `site.config.ts`: project name, description, language and pricing in one file;
  per-page titles (`Page · Name`).
