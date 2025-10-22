<!-- client/src/views/RegisterView.vue (updated) -->
<template>
		<div class="max-w-2xl mx-auto bg-white p-8 rounded-lg shadow-md">
			<h1 class="text-3xl font-bold text-sky-800 mb-6">Create an Account</h1>

			<!-- Alert for errors or success messages -->
			<Alert v-if="alert.show" :type="alert.type" :title="alert.title" :message="alert.message" class="mb-6" />

			<form @submit.prevent="registerUser" class="space-y-6">
				<!-- Personal Information Section -->
				<div class="border-b border-sky-200 pb-4 mb-6">
					<h2 class="text-xl font-semibold text-sky-700 mb-4">Personal Information</h2>
					<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
						<Input id="firstName" v-model="form.firstName" label="First Name" :validation-status="errors.firstName ? 'error' : ''" :helper-text="errors.firstName" @blur="validateField('firstName')" />

						<Input id="lastName" v-model="form.lastName" label="Last Name" :validation-status="errors.lastName ? 'error' : ''" :helper-text="errors.lastName" @blur="validateField('lastName')" />

						<Input id="dateOfBirth" v-model="form.dateOfBirth" type="date" label="Date of Birth" :validation-status="errors.dateOfBirth ? 'error' : ''" :helper-text="errors.dateOfBirth" @blur="validateField('dateOfBirth')" />

						<!-- Avatar selection -->
						<div>
							<label class="block text-sm font-medium text-sky-800 mb-1">Choose Avatar</label>
							<div class="grid grid-cols-5 gap-2">
								<div v-for="id in 5" :key="id" :class="['w-12 h-12 rounded-full cursor-pointer border-2 flex items-center justify-center', form.photoId === id ? 'border-sky-600' : 'border-sky-200 hover:border-sky-400']" @click="form.photoId = id">
									<span :class="getAvatarClass(id)">{{ id }}</span>
								</div>
							</div>
						</div>
					</div>
				</div>

				<!-- Account Information Section -->
				<div>
					<h2 class="text-xl font-semibold text-sky-700 mb-4">Account Information</h2>
					<div class="space-y-4">
						<Input id="username" v-model="form.username" label="Username" :validation-status="errors.username ? 'error' : ''" :helper-text="errors.username" @blur="validateField('username')" />

						<Input id="email" v-model="form.email" type="email" label="Email" :validation-status="errors.email ? 'error' : ''" :helper-text="errors.email" @blur="validateField('email')" />

						<Input id="password" v-model="form.password" type="password" label="Password" :validation-status="errors.password ? 'error' : ''" :helper-text="errors.password || 'Password must be at least 6 characters long'" @blur="validateField('password')" />

						<Input id="confirmPassword" v-model="form.confirmPassword" type="password" label="Confirm Password" :validation-status="errors.confirmPassword ? 'error' : ''" :helper-text="errors.confirmPassword" @blur="validateField('confirmPassword')" />

						<div class="flex items-center">
							<input id="terms" v-model="form.agreeToTerms" type="checkbox" class="h-4 w-4 text-sky-600 focus:ring-sky-500 border-gray-300 rounded cursor-pointer" />
							<label for="terms" class="ml-2 block text-sm text-sky-700 cursor-pointer"> I agree to the <a href="#" class="text-sky-600 hover:underline">Terms and Conditions</a> </label>
						</div>
						<div v-if="errors.agreeToTerms" class="text-sm text-red-600 mt-1">{{ errors.agreeToTerms }}</div>
					</div>
				</div>

				<div class="pt-4 flex justify-between items-center">
					<router-link to="/login" class="text-sky-600 hover:underline"> Already have an account? Log in </router-link>
					<Button type="submit" variant="primary" size="lg" :disabled="isSubmitting">
						{{ isSubmitting ? "Creating Account..." : "Create Account" }}
					</Button>
				</div>
			</form>
		</div>
</template>

<script>
import { ref, reactive } from "vue";
import { useRouter } from "vue-router";
import Input from "../components/forms/Input.vue";
import Button from "../components/ui/Button.vue";
import Alert from "../components/ui/Alert.vue";
import authService from "../services/authService";
import authStore from "../stores/authStore";

