# admin

A strictly typesafe admin API and dashboard for a portfolio site.

It gives you one place to edit your profile, site links, design toggles and
projects, plus public read endpoints that the static site in `apps/web` consumes
when it is prerendered.

- **API** — [Hono](https://hono.dev) + [Zod 4](https://zod.dev), end-to-end typed
  into the browser with `hc<AppType>`.
- **Dashboard** — Svelte 5 (runes) + Vite 8 + Tailwind CSS 4.
- **Data** — SQLite + Drizzle ORM (`better-sqlite3`).
- **Auth** — scrypt password hashing and opaque, httpOnly session cookies.
- **One-time setup** — the first run creates the admin account and initial site
  settings from a setup page, guarded by a one-time token.

## Requirements

- Node.js 22 or newer
- pnpm 12 or newer

## Quick start

Run from the repository root:

```bash
pnpm install
cp apps/admin/.env.example apps/admin/.env

# Optional: set a fixed one-time setup token (16+ characters).
# If you skip this, the server generates one and prints it to the log.
# echo 'SETUP_TOKEN=replace-with-a-long-random-token' >> apps/admin/.env

pnpm dev:admin
```

- Dashboard: <http://localhost:5174>
- API: <http://localhost:3000/api>
- Health: <http://localhost:3000/api/health>

On the first visit you are sent to the setup page. Use the token printed by the
API process (or `SETUP_TOKEN`) to create the admin account and initial portfolio
settings. Setup is permanently disabled once a user exists.

The SQLite database is created automatically at `apps/admin/data/portfolio.db`,
and the included migrations are applied on startup.

To run the admin alongside the public site, use `pnpm dev` from the repository
root. The web app then reads live content from this API.

## Production

Run from the repository root:

```bash
pnpm --filter admin build
NODE_ENV=production pnpm --filter admin start
```

`pnpm --filter admin build` writes the dashboard to `dist/admin` and the bundled
server to `dist/server/index.js`. The server serves both the API and the built
dashboard on `PORT` (default `3000`).

Include the generated `drizzle/` migrations and your installed production
dependencies when deploying; the server applies pending migrations at startup
and loads `better-sqlite3` from `node_modules`.

In production, session cookies are `Secure` by default. Set `COOKIE_SECURE=false`
only when testing over plain HTTP. If you deploy behind a reverse proxy, set
`TRUST_PROXY=true` so rate limiting can read `X-Forwarded-For`.

## Environment variables

| Variable            | Default               | Description                                                  |
| ------------------- | --------------------- | ------------------------------------------------------------ |
| `NODE_ENV`          | `development`         | `development`, `test`, or `production`.                      |
| `PORT`              | `3000`                | HTTP port.                                                   |
| `DATABASE_PATH`     | `./data/portfolio.db` | SQLite file. Parent directories are created automatically.   |
| `APP_ORIGINS`       | _(empty)_             | Comma-separated extra trusted origins for mutating requests. |
| `SETUP_TOKEN`       | _(generated)_         | Optional fixed setup token. Must be at least 16 characters.  |
| `SESSION_TTL_HOURS` | `168`                 | Session lifetime in hours (1–720).                           |
| `COOKIE_SECURE`     | production: `true`    | Force the session cookie's `Secure` flag.                    |
| `TRUST_PROXY`       | `false`               | Trust `X-Forwarded-For` when rate limiting.                  |
| `MIGRATIONS_DIR`    | `./drizzle`           | Drizzle migrations directory.                                |
| `ADMIN_DIST_DIR`    | `./dist/admin`        | Built dashboard directory served in production.              |

Paths are resolved from the process working directory. `pnpm --filter admin …`
runs in `apps/admin`, so the defaults above work as-is; otherwise set the paths
explicitly.

## Scripts

From the repository root, prefix these with `pnpm --filter admin`, or run
`pnpm dev:admin` for the combined dev server.

| Script             | What it does                                                     |
| ------------------ | ---------------------------------------------------------------- |
| `pnpm dev`         | Runs the API (`tsx watch`) and Vite dev server together.         |
| `pnpm dev:server`  | API only, on port `3000`.                                        |
| `pnpm dev:admin`   | Vite only, on port `5174`, proxying `/api` to port `3000`.       |
| `pnpm build`       | Builds the dashboard and the server.                             |
| `pnpm start`       | Runs the production server from `dist/server/index.js`.          |
| `pnpm check`       | Type-checks the server and Svelte dashboard.                     |
| `pnpm test`        | Runs the Vitest API integration suite.                           |
| `pnpm db:generate` | Generates a migration from changes to `src/server/db/schema.ts`. |
| `pnpm db:migrate`  | Applies pending migrations manually.                             |
| `pnpm db:studio`   | Opens Drizzle Studio against the local database.                 |

## API

All routes are under `/api`. Private routes use the session cookie set by
`POST /api/auth/login` (or by a successful setup).

Error responses always look like this:

```json
{
	"error": {
		"code": "VALIDATION_ERROR",
		"message": "Invalid request body.",
		"issues": [{ "path": "email", "message": "Invalid email address" }]
	}
}
```

`issues` is present for validation errors.

### Setup

| Method | Path                | Auth   | Description                                       |
| ------ | ------------------- | ------ | ------------------------------------------------- |
| `GET`  | `/api/setup/status` | Public | `{ initialized, setupRequired }`.                 |
| `POST` | `/api/setup`        | Token  | Creates the first user and default site settings. |

Setup is only available while no user exists. `POST /api/setup` returns `201` and
signs the new admin in.

```json
{
	"setupToken": "…",
	"adminName": "Earl Tacogdoy",
	"email": "hello@example.com",
	"password": "at-least-10-characters",
	"siteName": "Earl Tacogdoy",
	"role": "Software Engineer",
	"description": "A developer focused on thoughtful websites.",
	"location": "Remote / Worldwide",
	"siteUrl": "https://example.com"
}
```

### Authentication

| Method  | Path                 | Auth   | Description                                                 |
| ------- | -------------------- | ------ | ----------------------------------------------------------- |
| `POST`  | `/api/auth/login`    | Public | `{ email, password }` → `{ user }`, sets the cookie.        |
| `POST`  | `/api/auth/logout`   | Public | Deletes the current session and clears the cookie.          |
| `GET`   | `/api/auth/me`       | Cookie | Returns the current `{ user }`.                             |
| `PATCH` | `/api/auth/password` | Cookie | `{ currentPassword, newPassword }`. Revokes other sessions. |

Login and setup are rate limited per IP.

### Settings

| Method  | Path            | Auth   | Description                          |
| ------- | --------------- | ------ | ------------------------------------ |
| `GET`   | `/api/settings` | Cookie | Returns the singleton site settings. |
| `PATCH` | `/api/settings` | Cookie | Partial update; see fields below.    |

```json
{
	"name": "Earl Tacogdoy",
	"role": "Software Engineer",
	"description": "A developer focused on thoughtful websites.",
	"email": "hello@example.com",
	"location": "Remote / Worldwide",
	"availability": "Open for select projects",
	"siteUrl": "https://example.com",
	"socials": [{ "label": "GitHub", "url": "https://github.com/earl" }],
	"design": {
		"showHero": true,
		"showMarquee": true,
		"showProjects": true,
		"showAbout": true,
		"showBusinessCard": true,
		"showContact": true,
		"showSocialLinks": true,
		"showAvailability": true
	}
}
```

### Projects

| Method   | Path                | Auth   | Description                           |
| -------- | ------------------- | ------ | ------------------------------------- |
| `GET`    | `/api/projects`     | Cookie | All projects, ordered by `sortOrder`. |
| `POST`   | `/api/projects`     | Cookie | Create a project.                     |
| `GET`    | `/api/projects/:id` | Cookie | One project.                          |
| `PATCH`  | `/api/projects/:id` | Cookie | Partial update.                       |
| `DELETE` | `/api/projects/:id` | Cookie | Delete a project.                     |

A project payload:

```json
{
	"slug": "monolith",
	"title": "Monolith",
	"year": "2026",
	"category": "Identity / Web",
	"summary": "A monolithic identity and digital home for an architecture practice.",
	"role": "Design & Development",
	"client": "Monolith Studio",
	"duration": "6 weeks",
	"services": ["Brand system", "Web development"],
	"pattern": "stack",
	"body": ["First paragraph.", "Second paragraph."],
	"url": "https://example.com/work/monolith",
	"repository": "",
	"published": true,
	"featured": true,
	"sortOrder": 1
}
```

`slug` must be lowercase letters, numbers and single hyphens. `pattern` is one of
`orbit`, `grid`, `wave`, `type`, `stack`, or `dots`. `body` is an array of
paragraphs. `sortOrder` is optional on create; omitted values get the next
position.

The returned `index` field is a zero-padded display position (`"01"`, `"02"`)
derived from the current sort order.

### Public read endpoints

These require no authentication and send `Access-Control-Allow-Origin: *` so a
static site on another origin can fetch them. Responses are cacheable for 30
seconds.

| Method | Path                         | Description                                                        |
| ------ | ---------------------------- | ------------------------------------------------------------------ |
| `GET`  | `/api/public/site`           | `{ initialized, settings, projects }` — everything the site needs. |
| `GET`  | `/api/public/settings`       | Site settings only.                                                |
| `GET`  | `/api/public/projects`       | Published projects.                                                |
| `GET`  | `/api/public/projects/:slug` | One published project by slug, else `404`.                         |

`/api/public/projects` accepts:

- `?featured=true` — only featured projects (or `false`).
- `?limit=3` — maximum number of results (1–100).

Only projects with `published: true` are exposed.

### Health

```http
GET /api/health
```

```json
{ "ok": true, "service": "admin", "version": "0.1.0", "initialized": true }
```

## Connecting the web app

The public site in `apps/web` consumes this API automatically:

- `@portfolio/content` defines the shared `SettingsDto`, `ProjectDto` and
  `PublicSitePayload` types plus `fetchPublicSite()`.
- The web app reads `PUBLIC_API_URL` at build time and calls
  `GET /api/public/site` once during prerendering.
- The admin's design toggles control which sections the site renders, and
  `siteUrl` drives canonical links, Open Graph tags, `robots.txt` and
  `sitemap.xml`.

To prerender the site from a deployed admin:

```bash
PUBLIC_API_URL=https://admin.example.com pnpm build
```

`GET /api/public/site` returns `initialized` alongside `settings` and
`projects`. When `initialized` is `false` (setup has not been completed), the
web app keeps its bundled fallback content so the build still succeeds.

## Security notes

- Passwords are hashed with Node's built-in `crypto.scrypt` (N=2^17, r=8, p=1)
  and a random salt. Hashes are compared in constant time.
- Sessions use a 256-bit random token. Only the SHA-256 hash of the token is
  stored in SQLite, and the cookie is `httpOnly`, `SameSite=Lax`, and `Secure`
  in production.
- Changing a password revokes every other session for that user.
- Mutating `/api` requests are rejected when an `Origin` header is present and
  does not match the request host or an entry in `APP_ORIGINS`.
- Login, setup and setup-token attempts are rate limited in memory. Run a shared
  limiter in front of the app if you deploy multiple processes.
- Responses include a strict Content Security Policy, `X-Frame-Options: DENY`,
  and related hardening headers.
- The one-time setup token is stored only until setup completes and is never
  exposed by the API.

## Project structure

```
apps/admin/
  src/
    server/
      app.ts                 Hono app, middleware and static dashboard serving
      index.ts               Server entry point, migrations, setup banner, shutdown
      env.ts                 Environment parsing
      auth/                  Password hashing, sessions, cookies, middleware
      db/                    Drizzle schema, client, migrations
      lib/                   Errors, validation, rate limiting, request helpers
      routes/                setup, auth, settings, projects, public
      schemas/               Zod request schemas
    shared/                  Re-exports shared types and constants
    admin/                   Svelte 5 dashboard
  tests/                     Vitest API integration tests
  drizzle/                   Generated SQL migrations

packages/content/            Shared DTOs, constants and public API client
scripts/build.mjs            Orchestrates the admin + web build
```

## Database changes

1. Edit `src/server/db/schema.ts`.
2. Run `pnpm db:generate` from the repository root.
3. Commit the generated files in `apps/admin/drizzle/`.
4. Restart the server (migrations run at startup) or run `pnpm db:migrate`.

## Testing

From the repository root:

```bash
pnpm check
pnpm test
```

The integration suite covers setup, login/logout, session expiry, password
changes, CSRF origin checks, settings updates, project CRUD, public visibility,
CORS and health checks. Each test run uses a temporary SQLite database.
