<!-- client/src/views/admin/PoolsView.vue -->
<template>
	<AdminLayout>
		<template #page-actions>
			<div class="ml-auto flex items-center space-x-3">
				<Button @click="addPool" variant="primary" iconLeft="ph ph-plus" class="cursor-pointer"> Add Pool </Button>
			</div>
		</template>

		<!-- Loading State -->
		<div v-if="isLoading" class="grid grid-cols-1 lg:grid-cols-2 gap-6">
			<div v-for="i in 4" :key="i" class="bg-white rounded-lg shadow-md overflow-hidden animate-pulse">
				<div class="h-40 bg-gray-200"></div>
				<div class="p-5">
					<div class="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
					<div class="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
					<div class="h-4 bg-gray-200 rounded w-full"></div>
				</div>
			</div>
		</div>

		<!-- Empty State -->
		<div v-else-if="pools.length === 0" class="col-span-full">
			<div class="bg-white rounded-lg shadow-md p-8 text-center">
				<div class="text-blue-600 mb-4">
					<i class="ph ph-swimming-pool text-6xl"></i>
				</div>
				<h2 class="text-2xl font-semibold text-blue-800 mb-4">No Pools Found</h2>
				<p class="text-blue-700 mb-8">Get started by adding a new swimming pool to the system.</p>
				<Button @click="addPool" variant="primary" iconLeft="ph ph-plus" class="cursor-pointer"> Add Pool </Button>
			</div>
		</div>

		<!-- Pool Grid -->
		<div v-else class="grid grid-cols-1 lg:grid-cols-2 gap-6">
			<div v-for="pool in pools" :key="pool.id" class="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
				<!-- Pool Image -->
				<div :class="['h-40 bg-cover bg-center', !pool.imagePath ? getPoolBgColor(pool.id) : '']" :style="pool.imagePath ? `background-image: url(${pool.imagePath})` : ''">
					<div class="h-full w-full bg-gradient-to-t from-black/50 to-transparent flex items-end">
						<div class="p-4 text-white">
							<h2 class="text-2xl font-bold mb-1">{{ pool.name }}</h2>
							<p class="text-sm opacity-80">{{ pool.address }}</p>
						</div>
					</div>
				</div>

				<div class="p-5">
					<div class="flex justify-between items-start mb-4">
						<div>
							<div class="flex items-center gap-2 text-sm text-gray-600 mb-2">
								<i class="ph ph-users"></i>
								<span>{{ pool.currentMembers }}/{{ pool.capacity }} members</span>
							</div>
							<div class="flex items-center gap-2 text-sm text-gray-600">
								<i class="ph ph-key"></i>
								<span>{{ pool.availableLockers }} lockers available</span>
							</div>
						</div>

						<div class="flex gap-2">
							<button @click="editPool(pool)" class="flex p-2 text-blue-600 hover:bg-blue-50 rounded-full cursor-pointer">
								<i class="ph ph-pencil text-xl"></i>
							</button>
							<button @click="showDeleteConfirmation(pool)" class="flex p-2 text-red-600 hover:bg-red-50 rounded-full cursor-pointer">
								<i class="ph ph-trash text-xl"></i>
							</button>
						</div>
					</div>

					<p class="text-gray-700 mb-4 line-clamp-3">{{ pool.description }}</p>

					<div class="mt-4 pt-3 border-t border-gray-100">
						<div class="flex justify-between items-center">
							<div class="text-sm">
								<span class="text-gray-600">Min. level:</span>
								<span class="font-medium ml-1">{{ pool.levelRequired }}</span>
							</div>
							<Button @click="viewDetails(pool)" variant="outline" size="sm" class="cursor-pointer"> View Details </Button>
						</div>
					</div>
				</div>
			</div>
		</div>

		<!-- Pool Management Modal -->
		<PoolManagementModal v-if="showPoolModal" :poolId="currentPoolId" @close="closePoolModal" @created="handlePoolCreated" @updated="handlePoolUpdated" />

		<!-- Delete Confirmation Modal -->
		<div v-if="showDeleteModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
			<div class="bg-white rounded-lg p-6 max-w-md w-full my-8">
				<div class="flex flex-col items-center text-center mb-4">
					<div class="h-16 w-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
						<i class="ph ph-trash text-red-600 text-3xl"></i>
					</div>
					<h3 class="text-xl font-semibold text-gray-900 mb-1">Delete Pool</h3>
					<p class="text-gray-500">
						Are you sure you want to delete <span class="font-medium">{{ poolToDelete?.name }}</span
						>? This action cannot be undone and all associated members will lose their pool assignments.
					</p>
				</div>

				<div class="flex justify-end space-x-3">
					<Button @click="showDeleteModal = false" variant="outline" type="button" class="cursor-pointer"> Cancel </Button>
					<Button @click="confirmDelete" variant="danger" :disabled="isDeleting" class="cursor-pointer">
						{{ isDeleting ? "Deleting..." : "Delete Pool" }}
					</Button>
				</div>
			</div>
		</div>

		<!-- Pool Details Modal -->
		<div v-if="showDetailsModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
			<div class="bg-white rounded-lg overflow-y-auto max-h-[90vh] max-w-3xl w-full my-8">
				<!-- Pool Header Image -->
				<div :class="['h-48 bg-cover bg-center', !selectedPool?.imagePath ? getPoolBgColor(selectedPool?.id) : '']" :style="selectedPool?.imagePath ? `background-image: url(${selectedPool.imagePath})` : ''">
					<div class="h-full w-full bg-gradient-to-t from-black/70 to-transparent flex items-end p-6">
						<div class="flex justify-between items-end w-full">
							<div class="text-white">
								<h2 class="text-3xl font-bold mb-1">{{ selectedPool?.name }}</h2>
								<p class="opacity-90">{{ selectedPool?.address }}</p>
							</div>
							<button @click="showDetailsModal = false" class="text-white hover:text-gray-200 bg-black/30 p-2 rounded-full cursor-pointer flex">
								<i class="ph ph-x text-xl"></i>
							</button>
						</div>
					</div>
				</div>

				<div class="p-6">
					<div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
						<div class="bg-blue-50 p-4 rounded-lg flex items-center">
							<div class="bg-blue-100 rounded-full p-3 mr-3 flex">
								<i class="ph ph-users text-blue-600 text-xl"></i>
							</div>
							<div>
								<p class="text-sm text-blue-700">Total Capacity</p>
								<p class="text-xl font-semibold text-blue-900">{{ selectedPool?.capacity }}</p>
							</div>
						</div>

						<div class="bg-green-50 p-4 rounded-lg flex items-center">
							<div class="bg-green-100 rounded-full p-3 mr-3">
								<i class="ph ph-user text-green-600 text-xl flex"></i>
							</div>
							<div>
								<p class="text-sm text-green-700">Current Members</p>
								<p class="text-xl font-semibold text-green-900">{{ selectedPool?.currentMembers }}</p>
							</div>
						</div>

						<div class="bg-amber-50 p-4 rounded-lg flex items-center">
							<div class="bg-amber-100 rounded-full p-3 mr-3">
								<i class="ph ph-key text-amber-600 text-xl flex"></i>
							</div>
							<div>
								<p class="text-sm text-amber-700">Available Lockers</p>
								<p class="text-xl font-semibold text-amber-900">{{ selectedPool?.availableLockers }}</p>
							</div>
						</div>
					</div>

					<div class="mb-6">
						<h3 class="text-lg font-semibold text-blue-800 mb-2">Description</h3>
						<p class="text-gray-700">{{ selectedPool?.description }}</p>
					</div>

					<div class="mb-6">
						<h3 class="text-lg font-semibold text-blue-800 mb-2">Access Requirements</h3>
						<div class="bg-gray-50 p-4 rounded-lg">
							<div class="flex items-center mb-2">
								<i class="ph ph-medal text-blue-600 mr-2"></i>
								<span class="text-gray-700">
									Minimum swimming level: <strong>{{ selectedPool?.levelRequired }}</strong>
								</span>
							</div>
							<div class="flex items-center">
								<i class="ph ph-swim text-blue-600 mr-2"></i>
								<span class="text-gray-700">
									Suitable for: <strong>{{ getSwimmerTypeForLevel(selectedPool?.levelRequired) }}</strong>
								</span>
							</div>
						</div>
					</div>

					<div>
						<h3 class="text-lg font-semibold text-blue-800 mb-2">Members</h3>

						<!-- Loading state for members -->
						<div v-if="isLoadingMembers" class="bg-gray-50 rounded-lg p-4 animate-pulse">
							<div class="space-y-3">
								<div class="h-5 bg-gray-200 rounded"></div>
								<div class="h-5 bg-gray-200 rounded"></div>
								<div class="h-5 bg-gray-200 rounded"></div>
							</div>
						</div>

						<!-- No members message -->
						<div v-else-if="poolMembers.length === 0" class="bg-gray-50 rounded-lg p-4 text-center">
							<p class="text-gray-500">No members assigned to this pool yet.</p>
						</div>

						<!-- Member list -->
						<div v-else class="overflow-x-auto bg-gray-50 rounded-lg">
							<table class="min-w-full divide-y divide-gray-200">
								<thead>
									<tr>
										<th class="px-6 py-3 bg-gray-100 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
										<th class="px-6 py-3 bg-gray-100 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Swimmer Type</th>
										<th class="px-6 py-3 bg-gray-100 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Locker</th>
										<th class="px-6 py-3 bg-gray-100 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Member Since</th>
									</tr>
								</thead>
								<tbody class="bg-white divide-y divide-gray-200">
									<tr v-for="member in poolMembers" :key="member.id" class="hover:bg-gray-50">
										<td class="px-6 py-4 whitespace-nowrap">
											<div class="flex items-center">
												<div :class="['h-8 w-8 rounded-full flex items-center justify-center', getAvatarColor(member.photoId)]">
													<span class="text-white text-sm font-bold">{{ getMemberInitials(member) }}</span>
												</div>
												<div class="ml-3">
													<div class="text-sm font-medium text-gray-900">{{ member.firstName }} {{ member.lastName }}</div>
													<div class="text-sm text-gray-500">{{ member.email }}</div>
												</div>
											</div>
										</td>
										<td class="px-6 py-4 whitespace-nowrap">
											<span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
												{{ member.swimmerType }}
											</span>
										</td>
										<td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
											{{ member.lockerNumber }}
										</td>
										<td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
											{{ formatDate(member.memberSince) }}
										</td>
									</tr>
								</tbody>
							</table>
						</div>
					</div>

					<div class="flex justify-end mt-6">
						<Button @click="showDetailsModal = false" variant="outline" class="cursor-pointer"> Close </Button>
					</div>
				</div>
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
	</AdminLayout>
