<script lang="ts">
	import { onMount } from 'svelte';

	interface HeritageCard {
		id: number;
		pairId: number;
		emoji: string;
		name: string;
		fact: string;
		flipped: boolean;
		matched: boolean;
	}

	const heritageItems = [
		{
			emoji: '🏔️',
			name: 'Mt. Everest',
			fact: "Sagarmatha (Mt. Everest) is the world's highest peak at 8,848.86m, located on the Nepal-Tibet border."
		},
		{
			emoji: '🕉️',
			name: 'Pashupatinath',
			fact: 'Pashupatinath Temple is a sacred Hindu temple dedicated to Lord Shiva, and a UNESCO World Heritage Site since 1979.'
		},
		{
			emoji: '👁️',
			name: 'Boudhanath Stupa',
			fact: 'Boudhanath is one of the largest spherical stupas in Nepal and a center of Tibetan Buddhism in Kathmandu.'
		},
		{
			emoji: '🐅',
			name: 'Bengal Tiger',
			fact: 'Chitwan National Park is home to Bengal tigers and was Nepal\'s first national park, established in 1973.'
		},
		{
			emoji: '🦏',
			name: 'One-Horned Rhino',
			fact: 'Nepal\'s conservation efforts brought the greater one-horned rhinoceros back from near extinction in Chitwan.'
		},
		{
			emoji: '🪔',
			name: 'Tihar Festival',
			fact: 'Tihar (Deepawali) is a five-day festival of lights celebrating crows, dogs, cows, oxen, and brothers/sisters.'
		},
		{
			emoji: '🏯',
			name: 'Durbar Square',
			fact: 'Kathmandu Durbar Square features stunning Newari architecture with palaces and temples from the Malla kingdom era.'
		},
		{
			emoji: '🪷',
			name: 'Lumbini',
			fact: 'Lumbini is the birthplace of Siddhartha Gautama (Buddha) and a UNESCO World Heritage Site since 1997.'
		},
		{
			emoji: '🎭',
			name: 'Kumari',
			fact: 'The Kumari is a living goddess tradition where a young Newari girl is worshipped as the incarnation of goddess Taleju.'
		},
		{
			emoji: '🏳️',
			name: 'Nepal Flag',
			fact: "Nepal's flag is the world's only non-rectangular national flag, consisting of two stacked triangles."
		},
		{
			emoji: '🎵',
			name: 'Madal Drum',
			fact: 'The Madal is Nepal\'s national musical instrument, a hand drum central to Nepali folk music and dance.'
		},
		{
			emoji: '⛰️',
			name: 'Annapurna',
			fact: 'The Annapurna Circuit is one of the world\'s most famous trekking routes, circling the Annapurna massif.'
		},
		{
			emoji: '🍛',
			name: 'Dal Bhat',
			fact: "Dal Bhat (lentil soup with rice) is Nepal's staple meal. The saying goes: 'Dal Bhat power, 24 hour!'"
		},
		{
			emoji: '🦅',
			name: 'Danphe',
			fact: 'The Himalayan Monal (Danphe) is Nepal\'s national bird, known for its iridescent, colorful plumage.'
		},
		{
			emoji: '🎪',
			name: 'Indra Jatra',
			fact: 'Indra Jatra is an 8-day festival in Kathmandu honoring Indra, the god of rain, with masked dances and chariot processions.'
		},
		{
			emoji: '🏞️',
			name: 'Phewa Lake',
			fact: 'Phewa Lake in Pokhara reflects the Annapurna range and is home to the iconic Tal Barahi Temple on an island.'
		}
	];

	type Difficulty = 'easy' | 'medium' | 'hard';

	const difficultySettings: Record<Difficulty, { pairs: number; cols: string; label: string }> = {
		easy: { pairs: 6, cols: 'grid-cols-3 sm:grid-cols-4', label: 'Easy (12 cards)' },
		medium: { pairs: 8, cols: 'grid-cols-4', label: 'Medium (16 cards)' },
		hard: { pairs: 12, cols: 'grid-cols-4 sm:grid-cols-6', label: 'Hard (24 cards)' }
	};

	let difficulty: Difficulty = 'easy';
	let cards: HeritageCard[] = [];
	let flippedCards: HeritageCard[] = [];
	let moves = 0;
	let matchedPairs = 0;
	let totalPairs = 0;
	let gameStarted = false;
	let gameComplete = false;
	let timer = 0;
	let timerInterval: ReturnType<typeof setInterval> | null = null;
	let lastMatchedFact = '';
	let showFact = false;
	let isChecking = false;

	function shuffle<T>(array: T[]): T[] {
		const arr = [...array];
		for (let i = arr.length - 1; i > 0; i--) {
			const j = Math.floor(Math.random() * (i + 1));
			[arr[i], arr[j]] = [arr[j], arr[i]];
		}
		return arr;
	}

	function initGame() {
		if (timerInterval) clearInterval(timerInterval);

		const { pairs } = difficultySettings[difficulty];
		totalPairs = pairs;
		const selected = shuffle(heritageItems).slice(0, pairs);

		let id = 0;
		const cardPairs: HeritageCard[] = [];
		selected.forEach((item, pairId) => {
			cardPairs.push({ ...item, id: id++, pairId, flipped: false, matched: false });
			cardPairs.push({ ...item, id: id++, pairId, flipped: false, matched: false });
		});

		cards = shuffle(cardPairs);
		flippedCards = [];
		moves = 0;
		matchedPairs = 0;
		gameStarted = false;
		gameComplete = false;
		timer = 0;
		lastMatchedFact = '';
		showFact = false;
		isChecking = false;
	}

	function flipCard(card: HeritageCard) {
		if (isChecking || card.flipped || card.matched || flippedCards.length >= 2) return;

		if (!gameStarted) {
			gameStarted = true;
			timerInterval = setInterval(() => {
				timer++;
			}, 1000);
		}

		card.flipped = true;
		flippedCards = [...flippedCards, card];
		cards = cards;

		if (flippedCards.length === 2) {
			moves++;
			isChecking = true;

			if (flippedCards[0].pairId === flippedCards[1].pairId) {
				// Match found
				setTimeout(() => {
					flippedCards[0].matched = true;
					flippedCards[1].matched = true;
					matchedPairs++;
					lastMatchedFact = flippedCards[0].fact;
					showFact = true;
					flippedCards = [];
					cards = cards;
					isChecking = false;

					setTimeout(() => {
						showFact = false;
					}, 3000);

					if (matchedPairs === totalPairs) {
						gameComplete = true;
						if (timerInterval) clearInterval(timerInterval);
					}
				}, 500);
			} else {
				// No match
				setTimeout(() => {
					flippedCards[0].flipped = false;
					flippedCards[1].flipped = false;
					flippedCards = [];
					cards = cards;
					isChecking = false;
				}, 800);
			}
		}
	}

	function formatTime(seconds: number): string {
		const m = Math.floor(seconds / 60);
		const s = seconds % 60;
		return `${m}:${s.toString().padStart(2, '0')}`;
	}

	function getStarRating(): number {
		const optimalMoves = totalPairs;
		const ratio = moves / optimalMoves;
		if (ratio <= 1.5) return 3;
		if (ratio <= 2.5) return 2;
		return 1;
	}

	onMount(() => {
		initGame();
	});