export default {
	name: "RegisterView",
	components: {
		Input,
		Button,
		Alert,
	},
	setup() {
		const router = useRouter();
		const isSubmitting = ref(false);

		// Form data
		const form = reactive({
			firstName: "",
			lastName: "",
			dateOfBirth: "",
			photoId: 1,
			username: "",
			email: "",
			password: "",
			confirmPassword: "",
			agreeToTerms: false,
		});

		// Validation errors
		const errors = reactive({
			firstName: "",
			lastName: "",
			dateOfBirth: "",
			username: "",
			email: "",
			password: "",
			confirmPassword: "",
			agreeToTerms: "",
		});

		// Alert state
		const alert = reactive({
			show: false,
			type: "error",
			title: "",
			message: "",
		});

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

				case "username":
					if (!form.username.trim()) {
						errors.username = "Username is required";
					} else if (!/^[a-zA-Z0-9_]{3,20}$/.test(form.username)) {
						errors.username = "Username must be 3-20 characters and can only contain letters, numbers, and underscores";
					}
					break;

				case "email":
					if (!form.email.trim()) {
						errors.email = "Email is required";
					} else if (!/^\S+@\S+\.\S+$/.test(form.email)) {
						errors.email = "Please enter a valid email address";
					}
					break;

				case "password":
					if (!form.password) {
						errors.password = "Password is required";
					} else if (form.password.length < 6) {
						errors.password = "Password must be at least 6 characters long";
					}

					// If confirm password is filled, validate it again
					if (form.confirmPassword && form.password !== form.confirmPassword) {
						errors.confirmPassword = "Passwords do not match";
					}
					break;

				case "confirmPassword":
					if (!form.confirmPassword) {
						errors.confirmPassword = "Please confirm your password";
					} else if (form.password !== form.confirmPassword) {
						errors.confirmPassword = "Passwords do not match";
					}
					break;

				case "agreeToTerms":
					if (!form.agreeToTerms) {
						errors.agreeToTerms = "You must agree to the terms and conditions";
					}
					break;
			}

			return !errors[field];
		};

		const validateForm = () => {
			// Validate all fields
			const fields = ["firstName", "lastName", "dateOfBirth", "username", "email", "password", "confirmPassword", "agreeToTerms"];

			let isValid = true;
			fields.forEach((field) => {
				if (!validateField(field)) {
					isValid = false;
				}
			});

			return isValid;
		};

		// Register function
		const registerUser = async () => {
			if (!validateForm()) {
				alert.show = true;
				alert.type = "error";
				alert.title = "Validation Error";
				alert.message = "Please correct the errors in the form";
				return;
			}

			try {
				isSubmitting.value = true;

				const userData = {
					firstName: form.firstName,
					lastName: form.lastName,
					dateOfBirth: form.dateOfBirth,
					photoId: form.photoId,
					username: form.username,
					email: form.email,
					password: form.password,
				};

				const response = await authService.register(userData);
				
				// Update the auth state in our reactive store
				authStore.updateAuthState();

				// Show success message
				alert.show = true;
				alert.type = "success";
				alert.title = "Success";
				alert.message = "Your account has been created successfully!";

				// Redirect to home page after a short delay
				setTimeout(() => {
					router.push("/");
				}, 1500);
			} catch (error) {
				console.error("Registration error:", error);
				console.error("Full error details:", JSON.stringify(error, null, 2));

				alert.show = true;
				alert.type = "error";
				alert.title = "Registration Failed";
				alert.message = error.response?.data?.message || "An error occurred during registration";
			} finally {
				isSubmitting.value = false;
			}
		};

		// Avatar helper
		const getAvatarClass = (id) => {
			const colors = ["bg-sky-300 text-sky-800", "bg-green-300 text-green-800", "bg-purple-300 text-purple-800", "bg-amber-300 text-amber-800", "bg-teal-300 text-teal-800"];

			return `${colors[id - 1]} w-10 h-10 rounded-full flex items-center justify-center font-bold`;
		};

		return {
			form,
			errors,
			alert,
			isSubmitting,
			validateField,
			registerUser,
			getAvatarClass,
		};
	},
};
</script>