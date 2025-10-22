<!-- client/src/views/admin/UserDetailView.vue -->
<template>
	<AdminLayout>
		<template #page-actions>
			<div class="ml-auto flex items-center space-x-3">
				<Button @click="goBack" variant="outline" iconLeft="ph ph-arrow-left"> Back to Users </Button>
			</div>
		</template>

		<!-- Loading state -->
		<div v-if="isLoading" class="bg-white rounded-lg shadow-md p-8">
			<div class="animate-pulse">
				<div class="flex items-center">
					<div class="rounded-full bg-gray-200 h-20 w-20"></div>
					<div class="ml-4 flex-1">
						<div class="h-5 bg-gray-200 rounded w-1/4 mb-3"></div>
						<div class="h-4 bg-gray-200 rounded w-1/3"></div>
					</div>
				</div>
				<div class="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
					<div v-for="i in 6" :key="i" class="h-8 bg-gray-200 rounded"></div>
				</div>
			</div>
		</div>

		<!-- User not found -->
		<div v-else-if="!user.id" class="bg-white rounded-lg shadow-md p-8 text-center">
			<div class="text-red-600 mb-4">
				<i class="ph ph-warning-circle text-6xl"></i>
			</div>
			<h2 class="text-2xl font-semibold text-red-800 mb-4">User Not Found</h2>
			<p class="text-red-700 mb-8">The user you're looking for doesn't exist or has been deleted.</p>
			<Button @click="goBack" variant="primary">Back to Users</Button>
		</div>

		<!-- User details -->
		<div v-else>
			<!-- Alert for messages -->
			<Alert v-if="alert.show" :type="alert.type" :title="alert.title" :message="alert.message" class="mb-6" />

			<div class="bg-white rounded-lg shadow-md overflow-hidden">
				<!-- User header -->
				<div class="bg-gradient-to-br from-blue-700 to-blue-900 p-6 text-white">
					<div class="flex items-center">
						<div :class="['h-20 w-20 rounded-full flex items-center justify-center mr-6', getAvatarColor(user.photoId)]">
							<span class="text-white text-3xl font-bold">{{ userInitials }}</span>
						</div>
						<div>
							<h2 class="text-2xl font-bold mb-1">{{ user.firstName }} {{ user.lastName }}</h2>
							<p class="text-blue-100 mb-2">{{ user.username }}</p>
							<div class="flex flex-wrap gap-2">
								<span :class="['px-3 py-1 rounded-full bg-blue-600 text-sm', user.userType === 'admin' ? 'bg-red-500' : '']">
									{{ user.userType === "admin" ? "Administrator" : "Member" }}
								</span>
								<span class="px-3 py-1 rounded-full bg-blue-600 text-sm flex items-center">
									<i class="ph ph-calendar mr-1"></i>
									Member since {{ formatDate(user.creationDate) }}
								</span>
							</div>
						</div>
					</div>
				</div>

				<!-- User content tabs -->
				<div class="p-6">
					<!-- Tab navigation -->
					<div class="border-b border-gray-200 mb-6">
						<div class="flex space-x-8">
							<button v-for="tab in tabs" :key="tab.id" @click="activeTab = tab.id" :class="['py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap', activeTab === tab.id ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300']">
								<i :class="['mr-2', tab.icon]"></i>
								{{ tab.label }}
							</button>
						</div>
					</div>

					<!-- Tab content -->
					<!-- Profile tab -->
					<div v-if="activeTab === 'profile'" class="space-y-6">
						<div class="grid grid-cols-1 md:grid-cols-2 gap-6">
							<div>
								<h3 class="text-sm font-medium text-gray-500 mb-1">Email</h3>
								<p class="text-gray-900">{{ user.email }}</p>
							</div>
							<div>
								<h3 class="text-sm font-medium text-gray-500 mb-1">Username</h3>
								<p class="text-gray-900">{{ user.username }}</p>
							</div>
							<div>
								<h3 class="text-sm font-medium text-gray-500 mb-1">First Name</h3>
								<p class="text-gray-900">{{ user.firstName }}</p>
							</div>
							<div>
								<h3 class="text-sm font-medium text-gray-500 mb-1">Last Name</h3>
								<p class="text-gray-900">{{ user.lastName }}</p>
							</div>
							<div>
								<h3 class="text-sm font-medium text-gray-500 mb-1">Date of Birth</h3>
								<p class="text-gray-900">{{ formatDate(user.dateOfBirth) }}</p>
							</div>
							<div>
								<h3 class="text-sm font-medium text-gray-500 mb-1">User Type</h3>
								<p class="text-gray-900">{{ user.userType === "admin" ? "Administrator" : "Member" }}</p>
							</div>
						</div>

						<div class="flex space-x-3 mt-6 pt-6 border-t border-gray-200">
							<Button @click="editUser" variant="outline" iconLeft="ph ph-pencil">Edit Profile</Button>
							<Button @click="showResetPasswordModal = true" variant="outline" iconLeft="ph ph-key">Reset Password</Button>
							<Button @click="showDeleteModal = true" variant="danger" iconLeft="ph ph-trash">Delete User</Button>
							<Button type="button" @click="showTestManagementModal" variant="outline" iconLeft="ph ph-swimming-pool"> Change Pool / Locker </Button>
						</div>
					</div>

					<!-- Test Results tab -->
					<div v-if="activeTab === 'tests'" class="space-y-6">
						<div v-if="!user.testResult" class="bg-blue-50 p-6 rounded-lg text-center">
							<div class="text-blue-600 mb-4">
								<i class="ph ph-info text-5xl"></i>
							</div>
							<h3 class="text-xl font-semibold text-blue-800 mb-2">No Test Results</h3>
							<p class="text-blue-700 mb-6">This user hasn't completed the swimming aptitude test yet.</p>

							<div class="mt-4">
								<Button @click="showTestManagementModal = true" variant="primary"> Create Test Results </Button>
							</div>
						</div>

						<div v-else class="bg-white border border-gray-200 rounded-lg overflow-hidden">
							<div class="bg-blue-50 p-4 border-b border-gray-200">
								<div class="flex justify-between items-center">
									<h3 class="text-lg font-semibold text-blue-800">Test Results</h3>
									<div class="flex gap-2">
										<Button @click="showTestManagementModal = true" variant="outline" size="sm" iconLeft="ph ph-pencil"> Edit Results </Button>
									</div>
								</div>
							</div>

							<div class="p-6">
								<div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
									<div class="bg-blue-50 p-4 rounded-lg">
										<h4 class="text-sm font-medium text-blue-800 mb-1">Score</h4>
										<p class="text-2xl font-bold text-blue-600">{{ user.testResult.score }}<span class="text-sm font-normal text-blue-500">/45</span></p>
									</div>

									<div class="bg-blue-50 p-4 rounded-lg">
										<h4 class="text-sm font-medium text-blue-800 mb-1">Swimmer Type</h4>
										<p class="text-2xl font-bold text-blue-600">{{ user.testResult.levelDetermined }}</p>
									</div>

									<div class="bg-blue-50 p-4 rounded-lg">
										<h4 class="text-sm font-medium text-blue-800 mb-1">Test Date</h4>
										<p class="text-xl font-bold text-blue-600">{{ formatDate(user.testResult.completionDate) }}</p>
									</div>
								</div>

								<div v-if="user.membershipInfo" class="bg-white border border-gray-200 rounded-lg p-4 mb-4">
									<h4 class="text-lg font-semibold text-blue-800 mb-3">Pool Assignment</h4>

									<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
										<div>
											<p class="text-sm text-gray-500 mb-1">Assigned Pool</p>
											<p class="font-medium text-gray-900">{{ user.membershipInfo.poolName }}</p>
										</div>

										<div>
											<p class="text-sm text-gray-500 mb-1">Locker</p>
											<p class="font-medium text-gray-900">#{{ user.membershipInfo.lockerNumber }}</p>
										</div>

										<div>
											<p class="text-sm text-gray-500 mb-1">Card Number</p>
											<p class="font-medium text-gray-900">{{ user.membershipInfo.cardNumber }}</p>
										</div>

										<div>
											<p class="text-sm text-gray-500 mb-1">Expiry Date</p>
											<p class="font-medium text-gray-900">{{ formatDate(user.membershipInfo.expiryDate) }}</p>
										</div>
									</div>
								</div>

								<div v-else class="bg-amber-50 p-4 rounded-lg">
									<div class="flex items-start">
										<i class="ph ph-warning-circle text-amber-500 text-xl mt-0.5 mr-2"></i>
										<p class="text-amber-700">User has test results but hasn't been assigned to a pool yet.</p>
									</div>
								</div>
							</div>
						</div>
					</div>

					<!-- Activity tab -->
					<div v-if="activeTab === 'activity'" class="space-y-6">
						<div class="bg-white border border-gray-200 rounded-lg overflow-hidden">
							<div class="bg-blue-50 p-4 border-b border-gray-200">
								<h3 class="text-lg font-semibold text-blue-800">Recent Activity</h3>
							</div>

							<div class="p-4 divide-y divide-gray-200">
								<div v-if="userActivities.length === 0" class="py-6 text-center text-gray-500">No recent activities found for this user.</div>

								<div v-for="(activity, index) in userActivities" :key="index" class="py-4">
									<div class="flex items-start">
										<div class="bg-blue-100 rounded-full p-2 mr-3 flex">
											<i :class="getActivityIcon(activity.type)" class="text-blue-600 text-lg"></i>
										</div>
										<div class="flex-grow">
											<p class="text-gray-700">{{ activity.description }}</p>
											<p class="text-sm text-gray-500">{{ formatDateTime(activity.date) }}</p>
										</div>
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>

		<!-- Edit User Modal -->
		<div v-if="showEditModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
			<div class="bg-white rounded-lg p-6 max-w-lg w-full">
				<div class="flex justify-between items-center mb-4">
					<h3 class="text-xl font-semibold text-blue-800">Edit User</h3>
					<button @click="showEditModal = false" class="text-gray-500 hover:text-gray-700">
						<i class="ph ph-x text-2xl"></i>
					</button>
				</div>

				<form @submit.prevent="saveUser" class="space-y-4">
					<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
						<Input id="firstName" v-model="userForm.firstName" label="First Name" :validation-status="userFormErrors.firstName ? 'error' : ''" :helper-text="userFormErrors.firstName" />

						<Input id="lastName" v-model="userForm.lastName" label="Last Name" :validation-status="userFormErrors.lastName ? 'error' : ''" :helper-text="userFormErrors.lastName" />
					</div>

					<Input id="email" v-model="userForm.email" type="email" label="Email" :validation-status="userFormErrors.email ? 'error' : ''" :helper-text="userFormErrors.email" />

					<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
						<Input id="dateOfBirth" v-model="userForm.dateOfBirth" type="date" label="Date of Birth" :validation-status="userFormErrors.dateOfBirth ? 'error' : ''" :helper-text="userFormErrors.dateOfBirth" />

						<Select id="userType" v-model="userForm.userType" label="User Type" :validation-status="userFormErrors.userType ? 'error' : ''" :helper-text="userFormErrors.userType">
							<option value="member">Member</option>
							<option value="admin">Administrator</option>
						</Select>
					</div>

					<div>
						<label class="block text-sm font-medium text-blue-800 mb-1">Avatar</label>
						<div class="grid grid-cols-5 gap-2">
							<div v-for="id in 5" :key="id" :class="['w-12 h-12 rounded-full cursor-pointer border-2 flex items-center justify-center', userForm.photoId === id ? 'border-blue-600' : 'border-gray-200 hover:border-blue-400']" @click="userForm.photoId = id">
								<span :class="getAvatarTextColor(id)">{{ id }}</span>
							</div>
						</div>
					</div>

					<div class="flex justify-end space-x-3 pt-4">
						<Button @click="showEditModal = false" variant="outline" type="button"> Cancel </Button>
						<Button type="submit" variant="primary" :disabled="isSubmitting">
							{{ isSubmitting ? "Saving..." : "Save Changes" }}
						</Button>
					</div>
				</form>
			</div>
		</div>

		<!-- Reset Password Modal -->
		<div v-if="showResetPasswordModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
			<div class="bg-white rounded-lg p-6 max-w-md w-full">
				<div class="flex justify-between items-center mb-4">
					<h3 class="text-xl font-semibold text-blue-800">Reset Password</h3>
					<button @click="showResetPasswordModal = false" class="text-gray-500 hover:text-gray-700">
						<i class="ph ph-x text-2xl"></i>
					</button>
				</div>

				<p class="text-gray-700 mb-4">
					Reset password for <span class="font-medium">{{ user.firstName }} {{ user.lastName }}</span>
				</p>

				<form @submit.prevent="resetPassword" class="space-y-4">
					<Input id="newPassword" v-model="resetForm.newPassword" type="password" label="New Password" :validation-status="resetFormErrors.newPassword ? 'error' : ''" :helper-text="resetFormErrors.newPassword" />

					<Input id="confirmNewPassword" v-model="resetForm.confirmNewPassword" type="password" label="Confirm New Password" :validation-status="resetFormErrors.confirmNewPassword ? 'error' : ''" :helper-text="resetFormErrors.confirmNewPassword" />

					<div class="flex justify-end space-x-3 pt-4">
						<Button @click="showResetPasswordModal = false" variant="outline" type="button"> Cancel </Button>
						<Button type="submit" variant="primary" :disabled="isResetting">
							{{ isResetting ? "Resetting..." : "Reset Password" }}
						</Button>
					</div>
				</form>
			</div>
		</div>

		<!-- Delete User Modal -->
		<div v-if="showDeleteModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
			<div class="bg-white rounded-lg p-6 max-w-md w-full">
				<div class="flex flex-col items-center text-center mb-4">
					<div class="h-16 w-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
						<i class="ph ph-trash text-red-600 text-3xl"></i>
					</div>
					<h3 class="text-xl font-semibold text-gray-900 mb-1">Delete User</h3>
					<p class="text-gray-500">
						Are you sure you want to delete <span class="font-medium">{{ user.firstName }} {{ user.lastName }}</span
						>? This action cannot be undone and all associated data will be permanently removed.
					</p>
				</div>

				<div class="flex justify-end space-x-3">
					<Button @click="showDeleteModal = false" variant="outline" type="button"> Cancel </Button>
					<Button @click="deleteUser" variant="danger" :disabled="isDeleting">
						{{ isDeleting ? "Deleting..." : "Delete User" }}
					</Button>
				</div>
			</div>
		</div>

		<!-- Test Management Modal -->
		<TestManagementModal v-if="showTestManagementModal" :userId="userId" @close="showTestManagementModal = false" @updated="fetchUserData" />
	</AdminLayout>
