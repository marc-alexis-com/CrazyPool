<!-- client/src/components/ui/MemberCard.vue -->
<template>
	
	<div ref="cardContainer" class="card-wrapper hover:scale-[1.05] transition-transform duration-400 ease-in-out" @click="toggleFlip" @mousemove="handleMouseMove" @mouseleave="handleMouseLeave">
		
		<div class="card" :class="{ 'is-flipped': isFlipped }">
			<!-- FRONT FACE -->
			<div ref="cardFront" class="card-face front bg-gradient-to-br from-sky-600 to-blue-800 text-white p-6 rounded-xl shadow-lg">
				<!-- En‑tête -->			 
				<div class="flex items-start justify-between mb-4">
					<div>
						<h4 class="text-2xl font-gothic">CrazyPool</h4>
						<p class="text-sky-100">Member card</p>
					</div>
					<div class="inline-flex items-center justify-center bg-sky-600/50 p-2 rounded-full">
						<i class="ph text-4xl text-sky-300" :class="phosphorIcon"></i>
					</div>
				</div>

				<!-- Avatar et nom -->
				<div class="flex items-center mb-4">
					<div class="h-16 w-16 rounded-full flex items-center justify-center mr-4" :class="avatarColor">
						<span :class="avatarTextColor" class="text-2xl font-bold">{{ initials }}</span>
					</div>
					<div>
						<h5 class="text-xl font-bold">{{ fullName }}</h5>
						<p class="text-sky-100">Member since {{ memberSince }}</p>
					</div>
				</div>

				<!-- Détails -->
				<div class="grid grid-cols-2 gap-4 mb-4">
					<div>
						<p class="text-sky-200 text-sm">Swimmer type</p>
						<p class="font-semibold">{{ swimmerType }}</p>
					</div>
					<div>
						<p class="text-sky-200 text-sm">Locker</p>
						<p class="font-semibold">{{ lockerNumber }}</p>
					</div>
					<div>
						<p class="text-sky-200 text-sm">Pool</p>
						<p class="font-semibold">{{ poolName }}</p>
					</div>
					<div>
						<p class="text-sky-200 text-sm">Access</p>
						<p class="font-semibold">{{ accessType }}</p>
					</div>
				</div>

				<!-- Bas de carte -->
				<div class="flex justify-between items-center text-sky-100 border-t border-sky-400/30 pt-4">
					<p class="text-sm">ID: {{ cardId }}</p>
					<div class="flex items-center">
						<i class="ph ph-calendar-dots px-1"></i>
						<span class="text-sm">Valid until: {{ formattedExpiryDate }}</span>
					</div>
				</div>

				<!-- Holographic effect overlay -->
				<div class="holographic-effect"></div>
			</div>

			<!-- BACK FACE -->
			<div ref="cardBack" class="card-face back bg-gradient-to-bl from-blue-800 to-sky-600 text-white p-6 rounded-xl shadow-lg">
				<div class="flex flex-col h-full justify-between">
					<!-- Logo -->
					<div class="text-center mb-4">
						<h4 class="text-2xl font-gothic">CrazyPool</h4>
						<p class="text-sky-100">Member Benefits</p>
					</div>

					<!-- Content -->
					<div class="flex-grow">
						<div class="space-y-3">
							<div class="flex items-center">
								<i class="ph ph-check-circle text-sky-300 mr-2 text-xl"></i>
								<p>Free towel service</p>
							</div>
							<div class="flex items-center">
								<i class="ph ph-check-circle text-sky-300 mr-2 text-xl"></i>
								<p>Pool access during all opening hours</p>
							</div>
							<div class="flex items-center">
								<i class="ph ph-check-circle text-sky-300 mr-2 text-xl"></i>
								<p>10% discount at the aqua bar</p>
							</div>
							<div class="flex items-center">
								<i class="ph ph-check-circle text-sky-300 mr-2 text-xl"></i>
								<p>Monthly swimming workshop</p>
							</div>
						</div>
					</div>

					<!-- Contact -->
					<div class="border-t border-sky-400/30 pt-4 mt-4">
						<div class="flex justify-center items-center text-sky-100">
							<i class="ph ph-info px-1"></i>
							<span class="text-sm">For questions: support@crazypool.com</span>
						</div>
					</div>
				</div>

				<!-- Holographic effect for back face -->
				<div class="holographic-effect"></div>
			</div>
		</div>
	</div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, computed } from "vue";

