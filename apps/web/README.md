# web

The public portfolio site: SvelteKit 3, Svelte 5 (runes), Tailwind CSS 4 and
TypeScript. It is fully static and prerendered with `@sveltejs/adapter-static`.

Content — name, role, description, email, location, availability, social links,
design toggles and projects — is authored in the admin dashboard and read from
the admin's public API. The layout, project routes, sitemap and robots file are
all generated from that payload at build time.

## Development

Run from the repository root:

```bash
pnpm install
pnpm dev:web
```

The site runs at <http://localhost:5173>. In development, server-side loads read
live data from `http://localhost:3000` unless `PUBLIC_API_URL` is set. Start the
admin too (`pnpm dev`) to edit content while the site is running.

## Content and configuration

- `src/env.ts` defines `PUBLIC_API_URL`, the origin of the admin API used when
  the site is prerendered. It is validated and inlined at build time.
- `src/lib/content.ts` fetches `GET /api/public/site`, caches the payload for
  the duration of a build, and falls back to bundled content if setup is
  incomplete or the API is unreachable.
- `src/lib/config.ts` and `src/lib/data/projects.ts` contain that fallback
  content. They are a safety net, not the source of truth — edit content in the
  admin dashboard.
- `src/lib/components/Nav.svelte` and the page components honor the admin's
  design toggles (`showHero`, `showMarquee`, `showProjects`, `showAbout`,
  `showBusinessCard`, `showContact`, `showSocialLinks`, `showAvailability`).

The site still uses the shared `design` toggles and `siteUrl` from the admin for
canonical links, Open Graph tags, `robots.txt` and `sitemap.xml`.

## Routes

- `/` — home / introduction
- `/projects` — project index
- `/projects/[slug]` — project detail, prerendered from the API's project list
- `/about` — profile and interactive business card
- `/404.html` — static not-found page
- `/robots.txt`, `/sitemap.xml` — generated at build time

## Scripts

```bash
pnpm dev       # Vite dev server on 5173
pnpm build     # prerender to build/
pnpm preview   # serve the production build locally
pnpm check     # svelte-check + TypeScript
pnpm lint      # Prettier + ESLint
pnpm test      # Vitest (unit and browser projects)
```

All of these can also be run from the repository root with
`pnpm --filter web <script>`.

## Building

```bash
# From the repository root, against a local admin database:
pnpm build

# Or against a deployed admin:
PUBLIC_API_URL=https://admin.example.com pnpm build
```

`@sveltejs/adapter-static` writes the site to `build/`. Every route is
prerendered, and `paths: { relative: false }` keeps assets and links working
when a host serves `404.html` from a nested unknown URL.

Because content is captured at build time, publishing admin changes requires a
rebuild of this app.

## Stack

SvelteKit 3 · Svelte 5 · Vite 8 · Tailwind CSS 4 · TypeScript 6 · Vitest 5 ·
pnpm 12 · Node 22+
