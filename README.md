# SaaS starter

Blank SaaS base: Next.js 16 (App Router), PostgreSQL, Drizzle ORM, Better Auth
(email/password, Google, GitHub, roles), Stripe subscriptions. Runs with Docker
behind an existing Traefik.

## Pages

| Route        | Access                          |
| ------------ | ------------------------------- |
| `/`          | public                          |
| `/login`     | public (redirects if signed in) |
| `/forgot-password`, `/reset-password` | public, only when SMTP is configured |
| `/dashboard` | signed-in users                 |
| `/pro`       | signed-in users (upsell unless Pro) |
| `/admin`     | role `admin` (change roles, delete users, paginated) |

Access is enforced twice: `proxy.ts` redirects early (Next 16 name for
middleware), and each page re-checks with `requireSession()` in `lib/session.ts`.
To protect a new route, add it to `protectedRoutes` in `proxy.ts` and to the
matcher.

## Start a new project from this template

Clone with history and keep the template as `upstream`, so template updates can
be merged later:

```bash
git clone git@github.com:IzeLeam/saas.git my-saas && cd my-saas
git remote rename origin upstream
gh repo create IzeLeam/my-saas --private --source . --remote origin --push
```

Then:

1. Edit `site.config.ts` (name, description, `lang`, pricing). Keep project
   changes there and in your own pages/files: the less template code you edit,
   the fewer conflicts when updating.
2. `cp .env.example .env` and fill it in (see below) with a unique
   `COMPOSE_PROJECT_NAME`, the project's `APP_DOMAIN` and **fresh secrets**.
   Each project gets its own Stripe product/webhook, OAuth apps and mailbox.
3. Point the domain's DNS at the server. The external Traefik network must be
   named `traefik` (adjust labels/entrypoints/certresolver in `docker-compose.yml`).
4. `docker compose up -d --build`

The `migrate` service applies SQL migrations from `drizzle/` before the app starts.

### Updating a project from the template

Merge a released version (tag), not `main`:

```bash
git fetch upstream --tags
git merge v1.1.0        # see CHANGELOG.md for what changed
```

Then check the changelog for new env variables or migrations, and rebuild.

### Releasing a template version (in this repo)

