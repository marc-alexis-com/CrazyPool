// client/src/services/quizService.js
import apiClient from "./apiService";

// Quiz service
const quizService = {
	// Get quiz questions
	getQuestions: async () => {
		try {
			const response = await apiClient.get("/tests/questions");
			return response.data;
		} catch (error) {
			throw error;
		}
	},

	// Submit quiz results
	submitResults: async (resultsData) => {
		try {
			// Make sure authentication token is set
			const token = localStorage.getItem("token");
			if (!token) {
				console.error("No authentication token found");
				throw new Error("Authentication required");
			}

			const response = await apiClient.post("tests/submit", resultsData);
			return response.data;
		} catch (error) {
			console.error("Error details:", error);
			throw error;
		}
	},

	// Get user's test history
	getTestHistory: async () => {
		try {
			const response = await apiClient.get("/tests/history");
			return response.data;
		} catch (error) {
			throw error;
		}
	},

	// Reset test (allows user to retake the test)
	resetTest: async (userId) => {
		try {
			const response = await apiClient.delete(`/tests/reset/${userId}`);
			return response.data;
		} catch (error) {
			throw error;
		}
	},
};

export default quizService;