</script>

<svelte:head>
	<title>Memory Match: Nepal Heritage - Nepali Games</title>
	<meta
		name="description"
		content="Test your memory while learning about Nepal's cultural heritage! Match pairs of cards featuring UNESCO sites, festivals, wildlife, and traditions."
	/>
</svelte:head>

<!-- Hero -->
<section
	class="relative overflow-hidden bg-gradient-to-br from-nepal-blue via-purple-700 to-nepal-red text-white text-center py-10 mb-8 rounded-2xl shadow-2xl"
>
	<div class="absolute inset-0 opacity-10">
		<div class="absolute top-5 left-10 w-20 h-20 bg-white rounded-full"></div>
		<div class="absolute bottom-5 right-10 w-16 h-16 bg-yellow-300 rounded-full"></div>
	</div>
	<div class="relative z-10">
		<div class="text-5xl mb-3">🧠</div>
		<h1
			class="text-3xl md:text-5xl font-bold mb-3 bg-gradient-to-r from-white to-yellow-200 bg-clip-text text-transparent"
		>
			Memory Match: Nepal Heritage
		</h1>
		<p class="text-lg text-blue-100 max-w-2xl mx-auto">
			Flip cards to find matching pairs and discover Nepal's cultural treasures
		</p>
	</div>
</section>

<!-- Game Controls -->
<div class="bg-white rounded-xl shadow-lg p-4 mb-6">
	<div class="flex flex-wrap items-center justify-between gap-4">
		<!-- Difficulty -->
		<div class="flex items-center gap-2">
			<span class="text-sm font-semibold text-gray-600">Difficulty:</span>
			<div class="flex gap-1">
				{#each Object.entries(difficultySettings) as [key, setting]}
					<button
						class="px-3 py-1.5 text-sm font-semibold rounded-lg transition-colors {difficulty ===
						key
							? 'bg-nepal-blue text-white'
							: 'bg-gray-100 text-gray-600 hover:bg-gray-200'}"
						on:click={() => {
							difficulty = key;
							initGame();
						}}
					>
						{key.charAt(0).toUpperCase() + key.slice(1)}
					</button>
				{/each}
			</div>
		</div>

		<!-- Stats -->
		<div class="flex items-center gap-4 text-sm">
			<div class="flex items-center gap-1.5">
				<span class="text-nepal-red font-bold text-lg">🎯</span>
				<span class="font-semibold text-gray-700">{moves} moves</span>
			</div>
			<div class="flex items-center gap-1.5">
				<span class="text-nepal-blue font-bold text-lg">⏱️</span>
				<span class="font-semibold text-gray-700">{formatTime(timer)}</span>
			</div>
			<div class="flex items-center gap-1.5">
				<span class="font-bold text-lg">🎴</span>
				<span class="font-semibold text-gray-700">{matchedPairs}/{totalPairs}</span>
			</div>
		</div>

		<!-- New Game -->
		<button
			class="px-4 py-2 bg-gradient-to-r from-nepal-red to-red-600 text-white rounded-lg font-semibold hover:from-red-600 hover:to-red-700 transition-colors transform hover:scale-105 shadow-md"
			on:click={initGame}
		>
			New Game
		</button>
	</div>
