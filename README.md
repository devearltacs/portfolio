# Portfolio monorepo

A Turborepo workspace that pairs a fully static portfolio site with a small
content admin.

| Workspace          | Package              | Description                                                               |
| ------------------ | -------------------- | ------------------------------------------------------------------------- |
| `apps/web`         | `web`                | Public SvelteKit site, prerendered to static files with `adapter-static`. |
| `apps/admin`       | `admin`              | Hono API + Svelte dashboard, backed by SQLite and Drizzle ORM.            |
| `packages/content` | `@portfolio/content` | Shared DTOs, design constants and the public API client for both apps.    |

The site gets its name, description, socials, design toggles and projects from
the admin's public API. At build time the web app fetches
`GET /api/public/site` from the admin, so the deployed HTML is fully static but
its content is authored in the dashboard.

## Requirements

- Node.js 22 or newer
- pnpm 12 or newer

## Quick start

```bash
pnpm install

# Optional: configure the admin (ports, database path, setup token, ...)
cp apps/admin/.env.example apps/admin/.env

pnpm dev
```

This starts all workspaces with Turborepo:

- Web site — <http://localhost:5173>
- Admin dashboard — <http://localhost:5174>
- Admin API — <http://localhost:3000/api>

On the first visit to the dashboard you are sent to the setup page. Use the
token printed by the API process (or `SETUP_TOKEN` from the env file) to create
the admin account and initial site settings. The SQLite database is created at
`apps/admin/data/portfolio.db` and migrations are applied automatically.

While `pnpm dev` is running, the site reads live admin data on the server. Edit
content in the dashboard and refresh the site to see it.

## Commands

Run from the repository root:

| Command            | What it does                                                 |
| ------------------ | ------------------------------------------------------------ |
| `pnpm dev`         | Runs the web site and admin (API + dashboard) together.      |
| `pnpm dev:web`     | Runs only the web site.                                      |
| `pnpm dev:admin`   | Runs only the admin API and dashboard.                       |
| `pnpm build`       | Builds admin + shared content, then prerenders the web site. |
| `pnpm check`       | Type-checks every workspace.                                 |
| `pnpm test`        | Runs the admin API and web test suites.                      |
| `pnpm lint`        | Lints every workspace.                                       |
| `pnpm format`      | Formats the repository with Prettier.                        |
| `pnpm db:generate` | Generates a Drizzle migration from the admin schema.         |
| `pnpm db:migrate`  | Applies pending admin database migrations.                   |
| `pnpm db:studio`   | Opens Drizzle Studio against the local admin database.       |

Every command can be scoped with pnpm, for example
`pnpm --filter web build` or `pnpm --filter admin test`.

## How the apps work together

`@portfolio/content` owns the public contract: `SettingsDto`, `ProjectDto`,
`PublicSitePayload`, design constants and `fetchPublicSite()`.

The web app's root layout calls `loadSiteContent()`. It reads
`PUBLIC_API_URL` from `apps/web/src/env.ts` and, when building, fetches the
public site payload once for the whole prerender. If the API is unavailable or
the admin has not finished setup, the site falls back to the bundled content in
`apps/web/src/lib/config.ts` and `apps/web/src/lib/data/projects.ts` so a build
never fails.

The admin exposes:

- `GET /api/public/site` — `{ initialized, settings, projects }`
- `GET /api/public/settings`
- `GET /api/public/projects`
- `GET /api/public/projects/:slug`

All public responses are CORS-enabled and cacheable for 30 seconds.

## Building

```bash
pnpm build
```

The root build script:

1. Builds `@portfolio/content`, the admin dashboard and the admin server.
2. If `PUBLIC_API_URL` is set, prerenders the web app against that API.
3. Otherwise, if an admin database exists, starts the built admin server on a
   free local port and prerenders the web app against it.
4. Otherwise, prerenders the web app with its bundled fallback content.

To prerender from a deployed admin, set the API origin explicitly:

```bash
PUBLIC_API_URL=https://admin.example.com pnpm build
```

Because the site is static, content changes require rebuilding `apps/web` (or
switching the site to runtime fetching).

## Deployment

- **Web** — serve `apps/web/build` from any static host/CDN. The site is fully
  prerendered, including `404.html`, `robots.txt` and `sitemap.xml`.
- **Admin** — run `pnpm --filter admin build` and then
  `NODE_ENV=production pnpm --filter admin start`. The server serves the API and
  the dashboard on `PORT` (default `3000`).

Keep the admin's `drizzle/` migrations and installed production dependencies
with the server; migrations run at startup and `better-sqlite3` is loaded from
`node_modules`.

## Repository layout

```
apps/
  web/                 SvelteKit static site
  admin/               Hono API + Svelte dashboard
packages/
  content/             Shared DTOs, constants and public API client
scripts/
  build.mjs            Orchestrates the admin + web build
turbo.json             Turborepo task pipeline
pnpm-workspace.yaml    Workspace definition
```

See `apps/web/README.md` and `apps/admin/README.md` for app-specific details.
