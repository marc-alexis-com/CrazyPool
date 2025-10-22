<template>
		<div class="max-w-4xl mx-auto">
			<!-- Page heading -->
			<div class="mb-8 text-center">
				<h1 class="text-3xl font-bold text-sky-800 mb-3">Help Center</h1>
				<p class="text-sky-700">Find answers to common questions about CrazyPool</p>
			</div>

			<!-- Help content -->
			<div class="bg-white rounded-lg shadow-md p-6">
				<!-- Team section -->
				<div class="mb-8">
					<h2 class="text-2xl font-semibold text-sky-800 mb-4">Our Team</h2>
					<div class="flex gap-6">
						<div class="bg-sky-50 p-4 rounded-lg text-center flex-1/2 md:flex-1">
							<div class="w-32 h-32 mx-auto rounded-full bg-sky-200 mb-4 flex items-center justify-center">
								<img src="/3d/alexis3d.gif" alt="">
							</div>
							<h3 class="text-lg font-medium text-sky-800">Alexis Jolly</h3>
							<p class="text-sky-600">The greatest developper that's ever lived.</p>
						</div>
						<div class="bg-sky-50 p-4 rounded-lg text-center flex-1/2 md:flex-1">
							<div class="w-32 h-32 mx-auto rounded-full bg-sky-200 mb-4 flex items-center justify-center">
								<img src="/3d/marc-alexis3d.gif" alt="">
							</div>
							<h3 class="text-lg font-medium text-sky-800">Marc-Alexis Manso-Peters</h3>
							<p class="text-sky-600">Know how to swim without floaters</p>
						</div>
					</div>
				</div>

				<!-- FAQ Section -->
				<div class="mb-8">
					<h2 class="text-2xl font-semibold text-sky-800 mb-4">Frequently Asked Questions</h2>

					<div class="space-y-4">
						<div class="border border-sky-100 rounded-lg overflow-hidden">
							<div class="bg-sky-50 p-4 font-medium text-sky-800">How does the swimming test work?</div>
							<div class="p-4 text-sky-700">Our swimming test consists of 15 questions about your swimming ability, comfort level, and experience. Based on your answers, we'll determine your swimmer type and assign you to the most suitable pool.</div>
						</div>

						<div class="border border-sky-100 rounded-lg overflow-hidden">
							<div class="bg-sky-50 p-4 font-medium text-sky-800">How do I access my membership card?</div>
							<div class="p-4 text-sky-700">After completing the swimming test, your digital membership card will be created automatically. You can access it anytime from the "My Card" menu item in the navigation bar.</div>
						</div>

						<div class="border border-sky-100 rounded-lg overflow-hidden">
							<div class="bg-sky-50 p-4 font-medium text-sky-800">Can I change my assigned pool?</div>
							<div class="p-4 text-sky-700">Pool assignments are based on your test results to ensure safety and the best experience. If you'd like to change pools, please contact an administrator for assistance.</div>
						</div>
					</div>
				</div>

				<!-- Contact Section -->
				<div>
					<h2 class="text-2xl font-semibold text-sky-800 mb-4">Need More Help?</h2>
					<p class="text-sky-700 mb-4">No other help is available, sorry, my bad, I don't care ¯\_(ツ)_/¯</p>

					<div class="bg-sky-50 p-4 rounded-lg">
						<div class="">
							<p class="text-sky-800 font-medium">Email: support@crazypool.com</p>
							<p class="text-sky-800 font-medium">Phone: +33 6 99 97 51 95</p>
						</div>
					</div>
				</div>
			</div>
		</div>
</template>

<script>
import Button from "../components/ui/Button.vue";

export default {
	name: "HelpView",
	components: {
		Button,
	},
	setup() {
		return {};
	},
};
</script>
