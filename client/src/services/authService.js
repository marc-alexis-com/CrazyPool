// client/src/services/authService.js
import apiClient from "./apiService";

// Authentication service
const authService = {
	// Register new user
	register: async (userData) => {
		try {
			const response = await apiClient.post("/auth/register", userData);
			if (response.data.accessToken) {
				localStorage.setItem("token", response.data.accessToken);

				// Assurez-vous que la dateOfBirth est incluse dans l'objet utilisateur
				const userToStore = {
					...response.data.user,
					dateOfBirth: userData.dateOfBirth, // Ajouter la date de naissance des données originales
				};

				localStorage.setItem("user", JSON.stringify(userToStore));
			}
			return response.data;
		} catch (error) {
			throw error;
		}
	},

	// Login user
	login: async (credentials) => {
		try {
			const response = await apiClient.post("/auth/login", credentials);
			if (response.data.accessToken) {
				localStorage.setItem("token", response.data.accessToken);
				localStorage.setItem("user", JSON.stringify(response.data.user));
			}
			return response.data;
		} catch (error) {
			throw error;
		}
	},

	// Logout user
	logout: async () => {
		try {
			await apiClient.post("/auth/logout");
			localStorage.removeItem("token");
			localStorage.removeItem("user");
		} catch (error) {
			console.error("Logout error:", error);
			// Still remove items from localStorage even if API call fails
			localStorage.removeItem("token");
			localStorage.removeItem("user");
		}
	},

	// Get current authenticated user
	getCurrentUser: () => {
		const userStr = localStorage.getItem("user");
		return userStr ? JSON.parse(userStr) : null;
	},

	// Check if user is authenticated
	isAuthenticated: () => {
		return !!localStorage.getItem("token");
	},

	// Check if user is admin
	isAdmin: () => {
		const user = authService.getCurrentUser();
		return user && user.userType === "admin";
	},
};

export default authService;
