<script lang="ts">
	import '../app.css';
</script>

<svelte:head>
	<title>Nepali Games - Discover Gaming from Nepal</title>
</svelte:head>

<div class="min-h-screen bg-gray-50">
	<!-- Header -->
	<header class="bg-white shadow-sm border-b">
		<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
			<div class="flex justify-between items-center py-4">
				<div class="flex items-center space-x-4">
					<h1 class="text-2xl font-bold text-nepal-red">🎮 Nepali Games</h1>
				</div>
				<nav class="hidden md:flex space-x-8">
					<a href="/" class="text-gray-700 hover:text-nepal-red font-medium">Home</a>
					<a href="/made-in-nepal" class="text-gray-700 hover:text-nepal-red font-medium">Made in Nepal</a>
					<a href="/about-nepal" class="text-gray-700 hover:text-nepal-red font-medium">About Nepal</a>
				</nav>
			</div>
		</div>
	</header>

	<!-- Main Content -->
	<main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
		<slot />
	</main>

	<!-- Footer -->
	<footer class="bg-gray-800 text-white mt-16">
		<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
			<div class="text-center">
				<p class="text-gray-300">
					© 2024 Nepali Games. Showcasing the gaming culture of Nepal 🇳🇵
				</p>
				<p class="text-sm text-gray-400 mt-2">
					Discover games made in Nepal, by Nepali developers, or featuring Nepal
				</p>
			</div>
		</div>
	</footer>
</div>