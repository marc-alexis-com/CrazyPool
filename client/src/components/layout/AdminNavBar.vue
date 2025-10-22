<!-- client/src/components/layout/AdminNavBar.vue -->
<template>
	<div class="relative">
		<!-- Main navigation bar -->
		<nav class="bg-gradient-to-br from-blue-700 to-blue-900 text-white rounded-lg shadow-md m-2">
			<div class="container mx-auto px-4">
				<div class="flex items-center relative py-3">
					<!-- Logo + label ADMIN -->
					<div class="flex items-center">
						<div class="text-2xl font-gothic">CrazyPool</div>
						<div class="ml-2 bg-white text-blue-800 px-2 py-0.5 rounded-lg text-xs font-semibold">ADMIN</div>
					</div>

					<!-- Liens desktop centrés -->
					<div class="hidden lg:flex space-x-4 absolute left-1/2 transform -translate-x-1/2">
						<router-link to="/admin" class="py-2 px-3 rounded-lg flex items-center transition-colors hover:bg-blue-600" exact-active-class="bg-blue-600 shadow-lg font-semibold">
							<i class="ph ph-chart-pie-slice text-xl mr-1"></i>
							Dashboard
						</router-link>

						<router-link to="/admin/users" class="py-2 px-3 rounded-lg flex items-center transition-colors hover:bg-blue-600" exact-active-class="bg-blue-600 shadow-lg font-semibold">
							<i class="ph ph-users text-xl mr-1"></i>
							Users
						</router-link>

						<router-link to="/admin/pools" class="py-2 px-3 rounded-lg flex items-center transition-colors hover:bg-blue-600" exact-active-class="bg-blue-600 shadow-lg font-semibold">
							<i class="ph ph-swimming-pool text-xl mr-1"></i>
							Pools
						</router-link>
					</div>

					<!-- Actions desktop à droite -->
					<div class="hidden lg:flex items-center space-x-3 ml-auto">
						<router-link to="/" class="py-2 px-3 hover:bg-blue-600 cursor-pointer rounded-lg transition-colors flex items-center">
							<i class="ph ph-house text-xl mr-1"></i>
							Frontend
						</router-link>
						<button @click="handleLogout" class="py-2 px-3 bg-blue-800 hover:bg-blue-700 cursor-pointer rounded-lg transition-colors flex items-center">
							<i class="ph ph-sign-out text-xl mr-1"></i>
							Logout
						</button>
					</div>

					<!-- Toggle menu mobile -->
					<div class="lg:hidden ml-auto">
						<button @click="toggleMobileMenu" class="p-2 rounded-lg hover:bg-blue-600 cursor-pointer flex transition duration-150 ease-in-out text-white">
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
					<router-link to="/admin" class="flex items-center p-3 rounded-lg transition-colors text-blue-700 hover:bg-blue-50" exact-active-class="bg-blue-50 font-semibold" @click="closeMobileMenu">
						<i class="ph ph-chart-pie-slice text-xl mr-2"></i>
						Dashboard
					</router-link>

					<router-link to="/admin/users" class="flex items-center p-3 rounded-lg transition-colors text-blue-700 hover:bg-blue-50" exact-active-class="bg-blue-50 font-semibold" @click="closeMobileMenu">
						<i class="ph ph-users text-xl mr-2"></i>
						Users
					</router-link>

					<router-link to="/admin/pools" class="flex items-center p-3 rounded-lg transition-colors text-blue-700 hover:bg-blue-50" exact-active-class="bg-blue-50 font-semibold" @click="closeMobileMenu">
						<i class="ph ph-swimming-pool text-xl mr-2"></i>
						Pools
					</router-link>

					<div class="border-t border-gray-200 mt-3 pt-3">
						<router-link to="/" class="flex items-center p-3 rounded-lg transition-colors text-blue-700 hover:bg-blue-50" @click="closeMobileMenu">
							<i class="ph ph-house text-xl mr-2"></i>
							View Frontend
						</router-link>
						<button @click="handleLogout" class="block w-full text-center p-3 bg-blue-700 text-white rounded-lg mt-4 cursor-pointer flex items-center justify-center">
							<i class="ph ph-sign-out text-xl mr-2"></i>
							Logout
						</button>
					</div>
				</div>
			</div>
		</transition>
	</div>
</template>

<script>
import { ref } from "vue";
import authStore from "@/stores/authStore";

export default {
	name: "AdminNavBar",
	emits: ["logout"],
	setup(_, { emit }) {
		const mobileMenuOpen = ref(false);

		const toggleMobileMenu = () => {
			mobileMenuOpen.value = !mobileMenuOpen.value;
		};
		const closeMobileMenu = () => {
			mobileMenuOpen.value = false;
		};

		const handleLogout = async () => {
			await emit("logout");
			authStore.updateAuthState();
		};

		return {
			mobileMenuOpen,
			toggleMobileMenu,
			closeMobileMenu,
			handleLogout,
			authStore,
		};
	},
};
</script>
