<!-- client/src/components/layout/MainLayout.vue -->
<template>
	<div class="min-h-screen flex flex-col">
		<NavBar :mobileMenuOpen="mobileMenuOpen" @toggleMobileMenu="toggleMobileMenu" @logout="logout" />

		<!-- Main content area with transition -->
		<transition name="page" mode="out-in" appear>
			<main class="flex-grow container mx-auto px-4 py-8 page">
				<slot />
			</main>
		</transition>

		<Footer />
	</div>
</template>

<script>
import { ref, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import NavBar from "./NavBar.vue";
import Footer from "./Footer.vue";
import authService from "../../services/authService";

export default {
	name: "MainLayout",
	components: { NavBar, Footer },
	setup() {
		const router = useRouter();
		const route = useRoute();
		const mobileMenuOpen = ref(false);

		// Detect if user is admin and redirect to admin dashboard if needed
		onMounted(() => {
			const isAdmin = authService.isAdmin();
			const isAdminRoute = route.path.startsWith("/admin");

			// If admin user on a non-admin route, suggest redirecting to admin dashboard
			if (isAdmin && !isAdminRoute) {
				// Here we could show a notification suggesting to go to admin panel
				console.log("Admin user detected on frontend route");
			}
		});

		const toggleMobileMenu = () => {
			mobileMenuOpen.value = !mobileMenuOpen.value;
		};

		const logout = async () => {
			await authService.logout();
			mobileMenuOpen.value = false;
			router.push("/login");
		};

		return { mobileMenuOpen, toggleMobileMenu, logout };
	},
};
</script>
