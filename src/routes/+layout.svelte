<script lang="ts">
	import '../app.css';
</script>

<svelte:head>
	<title>Nepali Games - Discover Gaming from Nepal</title>
</svelte:head>

<div class="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50">
	<!-- Header -->
	<header
		class="sticky top-0 z-50 bg-white/95 shadow-lg border-b border-gray-200 will-change-transform"
	>
		<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
			<div class="flex justify-between items-center py-4">
				<div class="flex items-center space-x-4">
					<div class="bg-gradient-to-r from-nepal-red to-nepal-blue p-2 rounded-xl">
						<span class="text-2xl">🎮</span>
					</div>
					<h1
						class="text-2xl md:text-3xl font-bold bg-gradient-to-r from-nepal-red to-nepal-blue bg-clip-text text-transparent"
					>
						Nepali Games
					</h1>
				</div>
				<nav class="hidden md:flex space-x-1">
					<a
						href="/"
						class="group px-4 py-2 text-gray-700 hover:text-nepal-red font-medium rounded-lg hover:bg-nepal-red/10 transition-colors duration-300"
					>
						<span class="flex items-center gap-2">
							<span
								class="group-hover:scale-110 transition-transform duration-300 will-change-transform"
								>🏠</span
							>
							Home
						</span>
					</a>
					<a
						href="/games"
						class="group px-4 py-2 text-gray-700 hover:text-nepal-blue font-medium rounded-lg hover:bg-nepal-blue/10 transition-colors duration-300"
					>
						<span class="flex items-center gap-2">
							<span
								class="group-hover:scale-110 transition-transform duration-300 will-change-transform"
								>🎮</span
							>
							All Games
						</span>
					</a>
					<a
						href="/play/memory-match"
						class="group px-4 py-2 text-gray-700 hover:text-purple-600 font-medium rounded-lg hover:bg-purple-600/10 transition-colors duration-300"
					>
						<span class="flex items-center gap-2">
							<span
								class="group-hover:scale-110 transition-transform duration-300 will-change-transform"
								>🧠</span
							>
							Play
						</span>
					</a>
				</nav>

				<!-- Mobile menu button -->
				<button class="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors duration-300">
					<svg class="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M4 6h16M4 12h16M4 18h16"
						/>
					</svg>
				</button>
			</div>
		</div>
	</header>

	<!-- Main Content -->
	<main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
		<slot />
	</main>

	<!-- Footer -->
	<footer
		class="relative bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 text-white mt-20 overflow-hidden"
	>
		<!-- Simple background decoration -->
		<div class="absolute inset-0 opacity-5">
			<div class="absolute top-5 left-10 w-32 h-32 bg-white rounded-full"></div>
			<div class="absolute bottom-5 right-10 w-24 h-24 bg-gray-600 rounded-full"></div>
		</div>

		<div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
			<div class="text-center">
				<div class="flex justify-center mb-6">
					<div class="bg-gradient-to-r from-nepal-red to-nepal-blue p-3 rounded-xl">
						<span class="text-3xl">🎮</span>
					</div>
				</div>

				<h3
					class="text-2xl font-bold mb-4 bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent"
				>
					Nepali Games
				</h3>

				<p class="text-gray-300 mb-2 text-lg">
					© 2024 Nepali Games. Showcasing the gaming culture of Nepal 🇳🇵
				</p>
				<p class="text-sm text-gray-400 mb-8">
					Discover games made in Nepal, by Nepali developers, or featuring Nepal
				</p>

				<!-- Social Links -->
				<div class="flex justify-center space-x-4">
					<a
						href="https://github.com/lohanidamodar/nepaligames.com"
						target="_blank"
						rel="noopener noreferrer"
						class="group bg-white/10 p-3 rounded-full hover:bg-white/20 transition-colors duration-300 transform hover:scale-110 will-change-transform"
					>
						<svg
							class="w-6 h-6 text-white group-hover:text-yellow-300 transition-colors duration-300"
							fill="currentColor"
							viewBox="0 0 24 24"
						>
							<path
								d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"
							/>
						</svg>
					</a>
				</div>
			</div>
		</div>
	</footer>
</div>
