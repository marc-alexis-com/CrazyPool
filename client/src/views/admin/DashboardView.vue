<!-- client/src/views/admin/DashboardView.vue -->
<template>
	<AdminLayout>
		<!-- Loading state for the entire dashboard -->
		<div v-if="isLoading" class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
			<div v-for="i in 3" :key="i" class="bg-white rounded-lg shadow-md p-6 animate-pulse">
				<div class="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
				<div class="space-y-3">
					<div class="h-4 bg-gray-200 rounded w-full"></div>
					<div class="h-4 bg-gray-200 rounded w-full"></div>
					<div class="h-4 bg-gray-200 rounded w-full"></div>
				</div>
			</div>
		</div>

		<!-- Dashboard content when data is loaded -->
		<div v-else>
			<div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
				<!-- Statistiques utilisateurs -->
				<div class="bg-white rounded-lg shadow-md p-6">
					<div class="flex justify-between items-center mb-4">
						<h2 class="text-xl font-semibold text-blue-800">Users</h2>
						<span class="bg-blue-100 text-blue-700 py-1 px-3 rounded-lg flex items-center">
							<i class="ph ph-users text-lg mr-1"></i>
							{{ stats.userStats.totalUsers }}
						</span>
					</div>
					<div class="space-y-3">
						<div class="flex justify-between items-center">
							<span class="text-gray-600">Regular Members</span>
							<span class="font-semibold">{{ stats.userStats.regularUsers }}</span>
						</div>
						<div class="flex justify-between items-center">
							<span class="text-gray-600">Administrators</span>
							<span class="font-semibold">{{ stats.userStats.adminUsers }}</span>
						</div>
						<div class="flex justify-between items-center">
							<span class="text-gray-600">New This Week</span>
							<span class="font-semibold">{{ stats.userStats.newUsers }}</span>
						</div>
					</div>
					<div class="mt-4 pt-4 border-t border-gray-200">
						<router-link to="/admin/users" class="text-blue-600 hover:text-blue-700 flex items-center cursor-pointer hover:bg-blue-500/10 p-2 rounded-lg transition-colors duration-75 ease-in-out">
							Manage Users
							<i class="ph ph-arrow-right ml-1"></i>
						</router-link>
					</div>
				</div>

				<!-- Statistiques piscines -->
				<div class="bg-white rounded-lg shadow-md p-6">
					<div class="flex justify-between items-center mb-4">
						<h2 class="text-xl font-semibold text-blue-800">Pools</h2>
						<span class="bg-blue-100 text-blue-700 py-1 px-3 rounded-lg flex items-center">
							<i class="ph ph-swimming-pool text-lg mr-1"></i>
							{{ stats.poolStats.totalPools }}
						</span>
					</div>
					<div class="space-y-3">
						<div class="flex justify-between items-center">
							<span class="text-gray-600">Total Capacity</span>
							<span class="font-semibold">{{ stats.poolStats.totalCapacity }}</span>
						</div>
						<div class="flex justify-between items-center">
							<span class="text-gray-600">Average Occupancy</span>
							<span class="font-semibold">{{ stats.poolStats.averageOccupancy }}%</span>
						</div>
						<div class="flex justify-between items-center">
							<span class="text-gray-600">Lockers Available</span>
							<span class="font-semibold">{{ stats.poolStats.availableLockers }}</span>
						</div>
					</div>
					<div class="mt-4 pt-4 border-t border-gray-200">
						<router-link to="/admin/pools" class="text-blue-600 hover:text-blue-700 flex items-center cursor-pointer hover:bg-blue-500/10 p-2 rounded-lg transition-colors duration-75 ease-in-out">
							Manage Pools
							<i class="ph ph-arrow-right ml-1"></i>
						</router-link>
					</div>
				</div>

				<!-- Statistiques tests -->
				<div class="bg-white rounded-lg shadow-md p-6">
					<div class="flex justify-between items-center mb-4">
						<h2 class="text-xl font-semibold text-blue-800">Swimmer Types</h2>
						<span class="bg-blue-100 text-blue-700 py-1 px-3 rounded-lg flex items-center">
							<i class="ph ph-exam text-lg mr-1"></i>
							{{ stats.testStats.totalTests }}
						</span>
					</div>
					<div class="space-y-3">
						<div class="flex justify-between items-center">
							<span class="text-gray-600">Average Score</span>
							<span class="font-semibold">{{ stats.testStats.averageScore }}/45</span>
						</div>
						<div class="space-y-2 mt-2">
							<div v-for="(count, type) in stats.testStats.swimmerTypes" :key="type" class="flex items-center">
								<div class="h-3 w-3 rounded-full mr-2" :class="getSwimmerTypeColor(type)"></div>
								<span class="text-gray-600 text-sm">{{ type }}</span>
								<div class="ml-2 flex-grow">
									<div class="bg-gray-200 h-2 rounded-full w-full">
										<div class="h-2 rounded-full" :class="getSwimmerTypeColor(type)" :style="{ width: calculatePercentage(count, stats.testStats.totalTests) + '%' }"></div>
									</div>
								</div>
								<span class="ml-2 text-sm font-medium">{{ count }}</span>
							</div>
						</div>
					</div>
				</div>
			</div>

			<!-- Graphique répartition des membres par piscine -->
			<div class="bg-white rounded-lg shadow-md p-6 mb-6">
				<h2 class="text-xl font-semibold text-blue-800 mb-4">Pool Occupancy</h2>
				<div class="grid grid-cols-1 md:grid-cols-2 gap-6">
					<!-- Gauche: graphique représentant la répartition -->
					<div class="flex justify-center items-center">
						<div class="relative h-72 w-72">
							<!-- Graphique circulaire basé sur les données réelles -->
							<PoolOccupancyChart :pools="stats.poolsData" :totalMembers="stats.totalMembers" />
						</div>
					</div>

					<!-- Droite: légende et détails -->
					<div>
						<div class="space-y-4">
							<div v-for="(pool, index) in stats.poolsData" :key="pool.id" class="flex items-center">
								<div :class="['h-4 w-4 rounded-sm mr-3', getPoolColor(index)]"></div>
								<div class="flex-grow">
									<div class="flex justify-between">
										<span class="font-medium">{{ pool.name }}</span>
										<span>{{ pool.members }} members</span>
									</div>
									<div class="flex justify-between text-sm text-gray-500">
										<span>{{ Math.round((pool.members / pool.capacity) * 100) }}%</span>
										<span>{{ pool.members }}/{{ pool.capacity }} capacity</span>
									</div>
									<div class="mt-1 bg-gray-200 h-2 rounded-full">
										<div class="h-2 rounded-full" :class="getPoolColor(index)" :style="{ width: (pool.members / pool.capacity) * 100 + '%' }"></div>
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>

			<!-- Dernières activités -->
			<div class="bg-white rounded-lg shadow-md p-6">
				<h2 class="text-xl font-semibold text-blue-800 mb-4">Recent Activity</h2>

				<!-- Loading state for activities -->
				<div v-if="isActivitiesLoading" class="animate-pulse space-y-4">
					<div v-for="i in 5" :key="i" class="flex items-start">
						<div class="h-10 w-10 bg-gray-200 rounded-full mr-3"></div>
						<div class="flex-grow">
							<div class="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
							<div class="h-3 bg-gray-200 rounded w-1/2"></div>
						</div>
					</div>
				</div>

				<!-- No activities message -->
				<div v-else-if="recentActivities.length === 0" class="text-center py-6 text-gray-500">No recent activities found.</div>

				<!-- Activities list -->
				<div v-else class="overflow-x-auto">
					<table class="min-w-full divide-y divide-gray-200">
						<thead>
							<tr>
								<th class="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
								<th class="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Activity</th>
								<th class="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pool</th>
								<th class="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
							</tr>
						</thead>
						<tbody class="bg-white divide-y divide-gray-200">
							<tr v-for="(activity, index) in recentActivities" :key="index" class="hover:bg-gray-50 cursor-pointer">
								<td class="px-6 py-4 whitespace-nowrap">
									<div class="flex items-center">
										<div :class="['h-8 w-8 rounded-full mr-2 flex items-center justify-center', getAvatarColor(activity.userPhotoId)]">
											<span class="text-white text-sm font-bold">{{ activity.userInitials }}</span>
										</div>
										<div>{{ activity.userName }}</div>
									</div>
								</td>
								<td class="px-6 py-4 whitespace-nowrap">
									<span :class="getActivityClass(activity.type)">{{ activity.description }}</span>
								</td>
								<td class="px-6 py-4 whitespace-nowrap">
									{{ activity.poolName || "-" }}
								</td>
								<td class="px-6 py-4 whitespace-nowrap text-gray-500">
									{{ formatDate(activity.date) }}
								</td>
							</tr>
						</tbody>
					</table>
				</div>
			</div>
		</div>
	</AdminLayout>
