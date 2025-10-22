// src/stores/authStore.js
import { ref } from "vue";
import authService from "../services/authService";

// Create a reactive state that can be imported from any component
const currentUser = ref(authService.getCurrentUser());
const isAuthenticated = ref(authService.isAuthenticated());
const isAdmin = ref(authService.isAdmin());

// Expose a method to update the auth state after login/logout
const updateAuthState = () => {
	currentUser.value = authService.getCurrentUser();
	isAuthenticated.value = authService.isAuthenticated();
	isAdmin.value = authService.isAdmin();
};

export default {
	currentUser,
	isAuthenticated,
	isAdmin,
	updateAuthState,
};
