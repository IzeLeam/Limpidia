# Changelog

All notable changes to this template. Format based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), versions follow
[Semantic Versioning](https://semver.org/). Projects update by merging a tag
(see README, "Updating a project from the template").

For each release, note anything a project must do after merging: new env
variables, new migrations, renamed files.

## [Unreleased]

### Added

- Dashboard: change password (signs out other sessions) and self-service account
  deletion (password or fresh session, typed confirmation; Stripe subscriptions
  are cancelled first). Plan row shows the renewal or end date.
- `lib/auth-errors.ts`: one place to word (or translate) Better Auth errors,
  including rate limiting (429). Used by every auth and billing form.
- Stripe Checkout: required billing address, VAT number collection, language from
  `siteConfig.lang`, optional `STRIPE_TAX_RATE_ID`.
- `activeSubscription()` returns the running subscription (with `periodEnd`).
- `/login?email=` pre-fills the email field; password hint on sign-up and reset.
- `app/error.tsx` and `app/not-found.tsx`.
- `db/app-schema.ts` for project tables, kept apart from the generated auth schema.
- `npm test` (`node --test lib/`, Node 22.18+ for TypeScript), first tests in
  `lib/auth.test.ts`.

### Fixed

- Upgrade buttons only show when both `STRIPE_SECRET_KEY` and
  `STRIPE_PRO_PRICE_ID` are set (`billingEnabled`).
- Emails are trimmed before sign-in, sign-up and password reset requests.
- Sign-up without a name uses the part of the email before `@`, not the full address.

### Security

- Docker network `internal` is now `internal: true`: the database and the migrate
  job have no outside access.

### Upgrade notes

- New optional env variable: `STRIPE_TAX_RATE_ID`.
- If your project defined tables in `db/schema.ts`, move them to `db/app-schema.ts`.
- Next.js 16.5: run `npm install`.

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