</template>

<script>
import { ref, onMounted } from "vue";
import AdminLayout from "../../components/layout/AdminLayout.vue";
import PoolOccupancyChart from "../../components/admin/PoolOccupancyChart.vue";
import adminService from "../../services/adminService";

export default {
	name: "DashboardView",
	components: {
		AdminLayout,
		PoolOccupancyChart,
	},
	setup() {
		// Loading states
		const isLoading = ref(true);
		const isActivitiesLoading = ref(true);

		// Data states
		const stats = ref({
			userStats: {
				totalUsers: 0,
				regularUsers: 0,
				adminUsers: 0,
				newUsers: 0,
			},
			poolStats: {
				totalPools: 0,
				totalCapacity: 0,
				averageOccupancy: 0,
				availableLockers: 0,
			},
			testStats: {
				totalTests: 0,
				averageScore: 0,
				swimmerTypes: {
					Turtle: 0,
					Dolphin: 0,
					Shark: 0,
					Whale: 0,
				},
			},
			poolsData: [],
			totalMembers: 0,
		});

		const recentActivities = ref([]);

		// Fetch dashboard statistics
		const fetchDashboardStats = async () => {
			try {
				isLoading.value = true;
				const response = await adminService.getDashboardStats();
				stats.value = response;
			} catch (error) {
				console.error("Error fetching dashboard stats:", error);
			} finally {
				isLoading.value = false;
			}
		};

		// Fetch recent activities
		const fetchRecentActivities = async () => {
			try {
				isActivitiesLoading.value = true;
				const activities = await adminService.getRecentActivities();
				recentActivities.value = activities;
			} catch (error) {
				console.error("Error fetching activities:", error);
				recentActivities.value = [];
			} finally {
				isActivitiesLoading.value = false;
			}
		};

		// Helpers pour graphique
		const calculatePercentage = (value, total) => {
			return total > 0 ? Math.round((value / total) * 100) : 0;
		};

		// Helpers pour couleurs
		const getSwimmerTypeColor = (type) => {
			switch (type) {
				case "Turtle":
					return "bg-green-500";
				case "Dolphin":
					return "bg-sky-500";
				case "Shark":
					return "bg-blue-700";
				case "Whale":
					return "bg-purple-500";
				default:
					return "bg-gray-500";
			}
		};

		const getPoolColor = (index) => {
			const colors = ["bg-blue-600", "bg-teal-500", "bg-purple-500", "bg-amber-500"];
			return colors[index % colors.length];
		};

		const getAvatarColor = (id) => {
			const colors = ["bg-sky-500", "bg-green-500", "bg-purple-500", "bg-amber-500", "bg-teal-500"];
			return colors[(id - 1) % colors.length] || colors[0];
		};

		const getActivityClass = (type) => {
			const classes = {
				registration: "text-green-600",
				quiz: "text-blue-600",
				assignment: "text-purple-600",
				login: "text-gray-600",
				admin: "text-orange-600",
			};
			return classes[type] || "text-gray-600";
		};

		// Format date
		const formatDate = (date) => {
			return new Date(date).toLocaleString("en-US", {
				hour: "2-digit",
				minute: "2-digit",
				day: "numeric",
				month: "short",
			});
		};

		// Fetch data when component is mounted
		onMounted(() => {
			fetchDashboardStats();
			fetchRecentActivities();
		});

		return {
			isLoading,
			isActivitiesLoading,
			stats,
			recentActivities,
			calculatePercentage,
			getSwimmerTypeColor,
			getPoolColor,
			getAvatarColor,
			getActivityClass,
			formatDate,
		};
	},
};
</script>
