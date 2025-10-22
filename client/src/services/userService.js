// client/src/services/userService.js
import apiClient from "./apiService";

// User service
const userService = {
	// Get user profile
	getProfile: async () => {
		try {
			const response = await apiClient.get("/users/profile");
			return response.data;
		} catch (error) {
			throw error;
		}
	},

	// Update user profile
	updateProfile: async (userData) => {
		try {
			const response = await apiClient.put("/users/profile", userData);
			return response.data;
		} catch (error) {
			throw error;
		}
	},

	// Update user password
	updatePassword: async (passwordData) => {
		try {
			const response = await apiClient.put("/users/password", passwordData);
			return response.data;
		} catch (error) {
			throw error;
		}
	},

	// Get user test results
	getTestResults: async () => {
		try {
			const response = await apiClient.get("/users/test-results");
			return response.data;
		} catch (error) {
			throw error;
		}
	},

	// Get user membership card
	getMembershipCard: async () => {
		try {
			const response = await apiClient.get("/users/member-card");
			return response.data;
		} catch (error) {
			throw error;
		}
	},
};

export default userService;
