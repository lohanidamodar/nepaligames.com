import { json } from '@sveltejs/kit';

function slugify(str: string) {
    return str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

async function loadGames() {
    try {
        const data = await import('$lib/data/games.json');
        return (data.default.games || []).map((game: any) => ({
            ...game,
            id: game.id || slugify(game.game_title)
        }));
    } catch (e) {
        return [];
    }
}

export async function GET({ url }) {
    const page = parseInt(url.searchParams.get('page') || '1');
    const pageSize = parseInt(url.searchParams.get('pageSize') || '10');
    const search = url.searchParams.get('search')?.toLowerCase() || '';

    const allGames = await loadGames();
    let filtered = allGames;
    if (search) {
        filtered = filtered.filter(game =>
            game.game_title?.toLowerCase().includes(search) ||
            game.description?.toLowerCase().includes(search) ||
            game.developer?.toLowerCase().includes(search)
        );
    }

    const total = filtered.length;
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    const paginated = filtered.slice(start, end);

    return json({
        games: paginated,
        total,
        page,
        pageSize
    });
}
