<!-- client/src/components/layout/NavBar.vue -->
<template>
	<div class="relative">
		<!-- Main navigation bar -->
		<nav class="bg-gradient-to-br from-sky-600 to-blue-700 text-white rounded-lg shadow-md m-2">
			<div class="container mx-auto px-4">
				<div class="flex items-center relative py-3">
					<!-- Logo à gauche -->
					<div class="flex items-center">
						<div class="text-2xl font-gothic">CrazyPool</div>
					</div>

					<!-- Liens centrés (desktop) sans icônes -->
					<div class="hidden lg:flex space-x-4 absolute left-1/2 transform -translate-x-1/2">
						<router-link to="/" :class="desktopLinkClasses('home')">Home</router-link>
						<router-link v-if="authStore.isAuthenticated.value" to="/quiz" :class="desktopLinkClasses('quiz')">Quiz</router-link>
						<router-link v-if="authStore.isAuthenticated.value" to="/member-card" :class="desktopLinkClasses('memberCard')">My Card</router-link>
						<router-link v-if="authStore.isAuthenticated.value" to="/profile" :class="desktopLinkClasses('profile')">Profile</router-link>
						<template v-if="authStore.isAdmin.value">
							<router-link to="/admin" class="py-2 px-3 rounded-lg transition-colors bg-gradient-to-br from-orange-400 to-orange-500 shadow text-gray-100 hover:text-white font-semibold hover:from-orange-500 hover:to-orange-400"> Admin </router-link>
						</template>
					</div>

					<!-- Boutons à droite (desktop) sans icônes -->
					<div class="hidden lg:flex items-center space-x-3 ml-auto">
						<template v-if="!authStore.isAuthenticated.value">
							<router-link to="/login" class="py-2 px-3 hover:bg-sky-500 hover:shadow cursor-pointer rounded-lg transition-colors text-white">Login</router-link>
							<router-link to="/register" class="py-2 px-3 bg-blue-800/50 hover:bg-blue-800 cursor-pointer rounded-lg transition-colors">Register</router-link>
						</template>
						<template v-else>
							<router-link to="/help" :class="desktopLinkClasses('help')" class="py-2 px-3 rounded-lg transition-colors">Help</router-link>
							<button @click="handleLogout" class="py-2 px-3 bg-blue-800/50 hover:bg-blue-800 cursor-pointer rounded-lg transition-colors">Log out</button>
						</template>
					</div>

					<!-- Toggle menu mobile -->
					<div class="lg:hidden ml-auto">
						<button @click="$emit('toggleMobileMenu')" class="p-2 rounded-lg hover:bg-sky-100 cursor-pointer flex transition-all duration-150 ease-in-out text-white hover:text-sky-700">
							<i class="ph ph-list-dashes text-3xl"></i>
						</button>
					</div>
				</div>
			</div>
		</nav>

		<!-- Mobile menu overlay -->
		<transition name="mobile-menu" enter-active-class="transition duration-100 ease-out" enter-from-class="transform opacity-0 scale-95 -translate-y-2" enter-to-class="transform opacity-100 scale-100 translate-y-0" leave-active-class="transition duration-100 ease-in" leave-from-class="transform opacity-100 scale-100 translate-y-0" leave-to-class="transform opacity-0 scale-95 -translate-y-2">
			<div v-if="mobileMenuOpen" class="absolute top-full inset-x-2 bg-white rounded-lg shadow-md z-10 overflow-hidden max-w-3xl mx-auto lg:hidden">
				<div class="p-4 space-y-2">
					<!-- Home -->
					<router-link to="/" class="flex items-center p-3 rounded-lg transition-colors text-sky-700 hover:bg-sky-50" exact-active-class="bg-sky-50 font-semibold" @click="$emit('toggleMobileMenu')">
						<i class="ph ph-house text-xl mr-2 leading-none"></i>
						Home
					</router-link>

					<!-- For connected users -->
					<template v-if="authStore.isAuthenticated.value">
						<router-link @click="$emit('toggleMobileMenu')" to="/quiz" class="flex items-center p-3 rounded-lg transition-colors text-sky-700 hover:bg-sky-50" active-class="bg-sky-50 font-semibold">
							<i class="ph ph-list-dashes text-xl mr-2 leading-none"></i>
							Quiz
						</router-link>
						<router-link @click="$emit('toggleMobileMenu')" to="/member-card" class="flex items-center p-3 rounded-lg transition-colors text-sky-700 hover:bg-sky-50" active-class="bg-sky-50 font-semibold">
							<i class="ph ph-identification-card text-xl mr-2 leading-none"></i>
							My Card
						</router-link>
						<router-link @click="$emit('toggleMobileMenu')" to="/profile" class="flex items-center p-3 rounded-lg transition-colors text-sky-700 hover:bg-sky-50" active-class="bg-sky-50 font-semibold">
							<i class="ph ph-user-circle text-xl mr-2 leading-none"></i>
							Profile
						</router-link>
						<router-link @click="$emit('toggleMobileMenu')" to="/help" class="flex items-center p-3 rounded-lg transition-colors text-sky-700 hover:bg-sky-50" active-class="bg-sky-50 font-semibold">
							<i class="ph ph-question text-xl mr-2 leading-none"></i>
							Help
						</router-link>
						<button @click="handleLogout" class="block w-full text-center p-3 bg-sky-600 text-white rounded-lg mt-4 cursor-pointer">Log out</button>
						<template v-if="authStore.isAdmin.value">
							<router-link @click="$emit('toggleMobileMenu')" to="/admin" class="w-full flex items-center justify-center p-3 rounded-lg transition-colors text-white bg-gradient-to-br from-orange-500 to-orange-400 font-semibold hover:to-orange-500 hover:from-orange-400">
								<i class="ph ph-gauge text-xl mr-2 leading-none"></i>
								<span>Admin Panel</span>
							</router-link>
						</template>
					</template>

					<!-- For visitors -->
					<template v-else>
						<router-link @click="$emit('toggleMobileMenu')" to="/login" class="block p-3 rounded-lg transition-colors bg-sky-600 text-sky-50 hover:bg-sky-50" active-class="bg-sky-50 font-semibold">
							<i class="ph ph-sign-in text-xl mr-2"></i>
							Login
						</router-link>
						<router-link @click="$emit('toggleMobileMenu')" to="/register" class="block p-3 rounded-lg transition-colors bg-sky-600 text-sky-50 hover:bg-sky-50" active-class="bg-sky-50 font-semibold">
							<i class="ph ph-user-circle text-xl mr-2"></i>
							Register
						</router-link>
					</template>
				</div>
			</div>
		</transition>
	</div>
</template>

<script>
import { useRoute } from "vue-router";
import authStore from "@/stores/authStore";

export default {
	name: "NavBar",
	props: {
		mobileMenuOpen: Boolean,
	},
	emits: ["toggleMobileMenu", "logout"],
	setup(props, { emit }) {
		const route = useRoute();

		// Helper pour le desktop
		const desktopLinkClasses = (name) => ["py-2 px-3 rounded-lg transition-colors", route.name === name ? "bg-sky-500 shadow-lg font-semibold text-white" : "hover:bg-sky-500 hover:shadow-lg text-gray-100"];

		// Handle logout with auth store update
		const handleLogout = async () => {
			await emit("logout");
			// Update the auth state
			authStore.updateAuthState();
		};

		return {
			authStore,
			desktopLinkClasses,
			handleLogout,
		};
	},
};
</script>
