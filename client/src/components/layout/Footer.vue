<template>
	<footer class="bg-gradient-to-tr from-sky-600 to-blue-700 text-white py-8">
		<div class="container mx-auto px-4">
			<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-y-6 md:gap-8">
				<!-- CrazyPool -->
				<div class="text-center md:text-left">
					<h3 class="text-lg font-gothic mb-4">CrazyPool</h3>
					<p class="text-sky-200 text-sm">A pool-management and personalised membership-card system.</p>
				</div>

				<!-- Links -->
				<div class="text-center md:text-left">
					<h3 class="text-lg font-semibold mb-4">Links</h3>
					<ul class="space-y-2 text-sky-200 text-sm">
						<li>
							<router-link to="/" class="hover:text-white transition-colors"> Home </router-link>
						</li>
						<li>
							<router-link to="/quiz" class="hover:text-white transition-colors"> Quiz </router-link>
						</li>
						<li>
							<router-link to="/member-card" class="hover:text-white transition-colors"> My Card </router-link>
						</li>
						<li>
							<router-link to="/profile" class="hover:text-white transition-colors"> Profile </router-link>
						</li>
					</ul>
				</div>

				<!-- Resources -->
				<div class="text-center md:text-left">
					<h3 class="text-lg font-semibold mb-4">Resources</h3>
					<ul class="space-y-2 text-sky-200 text-sm">
						<li>
							<router-link to="/help" class="hover:text-white"> Help </router-link>
						</li>
						<li>
							<router-link to="/terms" class="hover:text-white"> Terms of use </router-link>
						</li>
					</ul>
				</div>

				<!-- Contact -->
				<div class="text-center md:text-left">
					<h3 class="text-lg font-semibold mb-4">Contact</h3>
					<p class="text-sky-200 text-sm mb-2">support@crazypool.com</p>
					<p class="text-sky-200 text-sm">+33 6 99 97 51 95</p>
				</div>
			</div>

			<div class="mt-6 pt-6 border-t border-sky-300 text-center text-sky-300 text-sm">
				<p>{{ new Date().getFullYear() }} <span class="font-gothic">CrazyPool™</span> • All rights reserved.</p>
			</div>
		</div>
	</footer>
</template>

<script>
export default {
	name: "Footer",
};
</script>
