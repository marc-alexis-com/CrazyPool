// client/src/services/adminService.js
import apiClient from "./apiService";

// Admin service with improved test management and pool management
const adminService = {
	// Statistics -------------------------

	// Get dashboard statistics
	getDashboardStats: async () => {
		try {
			const response = await apiClient.get("/admin/dashboard/stats");
			return response.data;
		} catch (error) {
			console.error("Error fetching dashboard stats:", error);
		}
	},

	// User management -------------------------

	// Get all users
	getUsers: async () => {
		try {
			const response = await apiClient.get("/admin/users");
			return response.data;
		} catch (error) {
			throw error;
		}
	},

	// Get a user by ID
	getUserById: async (userId) => {
		try {
			const response = await apiClient.get(`/admin/users/${userId}`);
			return response.data;
		} catch (error) {
			throw error;
		}
	},

	// Create a new user
	createUser: async (userData) => {
		try {
			const response = await apiClient.post("/admin/users", userData);
			return response.data;
		} catch (error) {
			throw error;
		}
	},

	// Update a user
	updateUser: async (userId, userData) => {
		try {
			const response = await apiClient.put(`/admin/users/${userId}`, userData);
			return response.data;
		} catch (error) {
			throw error;
		}
	},

	// Delete a user
	deleteUser: async (userId) => {
		try {
			const response = await apiClient.delete(`/admin/users/${userId}`);
			return response.data;
		} catch (error) {
			throw error;
		}
	},

	// Reset a user's password
	resetUserPassword: async (userId, passwordData) => {
		try {
			const response = await apiClient.post(`/admin/users/${userId}/reset-password`, passwordData);
			return response.data;
		} catch (error) {
			throw error;
		}
	},

	// Pool management -------------------------

	// Get all pools
	getPools: async () => {
		try {
			const response = await apiClient.get("/admin/pools");
			return response.data;
		} catch (error) {
			throw error;
		}
	},

	// Get a pool by ID
	getPoolById: async (poolId) => {
		try {
			const response = await apiClient.get(`/admin/pools/${poolId}`);
			return response.data;
		} catch (error) {
			throw error;
		}
	},

	// Create a new pool
	createPool: async (poolData) => {
		try {
			const response = await apiClient.post("/admin/pools", poolData);
			return response.data;
		} catch (error) {
			throw error;
		}
	},

	// Update a pool
	updatePool: async (poolId, poolData) => {
		try {
			const response = await apiClient.put(`/admin/pools/${poolId}`, poolData);
			return response.data;
		} catch (error) {
			throw error;
		}
	},

	// Delete a pool
	deletePool: async (poolId) => {
		try {
			const response = await apiClient.delete(`/admin/pools/${poolId}`);
			return response.data;
		} catch (error) {
			throw error;
		}
	},

	// Get members of a pool
	getPoolMembers: async (poolId) => {
		try {
			const response = await apiClient.get(`/admin/pools/${poolId}/members`);
			return response.data;
		} catch (error) {
			throw error;
		}
	},

	// Locker management -------------------------

	// Get lockers for a pool
	getPoolLockers: async (poolId) => {
		try {
			const response = await apiClient.get(`/admin/pools/${poolId}/lockers`);
			return response.data;
		} catch (error) {
			throw error;
		}
	},

	// Add lockers to a poo
	addPoolLockers: async (poolId, lockerData) => {
		console.log(`Adding lockers to pool ${poolId} with data:`, lockerData);
		try {
			const response = await apiClient.post(`/admin/pools/${poolId}/lockers`, lockerData);
			console.log("Add lockers API response:", response.data);
			return response.data;
		} catch (error) {
			console.error("Add lockers API error:", error);
			throw error;
		}
	},

	// Assign a locker to a user
	assignLocker: async (lockerId, userId) => {
		try {
			const response = await apiClient.post(`/admin/lockers/${lockerId}/assign`, { userId });
			return response.data;
		} catch (error) {
			throw error;
		}
	},

	// Unassign a locker
	unassignLocker: async (lockerId) => {
		try {
			const response = await apiClient.post(`/admin/lockers/${lockerId}/unassign`);
			return response.data;
		} catch (error) {
			throw error;
		}
	},

	// Test management -------------------------

	// Get all test results
	getTestResults: async () => {
		try {
			const response = await apiClient.get("/admin/tests/results");
			return response.data;
		} catch (error) {
			throw error;
		}
	},

	// Update a test result
	updateTestResult: async (userId, testData) => {
		try {
			const response = await apiClient.put(`/admin/tests/results/${userId}`, testData);
			return response.data;
		} catch (error) {
			throw error;
		}
	},

	// Reset a user's test
	resetUserTest: async (userId) => {
		try {
			const response = await apiClient.delete(`/admin/users/${userId}/test`);
			return response.data;
		} catch (error) {
			throw error;
		}
	},

	// User pool reassignment -------------------------

	// Reassign a user to a different pool
	reassignUserPool: async (userId, poolId, lockerId = null) => {
		try {
			const response = await apiClient.post(`/admin/users/${userId}/reassign`, {
				poolId,
				lockerId,
			});
			return response.data;
		} catch (error) {
			throw error;
		}
	},

	// Recent activities -------------------------

	// Get recent activities
	getRecentActivities: async () => {
		try {
			const response = await apiClient.get("/admin/activities");
			return response.data;
		} catch (error) {
			console.error("Error fetching activities:", error);
			// Return empty array as fallback
			return [];
		}
	},

	// Upload pool image
	uploadPoolImage: async (poolId, imageFile) => {
		try {
			const formData = new FormData();
			formData.append("image", imageFile);

			const response = await apiClient.post(`/admin/pools/${poolId}/upload-image`, formData, {
				headers: {
					"Content-Type": "multipart/form-data",
				},
			});

			return response.data;
		} catch (error) {
			throw error;
		}
	},

	// Simple locker adder - alternative implementation
	addSimpleLockers: async (poolId, data) => {
		try {
			const response = await apiClient.post(`/admin/pools/${poolId}/simple-lockers`, data);
			return response.data;
		} catch (error) {
			console.error("Simple locker add error:", error);
			throw error;
		}
	},
};

export default adminService;
