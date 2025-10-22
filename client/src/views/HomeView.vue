<!-- client/src/views/HomeView.vue -->
<template>
	<div class="text-center">
		<h1 class="text-4xl font-gothic text-sky-900 mb-6">Welcome to CrazyPool</h1>
		<p class="text-lg mb-8 text-sky-950">Your digital passport to swimming pools based on your aptitude level.</p>

		<!-- Hero section -->
		<div class="bg-gradient-to-r from-sky-600 to-blue-700 text-white p-8 rounded-lg mb-8 shadow-lg text-left">
			<div class="lg:flex items-center justify-between">
				<div class="w-full lg:w-3/5 px-6">
					<h2 class="text-3xl font-bold mb-4">Get Your Swimming Membership Card</h2>
					<p class="mb-6 text-sky-100">Take our aptitude test, get assigned to the perfect pool for your level, and receive your digital membership card with a personal locker.</p>
					<div class="space-x-4">
						<router-link to="/register" v-if="!isAuthenticated" class="block w-max mx-auto md:mx-0 bg-white hover:bg-sky-100 text-sky-700 font-medium py-2 px-6 rounded-lg transition-colors"> Get Started </router-link>
						<router-link to="/quiz" v-if="isAuthenticated && !hasCompletedQuiz" class="block w-max mx-auto md:mx-0 bg-white hover:bg-sky-100 text-sky-700 font-medium py-2 px-6 rounded-lg transition-colors"> Take the Quiz </router-link>
						<router-link to="/member-card" v-if="isAuthenticated && hasCompletedQuiz" class="block w-max mx-auto md:mx-0 bg-white hover:bg-sky-100 text-sky-700 font-medium py-2 px-6 rounded-lg transition-colors"> View Your Card </router-link>
					</div>
				</div>

				<!-- 2. Carte : ajouter un margin-top en mobile -->
				<div class="w-full lg:w-2/5 flex justify-center mt-8 lg:mt-0">
					<MemberCard fullName="Your Name" memberSince="January 2024" swimmerType="Shark" lockerNumber="#A123" poolName="Mitrhil Olympic" accessType="Premium" cardId="AB-000123" expiryDate="1 jan 2026" avatarColor="bg-orange-500" avatarTextColor="text-white" phosphorIcon="ph-identification-card" class="h-[350px]" />
				</div>
			</div>
		</div>

		<!-- Features section -->
		<h2 class="text-3xl font-bold text-sky-800 mb-6">How It Works</h2>
		<div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
			<div class="bg-white p-6 rounded-lg shadow-md flex flex-col items-center">
				<div class="bg-sky-100 rounded-full p-3 mb-4 flex">
					<i class="ph ph-exam text-3xl text-sky-600"></i>
				</div>
				<h3 class="text-xl font-semibold text-sky-700 mb-3">Aptitude Test</h3>
				<p class="text-sky-950 text-center">Find your swimming level with our quick and easy aptitude test.</p>
			</div>
			<div class="bg-white p-6 rounded-lg shadow-md flex flex-col items-center">
				<div class="bg-sky-100 rounded-full p-3 mb-4 flex">
					<i class="ph ph-map-pin text-3xl text-sky-600"></i>
				</div>
				<h3 class="text-xl font-semibold text-sky-700 mb-3">Pool Assignment</h3>
				<p class="text-sky-950 text-center">Get matched with the perfect pool for your skill level and preferences.</p>
			</div>
			<div class="bg-white p-6 rounded-lg shadow-md flex flex-col items-center">
				<div class="bg-sky-100 rounded-full p-3 mb-4 flex">
					<i class="ph ph-identification-card text-3xl text-sky-600"></i>
				</div>
				<h3 class="text-xl font-semibold text-sky-700 mb-3">Digital Card</h3>
				<p class="text-sky-950 text-center">Receive your digital membership card with a cool 3d effect that I spend 2 hours making it in css. Please help me.</p>
			</div>
		</div>

		<!-- Themed container with mosaic background -->
		<div class="rounded-lg shadow-md p-6 mb-8 mosaic-bg">
			<h3 class="text-2xl font-semibold text-sky-800 mb-3 text-center">Join Thousands of Happy Swimmers</h3>
			<p class="text-sky-900 text-center max-w-2xl mx-auto">Our members enjoy personalized swimming experiences tailored to their skill level. With CrazyPool, you'll never have to worry about finding the right pool again.</p>
			<!-- <img src="/illustration/swimmer-full.png" alt="A swimmer" class="w-40 rounded relative object-cover" /> -->
			<div class="mt-6 flex justify-center">
				<router-link to="/register" class="bg-sky-600/90 hover:bg-sky-700 text-white font-medium py-2 px-6 rounded-lg transition-colors" v-if="!isAuthenticated"> Sign Up Now </router-link>
			</div>
		</div>
	</div>
</template>

<script>
import MemberCard from "../components/ui/MemberCard.vue";
import authService from "../services/authService";
import { ref, onMounted } from "vue";

export default {
	name: "HomeView",
	components: {
		MemberCard,
	},
	setup() {
		const isAuthenticated = ref(false);
		const hasCompletedQuiz = ref(false);

		onMounted(() => {
			isAuthenticated.value = authService.isAuthenticated();

			// In a real implementation, we would check if the user has completed the quiz
			// For now, we're using a placeholder value
			hasCompletedQuiz.value = false;

			// If we had a user service, we could check like this:
			// if (isAuthenticated.value) {
			//   userService.getProfile().then(profile => {
			//     hasCompletedQuiz.value = profile.hasCompletedQuiz;
			//   });
			// }
		});

		return {
			isAuthenticated,
			hasCompletedQuiz,
		};
	},
};
</script>
