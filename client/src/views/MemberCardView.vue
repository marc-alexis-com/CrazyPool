<!-- client/src/views/MemberCardView.vue -->
<template>
		<div class="max-w-4xl mx-auto">
			<!-- Page heading -->
			<div class="flex items-center justify-between mb-6">
				<h1 class="text-3xl font-bold text-sky-800">My Membership Card</h1>
				<div v-if="hasCard" class="flex gap-2">
					<Button @click="generateQRCode" variant="outline" iconLeft="ph ph-qr-code" class="hidden md:flex"> Get QR Code </Button>
				</div>
			</div>

			<!-- Loading state -->
			<div v-if="isLoading" class="flex justify-center items-center py-20">
				<div class="animate-pulse flex flex-col items-center">
					<!-- AMAZING PUSLE ANIMATION OMG SO PERFECT 🤩❤️🔥 -->
					<div class="h-32 w-32 bg-sky-200 rounded-full mb-4"></div>
					<div class="h-4 bg-sky-200 rounded w-48 mb-2"></div>
					<div class="h-4 bg-sky-200 rounded w-40"></div>
				</div>
			</div>

			<!-- No card state -->
			<div v-else-if="!hasCard" class="bg-white rounded-lg shadow-md p-8 text-center">
				<div class="text-sky-600 mb-4">
					<i class="ph ph-info text-6xl"></i>
				</div>
				<h2 class="text-2xl font-semibold text-sky-800 mb-4">No Membership Card Yet</h2>
				<p class="text-sky-700 mb-8">You haven't completed the swimming aptitude test yet or haven't been assigned to a pool.</p>
				<div class="space-x-4">
					<router-link to="/quiz" class="bg-sky-600 hover:bg-sky-700 text-white py-2 px-6 rounded-lg transition-colors"> Take the Test </router-link>
					<router-link to="/profile" class="bg-white hover:bg-gray-100 text-sky-700 border border-sky-300 py-2 px-6 rounded-lg transition-colors"> View Profile </router-link>
				</div>
			</div>

			<!-- Card display -->
			<div v-else>
				<!-- Mobile actions (visible on small screens only) -->
				<div class="flex gap-2 mb-4 md:hidden">
					<Button @click="generateQRCode" variant="outline" iconLeft="ph ph-qr-code" block> Get QR Code </Button>
				</div>

				<div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
					<!-- Card container -->
					<div class="w-full max-w-md mx-auto flex justify-center">
						<MemberCard :fullName="memberCard.fullName" :memberSince="memberCard.memberSince" :swimmerType="memberCard.swimmerType" :lockerNumber="memberCard.lockerNumber" :poolName="memberCard.poolName" :accessType="memberCard.accessType" :cardId="memberCard.cardId" :expiryDate="memberCard.expiryDate" :avatarColor="getAvatarColor(user.photoId)" avatarTextColor="text-white" />
					</div>

					<!-- Card details -->
					<div class="bg-white rounded-lg shadow-md p-6">
						<h2 class="text-xl font-semibold text-sky-800 mb-4">Card Details</h2>

						<div class="space-y-4">
							<!-- Pool info with visual indicators -->
							<div class="border-b border-gray-100 pb-4">
								<h3 class="text-lg font-medium text-sky-700 mb-2 flex items-center">
									<i class="ph ph-swimming-pool text-xl mr-2"></i>
									Your Pool
								</h3>

								<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
									<div>
										<p class="text-sm text-gray-500">Name</p>
										<p class="font-medium text-sky-900">{{ memberCard.poolName }}</p>
									</div>
									<div>
										<p class="text-sm text-gray-500">Address</p>
										<p class="font-medium text-sky-900">{{ memberCard.poolAddress }}</p>
									</div>
								</div>

								<div class="mt-2">
									<p class="text-sm text-gray-500">Description</p>
									<p class="font-medium text-sky-900">{{ memberCard.poolDescription }}</p>
								</div>

								<!-- Opening hours (example) -->
								<div class="mt-3 bg-sky-50 p-3 rounded-lg">
									<p class="text-sm font-medium text-sky-800 mb-1">Opening Hours:</p>
									<div class="grid grid-cols-2 gap-x-2 text-sm text-sky-700">
										<p>
											Monday - Friday:<br />
											6am - 10pm
										</p>
										<p>
											Saturday - Sunday:<br />
											8am - 8pm
										</p>
									</div>
								</div>
							</div>

							<!-- Card info with expiry dates -->
							<div>
								<h3 class="text-lg font-medium text-sky-700 mb-2 flex items-center">
									<i class="ph ph-identification-card text-xl mr-2"></i>
									Card Information
								</h3>

								<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
									<div>
										<p class="text-sm text-gray-500">Issue Date</p>
										<p class="font-medium text-sky-900">{{ formatDate(memberCard.issueDate) }}</p>
									</div>
									<div>
										<p class="text-sm text-gray-500">Expiry Date</p>
										<p class="font-medium text-sky-900 flex items-center">
											<span :class="isExpiringSoon ? 'text-amber-600' : 'text-green-600'">
												{{ formatDate(memberCard.expiryDate) }}
											</span>
											<i v-if="isExpiringSoon" class="ph ph-warning-circle ml-1 text-amber-600"></i>
											<!-- PURE GENIOUS HERE, IF IT IS EXPIERING SOON, THEN ORANGE COLOR -->
										</p>
									</div>
								</div>

								<!-- Validity status -->
								<div :class="['mt-3 p-3 rounded-lg flex items-center', isExpired ? 'bg-red-50 text-red-700' : isExpiringSoon ? 'bg-amber-50 text-amber-700' : 'bg-green-50 text-green-700']">
									<i :class="['text-xl mr-2', isExpired ? 'ph ph-x-circle' : isExpiringSoon ? 'ph ph-warning-circle' : 'ph ph-check-circle']"></i>
									<!-- SAME GENIOUS HERE, IF IT IS EXPIERING SOON, THEN ORANGE COLOR THEN RED IF EXPIRED -->
									<div>
										<p class="font-medium">
											{{ isExpired ? "Expired Card" : isExpiringSoon ? "Expiring Soon" : "Valid Card" }}
										</p>
										<p class="text-sm">
											{{ isExpired ? "Please renew your membership." : isExpiringSoon ? `Expires in ${daysUntilExpiry} days.` : `Valid for ${daysUntilExpiry} more days.` }}
										</p>
									</div>
								</div>
							</div>
						</div>

						<!-- Help section -->
						<div class="mt-6 pt-4 border-t border-gray-100">
							<h3 class="text-lg font-medium text-sky-700 mb-2 flex items-center">
								<i class="ph ph-question text-xl mr-2"></i>
								How to Use Your Card
							</h3>
							<ul class="text-sky-700 space-y-2">
								<li class="flex items-start">
									<i class="ph ph-caret-right mt-1 mr-2 text-sky-500"></i>
									<span>Present your digital card on your mobile device at the pool entrance.</span>
								</li>
								<li class="flex items-start">
									<i class="ph ph-caret-right mt-1 mr-2 text-sky-500"></i>
									<span>Your assigned locker ({{ memberCard.lockerNumber }}) can be opened with your card's QR code.</span>
								</li>
								<li class="flex items-start">
									<i class="ph ph-caret-right mt-1 mr-2 text-sky-500"></i>
									<span>You can download a QR code for offline use.</span>
								</li>
							</ul>
						</div>

						<!-- QR Code Modal -->
						<div v-if="showQRCode" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
							<div class="bg-white rounded-lg p-6 max-w-md w-full">
								<div class="flex justify-between items-center mb-4">
									<h3 class="text-xl font-semibold text-sky-800">Your Membership QR Code</h3>
									<button @click="showQRCode = false" class="text-gray-500 hover:text-gray-700 cursor-pointer">
										<i class="ph ph-x text-2xl"></i>
									</button>
								</div>
								<div class="flex justify-center mb-4">
									<img v-if="qrCodeDataUrl" :src="qrCodeDataUrl" alt="QR Code" class="w-64 h-64" />
								</div>
								<p class="text-center text-sky-700 mb-4">This QR code contains your membership information. Use it at pool entrances and for your locker.</p>
								<Button @click="showQRCode = false" variant="primary" iconLeft="ph ph-check" block> Done </Button>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
