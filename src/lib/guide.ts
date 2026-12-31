import { SITE } from '#lib/games.ts';
import { COVER } from '#lib/images.ts';

export { COVER };

/** For an image model, or an agent that can work in the game's own project. */
export const coverPrompt = `Make a cover image for my game, for ${SITE.url}.

Size: exactly ${COVER.width} × ${COVER.height} pixels (16:9). PNG or JPG, under 4 MB.

What to show:
- One clear scene from the game, using its real art, characters and colours. If you can open the game or its project, look at it first and use a real screenshot or its own artwork.
- The title, large and easy to read at 240 pixels wide.

Layout:
- Keep the title and the main character inside the middle ${COVER.safe} × ${COVER.safe} pixels. Lists crop the image to a square.
- Leave the outer ${COVER.edge} pixels free of anything important.

Do not add store badges, prices, awards, reviews, borders or small text. Do not show things that are not in the game, and do not copy other games' art.

When you are done, check the pixel size and look at the image at 240 pixels wide. Save it as cover.png.

Game: [name]
What you do in it: [one or two sentences]
Look and mood: [for example "warm pixel art, Kathmandu at dusk"]`;

/**
 * Whether makers and guests may use the MCP server. While this is false only a
 * superadmin can connect one, and no public page mentions it.
 */
export const AGENTS_OPEN: boolean = false;

/** For an agent that is connected to /mcp. */
export const submitPrompt = `Submit my game to Nepali Games with the nepali-games MCP server.

1. Call submission_guide and follow it.
2. Learn about the game from this project: its README, store page and website. Do not invent anything. Ask me for what you cannot find.
3. Make a cover as the guide describes, or use the one I give you.
4. Show me the full entry and wait for my OK.
5. Call submit_game, then upload the cover to the address it returns.`;

export const rules = `# Submitting a game to Nepali Games

Only games made by Nepalis, in Nepal or abroad, can launch. The person you act for must be its maker, or have the maker's permission. Ask them; do not assume.

A person checks every game by hand. Untrue or made-up details get a game turned down, so leave out what you do not know, and show your user the entry before you send it.

## Fields

- title: 2 to 80 characters.
- tagline: 10 to 140 characters. What it is, in one plain sentence.
- description: 60 to 4,000 characters. What you do in the game and what makes it good. English or Nepali.
- who_made_it: 10 to 500 characters. The Nepali developer or team, and where they are from.
- made_by_user: false if someone else made the game. Name them in developer and who_made_it, not your user.
- developer: the developer or studio name. developer_website is optional.
- platforms: each platform with its own links. A released game needs a link for every platform. If one link serves several platforms, give it under each. Links that open a demo also go in demo_links. A web link must open the game itself, ready to play: the site shows a Play button for it.
- game_website: optional, a page about this game that is not a store.
- genres: one to three.
- trailer: optional, a YouTube link.

## Cover

Every game needs a cover. submit_game returns an address to upload it to. Follow this brief:

${coverPrompt}

## Limits

Three games can wait for review at once, and you can send ten a day.`;