1. Move the `Unreleased` entries of `CHANGELOG.md` under a new version heading
   ([Semantic Versioning](https://semver.org): major = breaking change for
   projects, minor = feature, patch = fix).
2. Commit, then `git tag -a vX.Y.Z -m "vX.Y.Z" && git push origin main --tags`.

## Local development (without Docker for the app)

Requires Node 22+. Start a throwaway Postgres:

```bash
docker run -d --name saas-db -e POSTGRES_USER=app -e POSTGRES_PASSWORD=app \
  -e POSTGRES_DB=app -p 5432:5432 postgres:17-alpine
```

Then add to `.env` (harmless in production: `docker-compose.yml` overrides both):

```bash
DATABASE_URL=postgres://app:app@localhost:5432/app
BETTER_AUTH_URL=http://localhost:3000
```

and run `npm install && npm run db:migrate && npm run dev`. Next.js loads `.env`
automatically; for drizzle-kit, export the variables in your shell first
(`set -a; . ./.env; set +a`).

## Environment variables (`.env`)

| Variable | Purpose |
| --- | --- |
| `COMPOSE_PROJECT_NAME` | Unique per project: prefixes containers, volume, network and Traefik router |
| `APP_DOMAIN` | Public host, also used as `BETTER_AUTH_URL` (`https://APP_DOMAIN`) |
| `POSTGRES_PASSWORD` | `openssl rand -hex 16` |
| `BETTER_AUTH_SECRET` | `openssl rand -base64 32` |
| `GOOGLE_CLIENT_ID/SECRET`, `GITHUB_CLIENT_ID/SECRET` | Optional: a provider is enabled only when both are set |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` | Optional: enables email verification and password reset (see below) |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRO_PRICE_ID` | Optional until you use billing (billing buttons show "not configured" until the key and the price are set) |
| `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Optional: Cloudflare Turnstile bot check on the login, sign-up and password-reset forms |
| `STRIPE_TAX_RATE_ID` | Optional: tax rate (`txr_...`) added on top of the price at checkout |

`DATABASE_URL` is built in `docker-compose.yml`. After editing `.env`:
`docker compose up -d --force-recreate app`.

## Email (verification and password reset)

Enabled only when `SMTP_HOST`, `SMTP_USER` and `SMTP_PASS` are set. Then:

- sign-up sends a 6-digit verification code, and email/password users can't sign
  in until they enter it (signing in unverified sends a new code);
- `/forgot-password` emails a reset link (valid 1 hour); resetting signs out
  every other session.

Without SMTP, accounts work unverified and the password pages return 404.

With an OVH MX Plan, create a dedicated mailbox (e.g. `no-reply@yourdomain`), then:

```bash
SMTP_HOST=ssl0.ovh.net
SMTP_PORT=465            # or 587 (STARTTLS)
SMTP_USER=no-reply@yourdomain
SMTP_PASS=...
MAIL_FROM="Your SaaS <no-reply@yourdomain>"   # must be SMTP_USER or an alias
```

For deliverability, the domain needs SPF (`v=spf1 include:mx.ovh.com ~all`),
DKIM (enable it in the OVH manager, Emails tab) and a DMARC record. OVH caps
sending per mailbox, which is fine for transactional email; for volume, point
the same variables at a dedicated provider (Brevo, Postmark, SES...).

Email verification: after sign-up, a 6-digit code is emailed and typed on the
login page (Better Auth `emailOTP` plugin; 10 minutes, 3 tries, then resend).
Signing in is refused until the email is verified. Accounts never verified are
deleted 7 days after sign-up by the `cleanup` service in `docker-compose.yml`
(sessions and OAuth links cascade; give your own tables `onDelete: "cascade"`).
Stripe customers are only created at first checkout, so nothing is left there.

**Turning SMTP on for an existing install**: users created before are unverified,
so they would have to verify on their next sign-in, and the cleanup would delete
them after 7 days. Mark them verified first:

```bash
docker compose exec db psql -U app -d app -c "UPDATE \"user\" SET email_verified = true;"
```

Templates live in `lib/mail.ts` (app name from `site.config.ts`).

## Sign-in flow

`/login` handles sign-in and sign-up on one page: OAuth buttons, then the email.
`POST /api/auth/identify` (`lib/identify.ts`) answers `password` or `sign-up`,
which reveals whether an email has an account (the trade-off Google or Microsoft
make), so it is rate limited to 5 requests per minute per IP. Turnstile keys add a
bot check for attacks spread over many IPs.

Passwords: 12 characters minimum and a zxcvbn-ts score of 3+, checked on the
server for every endpoint that sets one (`lib/password.ts`, hook in `lib/auth.ts`).
To add sign-up fields (address, company…), declare them in `user.additionalFields`
(`lib/auth.ts`), run `npm run auth:schema` and `db:generate`, and add the inputs
to the sign-up step of `components/login-form.tsx`.

## OAuth and Stripe setup

- Google redirect URI: `https://APP_DOMAIN/api/auth/callback/google`
- GitHub callback URL: `https://APP_DOMAIN/api/auth/callback/github`
- Stripe webhook endpoint: `https://APP_DOMAIN/api/auth/stripe/webhook`
  (events: `checkout.session.completed`, `customer.subscription.*`)
- Stripe price ID: the recurring price of the plan named `pro` in `lib/auth.ts`.
- Deleting a user (from `/admin` or any Better Auth API) first cancels their
  Stripe subscriptions; if Stripe fails, the deletion is aborted
  (`databaseHooks` in `lib/auth.ts`). Users can also delete their own account
  from the dashboard.
- Checkout asks for a billing address and lets businesses enter a VAT number.

## First admin

Sign up first (every new user gets role `user`), then:

```bash
docker compose exec db psql -U app -d app -c "UPDATE \"user\" SET role='admin' WHERE email='you@example.com';"
```

Sign in again, then manage other roles from `/admin`.

## Database changes

Better Auth's tables live in `db/schema.ts`, which `npm run auth:schema`
regenerates: put your own tables in `db/app-schema.ts`. Generate a migration with a local Node install:

```bash
DATABASE_URL=postgres://x:x@localhost/x npm run db:generate
```

then rebuild: `docker compose up -d --build`. If you enable or change Better
Auth plugins, refresh the auth tables with `npm run auth:schema` (Node 22+), then
generate a migration as above.

## Layout

- `site.config.ts` project identity and pricing (the file each project edits)
- `app/` pages and the auth API route (`app/api/auth/[...all]`)
- `lib/auth.ts` server auth config, `lib/auth-client.ts` browser client
- `lib/mail.ts` SMTP transport and email templates
- `db/` Drizzle client and schema, `drizzle/` SQL migrations
- `proxy.ts` route protection
