<!-- client/src/App.vue -->
<template>
	<div>
		<!-- Utiliser un layout conditionnel complet, pas juste des éléments conditionnels -->
		<div v-if="isAdminRoute" class="min-h-screen flex flex-col">
			<router-view />
		</div>
		<div v-else class="min-h-screen flex flex-col">
			<NavBar :mobileMenuOpen="mobileMenuOpen" @toggleMobileMenu="toggleMobileMenu" @logout="logout" />
			<main class="flex-grow container mx-auto px-4 py-8">
				<router-view v-slot="{ Component }">
					<transition name="page" mode="out-in" appear>
						<component :is="Component" class="page" />
					</transition>
				</router-view>
			</main>
			<Footer />
		</div>
	</div>
</template>

<script>
import { ref, computed } from "vue";
import { useRouter, useRoute } from "vue-router";
import NavBar from "./components/layout/NavBar.vue";
import Footer from "./components/layout/Footer.vue";
import authService from "./services/authService";
import authStore from "./stores/authStore";

export default {
	components: {
		NavBar,
		Footer,
	},
	setup() {
		const router = useRouter();
		const route = useRoute();
		const mobileMenuOpen = ref(false);

		// Détermine si la route actuelle est une route d'administration
		const isAdminRoute = computed(() => {
			return route.path.startsWith("/admin");
		});

		const toggleMobileMenu = () => {
			mobileMenuOpen.value = !mobileMenuOpen.value;
		};

		const logout = async () => {
			await authService.logout();
			// Update auth state in the store
			authStore.updateAuthState();
			mobileMenuOpen.value = false;
			router.push("/login");
		};

		return { mobileMenuOpen, toggleMobileMenu, logout, isAdminRoute };
	},
};
</script>

<style>
.page {
	opacity: 0;
	transform: scale(0.99);
	animation: page-in 0.4s ease forwards;
}

@keyframes page-in {
	to {
		opacity: 1;
		transform: scale(1);
	}
}
</style>
