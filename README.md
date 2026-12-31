# Nepali Games 🇳🇵

Where Nepali game developers launch their games, and players find, vote for and discuss them.

![Nepali Games Homepage](https://github.com/user-attachments/assets/d50ee857-c13a-41e5-af42-ca5c16df1fec)

## Features

- Launch board grouped by day, week and month (Nepal time), and a leaderboard by votes
- Votes and comments, with sign-in by Google or emailed code
- `/submit` for makers, `/account` to follow a submission, `/admin` for reviewers
- Only games made by Nepali developers launch and rank. Games set in Nepal but made elsewhere stay at `/about-nepal`
- SEO: Open Graph cards, `VideoGame` JSON-LD, sitemap and robots
- Agent-friendly Markdown: `/games/<slug>.md`, `/games.md`, `/index.md`, plus `/llms.txt`, `/llms-full.txt` and `/api/games.json`

## Tech stack

SvelteKit 3 (Svelte 5 runes), Tailwind CSS 4 and TypeScript, server-rendered on
Appwrite Sites. Appwrite holds accounts, launches, votes, comments and covers.

## How the data works

`appwrite.config.json` defines the backend (project `nepaligames`, Singapore).
No table is open to the public: the browser talks to the SvelteKit server, and
only the server talks to the database.

- Games in `src/lib/data/games.json` get their text from that file. `npm run seed`
  copies the Nepali-made ones into `launches`, where their votes and comments are
  counted. Run it after editing the file. Once a maker edits such a game
  (`edited`), its row wins and the file no longer changes it.
- A maker's edit of a live game waits in `draft` until a reviewer publishes it.
  Edits by reviewers go live at once.
- Games submitted on the site live entirely in `launches`, with
  `state` = `pending`, `live` or `rejected`.
- `votes` has a unique index on user and game, so nobody votes twice.
- `claims` holds “This is my game” requests. Approving one in `/admin` sets the
  game's `submittedBy` and `makerName`.
- `reports` holds problems people report with games and comments, one per person
  for each. `handles` holds makers' page addresses, one row per address. `profiles` holds what makers write about themselves; the page is
  public at `/makers/<handle>` (or `/makers/<user id>`) once they have a live game.
- Reviewers can take down any game in `/admin`. For one in `games.json`, remove
  it there too: the studio list and the text versions of pages are built from it.
- The MCP server is at `/mcp`. Agents sign in through the project's OAuth2 server
  (Auth, OAuth2 server in the Appwrite console), which sends people to
  `/oauth/consent`. Scopes: `games.write` for the maker tools
  (`src/lib/server/mcp.ts`), `admin` for the superadmin's (`mcp-admin.ts`). Only
  a superadmin can connect one for now. Set `AGENTS_OPEN` in `src/lib/guide.ts`
  to true to let makers in and show the pages about it.
- Covers must be 16:9 and at least 960 × 540. `src/lib/server/images.ts` shrinks each
  one to at most 1920 × 1080 and saves it as WebP; profile photos fit in 800 × 800.
- `devlogs` holds makers' posts about their games. `kind` is `update` for what changed
  in a version, which can carry a `version`; anything else is a devlog. A maker's first post waits for a
  reviewer (`/admin/devlogs`); after one is approved, the next go live at once,
  unless a reviewer has taken one down. Their pictures are in the `covers` bucket.
- `uploads` holds single-use tickets for agents to upload a cover with.
- `throttles` holds rate-limit counters.

## Development

Requires Node.js 22.17 or newer.

```bash
npm install
npm run dev      # http://localhost:5173
npm run check    # type check
npm run lint     # prettier + eslint
npm test         # unit tests
npm run build    # Node server in ./build
```

Votes, comments and sign-in need an API key in `.env.local`. This one lasts an hour:

```bash
appwrite project create-ephemeral-key --duration 3600 --show-secrets \
  --scopes sessions.write --scopes rows.read --scopes rows.write \
  --scopes files.read --scopes files.write
```

```
APPWRITE_API_KEY=...
```

Without a key the catalogue still works, with every count at zero.

## Adding a game

Makers use `/submit`. To add one to the catalogue by hand:

1. Add an entry to `src/lib/data/games.json` (see `src/lib/types.ts` for every field).
2. Run `npm run media` to download its cover and icon as WebP and render its
   Open Graph card (`static/media/<slug>/`, `static/og/<slug>.jpg`).
3. Run `npm run seed` to add it to Appwrite.
4. Commit and push to `main`, which publishes the site.

## Signing in with Google

The Google Cloud project is `nepali-games-519404`. Appwrite holds its client ID
and secret, and runs the exchange at `auth.nepaligames.com`, a custom domain for
the project's API. Google must list this redirect address:
`https://auth.nepaligames.com/v1/account/sessions/oauth2/callback/google/nepaligames`.
The browser has to open Appwrite's address itself, because Appwrite ties each
sign-in to a cookie it sets there.

## Deployment

Appwrite builds and publishes every push to `main`. Backend changes in
`appwrite.config.json` are pushed by hand, before the code that needs them:

```bash
appwrite push table
appwrite push bucket
```

Appwrite Sites gives the server a short-lived key with each request, limited to
the site's scopes: `sessions.write`, `rows.read`, `rows.write`, `files.read`,
`files.write`, and `users.read` and `users.write` for deleting accounts. `push`
does not change them; use `appwrite sites update --scopes`. The site has one variable: `BODY_SIZE_LIMIT=6M`, for cover
uploads.

The admin panel opens only for accounts with the `superadmin` label:

```bash
appwrite users update-labels --user-id <id> --labels superadmin
```

## Languages

English lives at the plain addresses and Nepali under `/ne`. Pages wrap their
text in `tr('…')`, links in `to('/…')` and numbers in `num(…)`, from
`src/lib/tr.ts`. The English text is the key, and `src/lib/ne.ts` holds the
Nepali; `test/lang.test.ts` fails when one is missing. The admin panel, the
terms and the privacy policy are in English only.

## Trailers

A trailer is a public video on YouTube or Vimeo. The database column is still
called `youtube`; `src/lib/trailer.ts` says how both are kept in it.

## Changelog

`/changelog` and its feed `/changelog.xml` are built from `src/lib/changelog.ts`.
Add an entry at the top, in English and Nepali, when something changes that
players or makers will notice.

## License

Copyright (C) 2025-2026 Damodar Lohani.

The code is available under the [GNU Affero General Public License v3.0](LICENSE).
If you run a changed version as a public site, you must offer its users the
source of your version.

The license covers the code only. The Nepali Games name and logo are not
included. Game titles, descriptions, covers, icons and screenshots belong to
their makers.
