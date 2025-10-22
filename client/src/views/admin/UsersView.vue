<!-- client/src/views/admin/UsersView.vue -->
<template>
	<AdminLayout>
		<template #page-actions>
			<div class="ml-auto flex items-center space-x-3">
				<Button @click="addUser" variant="primary" iconLeft="ph ph-plus" class="cursor-pointer"> Add User </Button>
			</div>
		</template>

		<!-- Filtres et recherche -->
		<div class="bg-white rounded-lg shadow-md p-4 mb-6">
			<div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
				<!-- Recherche -->
				<div class="relative w-full md:w-64">
					<div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
						<i class="ph ph-magnifying-glass text-gray-400"></i>
					</div>
					<input v-model="filters.search" type="text" placeholder="Search users..." class="pl-10 pr-4 py-2 border border-gray-300 rounded-lg w-full focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
				</div>

				<!-- Filtres -->
				<div class="flex flex-wrap gap-2">
					<Select id="user-type-filter" v-model="filters.userType" placeholder="All Types" class="w-40">
						<option value="">All Types</option>
						<option value="member">Members</option>
						<option value="admin">Administrators</option>
					</Select>

					<Select id="pool-filter" v-model="filters.poolId" placeholder="All Pools" class="w-48">
						<option value="">All Pools</option>
						<option v-for="pool in pools" :key="pool.id" :value="pool.id">
							{{ pool.name }}
						</option>
					</Select>

					<Select id="sort-by" v-model="filters.sortBy" placeholder="Sort by" class="w-44">
						<option value="name_asc">Name (A-Z)</option>
						<option value="name_desc">Name (Z-A)</option>
						<option value="date_asc">Join Date (Oldest)</option>
						<option value="date_desc">Join Date (Newest)</option>
					</Select>
				</div>
			</div>
		</div>

		<!-- Loading state -->
		<div v-if="isLoading" class="bg-white rounded-lg shadow-md p-8">
			<div class="animate-pulse space-y-4">
				<div class="h-6 bg-gray-200 rounded w-1/4"></div>
				<div class="space-y-2">
					<div class="h-4 bg-gray-200 rounded"></div>
					<div class="h-4 bg-gray-200 rounded"></div>
					<div class="h-4 bg-gray-200 rounded"></div>
				</div>
			</div>
		</div>

		<!-- Tableau des utilisateurs -->
		<div v-else class="bg-white rounded-lg shadow-md overflow-hidden">
			<div class="overflow-x-auto">
				<table class="min-w-full divide-y divide-gray-200">
					<thead>
						<tr>
							<th class="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
							<th class="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
							<th class="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Assigned Pool</th>
							<th class="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Join Date</th>
							<th class="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
						</tr>
					</thead>
					<tbody class="bg-white divide-y divide-gray-200">
						<tr v-if="filteredUsers.length === 0">
							<td colspan="5" class="px-6 py-10 text-center text-gray-500">No users found matching your search criteria.</td>
						</tr>
						<tr v-for="user in paginatedUsers" :key="user.id" class="hover:bg-gray-50">
							<td class="px-6 py-4 whitespace-nowrap">
								<div class="flex items-center">
									<div :class="['h-10 w-10 rounded-full flex items-center justify-center', getAvatarColor(user.photoId)]">
										<span class="text-white text-sm font-bold">{{ getUserInitials(user) }}</span>
									</div>
									<div class="ml-4">
										<div class="text-sm font-medium text-gray-900">{{ user.firstName }} {{ user.lastName }}</div>
										<div class="text-sm text-gray-500">{{ user.email }}</div>
									</div>
								</div>
							</td>
							<td class="px-6 py-4 whitespace-nowrap">
								<span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full" :class="user.userType === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-green-100 text-green-800'">
									{{ user.userType === "admin" ? "Administrator" : "Member" }}
								</span>
							</td>
							<td class="px-6 py-4 whitespace-nowrap">
								<span v-if="user.pool" class="text-sm text-gray-900">{{ user.pool }}</span>
								<span v-else class="text-sm text-gray-500">Not assigned</span>
							</td>
							<td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
								{{ formatDate(user.creationDate) }}
							</td>
							<td class="px-6 py-4 whitespace-nowrap text-md font-medium">
								<div class="flex space-x-2">
									<router-link :to="`/admin/users/${user.id}`" class="text-blue-600 hover:text-blue-900 cursor-pointer" title="View Details">
										<i class="ph ph-eye"></i>
									</router-link>
									<button @click="editUser(user)" class="text-blue-600 hover:text-blue-900 cursor-pointer">
										<i class="ph ph-pencil"></i>
									</button>
									<button @click="showDeleteConfirmation(user)" class="text-red-600 hover:text-red-900 cursor-pointer">
										<i class="ph ph-trash"></i>
									</button>
									<button @click="resetPassword(user)" class="text-amber-600 hover:text-amber-900 cursor-pointer" title="Reset Password">
										<i class="ph ph-key"></i>
									</button>
									<button @click="openTestManagement(user)" class="text-teal-600 hover:text-teal-900 cursor-pointer" title="Change pool / locker">
										<i class="ph ph-swimming-pool"></i>
									</button>
								</div>
							</td>
						</tr>
					</tbody>
				</table>
			</div>

			<!-- Pagination -->
			<div class="px-6 py-3 flex items-center justify-between border-t border-gray-200">
				<div class="flex-1 flex justify-between sm:hidden">
					<button @click="prevPage" :disabled="currentPage === 1" class="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 cursor-pointer" :class="{ 'opacity-50 cursor-not-allowed': currentPage === 1 }">Previous</button>
					<button @click="nextPage" :disabled="currentPage >= totalPages" class="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 cursor-pointer" :class="{ 'opacity-50 cursor-not-allowed': currentPage >= totalPages }">Next</button>
				</div>
				<div class="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
					<div>
						<p class="text-sm text-gray-700">
							Showing <span class="font-medium">{{ paginationStart }}</span> to <span class="font-medium">{{ paginationEnd }}</span> of <span class="font-medium">{{ totalUsers }}</span> users
						</p>
					</div>
					<div>
						<nav class="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
							<button @click="prevPage" :disabled="currentPage === 1" class="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 cursor-pointer" :class="{ 'opacity-50 cursor-not-allowed': currentPage === 1 }">
								<span class="sr-only">Previous</span>
								<i class="ph ph-caret-left"></i>
							</button>

							<button v-for="page in visiblePageNumbers" :key="page" @click="goToPage(page)" :class="['relative inline-flex items-center px-4 py-2 border text-sm font-medium cursor-pointer', page === currentPage ? 'z-10 bg-blue-50 border-blue-500 text-blue-600' : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50']">
								{{ page }}
							</button>

							<button @click="nextPage" :disabled="currentPage >= totalPages" class="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 cursor-pointer" :class="{ 'opacity-50 cursor-not-allowed': currentPage >= totalPages }">
								<span class="sr-only">Next</span>
								<i class="ph ph-caret-right"></i>
							</button>
						</nav>
					</div>
				</div>
			</div>
		</div>

		<!-- Modal d'ajout / modification d'utilisateur -->
		<UserManagementModal v-if="showUserModal" :user="selectedUser" @close="closeUserModal" @created="handleUserCreated" @updated="handleUserUpdated" />

		<!-- Modal de confirmation de suppression -->
		<div v-if="showDeleteModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
			<div class="bg-white rounded-lg p-6 max-w-md w-full my-8">
				<div class="flex flex-col items-center text-center mb-4">
					<div class="h-16 w-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
						<i class="ph ph-trash text-red-600 text-3xl"></i>
					</div>
					<h3 class="text-xl font-semibold text-gray-900 mb-1">Delete User</h3>
					<p class="text-gray-500">
						Are you sure you want to delete <span class="font-medium">{{ userToDelete?.firstName }} {{ userToDelete?.lastName }}</span
						>? This action cannot be undone and all associated data will be permanently removed.
					</p>
				</div>

				<div class="flex justify-end space-x-3">
					<Button @click="showDeleteModal = false" variant="outline" type="button" class="cursor-pointer"> Cancel </Button>
					<Button @click="confirmDelete" variant="danger" :disabled="isDeleting" class="cursor-pointer">
						{{ isDeleting ? "Deleting..." : "Delete User" }}
					</Button>
				</div>
			</div>
		</div>

		<!-- Modal de réinitialisation de mot de passe -->
		<div v-if="showResetModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
			<div class="bg-white rounded-lg p-6 max-w-md w-full my-8">
				<div class="flex justify-between items-center mb-4">
					<h3 class="text-xl font-semibold text-blue-800">Reset Password</h3>
					<button @click="showResetModal = false" class="text-gray-500 hover:text-gray-700 cursor-pointer">
						<i class="ph ph-x text-2xl"></i>
					</button>
				</div>

				<p class="text-gray-700 mb-4">
					Reset password for <span class="font-medium">{{ userToReset?.firstName }} {{ userToReset?.lastName }}</span>
				</p>

				<form @submit.prevent="confirmResetPassword" class="space-y-4">
					<Input id="newPassword" v-model="resetForm.newPassword" type="password" label="New Password" :validation-status="resetFormErrors.newPassword ? 'error' : ''" :helper-text="resetFormErrors.newPassword" />

					<Input id="confirmNewPassword" v-model="resetForm.confirmNewPassword" type="password" label="Confirm New Password" :validation-status="resetFormErrors.confirmNewPassword ? 'error' : ''" :helper-text="resetFormErrors.confirmNewPassword" />

					<div class="flex justify-end space-x-3 pt-4">
						<Button @click="showResetModal = false" variant="outline" type="button" class="cursor-pointer"> Cancel </Button>
						<Button type="submit" variant="primary" :disabled="isResetting" class="cursor-pointer">
							{{ isResetting ? "Resetting..." : "Reset Password" }}
						</Button>
					</div>
				</form>
			</div>
		</div>

		<!-- Notification toast -->
		<div v-if="notification.show" class="fixed bottom-4 right-4 z-50">
			<div :class="['p-4 rounded-lg shadow-lg max-w-md flex items-start', notification.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' : notification.type === 'error' ? 'bg-red-50 text-red-800 border border-red-200' : 'bg-blue-50 text-blue-800 border border-blue-200']">
				<div class="flex-shrink-0 mr-3 mt-0.5">
					<i :class="['text-2xl', notification.type === 'success' ? 'ph ph-check-circle text-green-500' : notification.type === 'error' ? 'ph ph-x-circle text-red-500' : 'ph ph-info text-blue-500']"></i>
				</div>
				<div>
					<p class="font-medium">{{ notification.title }}</p>
					<p class="text-sm mt-1">{{ notification.message }}</p>
				</div>
				<button @click="notification.show = false" class="ml-auto flex-shrink-0 text-gray-400 hover:text-gray-600 cursor-pointer">
					<i class="ph ph-x"></i>
				</button>
			</div>
		</div>

		<!-- Move the TestManagementModal OUTSIDE of the AdminLayout component -->
		<TestManagementModal v-if="showTestManagementModal" :userId="selectedUserId" @close="showTestManagementModal = false" @updated="fetchUsers" />
	</AdminLayout>