</template>

<script>
import { ref, reactive, onMounted } from "vue";
import AdminLayout from "../../components/layout/AdminLayout.vue";
import Button from "../../components/ui/Button.vue";
import PoolManagementModal from "../../components/admin/PoolManagementModal.vue";
import adminService from "../../services/adminService";

export default {
	name: "PoolsView",
	components: {
		AdminLayout,
		Button,
		PoolManagementModal,
	},
	setup() {
		// State
		const pools = ref([]);
		const isLoading = ref(true);
		const isLoadingMembers = ref(false);

		// Modal states
		const showPoolModal = ref(false);
		const showDeleteModal = ref(false);
		const showDetailsModal = ref(false);
		const isDeleting = ref(false);

		// Data for modals
		const currentPoolId = ref(null);
		const poolToDelete = ref(null);
		const selectedPool = ref(null);
		const poolMembers = ref([]);

		// Notification
		const notification = reactive({
			show: false,
			type: "info",
			title: "",
			message: "",
			timeout: null,
		});

		// Fetch pools
		const fetchPools = async () => {
			try {
				isLoading.value = true;
				const response = await adminService.getPools();
				pools.value = response;
			} catch (error) {
				console.error("Error fetching pools:", error);
				showNotification("error", "Error", "Failed to load pools");
			} finally {
				isLoading.value = false;
			}
		};

		// Fetch pool members
		const fetchPoolMembers = async (poolId) => {
			try {
				isLoadingMembers.value = true;
				const response = await adminService.getPoolMembers(poolId);
				poolMembers.value = response;
			} catch (error) {
				console.error("Error fetching pool members:", error);
				poolMembers.value = [];
				showNotification("error", "Error", "Failed to load pool members");
			} finally {
				isLoadingMembers.value = false;
			}
		};

		// Pool management
		const addPool = () => {
			currentPoolId.value = null; // No pool ID for adding new pool
			showPoolModal.value = true;
		};

		const editPool = (pool) => {
			currentPoolId.value = pool.id;
			showPoolModal.value = true;
		};

		const closePoolModal = () => {
			showPoolModal.value = false;
			currentPoolId.value = null;
		};

		const handlePoolCreated = (newPool) => {
			// Add the newly created pool to the list
			fetchPools(); // Refetch all pools to ensure we have the latest data
			showNotification("success", "Pool Created", `${newPool.pool.name} has been added successfully.`);
		};

		const handlePoolUpdated = () => {
			// Reload pools to get updated data
			fetchPools();
			showNotification("success", "Pool Updated", "Pool has been updated successfully.");
		};

		const showDeleteConfirmation = (pool) => {
			poolToDelete.value = pool;
			showDeleteModal.value = true;
		};

		const confirmDelete = async () => {
			if (!poolToDelete.value) return;

			isDeleting.value = true;

			try {
				// Delete pool via API
				await adminService.deletePool(poolToDelete.value.id);

				// Remove pool from the list
				pools.value = pools.value.filter((p) => p.id !== poolToDelete.value.id);

				showNotification("success", "Pool Deleted", `${poolToDelete.value.name} has been deleted successfully.`);
				showDeleteModal.value = false;
			} catch (error) {
				console.error("Error deleting pool:", error);

				let errorMessage = "There was a problem deleting the pool.";
				if (error.response && error.response.data && error.response.data.message) {
					errorMessage = error.response.data.message;
				}

				showNotification("error", "Error", errorMessage);
			} finally {
				isDeleting.value = false;
				poolToDelete.value = null;
			}
		};

		const viewDetails = async (pool) => {
			selectedPool.value = pool;
			showDetailsModal.value = true;
			await fetchPoolMembers(pool.id);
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

		// Helper functions
		const formatDate = (dateString) => {
			return new Date(dateString).toLocaleDateString("en-US", {
				year: "numeric",
				month: "short",
				day: "numeric",
			});
		};

		const getMemberInitials = (member) => {
			return (member.firstName.charAt(0) + member.lastName.charAt(0)).toUpperCase();
		};

		const getAvatarColor = (id) => {
			const colors = ["bg-sky-500", "bg-green-500", "bg-purple-500", "bg-amber-500", "bg-teal-500"];
			return colors[(id - 1) % colors.length] || colors[0];
		};

		const getPoolBgColor = (id) => {
			const colors = ["bg-blue-600", "bg-green-600", "bg-purple-600", "bg-amber-600"];
			return colors[(id - 1) % colors.length] || colors[0];
		};

		const getSwimmerTypeForLevel = (level) => {
			if (!level) return "All levels";

			if (level >= 12) return "Shark or Whale";
			if (level >= 8) return "Dolphin and above";
			if (level >= 5) return "Turtle and above";
			return "All levels";
		};

		// Load data when component is mounted
		onMounted(() => {
			fetchPools();
		});

		return {
			pools,
			isLoading,
			isLoadingMembers,
			showPoolModal,
			showDeleteModal,
			showDetailsModal,
			isDeleting,
			currentPoolId,
			poolToDelete,
			selectedPool,
			poolMembers,
			notification,
			addPool,
			editPool,
			closePoolModal,
			handlePoolCreated,
			handlePoolUpdated,
			showDeleteConfirmation,
			confirmDelete,
			viewDetails,
			formatDate,
			getMemberInitials,
			getAvatarColor,
			getPoolBgColor,
			getSwimmerTypeForLevel,
		};
	},
};
</script>