</template>

<script>
import { ref, reactive, computed, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import AdminLayout from "../../components/layout/AdminLayout.vue";
import Button from "../../components/ui/Button.vue";
import Input from "../../components/forms/Input.vue";
import Select from "../../components/forms/Select.vue";
import Alert from "../../components/ui/Alert.vue";
import TestManagementModal from "../../components/admin/TestManagementModal.vue";
import adminService from "../../services/adminService";

export default {
	name: "UserDetailView",
	components: {
		AdminLayout,
		Button,
		Input,
		Select,
		Alert,
		TestManagementModal,
	},
	setup() {
		const route = useRoute();
		const router = useRouter();
		const userId = ref(parseInt(route.params.id, 10));

		// State
		const isLoading = ref(true);
		const isSubmitting = ref(false);
		const isResetting = ref(false);
		const isDeleting = ref(false);

		// Modal states
		const showEditModal = ref(false);
		const showResetPasswordModal = ref(false);
		const showDeleteModal = ref(false);
		const showTestManagementModal = ref(false);

		// User data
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
			testResult: null,
			membershipInfo: null,
		});

		// Tab navigation
		const activeTab = ref("profile");
		const tabs = [
			{ id: "profile", label: "Profile", icon: "ph ph-user" },
			{ id: "tests", label: "Test Results", icon: "ph ph-exam" },
			{ id: "activity", label: "Activity", icon: "ph ph-chart-line" },
		];

		// Edit user form
		const userForm = reactive({
			firstName: "",
			lastName: "",
			email: "",
			dateOfBirth: "",
			userType: "",
			photoId: 1,
		});

		const userFormErrors = reactive({
			firstName: "",
			lastName: "",
			email: "",
			dateOfBirth: "",
			userType: "",
		});

		// Reset password form
		const resetForm = reactive({
			newPassword: "",
			confirmNewPassword: "",
		});

		const resetFormErrors = reactive({
			newPassword: "",
			confirmNewPassword: "",
		});

		// Alert state
		const alert = reactive({
			show: false,
			type: "info",
			title: "",
			message: "",
			timeout: null,
		});

		// User activities (Mock data for now)
		const userActivities = ref([
			{
				type: "registration",
				description: "User registered",
				date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
			},
			{
				type: "quiz",
				description: "Completed swimming aptitude test",
				date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
			},
			{
				type: "pool",
				description: "Assigned to Olympic Pool",
				date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
			},
			{
				type: "login",
				description: "Last login",
				date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
			},
		]);

		// Computed
		const userInitials = computed(() => {
			if (!user.firstName && !user.lastName) return "";
			return (user.firstName.charAt(0) + user.lastName.charAt(0)).toUpperCase();
		});

		// Methods
		const fetchUserData = async () => {
			try {
				isLoading.value = true;
				const userData = await adminService.getUserById(userId.value);

				// Update user object with received data
				Object.assign(user, userData);

				// Initialize form with user data
				userForm.firstName = userData.firstName;
				userForm.lastName = userData.lastName;
				userForm.email = userData.email;
				userForm.dateOfBirth = userData.dateOfBirth; /* DO NOT FORMAT DATA HERE PLZ */
				userForm.userType = userData.userType;
				userForm.photoId = userData.photoId;
			} catch (error) {
				console.error("Error fetching user:", error);
				showAlert("error", "Error", "Failed to load user data");
			} finally {
				isLoading.value = false;
			}
		};

		const validateUserForm = () => {
			// Reset errors
			Object.keys(userFormErrors).forEach((key) => {
				userFormErrors[key] = "";
			});

			let isValid = true;

			if (!userForm.firstName.trim()) {
				userFormErrors.firstName = "First name is required";
				isValid = false;
			}

			if (!userForm.lastName.trim()) {
				userFormErrors.lastName = "Last name is required";
				isValid = false;
			}

			if (!userForm.email.trim()) {
				userFormErrors.email = "Email is required";
			} else if (!/^\S+@\S+\.\S+$/.test(userForm.email)) {
				userFormErrors.email = "Please enter a valid email address";
				isValid = false;
			}

			if (!userForm.dateOfBirth) {
				userFormErrors.dateOfBirth = "Date of birth is required";
				isValid = false;
			}

			return isValid;
		};

		const validateResetForm = () => {
			// Reset errors
			resetFormErrors.newPassword = "";
			resetFormErrors.confirmNewPassword = "";

			let isValid = true;

			if (!resetForm.newPassword) {
				resetFormErrors.newPassword = "New password is required";
				isValid = false;
			} else if (resetForm.newPassword.length < 6) {
				resetFormErrors.newPassword = "Password must be at least 6 characters long";
				isValid = false;
			}

			if (!resetForm.confirmNewPassword) {
				resetFormErrors.confirmNewPassword = "Please confirm the new password";
				isValid = false;
			} else if (resetForm.newPassword !== resetForm.confirmNewPassword) {
				resetFormErrors.confirmNewPassword = "Passwords do not match";
				isValid = false;
			}

			return isValid;
		};

		const editUser = () => {
			showEditModal.value = true;
		};

		const saveUser = async () => {
			if (!validateUserForm()) {
				return;
			}

			try {
				isSubmitting.value = true;

				await adminService.updateUser(user.id, {
					firstName: userForm.firstName,
					lastName: userForm.lastName,
					email: userForm.email,
					dateOfBirth: userForm.dateOfBirth,
					userType: userForm.userType,
					photoId: userForm.photoId,
				});

				// Update local user data
				user.firstName = userForm.firstName;
				user.lastName = userForm.lastName;
				user.email = userForm.email;
				user.dateOfBirth = userForm.dateOfBirth;
				user.userType = userForm.userType;
				user.photoId = userForm.photoId;

				showAlert("success", "Success", "User updated successfully");
				showEditModal.value = false;
			} catch (error) {
				console.error("Error updating user:", error);
				showAlert("error", "Error", "Failed to update user");
			} finally {
				isSubmitting.value = false;
			}
		};

		const resetPassword = async () => {
			if (!validateResetForm()) {
				return;
			}

			try {
				isResetting.value = true;

				await adminService.resetUserPassword(user.id, {
					newPassword: resetForm.newPassword,
				});

				showAlert("success", "Success", "Password has been reset successfully");

				// Clear form and close modal
				resetForm.newPassword = "";
				resetForm.confirmNewPassword = "";
				showResetPasswordModal.value = false;
			} catch (error) {
				console.error("Error resetting password:", error);
				showAlert("error", "Error", "Failed to reset password");
			} finally {
				isResetting.value = false;
			}
		};

		const deleteUser = async () => {
			try {
				isDeleting.value = true;

				await adminService.deleteUser(user.id);

				showAlert("success", "Success", `${user.firstName} ${user.lastName} has been deleted successfully`);

				// Go back to users list after a short delay
				setTimeout(() => {
					router.push("/admin/users");
				}, 1500);
			} catch (error) {
				console.error("Error deleting user:", error);
				showAlert("error", "Error", "Failed to delete user");
				showDeleteModal.value = false;
			} finally {
				isDeleting.value = false;
			}
		};

		const goBack = () => {
			router.push("/admin/users");
		};

		const showAlert = (type, title, message) => {
			// Clear existing timeout
			if (alert.timeout) {
				clearTimeout(alert.timeout);
			}

			// Set alert
			alert.type = type;
			alert.title = title;
			alert.message = message;
			alert.show = true;

			// Auto-hide after 5 seconds
			alert.timeout = setTimeout(() => {
				alert.show = false;
			}, 5000);
		};

		const formatDate = (dateString) => {
			if (!dateString) return "";
			return new Date(dateString).toLocaleDateString("en-US", {
				year: "numeric",
				month: "long",
				day: "numeric",
			});
		};

		const formatDateTime = (dateString) => {
			if (!dateString) return "";
			return new Date(dateString).toLocaleString("en-US", {
				year: "numeric",
				month: "short",
				day: "numeric",
				hour: "2-digit",
				minute: "2-digit",
			});
		};

		const getAvatarColor = (id) => {
			const colors = ["bg-sky-500", "bg-green-500", "bg-purple-500", "bg-amber-500", "bg-teal-500"];
			return colors[(id - 1) % colors.length] || colors[0];
		};

		const getAvatarTextColor = (id) => {
			const colors = ["text-sky-800", "text-green-800", "text-purple-800", "text-amber-800", "text-teal-800"];
			return colors[(id - 1) % colors.length] || colors[0];
		};

		const getActivityIcon = (type) => {
			switch (type) {
				case "registration":
					return "ph ph-user-plus";
				case "quiz":
					return "ph ph-exam";
				case "pool":
					return "ph ph-swimming-pool";
				case "login":
					return "ph ph-sign-in";
				default:
					return "ph ph-activity";
			}
		};

		// Initialize
		onMounted(() => {
			fetchUserData();
		});

		return {
			userId,
			user,
			isLoading,
			isSubmitting,
			isResetting,
			isDeleting,
			showEditModal,
			showResetPasswordModal,
			showDeleteModal,
			showTestManagementModal,
			userForm,
			userFormErrors,
			resetForm,
			resetFormErrors,
			alert,
			activeTab,
			tabs,
			userActivities,
			userInitials,
			editUser,
			saveUser,
			resetPassword,
			deleteUser,
			goBack,
			formatDate,
			formatDateTime,
			getAvatarColor,
			getAvatarTextColor,
			getActivityIcon,
			fetchUserData,
		};
	},
};
</script>
