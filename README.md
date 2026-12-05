# Portfolio

A monochrome portfolio built with SvelteKit, Svelte 5 (runes), Tailwind CSS 4 and TypeScript. The site is fully static, with an editorial black-and-white layout, a right-hand navigation and an interactive 3D business card on the About page.

## Quick start

```sh
pnpm install
pnpm run dev
```

Open [http://localhost:5173](http://localhost:5173).

```sh
pnpm run check   # svelte-check + TypeScript
pnpm run lint    # Prettier + ESLint
pnpm run test    # Vitest (unit and browser projects)
pnpm run build   # prerender to build/
pnpm run preview # serve the production build locally
```

## Customising

### Site details

Edit `src/lib/config.ts` — name, role, description, email, location, availability, social links and the production `url`. The `url` must be the production origin with no trailing slash; canonical links, Open Graph tags, the sitemap and robots.txt are built from it.

The web manifest at `static/manifest.webmanifest` and the favicon at `static/favicon.svg` are static files and need updating separately.

### Projects

Project copy lives in `src/lib/data/projects.ts`. Add an entry to the `projects` array and it automatically appears on the home page, the project index, the detail route (`/projects/[slug]`), the sitemap and the "next project" link. Each project also chooses an abstract SVG cover pattern (`orbit`, `grid`, `wave`, `type`, `stack`, `dots`).

### Content

- `src/routes/+page.svelte` — home / introduction
- `src/routes/projects/+page.svelte` — project index
- `src/routes/projects/[slug]/+page.svelte` — project detail
- `src/routes/about/+page.svelte` — about + business card
- `src/lib/components/BusinessCard.svelte` — card tilt, flip and shuffled identity

The introduction and body copy currently use Lorem Ipsum placeholders.

### Fonts

- [Space Grotesk](https://fonts.google.com/specimen/Space+Grotesk) — interface and display type
- [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono) — labels and metadata

Both are bundled locally through `@fontsource-variable/*` (SIL Open Font License 1.1), so the site makes no third-party font requests.

## Deployment

`@sveltejs/adapter-static` writes the prerendered site to `build/`. Every route is prerendered via `src/routes/+layout.ts`, and `paths: { relative: false }` in `vite.config.ts` keeps assets and links working when a host serves `404.html` from a nested unknown URL.

Before deploying:

1. Set the real `url` in `src/lib/config.ts`.
2. Replace the placeholder name, email, social links, manifest and favicon.
3. Run `pnpm run check && pnpm run lint && pnpm run test && pnpm run build`.

## Stack

SvelteKit 3 · Svelte 5 · Vite 8 · Tailwind CSS 4 · TypeScript 6 · Vitest 5 · pnpm 12 · Node 26
