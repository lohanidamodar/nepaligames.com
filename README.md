# Nepali Games 🇳🇵

A SvelteKit website to showcase games made in Nepal, by Nepali developers, or featuring Nepal as a setting.

![Nepali Games Homepage](https://github.com/user-attachments/assets/d50ee857-c13a-41e5-af42-ca5c16df1fec)

## About

This website celebrates the growing gaming culture of Nepal by showcasing:

- **Made in Nepal**: Games developed in Nepal or by Nepali developers
- **About Nepal**: Games featuring Nepal as a setting or with significant Nepali content

## Features

- Games made in Nepal and games about Nepal, with cover art, screenshots, trailers and store links
- Search and filters: platform, genre, free/paid, made in Nepal / about Nepal
- Featured and new sections, a detail page per game, dark and light themes
- SEO: per-game Open Graph cards, `VideoGame` JSON-LD, sitemap and robots
- Agent-friendly Markdown: every page has a `.md` twin (`/games/<slug>.md`, `/games.md`, `/index.md`), plus `/llms.txt`, `/llms-full.txt` and `/api/games.json`

## Tech stack

SvelteKit 3 (Svelte 5 runes), Vite 8, Tailwind CSS 4, TypeScript. Every page is
prerendered with `@sveltejs/adapter-static`.

## Development

Requires Node.js 22.17 or newer.

```bash
npm install
npm run dev      # http://localhost:5173
npm run check    # type check
npm run lint     # prettier + eslint
npm run build    # static site in .svelte-kit/cloudflare
```

## Adding a game

1. Add an entry to `src/lib/data/games.json` (see `src/lib/types.ts` for every field).
2. Run `npm run media` to download its cover and icon as WebP and render its
   Open Graph card (`static/media/<slug>/`, `static/og/<slug>.jpg`).
3. Open a pull request.

Or [submit a game](https://github.com/lohanidamodar/nepaligames.com/issues/new?template=submit-game.yml)
through the issue form.

## Deployment

Cloudflare Pages (project `nepaligames`) builds every push: `main` goes to
https://nepaligames.com, other branches get a preview URL. The build runs
`npm run build` and serves `.svelte-kit/cloudflare`; `.node-version` pins Node.

## License

This project is open source and available under the [MIT License](LICENSE).
