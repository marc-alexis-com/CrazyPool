<!-- client/src/components/admin/PoolManagementModal.vue -->
<template>
	<div class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
		<div class="bg-white rounded-lg p-6 max-w-2xl w-full my-8">
			<div class="flex justify-between items-center mb-4">
				<h3 class="text-xl font-semibold text-blue-800">{{ isEditing ? "Edit Pool" : "Add New Pool" }}</h3>
				<button @click="$emit('close')" class="text-gray-500 hover:text-gray-700 cursor-pointer">
					<i class="ph ph-x text-2xl"></i>
				</button>
			</div>

			<Alert v-if="alert.show" :type="alert.type" :title="alert.title" :message="alert.message" class="mb-4" />

			<form @submit.prevent="savePool" class="space-y-4">
				<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
					<Input id="poolName" v-model="form.name" label="Pool Name" :validation-status="errors.name ? 'error' : ''" :helper-text="errors.name" />

					<Input id="capacity" v-model="form.capacity" type="number" label="Capacity" :validation-status="errors.capacity ? 'error' : ''" :helper-text="errors.capacity" />
				</div>

				<Input id="address" v-model="form.address" label="Address" :validation-status="errors.address ? 'error' : ''" :helper-text="errors.address" />

				<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
					<Input id="levelRequired" v-model="form.levelRequired" type="number" label="Minimum Level Required" :validation-status="errors.levelRequired ? 'error' : ''" :helper-text="errors.levelRequired" />

					<!-- Image upload section -->
					<div>
						<label class="block text-sm font-medium text-blue-800 mb-1">Pool Image</label>
						<div class="flex flex-col space-y-2">
							<!-- Current image preview -->
							<div v-if="imagePreview" class="relative h-24 w-full">
								<img :src="imagePreview" alt="Pool image preview" class="h-full object-cover rounded-lg border border-gray-200" />
								<button type="button" @click="removeImage" class="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600 cursor-pointer">
									<i class="ph ph-x text-sm"></i>
								</button>
							</div>

							<!-- Image selection methods -->
							<div v-if="!imagePreview" class="flex flex-wrap gap-2">
								<!-- File upload -->
								<div class="flex-1">
									<label class="flex flex-col items-center p-2 border-2 border-dashed border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer">
										<i class="ph ph-upload text-gray-400 text-2xl"></i>
										<span class="text-sm text-gray-500">Upload image</span>
										<input type="file" class="hidden" @change="handleFileUpload" accept="image/*" />
									</label>
								</div>

								<!-- Theme selection -->
								<div class="flex-1">
									<button type="button" @click="showThemeSelector = !showThemeSelector" class="w-full flex flex-col items-center p-2 border-2 border-dashed border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer">
										<i class="ph ph-palette text-gray-400 text-2xl"></i>
										<span class="text-sm text-gray-500">Select theme</span>
									</button>
								</div>
							</div>

							<!-- Theme selection grid -->
							<div v-if="showThemeSelector && !imagePreview" class="grid grid-cols-4 gap-2 p-2 bg-gray-50 rounded-lg">
								<div v-for="id in 4" :key="id" @click="selectImageTheme(id)" class="h-12 rounded-lg cursor-pointer hover:ring-2 hover:ring-blue-500">
									<div :class="['h-full w-full rounded-lg', getPoolBgColor(id)]"></div>
								</div>
							</div>
						</div>
					</div>
				</div>

				<div>
					<label class="block text-sm font-medium text-blue-800 mb-1">Description</label>
					<textarea v-model="form.description" rows="4" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500" :class="{ 'border-red-500': errors.description }"></textarea>
					<p v-if="errors.description" class="mt-1 text-sm text-red-600">
						{{ errors.description }}
					</p>
				</div>

				<!-- Locker Management Section (only for editing) -->
				<div v-if="isEditing" class="border-t border-gray-200 pt-4 mt-2">
					<div class="flex justify-between items-center mb-3">
						<h4 class="text-lg font-medium text-blue-800">Manage Lockers</h4>
						<Button type="button" @click="showAddLockersSection = !showAddLockersSection" variant="outline" size="sm" iconLeft="ph ph-plus" class="cursor-pointer"> Add Lockers </Button>
					</div>

					<!-- Add Lockers Form (collapsible) -->
					<div v-if="showAddLockersSection" class="bg-blue-50 p-4 rounded-lg mb-4">
						<div class="grid grid-cols-1 md:grid-cols-3 gap-4">
							<Input id="startNumber" v-model="lockerForm.startNumber" type="number" label="Start Number" :validation-status="lockerErrors.startNumber ? 'error' : ''" :helper-text="lockerErrors.startNumber" />

							<Input id="count" v-model="lockerForm.count" type="number" label="Count" :validation-status="lockerErrors.count ? 'error' : ''" :helper-text="lockerErrors.count" />

							<Input id="prefix" v-model="lockerForm.prefix" label="Prefix (Optional)" placeholder="e.g. 'A', 'B', etc." />
						</div>

						<div class="flex justify-end mt-4">
							<Button @click="addLockers" type="button" variant="primary" size="sm" :disabled="isAddingLockers" class="cursor-pointer">
								{{ isAddingLockers ? "Adding..." : "Add Lockers" }}
							</Button>
						</div>
					</div>

					<!-- Current Lockers Preview -->
					<div class="bg-gray-50 rounded-lg p-4">
						<div class="flex justify-between items-center mb-2">
							<span class="text-sm font-medium text-gray-700">Current Lockers</span>
							<span class="text-sm text-gray-500"> {{ availableLockers }} available / {{ totalLockers }} total </span>
						</div>

						<div v-if="totalLockers === 0" class="text-center text-gray-500 py-2">No lockers added yet.</div>

						<div v-else class="text-sm text-gray-600">
							<p>Lockers have been created for this pool. You can manage individual lockers from the pool details page.</p>
						</div>
					</div>
				</div>

				<div class="flex justify-end space-x-3 pt-4">
					<Button @click="$emit('close')" variant="outline" type="button" class="cursor-pointer">Cancel</Button>
					<Button type="submit" variant="primary" :disabled="isSubmitting" class="cursor-pointer">
						{{ isSubmitting ? "Saving..." : isEditing ? "Save Changes" : "Create Pool" }}
					</Button>
				</div>
			</form>
		</div>
	</div>