</div>

<!-- Cultural Fact Toast -->
{#if showFact}
	<div
		class="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-lg w-[90%] bg-gradient-to-r from-nepal-blue to-purple-700 text-white px-6 py-4 rounded-xl shadow-2xl animate-slide-up"
	>
		<div class="flex items-start gap-3">
			<span class="text-2xl shrink-0">📖</span>
			<div>
				<p class="font-bold text-yellow-200 text-sm mb-1">Did you know?</p>
				<p class="text-sm leading-relaxed">{lastMatchedFact}</p>
			</div>
		</div>
	</div>
{/if}

<!-- Game Board -->
<div class="bg-white rounded-xl shadow-lg p-4 sm:p-6 mb-6">
	{#if gameComplete}
		<!-- Victory Screen -->
		<div class="text-center py-12">
			<div class="text-6xl mb-4">
				{#each Array(getStarRating()) as _}⭐{/each}
			</div>
			<h2 class="text-3xl font-bold text-gray-900 mb-2">Congratulations!</h2>
			<p class="text-lg text-gray-600 mb-1">
				You matched all {totalPairs} pairs in <span class="font-bold text-nepal-red"
					>{moves} moves</span
				>
			</p>
			<p class="text-lg text-gray-600 mb-6">
				Time: <span class="font-bold text-nepal-blue">{formatTime(timer)}</span>
			</p>
			<p class="text-sm text-gray-500 mb-8">
				You discovered {totalPairs} facts about Nepal's heritage!
			</p>
			<button
				class="px-8 py-3 bg-gradient-to-r from-nepal-red to-nepal-blue text-white rounded-xl font-bold text-lg hover:shadow-xl transition-shadow transform hover:scale-105"
				on:click={initGame}
			>
				Play Again
			</button>
		</div>
	{:else}
		<!-- Card Grid -->
		<div class="grid {difficultySettings[difficulty].cols} gap-2 sm:gap-3 max-w-3xl mx-auto">
			{#each cards as card (card.id)}
				<button
					class="aspect-square rounded-xl text-center transition-all duration-300 transform
						{card.matched
						? 'bg-gradient-to-br from-green-100 to-emerald-100 border-2 border-green-300 scale-95 opacity-70'
						: card.flipped
							? 'bg-gradient-to-br from-nepal-blue/10 via-purple-50 to-nepal-red/10 border-2 border-nepal-blue/30 shadow-lg scale-105'
							: 'bg-gradient-to-br from-nepal-blue via-purple-700 to-nepal-red shadow-md hover:shadow-xl hover:scale-105 cursor-pointer'}"
					on:click={() => flipCard(card)}
					disabled={card.matched}
				>
					{#if card.flipped || card.matched}
						<div class="flex flex-col items-center justify-center h-full p-1">
							<span class="text-2xl sm:text-4xl mb-1">{card.emoji}</span>
							<span
								class="text-[10px] sm:text-xs font-semibold text-gray-700 leading-tight"
								>{card.name}</span
							>
						</div>
					{:else}
						<div class="flex items-center justify-center h-full">
							<span class="text-3xl sm:text-4xl text-white/80">?</span>
						</div>
					{/if}
				</button>
			{/each}
		</div>
	{/if}
</div>

<!-- Heritage Items Legend -->
<div class="bg-white rounded-xl shadow-lg p-6">
	<h3 class="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
		<span>📚</span> Nepal Heritage Guide
	</h3>
	<p class="text-sm text-gray-500 mb-4">
		Match all pairs to unlock cultural facts! Here are some of the heritage items you'll discover:
	</p>
	<div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
		{#each heritageItems.slice(0, 8) as item}
			<div class="flex items-center gap-2 p-2 rounded-lg bg-gray-50">
				<span class="text-xl">{item.emoji}</span>
				<span class="text-xs font-medium text-gray-600">{item.name}</span>
			</div>
		{/each}
	</div>
</div>

<style>
	@keyframes slide-up {
		from {
			opacity: 0;
			transform: translate(-50%, 20px);
		}
		to {
			opacity: 1;
			transform: translate(-50%, 0);
		}
	}

	.animate-slide-up {
		animation: slide-up 0.3s ease-out;
	}
</style>
