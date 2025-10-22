<!-- client/src/components/admin/TestManagementModal.vue -->
<template>
	<div class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
		<div class="bg-white rounded-lg p-6 max-w-xl w-full">
			<div class="flex justify-between items-center mb-4">
				<h3 class="text-xl font-semibold text-blue-800">Manage User Test Results</h3>
				<button @click="$emit('close')" class="text-gray-500 hover:text-gray-700">
					<i class="ph ph-x text-2xl"></i>
				</button>
			</div>

			<div v-if="!user || isLoading" class="py-8 text-center">
				<div class="animate-pulse flex flex-col items-center">
					<div class="h-10 w-10 bg-blue-200 rounded-full mb-4"></div>
					<div class="h-4 bg-blue-200 rounded w-48 mb-2"></div>
					<div class="h-4 bg-blue-200 rounded w-40"></div>
				</div>
			</div>

			<div v-else>
				<!-- User info header -->
				<div class="flex items-center mb-4 pb-4 border-b border-gray-200">
					<div :class="['h-12 w-12 rounded-full flex items-center justify-center mr-4', getAvatarColor(user.photoId)]">
						<span class="text-white text-lg font-bold">{{ getUserInitials(user) }}</span>
					</div>
					<div>
						<h4 class="text-lg font-medium text-gray-900">{{ user.firstName }} {{ user.lastName }}</h4>
						<p class="text-sm text-gray-600">{{ user.email }}</p>
					</div>
				</div>

				<!-- Alert for errors or success messages -->
				<Alert v-if="alert.show" :type="alert.type" :title="alert.title" :message="alert.message" class="mb-4" />

				<!-- Test results form -->
				<form @submit.prevent="saveTestResults">
					<div class="space-y-4">
						<!-- Current test result info if available -->
						<div v-if="testResult" class="bg-blue-50 p-4 rounded-lg mb-4">
							<h5 class="font-medium text-blue-800 mb-2">Current Test Results</h5>
							<div class="grid grid-cols-2 gap-4">
								<div>
									<p class="text-sm text-blue-700">Score</p>
									<p class="font-medium">{{ testResult.score }} / 45</p>
								</div>
								<div>
									<p class="text-sm text-blue-700">Swimmer Type</p>
									<p class="font-medium">{{ testResult.levelDetermined }}</p>
								</div>
								<div>
									<p class="text-sm text-blue-700">Test Date</p>
									<p class="font-medium">{{ formatDate(testResult.completionDate) }}</p>
								</div>
							</div>
						</div>

						<!-- Edit test results -->
						<div>
							<label class="block text-sm font-medium text-blue-800 mb-1">Score</label>
							<div class="relative">
								<input v-model.number="form.score" type="number" min="0" max="45" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500" :class="{ 'border-red-500': errors.score }" />
								<span class="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500">/ 45</span>
							</div>
							<p v-if="errors.score" class="mt-1 text-sm text-red-600">{{ errors.score }}</p>
						</div>

						<div>
							<label class="block text-sm font-medium text-blue-800 mb-1">Swimmer Type</label>
							<select v-model="form.swimmerType" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none" :class="{ 'border-red-500': errors.swimmerType }">
								<option value="Turtle">Turtle (Beginner)</option>
								<option value="Dolphin">Dolphin (Intermediate)</option>
								<option value="Shark">Shark (Advanced)</option>
								<option value="Whale">Whale (Expert)</option>
							</select>
							<p v-if="errors.swimmerType" class="mt-1 text-sm text-red-600">{{ errors.swimmerType }}</p>
						</div>

						<!-- Update to the Pool Assignment section in TestManagementModal.vue -->

						<!-- Pool reassignment section -->
						<div class="border-t border-gray-200 pt-4 mt-4">
							<h5 class="font-medium text-blue-800 mb-2">Pool Assignment</h5>

							<!-- Current pool info if available -->
							<div v-if="membershipInfo" class="bg-blue-50 p-4 rounded-lg mb-4">
								<div class="flex justify-between items-center mb-2">
									<h6 class="font-medium text-blue-800">Current Assignment</h6>
									<span class="bg-blue-100 text-blue-700 px-2 py-1 rounded-md text-xs"> Assigned {{ formatDate(membershipInfo.issueDate) }} </span>
								</div>
								<div class="grid grid-cols-2 gap-4">
									<div>
										<p class="text-sm text-blue-700">Current Pool</p>
										<p class="font-medium">{{ membershipInfo.poolName }}</p>
									</div>
									<div>
										<p class="text-sm text-blue-700">Locker</p>
										<p class="font-medium">#{{ membershipInfo.lockerNumber }}</p>
									</div>
								</div>
							</div>

							<!-- No assignment message -->
							<div v-else class="bg-amber-50 p-4 rounded-lg mb-4 flex items-start">
								<i class="ph ph-info text-amber-600 mr-2 mt-0.5 text-lg"></i>
								<p class="text-amber-700">This user doesn't have a pool assignment yet. Use the form below to assign them to a pool.</p>
							</div>

							<!-- Assignment/Reassignment form -->
							<div class="bg-white border border-gray-200 rounded-lg p-4">
								<h6 class="font-medium text-blue-800 mb-3">
									{{ membershipInfo ? "Change Pool Assignment" : "Assign to Pool" }}
								</h6>

								<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
									<div>
										<label class="block text-sm font-medium text-blue-800 mb-1">
											{{ membershipInfo ? "Reassign to Pool" : "Select Pool" }}
										</label>
										<select v-model="form.poolId" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none" :class="{ 'border-red-500': errors.poolId }">
											<option value="">{{ membershipInfo ? "No change" : "Select a pool" }}</option>
											<option v-for="pool in pools" :key="pool.id" :value="pool.id">{{ pool.name }} ({{ pool.availableLockers }} lockers available)</option>
										</select>
										<p v-if="errors.poolId" class="mt-1 text-sm text-red-600">{{ errors.poolId }}</p>
										<p v-else class="mt-1 text-xs text-gray-500">
											{{ membershipInfo ? "Leave empty to keep current pool" : "Select a pool to assign the user" }}
										</p>
									</div>

									<div v-if="showLockerSelection">
										<label class="block text-sm font-medium text-blue-800 mb-1">
											{{ membershipInfo ? "Assign New Locker" : "Assign Locker" }}
										</label>
										<select v-model="form.lockerId" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none" :class="{ 'border-red-500': errors.lockerId }">
											<option value="">Auto-assign locker</option>
											<option v-for="locker in availableLockers" :key="locker.id" :value="locker.id">
												{{ locker.lockerNumber }}
											</option>
										</select>
										<p v-if="errors.lockerId" class="mt-1 text-sm text-red-600">{{ errors.lockerId }}</p>
										<p v-else-if="availableLockers.length === 0" class="mt-1 text-xs text-red-500">No lockers available in this pool</p>
										<p v-else class="mt-1 text-xs text-gray-500">{{ availableLockers.length }} lockers available. Leave empty for automatic assignment.</p>
									</div>
								</div>

								<!-- Warning message when changing pools -->
								<div v-if="membershipInfo && form.poolId && form.poolId != membershipInfo.poolId" class="mt-3 p-3 bg-amber-50 rounded-lg text-amber-700 flex items-start">
									<i class="ph ph-warning-circle mr-2 mt-0.5"></i>
									<div>
										<p class="font-medium">Changing pool assignment</p>
										<p class="text-sm">The user's current locker assignment will be removed and they will be assigned a new locker at the selected pool.</p>
									</div>
								</div>
							</div>
						</div>

						<div class="flex justify-end space-x-3 pt-4">
							<Button @click="resetTest" variant="outline" type="button" :disabled="isResetting" v-if="testResult">
								{{ isResetting ? "Resetting..." : "Reset Test Results" }}
							</Button>
							<Button @click="$emit('close')" variant="outline" type="button">Cancel</Button>
							<Button type="submit" variant="primary" :disabled="isSaving">
								{{ isSaving ? "Saving..." : "Save Changes" }}
							</Button>
						</div>
					</div>
				</form>
			</div>
		</div>
	</div>