</template>

<script>
import { ref, reactive, computed, onMounted, watch } from "vue";
import Button from "../ui/Button.vue";
import Input from "../forms/Input.vue";
import Alert from "../ui/Alert.vue";
import adminService from "../../services/adminService";

export default {
	name: "PoolManagementModal",
	components: {
		Button,
		Input,
		Alert,
	},
	props: {
		poolId: {
			type: [Number, String],
			default: null,
		},
	},
	emits: ["close", "created", "updated"],
	setup(props, { emit }) {
		// State
		const isEditing = computed(() => !!props.poolId);
		const isSubmitting = ref(false);
		const isAddingLockers = ref(false);
		const showAddLockersSection = ref(false);
		const showThemeSelector = ref(false);
		const availableLockers = ref(0);
		const totalLockers = ref(0);
		const imagePreview = ref(null);
		const imageFile = ref(null);

		// Form data
		const form = reactive({
			id: null,
			name: "",
			address: "",
			description: "",
			capacity: 100,
			levelRequired: 0,
			imageId: null,
			imagePath: null,
		});

		// Validation errors
		const errors = reactive({
			name: "",
			address: "",
			description: "",
			capacity: "",
			levelRequired: "",
			imageId: "",
		});

		// Locker form data
		const lockerForm = reactive({
			startNumber: "1", // Store as string initially
			count: "10", // Store as string initially
			prefix: "",
		});

		// Locker validation errors
		const lockerErrors = reactive({
			startNumber: "",
			count: "",
		});

		// Alert state
		const alert = reactive({
			show: false,
			type: "info",
			title: "",
			message: "",
			timeout: null,
		});

		// Methods
		const loadPoolData = async () => {
			if (!props.poolId) return;

			try {
				const poolData = await adminService.getPoolById(props.poolId);

				// Populate form with pool data
				form.id = poolData.id;
				form.name = poolData.name;
				form.address = poolData.address;
				form.description = poolData.description;
				form.capacity = poolData.capacity;
				form.levelRequired = poolData.levelRequired;
				form.imageId = poolData.imageId || null;
				form.imagePath = poolData.imagePath;

				// Set image preview if there's an image path
				if (poolData.imagePath) {
					form.imagePath = poolData.imagePath;
					imagePreview.value = poolData.imagePath;
				} else if (poolData.imageId) {
					// Use a default theme image based on imageId
					selectImageTheme(poolData.imageId);
				}

				// Get locker stats
				availableLockers.value = poolData.availableLockers || 0;
				totalLockers.value = poolData.currentMembers + poolData.availableLockers || 0;
			} catch (error) {
				console.error("Error loading pool data:", error);
				showAlert("error", "Error", "Failed to load pool data");
			}
		};

		const validateForm = () => {
			// Reset errors
			Object.keys(errors).forEach((key) => {
				errors[key] = "";
			});

			let isValid = true;

			// Name validation
			if (!form.name.trim()) {
				errors.name = "Pool name is required";
				isValid = false;
			}

			// Address validation
			if (!form.address.trim()) {
				errors.address = "Address is required";
				isValid = false;
			}

			// Description validation
			if (!form.description.trim()) {
				errors.description = "Description is required";
				isValid = false;
			}

			// Capacity validation
			if (!form.capacity || isNaN(form.capacity) || form.capacity <= 0) {
				errors.capacity = "Capacity must be a positive number";
				isValid = false;
			}

			// Level required validation
			if (form.levelRequired === "" || isNaN(form.levelRequired) || form.levelRequired < 0) {
				errors.levelRequired = "Level required must be a non-negative number";
				isValid = false;
			}

			return isValid;
		};

		const validateLockerForm = () => {
			// Reset errors
			lockerErrors.startNumber = "";
			lockerErrors.count = "";

			let isValid = true;

			// Start number validation
			if (lockerForm.startNumber === "") {
				lockerErrors.startNumber = "Start number is required";
				isValid = false;
			} else {
				const startNum = parseInt(lockerForm.startNumber);
				if (isNaN(startNum) || startNum < 1) {
					lockerErrors.startNumber = "Start number must be a positive number";
					isValid = false;
				}
			}

			// Count validation
			if (lockerForm.count === "") {
				lockerErrors.count = "Count is required";
				isValid = false;
			} else {
				const countNum = parseInt(lockerForm.count);
				if (isNaN(countNum) || countNum < 1 || countNum > 100) {
					lockerErrors.count = "Count must be between 1 and 100";
					isValid = false;
				}
			}

			return isValid;
		};

		const savePool = async () => {
			if (!validateForm()) {
				return;
			}

			try {
				isSubmitting.value = true;

				// Prepare pool data
				const poolData = {
					name: form.name,
					address: form.address,
					description: form.description,
					capacity: parseInt(form.capacity),
					levelRequired: parseInt(form.levelRequired),
					imagePath: form.imagePath,
				};

				let result;
				if (isEditing.value) {
					// Update existing pool
					result = await adminService.updatePool(props.poolId, poolData);

					// Handle image upload if there's a new file
					if (imageFile.value) {
						await uploadImage(props.poolId);
					}

					showAlert("success", "Success", "Pool updated successfully");
					emit("updated");
				} else {
					// Create new pool
					result = await adminService.createPool(poolData);

					// Handle image upload if there's a file
					if (imageFile.value && result.pool && result.pool.id) {
						await uploadImage(result.pool.id);
					}

					showAlert("success", "Success", "Pool created successfully");
					emit("created", result);
				}

				// Close modal after a short delay
				setTimeout(() => {
					emit("close");
				}, 1500);
			} catch (error) {
				console.error("Error saving pool:", error);
				showAlert("error", "Error", "Failed to save pool data");
			} finally {
				isSubmitting.value = false;
			}
		};

		const uploadImage = async (poolId) => {
			try {
				if (!imageFile.value) return;

				await adminService.uploadPoolImage(poolId, imageFile.value);
			} catch (error) {
				console.error("Error uploading image:", error);
				showAlert("warning", "Warning", "Pool saved but image upload failed");
			}
		};

		const handleFileUpload = (event) => {
			const file = event.target.files[0];
			if (!file) return;

			// Check if file is an image
			if (!file.type.startsWith("image/")) {
				showAlert("error", "Error", "Please select an image file");
				return;
			}

			// Check file size (max 2MB)
			if (file.size > 2 * 1024 * 1024) {
				showAlert("error", "Error", "Image size should not exceed 2MB");
				return;
			}

			// Store file for upload
			imageFile.value = file;

			// Create preview
			const reader = new FileReader();
			reader.onload = (e) => {
				imagePreview.value = e.target.result;
				form.imageId = null; // Clear selected theme when using custom image
			};
			reader.readAsDataURL(file);

			// Hide theme selector
			showThemeSelector.value = false;
		};

		const removeImage = () => {
			imagePreview.value = null;
			imageFile.value = null;
			form.imageId = null;
			form.imagePath = null;
		};

		const selectImageTheme = (id) => {
			form.imageId = id;
			imageFile.value = null;

			// Show theme preview
			const themeImages = ["/images/pools/theme-blue.jpg", "/images/pools/theme-green.jpg", "/images/pools/theme-purple.jpg", "/images/pools/theme-orange.jpg"];

			// Mettre à jour imagePath avec le chemin de l'image sélectionnée
			form.imagePath = themeImages[id - 1] || null;

			// Afficher l'aperçu
			imagePreview.value = themeImages[id - 1] || null;

			showThemeSelector.value = false;
		};

		const addLockers = async () => {
			console.log("=== addLockers function called ===");

			// Prevent form from submitting
			event.preventDefault();
			event.stopPropagation();

			if (!validateLockerForm()) {
				console.log("Form validation failed");
				return;
			}

			try {
				console.log(`Adding lockers to pool ID: ${props.poolId}`);
				isAddingLockers.value = true;

				// Convert to numbers explicitly
				const startNum = parseInt(lockerForm.startNumber);
				const countNum = parseInt(lockerForm.count);

				console.log(`Start: ${startNum}, Count: ${countNum}, Prefix: "${lockerForm.prefix}"`);

				// Make direct API call without using adminService
				const apiUrl = `${import.meta.env.VITE_API_URL}/admin/pools/${props.poolId}/lockers`;
				const token = localStorage.getItem("token");

				console.log(`Making direct API call to: ${apiUrl}`);

				const response = await fetch(apiUrl, {
					method: "POST",
					headers: {
						"Content-Type": "application/json",
						Authorization: `Bearer ${token}`,
					},
					body: JSON.stringify({
						startNumber: startNum,
						count: countNum,
						prefix: lockerForm.prefix || "",
					}),
				});

				const data = await response.json();
				console.log("API response:", data);

				if (response.ok) {
					if (data.lockers && data.lockers.length > 0) {
						console.log(`Added ${data.lockers.length} lockers successfully`);
						availableLockers.value += data.lockers.length;
						totalLockers.value += data.lockers.length;

						showAlert("success", "Success", `${data.lockers.length} lockers added successfully`);

						// Update the start number for next batch but DO NOT CLOSE the section
						lockerForm.startNumber = String(startNum + countNum);
					} else {
						console.log("No lockers were added");
						showAlert("warning", "Note", "No new lockers were added");
					}
				} else {
					console.log("API returned error:", data.message);
					showAlert("error", "Error", data.message || "Failed to add lockers");
				}
			} catch (error) {
				console.error("Exception in addLockers:", error);
				showAlert("error", "Error", "Failed to connect to server");
			} finally {
				console.log("=== addLockers function finishing ===");
				isAddingLockers.value = false;

				// THIS IS CRITICAL - DO NOT close the section or modal here
				// showAddLockersSection.value = false; <- THIS LINE IS THE CULPRIT
			}
		};

		const showAlert = (type, title, message) => {
			// Clear any existing timeout
			if (alert.timeout) {
				clearTimeout(alert.timeout);
			}

			// Update alert state
			alert.type = type;
			alert.title = title;
			alert.message = message;
			alert.show = true;

			// Auto-hide after 5 seconds
			alert.timeout = setTimeout(() => {
				alert.show = false;
			}, 5000);
		};

		const getPoolBgColor = (id) => {
			const colors = ["bg-blue-600", "bg-green-600", "bg-purple-600", "bg-amber-600"];
			return colors[(parseInt(id) - 1) % colors.length] || colors[0];
		};

		// Watch for changes to props.poolId to reload data
		watch(
			() => props.poolId,
			(newVal) => {
				if (newVal) {
					loadPoolData();
				}
			}
		);

		// Initialize component
		onMounted(() => {
			if (isEditing.value) {
				loadPoolData();
			}
		});

		return {
			isEditing,
			isSubmitting,
			isAddingLockers,
			showAddLockersSection,
			showThemeSelector,
			availableLockers,
			totalLockers,
			form,
			errors,
			lockerForm,
			lockerErrors,
			alert,
			imagePreview,
			validateForm,
			validateLockerForm,
			savePool,
			addLockers,
			handleFileUpload,
			removeImage,
			selectImageTheme,
			getPoolBgColor,
		};
	},
};
</script>
