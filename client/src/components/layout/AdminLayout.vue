<!-- client/components/layout/AdminLayout.vue -->
<template>
	<div class="min-h-screen flex flex-col">
		<AdminNavBar @logout="logout" />
		<main class="flex-grow container mx-auto px-4 py-6">
			<div class="mb-6 flex items-center">
				<h1 class="text-3xl font-bold text-blue-800">{{ pageTitle }}</h1>
				<slot name="page-actions"></slot>
			</div>
			<slot />
		</main>
		<footer class="bg-blue-900 text-white py-4 text-center">
			<div class="container mx-auto">
				<p>© {{ new Date().getFullYear() }} CrazyPool Admin Panel</p>
			</div>
		</footer>
	</div>
</template>

<script>
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import authService from "../../services/authService";
import authStore from "../../stores/authStore";
import AdminNavBar from "./AdminNavBar.vue";

export default {
	name: "AdminLayout",
	components: {
		AdminNavBar,
	},
	setup() {
		const route = useRoute();
		const router = useRouter();

		// Get page title based on route
		const pageTitle = computed(() => {
			switch (route.name) {
				case "admin":
					return "Admin Dashboard";
				case "adminUsers":
					return "User Management";
				case "adminPools":
					return "Pool Management";
				case "adminUserDetail":
					return "User Details";
				default:
					return "Admin Panel";
			}
		});

		const logout = async () => {
			await authService.logout();
			// Update the auth state
			authStore.updateAuthState();
			router.push("/login");
		};

		return {
			pageTitle,
			logout,
		};
	},
};
</script>