</template>

<script>
import { ref, reactive, computed, onMounted } from "vue";
import MemberCard from "../components/ui/MemberCard.vue";
import Button from "../components/ui/Button.vue";
import authService from "../services/authService";
import userService from "../services/userService";
import { useRouter } from "vue-router";
import QRCode from "qrcode";

export default {
	name: "MemberCardView",
	components: {
		MemberCard,
		Button,
	},
	setup() {
		const isLoading = ref(true);
		const hasCard = ref(false);
		const showQRCode = ref(false);
		const router = useRouter();

		const user = reactive({
			firstName: "",
			lastName: "",
			photoId: 1,
			memberSince: "",
		});

		const memberCard = reactive({
			fullName: "",
			memberSince: "",
			swimmerType: "",
			lockerNumber: "",
			poolName: "",
			poolAddress: "",
			poolDescription: "",
			accessType: "Premium",
			cardId: "",
			issueDate: "",
			expiryDate: "",
		});

		// Computed properties for card validity
		const isExpired = computed(() => {
			if (!memberCard.expiryDate) return false;
			return new Date(memberCard.expiryDate) < new Date();
		});

		const daysUntilExpiry = computed(() => {
			if (!memberCard.expiryDate) return 0;
			const expiryDate = new Date(memberCard.expiryDate);
			const today = new Date();
			const diffTime = expiryDate - today;
			const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
			return Math.max(0, diffDays);
		});

		const isExpiringSoon = computed(() => {
			return !isExpired.value && daysUntilExpiry.value <= 30;
		});

		const loadCardData = async () => {
			isLoading.value = true;

			// 1️⃣ Vérifier que le quiz est fait
			try {
				const quiz = await userService.getTestResults();
				if (!quiz.hasCompletedTest) {
					router.push("/quiz");
					return;
				}
			} catch (err) {
				// Si erreur 403 (ou autre) => pas de quiz => on redirige
				if (err.response?.status === 403) {
					router.push("/quiz");
					return;
				}
				// Sinon on continue : peut-être un souci réseau, la sécurité sera gérée côté serveur
			}

			// 2️⃣ Récupérer la carte
			try {
				const cardData = await userService.getMembershipCard();
				hasCard.value = true;

				// Remplissage des reactive
				Object.assign(user, {
					firstName: authService.getCurrentUser().firstName,
					lastName: authService.getCurrentUser().lastName,
					photoId: authService.getCurrentUser().photoId || 1,
					memberSince: formatDate(cardData.user?.memberSince || new Date()),
				});

				Object.assign(memberCard, {
					fullName: `${user.firstName} ${user.lastName}`,
					memberSince: formatDate(cardData.user.memberSince),
					swimmerType: cardData.swimmerType,
					lockerNumber: `#${cardData.locker.number}`,
					poolName: cardData.pool.name,
					poolAddress: cardData.pool.address,
					poolDescription: cardData.pool.description,
					accessType: "Standard",
					cardId: cardData.cardNumber,
					issueDate: cardData.issueDate,
					expiryDate: cardData.expiryDate,
				});
			} catch (err) {
				// La carte n'existe pas ou autre erreur => on affiche "no card"
				if (err.response?.status === 404) {
					hasCard.value = false;
				} else {
					console.error("Erreur fetching card:", err);
					hasCard.value = false;
				}
			} finally {
				isLoading.value = false;
			}
		};

		// Format date
		const formatDate = (date) => {
			if (!date) return "";
			const d = new Date(date);
			if (isNaN(d.getTime())) return "Invalid date";

			return d.toLocaleDateString("en-US", {
				year: "numeric",
				month: "long",
				day: "numeric",
			});
		};

		// Get avatar color based on ID
		const getAvatarColor = (id) => {
			const colors = ["bg-sky-500", "bg-green-500", "bg-purple-500", "bg-amber-500", "bg-teal-500"];
			return colors[(id - 1) % colors.length] || colors[0];
		};

		// Get icon based on swimmer type
		const getSwimmerTypeIcon = (type) => {
			switch (type?.toLowerCase()) {
				case "turtle":
					return "ph-turtle text-green-600";
				case "dolphin":
					return "ph-whale text-sky-600";
				case "shark":
					return "ph-shark text-blue-600";
				case "whale":
					return "ph-fish text-purple-600";
				default:
					return "ph-swim text-sky-600";
			}
		};

		// Initialize
		onMounted(() => {
			loadCardData();
		});

		const qrCodeDataUrl = ref("");

		const generateQRCode = async () => {
			const data = JSON.stringify({
				cardId: memberCard.cardId,
				fullName: memberCard.fullName,
				pool: memberCard.poolName,
				expiry: memberCard.expiryDate,
			});

			try {
				qrCodeDataUrl.value = await QRCode.toDataURL(data);
				showQRCode.value = true;
			} catch (err) {
				console.error("QR Code generation failed", err);
			}
		};

		return {
			isLoading,
			hasCard,
			user,
			memberCard,
			showQRCode,
			isExpired,
			isExpiringSoon,
			daysUntilExpiry,
			formatDate,
			getAvatarColor,
			getSwimmerTypeIcon,
			generateQRCode,
			qrCodeDataUrl,
		};
	},
};
</script>
