<!-- client/src/views/NotFoundView.vue -->
<template>
		<div class="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
			<div class="text-sky-600 mb-4">
				<i class="ph ph-warning-circle text-9xl"></i>
			</div>
			<h1 class="text-4xl font-bold text-sky-900 mb-2">404</h1>
			<h2 class="text-2xl font-semibold text-sky-800 mb-6">Page Not Found</h2>
			<p class="text-sky-700 mb-8 max-w-md">The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.</p>
			<div class="flex space-x-4">
				<router-link to="/" class="bg-sky-600 hover:bg-sky-700 text-white py-2 px-6 rounded-lg transition-colors"> Go to Home </router-link>
				<button @click="goBack" class="bg-white hover:bg-gray-100 text-sky-700 border border-sky-300 py-2 px-6 rounded-lg transition-colors">Go Back</button>
			</div>
		</div>
</template>

<script>
export default {
	name: "NotFoundView",
	methods: {
		goBack() {
			this.$router.go(-1);
		},
	},
};
</script>