</template>

<script>
import { ref, reactive, computed, watch, onMounted } from "vue";
import Button from "../ui/Button.vue";
import Alert from "../ui/Alert.vue";
import adminService from "../../services/adminService.js";

export default {
	name: "TestManagementModal",
	components: {
		Button,
		Alert,
	},
	props: {
		userId: {
			type: [Number, String],
			required: true,
		},
	},
	emits: ["close", "updated"],
	setup(props, { emit }) {
		const user = ref(null);
		const testResult = ref(null);
		const membershipInfo = ref(null);
		const pools = ref([]);
		const availableLockers = ref([]);

		const isLoading = ref(true);
		const isSaving = ref(false);
		const isResetting = ref(false);

		// Form data
		const form = reactive({
			score: 0,
			swimmerType: "Turtle",
			poolId: "",
			lockerId: "",
		});

		// Validation errors
		const errors = reactive({
			score: "",
			swimmerType: "",
			poolId: "",
			lockerId: "",
		});

		// Alert state
		const alert = reactive({
			show: false,
			type: "info",
			title: "",
			message: "",
		});

		// Computed
		const showLockerSelection = computed(() => {
			return form.poolId !== "";
		});

		// Watchers
		watch(
			() => form.poolId,
			async (newPoolId) => {
				if (newPoolId) {
					await fetchAvailableLockers(newPoolId);
				} else {
					availableLockers.value = [];
				}
				form.lockerId = ""; // Reset locker selection
			}
		);

		// Methods
		const fetchUserData = async () => {
			try {
				isLoading.value = true;

				// Fetch user details
				const userData = await adminService.getUserById(props.userId);
				user.value = userData;

				// Set test result if available
				if (userData.testResult) {
					testResult.value = userData.testResult;
					form.score = userData.testResult.score;
					form.swimmerType = userData.testResult.levelDetermined;
				}

				// Set membership info if available
				if (userData.membershipInfo) {
					membershipInfo.value = userData.membershipInfo;
				}

				// Fetch pools
				const poolsData = await adminService.getPools();
				pools.value = poolsData;
			} catch (error) {
				console.error("Error fetching user data:", error);
				showAlert("error", "Error", "Failed to load user data. Please try again.");
			} finally {
				isLoading.value = false;
			}
		};

		const fetchAvailableLockers = async (poolId) => {
			try {
				const response = await adminService.getPoolLockers(poolId);
				// Filter to only include available lockers
				const availableLockersList = response.filter((locker) => !locker.isAssigned);

				// Sort lockers naturally by their locker number
				availableLockersList.sort((a, b) => {
					// Extract prefix and number parts (e.g., "B1" -> prefix="B", num=1)
					const aParts = a.lockerNumber.match(/([A-Za-z]*)(\d+)/);
					const bParts = b.lockerNumber.match(/([A-Za-z]*)(\d+)/);

					if (!aParts || !bParts) return a.lockerNumber.localeCompare(b.lockerNumber);

					// Compare prefixes first
					const prefixComp = aParts[1].localeCompare(bParts[1]);
					if (prefixComp !== 0) return prefixComp;

					// If prefixes are the same, compare numbers numerically
					return parseInt(aParts[2]) - parseInt(bParts[2]);
				});

				availableLockers.value = availableLockersList;
			} catch (error) {
				console.error("Error fetching lockers:", error);
				availableLockers.value = [];
			}
		};

		const validateForm = () => {
			let isValid = true;

			// Reset errors
			errors.score = "";
			errors.swimmerType = "";
			errors.poolId = "";
			errors.lockerId = "";

			// Validate score
			if (form.score === null || form.score === undefined) {
				errors.score = "Score is required";
				isValid = false;
			} else if (form.score < 0 || form.score > 45) {
				errors.score = "Score must be between 0 and 45";
				isValid = false;
			}

			// Validate swimmer type
			if (!form.swimmerType) {
				errors.swimmerType = "Swimmer type is required";
				isValid = false;
			}

			// Only validate pool and locker if reassigning
			if (form.poolId) {
				// If pool is selected but has no available lockers
				if (availableLockers.value.length === 0 && !form.lockerId) {
					errors.poolId = "This pool has no available lockers";
					isValid = false;
				}
			}

			return isValid;
		};

		const saveTestResults = async () => {
			if (!validateForm()) {
				return;
			}

			try {
				isSaving.value = true;

				// Prepare data based on what needs to be updated
				const updateData = {
					userId: props.userId,
					testData: {
						score: form.score,
						swimmerType: form.swimmerType,
					},
				};

				// Add pool reassignment data if selected
				if (form.poolId) {
					updateData.poolReassignment = {
						poolId: form.poolId,
						lockerId: form.lockerId || null, // If null, the API will auto-assign a locker
					};
				}

				// Call the API to update test results
				await adminService.updateTestResult(props.userId, updateData);

				showAlert("success", "Success", "Test results updated successfully");

				// Notify parent component about the update
				emit("updated");

				// Close the modal after a short delay
				setTimeout(() => {
					emit("close");
				}, 1500);
			} catch (error) {
				console.error("Error updating test results:", error);
				showAlert("error", "Error", "Failed to update test results. Please try again.");
			} finally {
				isSaving.value = false;
			}
		};

		const resetTest = async () => {
			try {
				isResetting.value = true;

				// Call API to reset test
				await adminService.resetUserTest(props.userId);

				showAlert("success", "Success", "Test results reset successfully");

				// Notify parent component about the update
				emit("updated");

				// Close the modal after a short delay
				setTimeout(() => {
					emit("close");
				}, 1500);
			} catch (error) {
				console.error("Error resetting test:", error);
				showAlert("error", "Error", "Failed to reset test results. Please try again.");
			} finally {
				isResetting.value = false;
			}
		};

		const showAlert = (type, title, message) => {
			alert.type = type;
			alert.title = title;
			alert.message = message;
			alert.show = true;

			// Auto-hide after 5 seconds
			setTimeout(() => {
				alert.show = false;
			}, 5000);
		};

		const formatDate = (dateString) => {
			if (!dateString) return "N/A";
			return new Date(dateString).toLocaleDateString("en-US", {
				year: "numeric",
				month: "short",
				day: "numeric",
			});
		};

		const getAvatarColor = (id) => {
			const colors = ["bg-sky-500", "bg-green-500", "bg-purple-500", "bg-amber-500", "bg-teal-500"];
			return colors[(id - 1) % colors.length] || colors[0];
		};

		const getUserInitials = (user) => {
			if (!user || !user.firstName || !user.lastName) return "??";
			return (user.firstName.charAt(0) + user.lastName.charAt(0)).toUpperCase();
		};

		// Initialize
		onMounted(() => {
			console.log("TestManagementModal mounted with userId:", props.userId);
			fetchUserData(); // This is likely already there
		});

		return {
			user,
			testResult,
			membershipInfo,
			pools,
			availableLockers,
			isLoading,
			isSaving,
			isResetting,
			form,
			errors,
			alert,
			showLockerSelection,
			saveTestResults,
			resetTest,
			formatDate,
			getAvatarColor,
			getUserInitials,
		};
	},
};
</script>