/* ========= CONFIG ========= */
const CONFIG = {
	perspective: 1000, // profondeur 3D en px
	maxTilt: 10, // inclinaison max au survol (deg)
	idleAmplitude: 5, // amplitude idle (deg)
	idleSpeed: 0.02, // vitesse idle (rad/frame)
	shineAmplitude: 15, // décalage max du halo (%)
	hoverTransition: 0.2, // durée transition hover (s)
	flipDuration: 0.6, // durée retournement (s)
};

/* =============== PROPS =============== */
const props = defineProps({
	fullName: { type: String, required: true },
	memberSince: { type: String, required: true },
	swimmerType: { type: String, required: true },
	lockerNumber: { type: String, required: true },
	poolName: { type: String, required: true },
	accessType: { type: String, default: "Unlimited" },
	cardId: { type: String, required: true },
	expiryDate: { type: String, required: true },
	avatarColor: { type: String, default: "bg-sky-300" },
	avatarTextColor: { type: String, default: "text-sky-800" },
	phosphorIcon: { type: String, default: "ph-person-simple-swim" },
});

const formattedExpiryDate = computed(() => {
	const d = new Date(props.expiryDate);
	if (isNaN(d)) return props.expiryDate; // fallback si date invalide

	// Jour sur deux chiffres
	const day = String(d.getDate()).padStart(2, "0");
	// Mois en toutes lettres (en anglais)
	const month = d.toLocaleString("en-US", { month: "long" });
	// Année sur 4 chiffres
	const year = d.getFullYear();

	return `${day} ${month}, ${year}`; // → "22 April, 2026"
});

/* =============== STATE =============== */
const cardContainer = ref(null);
const cardFront = ref(null);
const cardBack = ref(null);
const isFlipped = ref(false);
const isIdle = ref(true);
let idleAnimationId = null;

const initials = computed(() => {
	if (!props.fullName) return "";
	const parts = props.fullName.split(" ");
	return parts.length > 1 ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase() : parts[0][0].toUpperCase();
});

