# Nepali Games 🇳🇵

A SvelteKit website to showcase games made in Nepal, by Nepali developers, or featuring Nepal as a setting.

![Nepali Games Homepage](https://github.com/user-attachments/assets/d50ee857-c13a-41e5-af42-ca5c16df1fec)

## About

This website celebrates the growing gaming culture of Nepal by showcasing:

- **Made in Nepal**: Games developed in Nepal or by Nepali developers
- **About Nepal**: Games featuring Nepal as a setting or with significant Nepali content

## Features

- 🎮 Clean, modern design using TailwindCSS
- 📱 Responsive layout for all devices
- 🏷️ Category-based filtering (Made in Nepal / About Nepal)
- 🔗 Direct links to game websites and Steam pages
- 📊 Quick statistics overview
- 🎨 Nepal flag-inspired color scheme

## Tech Stack

- **Framework**: SvelteKit (latest version)
- **Styling**: TailwindCSS
- **Language**: TypeScript
- **Data**: JSON-based game database
- **Build Tool**: Vite

## Development

### Prerequisites

- Node.js 18+
- npm

### Getting Started

1. Clone the repository:

```bash
git clone https://github.com/lohanidamodar/nepaligames.com.git
cd nepaligames.com
```

2. Install dependencies:

```bash
npm install
```

3. Start the development server:

```bash
npm run dev
```

4. Open [http://localhost:5173](http://localhost:5173) in your browser

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run check` - Run TypeScript checks
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier

## Contributing

We welcome contributions! Help us build the most comprehensive database of Nepali games:

1. Fork the repository
2. Add game data to `src/lib/data/games.json`
3. Follow the existing data structure
4. Create a pull request

### Game Data Structure

```json
{
  "id": "game-slug",
  "title": "Game Title",
  "description": "Game description...",
  "developer": "Developer Name",
  "publisher": "Publisher Name",
  "category": "made-in-nepal" | "about-nepal",
  "platforms": ["PC", "Mobile", "Console"],
  "releaseDate": "YYYY",
  "genre": ["Action", "Adventure"],
  "website": "https://game-website.com",
  "steamUrl": "https://store.steampowered.com/...",
  "imageUrl": "/images/game-image.jpg",
  "tags": ["tag1", "tag2"],
  "status": "released" | "upcoming" | "early-access"
}
```

## Project Structure

```
src/
├── lib/
│   ├── components/
│   │   └── GameCard.svelte      # Reusable game card component
│   ├── data/
│   │   └── games.json           # Game database
│   └── types.ts                 # TypeScript type definitions
├── routes/
│   ├── +layout.svelte           # Main layout
│   ├── +page.svelte             # Homepage
│   ├── +page.ts                 # Homepage data loader
│   ├── made-in-nepal/           # Made in Nepal page
│   └── about-nepal/             # About Nepal page
├── app.html                     # HTML template
└── app.css                      # Global styles
```

## License

This project is open source and available under the [MIT License](LICENSE).
