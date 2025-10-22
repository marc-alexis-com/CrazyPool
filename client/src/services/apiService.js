// client/src/services/apiService.js
import axios from "axios";

// Get the API base URL from environment or use a fallback
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";
console.log("API_BASE_URL:", API_BASE_URL);

const apiClient = axios.create({
	baseURL: API_BASE_URL,
	withCredentials: true,
	headers: {
		"Content-Type": "application/json",
		Accept: "application/json",
	},
});

// Request interceptor for adding authentication token
apiClient.interceptors.request.use(
	(config) => {
		const token = localStorage.getItem("token");
		if (token) {
			config.headers["Authorization"] = `Bearer ${token}`;
		}
		return config;
	},
	(error) => {
		return Promise.reject(error);
	}
);

// Response interceptor for handling errors
apiClient.interceptors.response.use(
	(response) => {
		return response;
	},
	(error) => {
		// Handle 401 Unauthorized errors (expired token or not authenticated)
		if (error.response && error.response.status === 401) {
			// Clear authentication data and redirect to login
			localStorage.removeItem("token");
			localStorage.removeItem("user");
			window.location.href = "/login";
		}
		return Promise.reject(error);
	}
);

export default apiClient;