/* =============== METHODS =============== */
// Effet d'inclinaison
function applyTilt(x, y) {
	// Déterminer quelle face est active
	const activeFace = isFlipped.value ? cardBack.value : cardFront.value;
	if (!activeFace) return;

	const rotateX = y * CONFIG.maxTilt;
	// Ajuster la rotation Y en fonction de la face (inversée pour le verso)
	const rotateY = isFlipped.value ? x * CONFIG.maxTilt : -x * CONFIG.maxTilt;

	// Appliquer la transformation (maintenir la rotation Y à 180deg pour le verso)
	if (isFlipped.value) {
		activeFace.style.transform = `rotateY(180deg) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
	} else {
		activeFace.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
	}

	// Mise à jour de l'effet holographique
	updateHolographicEffect(x, y);
}

// Mise à jour de l'effet holographique
function updateHolographicEffect(x, y) {
	// Déterminer quelle face est active
	const activeFace = isFlipped.value ? cardBack.value : cardFront.value;
	if (!activeFace) return;

	const effectElement = activeFace.querySelector(".holographic-effect");
	if (!effectElement) return;

	// Calculer la position X et Y en pourcentage (0-100%)
	const shineX = ((x + 1) / 2) * 100;
	const shineY = ((y + 1) / 2) * 100;

	effectElement.style.setProperty("--x", `${shineX}%`);
	effectElement.style.setProperty("--y", `${shineY}%`);
}

// Animation idle
function startIdleAnimation() {
	if ((!cardFront.value && !cardBack.value) || !isIdle.value) return;

	let time = 0;

	function animate() {
		if (!isIdle.value) {
			cancelAnimationFrame(idleAnimationId);
			return;
		}

		time += CONFIG.idleSpeed;

		// Oscillation de la carte
		const x = (Math.cos(time) * CONFIG.idleAmplitude) / CONFIG.maxTilt;
		const y = (Math.sin(time) * CONFIG.idleAmplitude) / CONFIG.maxTilt;

		applyTilt(x, y);

		// Effet holographique
		const shineX = 50 + Math.cos(time) * CONFIG.shineAmplitude;
		const shineY = 50 + Math.sin(time) * CONFIG.shineAmplitude;

		// Déterminer quelle face est active
		const activeFace = isFlipped.value ? cardBack.value : cardFront.value;
		if (activeFace) {
			const effectElement = activeFace.querySelector(".holographic-effect");
			if (effectElement) {
				effectElement.style.setProperty("--x", `${shineX}%`);
				effectElement.style.setProperty("--y", `${shineY}%`);
			}
		}

		idleAnimationId = requestAnimationFrame(animate);
	}

	animate();
}

function stopIdleAnimation() {
	isIdle.value = false;
	if (idleAnimationId) {
		cancelAnimationFrame(idleAnimationId);
		idleAnimationId = null;
	}
}

// Gestion des événements de la souris
function handleMouseMove(e) {
	stopIdleAnimation();

	if (!cardContainer.value) return;

	const rect = cardContainer.value.getBoundingClientRect();
	const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
	const y = ((e.clientY - rect.top) / rect.height) * 2 - 1;

	applyTilt(x, y);
}

function handleMouseLeave() {
	// Reset de l'inclinaison
	const activeFace = isFlipped.value ? cardBack.value : cardFront.value;
	if (activeFace) {
		if (isFlipped.value) {
			activeFace.style.transform = "rotateY(180deg)";
		} else {
			activeFace.style.transform = "";
		}
	}

	// Reset de l'effet holographique
	if (activeFace) {
		const effectElement = activeFace.querySelector(".holographic-effect");
		if (effectElement) {
		}
	}

	// Redémarrer l'animation idle après un court délai
	setTimeout(() => {
		isIdle.value = true;
		startIdleAnimation();
	}, 0);
}

// Fonction de retournement
function toggleFlip() {
	isFlipped.value = !isFlipped.value;
	stopIdleAnimation();

	// Reset des transformations
	if (cardFront.value) {
		cardFront.value.style.transform = "";
	}
	if (cardBack.value) {
		cardBack.value.style.transform = "rotateY(180deg)";
	}

	// Redémarrer l'animation idle après la transition
	setTimeout(() => {
		isIdle.value = true;
		startIdleAnimation();
	}, CONFIG.flipDuration * 1000);
}

/* =============== LIFECYCLE =============== */
onMounted(() => {
	// Initialiser les animations
	setTimeout(() => {
		startIdleAnimation();
	}, 100);
});

onBeforeUnmount(() => {
	stopIdleAnimation();
});
</script>

<style scoped>
.card-wrapper {
	width: 100%;
	min-height: 300px;
	max-height: 380px; /* mobile only */
	perspective: 1000px;
	cursor: pointer;
	user-select: none;
}

.card {
	position: relative;
	width: 100%;
	height: 100%;
	transform-style: preserve-3d;
	transition: transform v-bind("`${CONFIG.flipDuration}s`") ease;
}

.card.is-flipped {
	transform: rotateY(180deg);
}

.card-face {
	position: absolute;
	width: 100%;
	height: 100%;
	backface-visibility: hidden;
	-webkit-backface-visibility: hidden;
	transform-style: preserve-3d;
	transition: transform v-bind("`${CONFIG.hoverTransition}s`") ease-out;
	overflow: auto; /* Permettre le défilement si nécessaire */
}

.front {
	z-index: 2;
}

.back {
	transform: rotateY(180deg);
}

.holographic-effect {
	position: absolute;
	inset: 0;
	border-radius: 0.75rem;
	background: radial-gradient(circle at var(--x, 50%) var(--y, 50%), rgba(255, 255, 255, 0.6) 0%, transparent 80%);
	mix-blend-mode: overlay;
	pointer-events: none;
	z-index: 10;
	transition: background-position 0.4s ease;
}

/* S'assurer que la carte s'affiche correctement sur mobile */
@media (max-width: 768px) {
	.card-wrapper {
		height: 400px; /* Plus de hauteur sur mobile */
	}
}

.holographic-glow {
	position: absolute;
	inset: 0;
	pointer-events: none;
	z-index: 10;
	border-radius: 0.75rem;
	overflow: hidden;
}

.holographic-glow::after {
	content: "";
	position: absolute;
	width: 300%;
	height: 300%;
	top: 0;
	left: 0;
	background: radial-gradient(circle, rgba(255, 255, 255, 0.6) 0%, transparent 60%);
	transform: translate(-50%, -50%);
	transition: transform 0.4s ease;
}
</style>
