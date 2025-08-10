import fs from 'fs/promises';
import path from 'path';
import fetch from 'node-fetch';

const GAMES_JSON_PATH = 'src/lib/data/games.json';
const THUMBNAILS_DIR = 'static/game-thumbnails';

async function fetchHtml(url) {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      console.error(`Failed to fetch ${url}: ${response.statusText}`);
      return null;
    }
    return await response.text();
  } catch (error) {
    console.error(`Error fetching ${url}:`, error);
    return null;
  }
}

async function downloadImage(url, filepath) {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      console.error(`Failed to download image ${url}: ${response.statusText}`);
      return;
    }
    const buffer = await response.arrayBuffer();
    await fs.writeFile(filepath, Buffer.from(buffer));
    console.log(`Downloaded ${url} to ${filepath}`);
  } catch (error) {
    console.error(`Error downloading image ${url}:`, error);
  }
}

async function getItchIoThumbnail(html) {
  const match = html.match(/<meta property="og:image" content="(.*?)">/);
  return match ? match[1] : null;
}

async function getGooglePlayThumbnail(html) {
  const match = html.match(/<meta property="og:image" content="(.*?)">/);
  return match ? match[1] : null;
}

async function getSteamThumbnail(html) {
    const match = html.match(/<img class="game_header_image_full" src="(.*?)">/)
    return match ? match[1] : null;
}

async function main() {
  await fs.mkdir(THUMBNAILS_DIR, { recursive: true });

  const gamesData = JSON.parse(await fs.readFile(GAMES_JSON_PATH, 'utf-8'));

  for (const game of gamesData.games) {
    if (game.links) {
      let thumbnailUrl = null;
      let imageUrl = null;

      if (game.links['itch.io']) {
        const html = await fetchHtml(game.links['itch.io']);
        if (html) {
          imageUrl = await getItchIoThumbnail(html);
        }
      } else if (game.links.google_play) {
        const html = await fetchHtml(game.links.google_play);
        if (html) {
          imageUrl = await getGooglePlayThumbnail(html);
        }
      } else if (game.links.steam) {
        const html = await fetchHtml(game.links.steam);
        if(html) {
            imageUrl = await getSteamThumbnail(html)
        }
      }

      if (imageUrl) {
        const extension = path.extname(new URL(imageUrl).pathname) || '.jpg';
        const filename = `${game.id}${extension}`;
        const filepath = path.join(THUMBNAILS_DIR, filename);
        await downloadImage(imageUrl, filepath);
        game.thumbnail = `game-thumbnails/${filename}`;
      }
    }
  }

  await fs.writeFile(GAMES_JSON_PATH, JSON.stringify(gamesData, null, 2));
  console.log('Finished fetching thumbnails and updated games.json.');
}

main();
