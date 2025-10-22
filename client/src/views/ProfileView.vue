<!-- client/src/views/ProfileView.vue -->
<template>
	<div class="max-w-4xl mx-auto">
		<!-- Page heading -->
		<div class="flex items-center justify-between mb-6">
			<h1 class="text-3xl font-bold text-sky-800">My Profile</h1>
			<div>
				<Button @click="editMode = !editMode" variant="outline" :iconRight="editMode ? 'ph ph-x' : 'ph ph-pencil'">
					{{ editMode ? "Cancel" : "Edit Profile" }}
				</Button>
			</div>
		</div>

		<!-- Alert for messages -->
		<Alert v-if="alert.show" :type="alert.type" :title="alert.title" :message="alert.message" class="mb-6" />

		<!-- Profile content -->
		<div class="bg-white rounded-lg shadow-md overflow-hidden">
			<div class="md:flex">
				<!-- Left side -->
				<div class="md:w-1/3 bg-gradient-to-br from-sky-500 to-blue-600 text-white p-6">
					<div class="flex flex-col items-center">
						<div :class="['h-32 w-32 rounded-full flex items-center justify-center mb-4', getAvatarClass(user.photoId)]">
							<span class="text-5xl font-bold">{{ userInitials }}</span>
						</div>
						<h2 class="text-2xl font-bold mb-1">{{ user.firstName }} {{ user.lastName }}</h2>
						<p class="text-sky-100 mb-4">{{ user.username }}</p>

						<div v-if="!editMode" class="text-center">
							<p class="text-sky-100 text-sm mb-2">Member since</p>
							<p class="font-semibold">{{ memberSince }}</p>
						</div>

						<div v-if="editMode" class="mt-4 w-full">
							<label class="block text-sm font-medium text-sky-100 mb-1">Change Avatar</label>
							<div class="grid grid-cols-5 gap-2">
								<div v-for="id in 5" :key="id" :class="['w-12 h-12 rounded-full cursor-pointer border-2 flex items-center justify-center', form.photoId === id ? 'border-white' : 'border-sky-400 hover:border-white']" @click="form.photoId = id">
									<span :class="getAvatarText(id)">{{ id }}</span>
								</div>
							</div>
						</div>
					</div>
				</div>

				<!-- Right side -->
				<div class="md:w-2/3 p-6">
					<div v-if="!editMode">
						<div class="grid grid-cols-1 md:grid-cols-2 gap-6">
							<div>
								<h3 class="text-sm font-medium text-gray-500 mb-1">Username</h3>
								<p class="text-sky-900">{{ user.username }}</p>
							</div>
							<div>
								<h3 class="text-sm font-medium text-gray-500 mb-1">Email</h3>
								<p class="text-sky-900">{{ user.email }}</p>
							</div>
							<div>
								<h3 class="text-sm font-medium text-gray-500 mb-1">First Name</h3>
								<p class="text-sky-900">{{ user.firstName }}</p>
							</div>
							<div>
								<h3 class="text-sm font-medium text-gray-500 mb-1">Last Name</h3>
								<p class="text-sky-900">{{ user.lastName }}</p>
							</div>
							<div>
								<h3 class="text-sm font-medium text-gray-500 mb-1">Date of Birth</h3>
								<p class="text-sky-900">{{ formattedDateOfBirth }}</p>
							</div>
							<div>
								<h3 class="text-sm font-medium text-gray-500 mb-1">Account Type</h3>
								<p class="text-sky-900">{{ user.userType === "admin" ? "Administrator" : "Member" }}</p>
							</div>
						</div>

						<div class="mt-8 border-t border-gray-200 pt-4">
							<h3 class="text-lg font-semibold text-sky-800 mb-4">Swimming Status</h3>

							<div v-if="hasCompletedQuiz" class="grid grid-cols-1 md:grid-cols-3 gap-4">
								<div class="bg-sky-50 p-4 rounded-lg">
									<h4 class="text-sm font-medium text-gray-500 mb-1">Swimmer Type</h4>
									<p class="text-sky-900 font-semibold">{{ swimmerType }}</p>
								</div>
								<div class="bg-sky-50 p-4 rounded-lg">
									<h4 class="text-sm font-medium text-gray-500 mb-1">Assigned Pool</h4>
									<p class="text-sky-900 font-semibold">{{ assignedPool }}</p>
								</div>
								<div class="bg-sky-50 p-4 rounded-lg">
									<h4 class="text-sm font-medium text-gray-500 mb-1">Test Score</h4>
									<p class="text-sky-900 font-semibold">{{ testScore }} / 45</p>
								</div>
							</div>

							<div v-else class="bg-sky-50 p-4 rounded-lg">
								<p class="text-sky-700">You haven't completed the swimming aptitude test yet.</p>
								<router-link to="/quiz" class="inline-block mt-2 text-sky-600 hover:underline"> Take the test now </router-link>
							</div>
						</div>
					</div>

					<!-- Edit form -->
					<div v-else>
						<form @submit.prevent="updateProfile" class="space-y-4">
							<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
								<Input id="firstName" v-model="form.firstName" label="First Name" :validation-status="errors.firstName ? 'error' : ''" :helper-text="errors.firstName" @blur="validateField('firstName')" />
								<Input id="lastName" v-model="form.lastName" label="Last Name" :validation-status="errors.lastName ? 'error' : ''" :helper-text="errors.lastName" @blur="validateField('lastName')" />
								<Input id="email" v-model="form.email" type="email" label="Email" :validation-status="errors.email ? 'error' : ''" :helper-text="errors.email" @blur="validateField('email')" />
								<Input id="dateOfBirth" v-model="form.dateOfBirth" type="date" label="Date of Birth" :validation-status="errors.dateOfBirth ? 'error' : ''" :helper-text="errors.dateOfBirth" @blur="validateField('dateOfBirth')" />
							</div>

							<div class="border-t border-gray-200 pt-4 mt-6">
								<h3 class="text-lg font-semibold text-sky-800 mb-4">Change Password (Optional)</h3>

								<div class="space-y-4">
									<Input id="currentPassword" v-model="form.currentPassword" type="password" label="Current Password" :validation-status="errors.currentPassword ? 'error' : ''" :helper-text="errors.currentPassword" />
									<Input id="newPassword" v-model="form.newPassword" type="password" label="New Password" :validation-status="errors.newPassword ? 'error' : ''" :helper-text="errors.newPassword" />
									<Input id="confirmPassword" v-model="form.confirmPassword" type="password" label="Confirm New Password" :validation-status="errors.confirmPassword ? 'error' : ''" :helper-text="errors.confirmPassword" />
								</div>
							</div>

							<div class="flex justify-end space-x-3 pt-4">
								<Button @click="editMode = false" variant="outline" type="button"> Cancel </Button>
								<Button type="submit" variant="primary" :disabled="isSubmitting">
									{{ isSubmitting ? "Saving..." : "Save Changes" }}
								</Button>
							</div>
						</form>
					</div>
				</div>
			</div>
		</div>
	</div>