</template>

<script>
import { ref, reactive, computed, onMounted, watch } from "vue";
import AdminLayout from "../../components/layout/AdminLayout.vue";
import Button from "../../components/ui/Button.vue";
import Input from "../../components/forms/Input.vue";
import Select from "../../components/forms/Select.vue";
import UserManagementModal from "../../components/admin/UserManagementModal.vue";
import TestManagementModal from "../../components/admin/TestManagementModal.vue";
import adminService from "../../services/adminService";

export default {
	name: "UsersView",
	components: {
		AdminLayout,
		Button,
		Input,
		Select,
		UserManagementModal,
		TestManagementModal,
	},
	setup() {
		// État principal
		const users = ref([]);
		const pools = ref([]);
		const isLoading = ref(true);

		// État des filtres
		const filters = reactive({
			search: "",
			userType: "",
			poolId: "",
			sortBy: "name_asc",
		});

		// État de la pagination
		const currentPage = ref(1);
		const itemsPerPage = ref(10);

		// État des modals
		const showUserModal = ref(false);
		const showDeleteModal = ref(false);
		const showResetModal = ref(false);
		const isDeleting = ref(false);
		const isResetting = ref(false);
		const showTestManagementModal = ref(false);

		// Données temporaires pour édition/suppression
		const selectedUser = ref(null);
		const userToDelete = ref(null);
		const userToReset = ref(null);
		const selectedUserId = ref(null);

		const resetForm = reactive({
			newPassword: "",
			confirmNewPassword: "",
		});

		const resetFormErrors = reactive({
			newPassword: "",
			confirmNewPassword: "",
		});

		// Notification
		const notification = reactive({
			show: false,
			type: "info",
			title: "",
			message: "",
			timeout: null,
		});

		// Fetch all users data
		const fetchUsers = async () => {
			try {
				isLoading.value = true;
				const response = await adminService.getUsers();
				users.value = response;
				currentPage.value = 1; // Reset to first page when fetching new data
			} catch (error) {
				console.error("Error fetching users:", error);
				showNotification("error", "Error", "Failed to load users");
			} finally {
				isLoading.value = false;
			}
		};

		// Fetch pools for filter
		const fetchPools = async () => {
			try {
				const response = await adminService.getPools();
				pools.value = response;
			} catch (error) {
				console.error("Error fetching pools:", error);
			}
		};

		// Calculated properties
		const filteredUsers = computed(() => {
			let result = [...users.value];

			// Filtrage par recherche
			if (filters.search) {
				const searchLower = filters.search.toLowerCase();
				result = result.filter((user) => user.firstName?.toLowerCase().includes(searchLower) || user.lastName?.toLowerCase().includes(searchLower) || user.email?.toLowerCase().includes(searchLower) || user.username?.toLowerCase().includes(searchLower));
			}

			// Filtrage par type d'utilisateur
			if (filters.userType) {
				result = result.filter((user) => user.userType === filters.userType);
			}

			// Filtrage par piscine
			if (filters.poolId) {
				const poolIdInt = parseInt(filters.poolId);
				result = result.filter((user) => user.poolId === poolIdInt);
			}

			// Tri
			switch (filters.sortBy) {
				case "name_asc":
					result.sort((a, b) => `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`));
					break;
				case "name_desc":
					result.sort((a, b) => `${b.firstName} ${b.lastName}`.localeCompare(`${a.firstName} ${a.lastName}`));
					break;
				case "date_asc":
					result.sort((a, b) => new Date(a.creationDate) - new Date(b.creationDate));
					break;
				case "date_desc":
					result.sort((a, b) => new Date(b.creationDate) - new Date(a.creationDate));
					break;
			}

			return result;
		});

		const paginatedUsers = computed(() => {
			const start = (currentPage.value - 1) * itemsPerPage.value;
			const end = start + itemsPerPage.value;
			return filteredUsers.value.slice(start, end);
		});

		const totalUsers = computed(() => filteredUsers.value.length);

		const totalPages = computed(() => Math.ceil(totalUsers.value / itemsPerPage.value));

		const paginationStart = computed(() => {
			return totalUsers.value === 0 ? 0 : (currentPage.value - 1) * itemsPerPage.value + 1;
		});

		const paginationEnd = computed(() => {
			return Math.min(currentPage.value * itemsPerPage.value, totalUsers.value);
		});

		const visiblePageNumbers = computed(() => {
			const pages = [];
			const maxVisible = 5;

			if (totalPages.value <= maxVisible) {
				// Afficher toutes les pages si leur nombre est inférieur au maximum
				for (let i = 1; i <= totalPages.value; i++) {
					pages.push(i);
				}
			} else {
				// Calculer quelles pages afficher
				const leftOffset = Math.floor(maxVisible / 2);
				const rightOffset = maxVisible - leftOffset - 1;

				let start = currentPage.value - leftOffset;
				let end = currentPage.value + rightOffset;

				if (start < 1) {
					end = Math.min(end + (1 - start), totalPages.value);
					start = 1;
				}

				if (end > totalPages.value) {
					start = Math.max(start - (end - totalPages.value), 1);
					end = totalPages.value;
				}

				for (let i = start; i <= end; i++) {
					pages.push(i);
				}
			}

			return pages;
		});

		// Pagination methods
		const goToPage = (page) => {
			currentPage.value = page;
		};

		const prevPage = () => {
			if (currentPage.value > 1) {
				currentPage.value--;
			}
		};

		const nextPage = () => {
			if (currentPage.value < totalPages.value) {
				currentPage.value++;
			}
		};

		// User management methods
		const addUser = () => {
			selectedUser.value = null;
			showUserModal.value = true;
		};

		const editUser = (user) => {
			selectedUser.value = user;
			showUserModal.value = true;
		};

		const closeUserModal = () => {
			showUserModal.value = false;
			selectedUser.value = null;
		};

		const openTestManagement = (user) => {
			console.log("openTestManagement clicked for user:", user);

			// Set user ID in state
			selectedUserId.value = user.id;
			console.log("selectedUserId set to:", selectedUserId.value);

			// Toggle modal visibility
			showTestManagementModal.value = true;
			console.log("showTestManagementModal set to:", showTestManagementModal.value);

			// Force refresh to ensure reactive updates are processed
			setTimeout(() => {
				console.log("After timeout - showTestManagementModal:", showTestManagementModal.value);
			}, 100);
		};

		const checkComponentRegistration = () => {
			console.log("Registered components:", {
				TestManagementModal: !!TestManagementModal,
			});
		};

		const handleUserCreated = (newUser) => {
			// Add new user to the list
			fetchUsers(); // Re-fetch to ensure we have the latest data
			showNotification("success", "User Created", `${newUser.firstName} ${newUser.lastName} has been added successfully.`);
		};

		const handleUserUpdated = (updatedUser) => {
			// Update the user in the list
			fetchUsers(); // Re-fetch to ensure we have the latest data
			showNotification("success", "User Updated", `${updatedUser.firstName} ${updatedUser.lastName}'s profile has been updated successfully.`);
		};

		const showDeleteConfirmation = (user) => {
			userToDelete.value = user;
			showDeleteModal.value = true;
		};

		const confirmDelete = async () => {
			if (!userToDelete.value) return;

			try {
				isDeleting.value = true;
				await adminService.deleteUser(userToDelete.value.id);

				// Update users list
				users.value = users.value.filter((u) => u.id !== userToDelete.value.id);

				showNotification("success", "User Deleted", `${userToDelete.value.firstName} ${userToDelete.value.lastName} has been deleted successfully.`);
				showDeleteModal.value = false;
			} catch (error) {
				console.error("Error deleting user:", error);
				showNotification("error", "Error", "Failed to delete user. Please try again.");
			} finally {
				isDeleting.value = false;
				userToDelete.value = null;
			}
		};

		const resetPassword = (user) => {
			userToReset.value = user;
			resetForm.newPassword = "";
			resetForm.confirmNewPassword = "";
			resetFormErrors.newPassword = "";
			resetFormErrors.confirmNewPassword = "";
			showResetModal.value = true;
		};

		const validateResetForm = () => {
			resetFormErrors.newPassword = "";
			resetFormErrors.confirmNewPassword = "";
			let isValid = true;

			if (!resetForm.newPassword) {
				resetFormErrors.newPassword = "New password is required";
				isValid = false;
			} else if (resetForm.newPassword.length < 6) {
				resetFormErrors.newPassword = "Password must be at least 6 characters";
				isValid = false;
			}

			if (!resetForm.confirmNewPassword) {
				resetFormErrors.confirmNewPassword = "Please confirm the password";
				isValid = false;
			} else if (resetForm.newPassword !== resetForm.confirmNewPassword) {
				resetFormErrors.confirmNewPassword = "Passwords do not match";
				isValid = false;
			}

			return isValid;
		};

		const confirmResetPassword = async () => {
			if (!validateResetForm()) {
				return;
			}

			try {
				isResetting.value = true;
				await adminService.resetUserPassword(userToReset.value.id, {
					newPassword: resetForm.newPassword,
				});

				showNotification("success", "Password Reset", `Password for ${userToReset.value.firstName} ${userToReset.value.lastName} has been reset successfully.`);
				showResetModal.value = false;
			} catch (error) {
				console.error("Error resetting password:", error);
				showNotification("error", "Error", "Failed to reset password. Please try again.");
			} finally {
				isResetting.value = false;
				userToReset.value = null;
			}
		};

		const showNotification = (type, title, message) => {
			// Clear any existing timeout
			if (notification.timeout) {
				clearTimeout(notification.timeout);
			}

			// Set notification
			notification.type = type;
			notification.title = title;
			notification.message = message;
			notification.show = true;

			// Auto-hide after 5 seconds
			notification.timeout = setTimeout(() => {
				notification.show = false;
			}, 5000);
		};

		// Helper methods
		const formatDate = (dateString) => {
			if (!dateString) return "-";
			return new Date(dateString).toLocaleDateString("en-US", {
				year: "numeric",
				month: "short",
				day: "numeric",
			});
		};

		const getUserInitials = (user) => {
			if (!user.firstName && !user.lastName) return "";
			return (user.firstName.charAt(0) + user.lastName.charAt(0)).toUpperCase();
		};

		const getAvatarColor = (id) => {
			const colors = ["bg-sky-500", "bg-green-500", "bg-purple-500", "bg-amber-500", "bg-teal-500"];
			return colors[(id - 1) % colors.length] || colors[0];
		};

		// Watch for filter changes to reset page
		watch([() => filters.search, () => filters.userType, () => filters.poolId, () => filters.sortBy], () => {
			currentPage.value = 1;
		});

		// Load data when component is mounted
		onMounted(() => {
			fetchUsers();
			fetchPools();
			checkComponentRegistration();
		});

		return {
			users,
			pools,
			isLoading,
			filters,
			currentPage,
			filteredUsers,
			paginatedUsers,
			totalUsers,
			totalPages,
			paginationStart,
			paginationEnd,
			visiblePageNumbers,
			showUserModal,
			showDeleteModal,
			showResetModal,
			isDeleting,
			isResetting,
			selectedUser,
			userToDelete,
			userToReset,
			resetForm,
			resetFormErrors,
			notification,
			goToPage,
			prevPage,
			nextPage,
			addUser,
			editUser,
			closeUserModal,
			handleUserCreated,
			handleUserUpdated,
			showDeleteConfirmation,
			confirmDelete,
			resetPassword,
			confirmResetPassword,
			formatDate,
			getUserInitials,
			getAvatarColor,
			openTestManagement,
			showTestManagementModal,
			selectedUserId,
		};
	},
};
</script>
