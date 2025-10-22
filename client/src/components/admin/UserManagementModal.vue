<!-- client/src/components/admin/UserManagementModal.vue -->
<template>
	<div class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
		<div class="bg-white rounded-lg p-6 max-w-lg w-full my-8">
			<div class="flex justify-between items-center mb-4">
				<h3 class="text-xl font-semibold text-blue-800">{{ isEditing ? "Edit User" : "Add New User" }}</h3>
				<button @click="$emit('close')" class="text-gray-500 hover:text-gray-700 cursor-pointer">
					<i class="ph ph-x text-2xl"></i>
				</button>
			</div>

			<Alert v-if="alert.show" :type="alert.type" :title="alert.title" :message="alert.message" class="mb-4" />

			<form @submit.prevent="saveUser" class="space-y-4">
				<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
					<Input id="firstName" v-model="userForm.firstName" label="First Name" :validation-status="userFormErrors.firstName ? 'error' : ''" :helper-text="userFormErrors.firstName" />

					<Input id="lastName" v-model="userForm.lastName" label="Last Name" :validation-status="userFormErrors.lastName ? 'error' : ''" :helper-text="userFormErrors.lastName" />
				</div>

				<Input id="email" v-model="userForm.email" type="email" label="Email" :validation-status="userFormErrors.email ? 'error' : ''" :helper-text="userFormErrors.email" />

				<Input id="username" v-model="userForm.username" label="Username" :validation-status="userFormErrors.username ? 'error' : ''" :helper-text="userFormErrors.username" :disabled="isEditing" />

				<div v-if="!isEditing" class="grid grid-cols-1 md:grid-cols-2 gap-4">
					<Input id="password" v-model="userForm.password" type="password" label="Password" :validation-status="userFormErrors.password ? 'error' : ''" :helper-text="userFormErrors.password" />

					<Input id="confirmPassword" v-model="userForm.confirmPassword" type="password" label="Confirm Password" :validation-status="userFormErrors.confirmPassword ? 'error' : ''" :helper-text="userFormErrors.confirmPassword" />
				</div>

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
					<Button @click="$emit('close')" variant="outline" type="button" class="cursor-pointer"> Cancel </Button>
					<Button type="submit" variant="primary" :disabled="isSubmitting" class="cursor-pointer">
						{{ isSubmitting ? "Saving..." : isEditing ? "Save Changes" : "Create User" }}
					</Button>
				</div>
			</form>
		</div>
	</div>
</template>

<script>
import { ref, reactive } from "vue";
import Button from "../ui/Button.vue";
import Input from "../forms/Input.vue";
import Select from "../forms/Select.vue";
import Alert from "../ui/Alert.vue";
import adminService from "../../services/adminService";

export default {
	name: "UserManagementModal",
	components: {
		Button,
		Input,
		Select,
		Alert,
	},
	props: {
		user: {
			type: Object,
			default: null,
		},
	},
	emits: ["close", "created", "updated"],
	setup(props, { emit }) {
		// State
		const isEditing = ref(!!props.user);
		const isSubmitting = ref(false);

		// Form data
		const userForm = reactive({
			id: null,
			firstName: "",
			lastName: "",
			email: "",
			username: "",
			password: "",
			confirmPassword: "",
			dateOfBirth: "",
			userType: "member",
			photoId: 1,
		});

		// Populate form data if editing
		if (props.user) {
			userForm.id = props.user.id;
			userForm.firstName = props.user.firstName;
			userForm.lastName = props.user.lastName;
			userForm.email = props.user.email;
			userForm.username = props.user.username;
			userForm.dateOfBirth = props.user.dateOfBirth;
			userForm.userType = props.user.userType;
			userForm.photoId = props.user.photoId || 1;
		}

		// Validation errors
		const userFormErrors = reactive({
			firstName: "",
			lastName: "",
			email: "",
			username: "",
			password: "",
			confirmPassword: "",
			dateOfBirth: "",
			userType: "",
		});

		// Alert state
		const alert = reactive({
			show: false,
			type: "info",
			title: "",
			message: "",
			timeout: null,
		});

		// Validate form fields
		const validateForm = () => {
			let isValid = true;

			// Reset errors
			Object.keys(userFormErrors).forEach((key) => {
				userFormErrors[key] = "";
			});

			// Validation rules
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
				isValid = false;
			} else if (!/^\S+@\S+\.\S+$/.test(userForm.email)) {
				userFormErrors.email = "Invalid email format";
				isValid = false;
			}

			if (!isEditing.value) {
				if (!userForm.username.trim()) {
					userFormErrors.username = "Username is required";
					isValid = false;
				} else if (!/^[a-zA-Z0-9_]{3,20}$/.test(userForm.username)) {
					userFormErrors.username = "Username must be 3-20 characters (letters, numbers, underscore)";
					isValid = false;
				}

				if (!userForm.password) {
					userFormErrors.password = "Password is required";
					isValid = false;
				} else if (userForm.password.length < 6) {
					userFormErrors.password = "Password must be at least 6 characters";
					isValid = false;
				}

				if (!userForm.confirmPassword) {
					userFormErrors.confirmPassword = "Please confirm password";
					isValid = false;
				} else if (userForm.password !== userForm.confirmPassword) {
					userFormErrors.confirmPassword = "Passwords do not match";
					isValid = false;
				}
			}

			if (!userForm.dateOfBirth) {
				userFormErrors.dateOfBirth = "Date of birth is required";
				isValid = false;
			}

			return isValid;
		};

		// Save user data
		const saveUser = async () => {
			if (!validateForm()) {
				return;
			}

			try {
				isSubmitting.value = true;

				const userData = {
					firstName: userForm.firstName,
					lastName: userForm.lastName,
					email: userForm.email,
					dateOfBirth: userForm.dateOfBirth,
					userType: userForm.userType,
					photoId: userForm.photoId,
				};

				if (!isEditing.value) {
					userData.username = userForm.username;
					userData.password = userForm.password;
				}

				let result;
				if (isEditing.value) {
					// Update existing user
					result = await adminService.updateUser(userForm.id, userData);
					showAlert("success", "Success", "User updated successfully");
					emit("updated", result.user);
				} else {
					// Create new user
					result = await adminService.createUser(userData);
					showAlert("success", "Success", "User created successfully");
					emit("created", result.user);
				}

				// Close modal after a delay
				setTimeout(() => {
					emit("close");
				}, 1500);
			} catch (error) {
				console.error("Error saving user:", error);
				let errorMessage = "Error occurred while saving user";

				if (error.response && error.response.data && error.response.data.message) {
					errorMessage = error.response.data.message;
				}

				showAlert("error", "Error", errorMessage);
			} finally {
				isSubmitting.value = false;
			}
		};

		// Show alert message
		const showAlert = (type, title, message) => {
			// Clear any existing timeout
			if (alert.timeout) {
				clearTimeout(alert.timeout);
			}

			// Set alert data
			alert.type = type;
			alert.title = title;
			alert.message = message;
			alert.show = true;

			// Auto-hide after delay
			alert.timeout = setTimeout(() => {
				alert.show = false;
			}, 5000);
		};

		// Get avatar color
		const getAvatarTextColor = (id) => {
			const colors = ["text-sky-800", "text-green-800", "text-purple-800", "text-amber-800", "text-teal-800"];
			return colors[(id - 1) % colors.length] || colors[0];
		};

		return {
			isEditing,
			isSubmitting,
			userForm,
			userFormErrors,
			alert,
			saveUser,
			getAvatarTextColor,
		};
	},
};
</script>