</template>

<script>
import { ref, reactive, computed, onMounted } from "vue";
import Input from "../components/forms/Input.vue";
import Button from "../components/ui/Button.vue";
import Alert from "../components/ui/Alert.vue";
import authService from "../services/authService";
import userService from "../services/userService";

export default {
	name: "ProfileView",
	components: {
		Input,
		Button,
		Alert,
	},
	setup() {
		// State
		const user = reactive({
			id: null,
			username: "",
			email: "",
			firstName: "",
			lastName: "",
			dateOfBirth: "",
			photoId: 1,
			userType: "member",
			creationDate: null,
		});

		const editMode = ref(false);
		const isSubmitting = ref(false);
		const isLoading = ref(true);

		// Form data for editing
		const form = reactive({
			firstName: "",
			lastName: "",
			email: "",
			dateOfBirth: "",
			photoId: 1,
			currentPassword: "",
			newPassword: "",
			confirmPassword: "",
		});

		// Validation errors
		const errors = reactive({
			firstName: "",
			lastName: "",
			email: "",
			dateOfBirth: "",
			currentPassword: "",
			newPassword: "",
			confirmPassword: "",
		});

		// Alert state
		const alert = reactive({
			show: false,
			type: "info",
			title: "",
			message: "",
		});

		// Test results (would come from API)
		const hasCompletedQuiz = ref(false);
		const swimmerType = ref("");
		const assignedPool = ref("");
		const testScore = ref(0);

		// Computed properties
		const userInitials = computed(() => {
			if (!user.firstName && !user.lastName) return "";
			return (user.firstName.charAt(0) + user.lastName.charAt(0)).toUpperCase();
		});

		const formattedDateOfBirth = computed(() => {
			if (!user.dateOfBirth) return "";
			return new Date(user.dateOfBirth).toLocaleDateString();
		});

		const memberSince = computed(() => {
			if (!user.creationDate) return "";
			return new Date(user.creationDate).toLocaleDateString();
		});

		// Function to get avatar class based on ID
		const getAvatarClass = (id) => {
			const colors = ["bg-sky-300", "bg-green-300", "bg-purple-300", "bg-amber-300", "bg-teal-300"];
			return colors[id - 1] || colors[0];
		};

		const getAvatarText = (id) => {
			const colors = ["text-sky-800", "text-green-800", "text-purple-800", "text-amber-800", "text-teal-800"];
			return `${colors[id - 1] || colors[0]} text-sm font-bold`;
		};

		// Load user profile data
		const loadUserProfile = async () => {
			try {
				isLoading.value = true;

				// For now, we'll use the user data from auth service
				// In a real implementation, we would fetch from API
				const userData = authService.getCurrentUser();

				if (userData) {
					Object.assign(user, {
						id: userData.id,
						username: userData.username,
						email: userData.email,
						firstName: userData.firstName,
						lastName: userData.lastName,
						photoId: userData.photoId || 1,
						userType: userData.userType || "member",
						dateOfBirth: userData.dateOfBirth, // Ajoutez cette ligne
						creationDate: new Date().toISOString(),
					});

					// Initialize form with current values
					Object.assign(form, {
						firstName: user.firstName,
						lastName: user.lastName,
						email: user.email,
						photoId: user.photoId,
						dateOfBirth: user.dateOfBirth || "", // Format date for input if needed
					});

					// Récupérer les données réelles du test depuis l'API
					try {
						const quizResults = await userService.getTestResults();
						hasCompletedQuiz.value = quizResults.hasCompletedTest;

						if (hasCompletedQuiz.value && quizResults.testResult) {
							swimmerType.value = quizResults.testResult.levelDetermined;
							assignedPool.value = quizResults.membershipInfo?.poolName || "Not assigned";
							testScore.value = quizResults.testResult.score;
						} else {
							swimmerType.value = "Not determined";
							assignedPool.value = "Not assigned";
							testScore.value = 0;
						}
					} catch (error) {
						console.error("Failed to load quiz results:", error);
						hasCompletedQuiz.value = false;
						swimmerType.value = "Not determined";
						assignedPool.value = "Not assigned";
						testScore.value = 0;
					}
				}
			} catch (error) {
				console.error("Error loading profile:", error);
				alert.show = true;
				alert.type = "error";
				alert.title = "Error";
				alert.message = "Failed to load profile data";
			} finally {
				isLoading.value = false;
			}
		};

		// Validation functions
		const validateField = (field) => {
			errors[field] = "";

			switch (field) {
				case "firstName":
					if (!form.firstName.trim()) {
						errors.firstName = "First name is required";
					}
					break;

				case "lastName":
					if (!form.lastName.trim()) {
						errors.lastName = "Last name is required";
					}
					break;

				case "email":
					if (!form.email.trim()) {
						errors.email = "Email is required";
					} else if (!/^\S+@\S+\.\S+$/.test(form.email)) {
						errors.email = "Please enter a valid email address";
					}
					break;

				case "dateOfBirth":
					if (!form.dateOfBirth) {
						errors.dateOfBirth = "Date of birth is required";
					} else {
						const birthDate = new Date(form.dateOfBirth);
						const today = new Date();
						const age = today.getFullYear() - birthDate.getFullYear();

						if (age < 5) {
							errors.dateOfBirth = "You must be at least 5 years old";
						} else if (age > 120) {
							errors.dateOfBirth = "Please enter a valid date of birth";
						}
					}
					break;

				case "currentPassword":
					if (form.newPassword && !form.currentPassword) {
						errors.currentPassword = "Current password is required to set a new password";
					}
					break;

				case "newPassword":
					if (form.newPassword && form.newPassword.length < 6) {
						errors.newPassword = "New password must be at least 6 characters long";
					}
					break;

				case "confirmPassword":
					if (form.newPassword && form.newPassword !== form.confirmPassword) {
						errors.confirmPassword = "Passwords do not match";
					}
					break;
			}

			return !errors[field];
		};

		const validateForm = () => {
			// Validate required fields
			const requiredFields = ["firstName", "lastName", "email", "dateOfBirth"];
			let isValid = true;

			requiredFields.forEach((field) => {
				if (!validateField(field)) {
					isValid = false;
				}
			});

			// Validate password fields only if trying to change password
			if (form.newPassword || form.currentPassword || form.confirmPassword) {
				["currentPassword", "newPassword", "confirmPassword"].forEach((field) => {
					if (!validateField(field)) {
						isValid = false;
					}
				});
			}

			return isValid;
		};

		// Update profile
		const updateProfile = async () => {
			if (!validateForm()) {
				alert.show = true;
				alert.type = "error";
				alert.title = "Validation Error";
				alert.message = "Please correct the errors in the form";
				return;
			}

			try {
				isSubmitting.value = true;

				// For now, just update the local data
				// In a real implementation, we would send to API
				Object.assign(user, {
					firstName: form.firstName,
					lastName: form.lastName,
					email: form.email,
					photoId: form.photoId,
					dateOfBirth: form.dateOfBirth,
				});

				// Update the user in localStorage
				const currentUser = authService.getCurrentUser();
				if (currentUser) {
					const updatedUser = {
						...currentUser,
						firstName: form.firstName,
						lastName: form.lastName,
						email: form.email,
						photoId: form.photoId,
						dateOfBirth: form.dateOfBirth, // Ajoutez cette ligne
					};
					localStorage.setItem("user", JSON.stringify(updatedUser));
				}

				// Show success message
				alert.show = true;
				alert.type = "success";
				alert.title = "Success";
				alert.message = "Profile updated successfully";

				// Exit edit mode
				editMode.value = false;

				// Clear password fields
				form.currentPassword = "";
				form.newPassword = "";
				form.confirmPassword = "";
				console.log("Updated user in localStorage:", JSON.parse(localStorage.getItem("user")));
			} catch (error) {
				console.error("Error updating profile:", error);
				alert.show = true;
				alert.type = "error";
				alert.title = "Error";
				alert.message = "Failed to update profile";
			} finally {
				isSubmitting.value = false;
			}
		};

		// Initialize
		onMounted(() => {
			loadUserProfile();
		});

		return {
			user,
			form,
			errors,
			alert,
			editMode,
			isSubmitting,
			isLoading,
			hasCompletedQuiz,
			swimmerType,
			assignedPool,
			testScore,
			userInitials,
			formattedDateOfBirth,
			memberSince,
			getAvatarClass,
			getAvatarText,
			validateField,
			updateProfile,
		};
	},
};
</script>
