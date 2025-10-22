<!-- client/src/views/QuizView.vue -->
<template>
		<div class="max-w-3xl mx-auto">
			<!-- Page heading -->
			<div class="text-center mb-8">
				<h1 class="text-3xl font-bold text-sky-800 mb-3">Swimming Aptitude Test</h1>
				<p class="text-sky-700">Answer 15 questions to determine your swimming level and get assigned to the perfect pool.</p>
			</div>

			<!-- Alert for messages -->
			<Alert v-if="alert.show" :type="alert.type" :title="alert.title" :message="alert.message" class="mb-6" />

			<!-- Quiz container -->
			<div class="bg-white rounded-lg shadow-md overflow-hidden">
				<!-- Quiz progress (only shown during quiz) -->
				<div v-if="quizState === 'question'" class="bg-gradient-to-r from-sky-500 to-blue-600 p-4">
					<div class="flex justify-between items-center text-white">
						<span class="font-medium">Question {{ currentQuestion + 1 }} of {{ questions.length }}</span>
						<span class="text-sm">{{ Math.round(((currentQuestion) / questions.length) * 100) }}% Complete</span>
					</div>
					<div class="w-full bg-sky-200 rounded-full h-2 mt-2">
						<div class="bg-white h-2 rounded-full" :style="`width: ${((currentQuestion + 1) / questions.length) * 100}%`"></div>
					</div>
				</div>

				<!-- Start screen -->
				<div v-if="quizState === 'start'" class="p-8">
					<div class="text-center mb-6">
						<div class="inline-flex items-center justify-center bg-sky-100 p-4 rounded-full mb-4">
							<i class="ph ph-exam text-4xl text-sky-600"></i>
						</div>
						<h2 class="text-2xl font-semibold text-sky-800 mb-3">Ready to Take the Test?</h2>
						<p class="text-sky-700 mb-4">This test will help us determine your swimming level and assign you to the most suitable pool. The test consists of 15 questions about your swimming experience and preferences.</p>
					</div>

					<div class="space-y-4 mb-6">
						<div class="flex items-start p-4 bg-sky-50 rounded-lg">
							<i class="ph ph-info text-sky-500 text-xl mt-0.5 mr-3"></i>
							<div>
								<h3 class="font-medium text-sky-800">How it works:</h3>
								<ul class="list-disc list-inside text-sky-700 space-y-1 mt-1">
									<li>Answer all 15 questions honestly</li>
									<li>Your score will determine your swimmer type</li>
									<li>We'll assign you to a pool based on your level</li>
									<li>You'll also get a personal locker</li>
								</ul>
							</div>
						</div>
					</div>

					<div class="text-center">
						<Button @click="startQuiz" variant="primary" size="lg" iconRight="ph ph-arrow-right"> Begin the test </Button>
					</div>
				</div>

				<!-- Question screen -->
				<div v-else-if="quizState === 'question'" class="p-8">
					<div v-if="currentQuestionData">
						<h2 class="text-xl font-semibold text-sky-800 mb-4">{{ currentQuestionData.question }}</h2>

						<!-- Question image (placeholder) -->
						<div class="bg-sky-100 rounded-lg h-48 mb-6 flex items-center justify-center overflow-hidden">
							<img :src="`${apiBaseUrl}/images/quiz/${currentQuestionData.image.split('/').pop()}`" :alt="currentQuestionData.question" class="object-cover w-full h-full" @error="handleImageError" />
						</div>

						<!-- Answer options -->
						<div class="space-y-3">
							<div v-for="(option, index) in currentQuestionData.options" :key="index" @click="selectAnswer(index)" :class="['p-4 rounded-lg border cursor-pointer transition-colors', answers[currentQuestion] === index ? 'bg-sky-50 border-sky-500 text-sky-800' : 'border-gray-200 hover:bg-gray-50 text-gray-700']">
								{{ option.text }}
							</div>
						</div>

						<!-- Navigation buttons -->
						<div class="flex justify-between mt-8">
							<Button v-if="currentQuestion > 0" @click="previousQuestion" variant="outline" iconLeft="ph ph-arrow-left"> Previous </Button>
							<div v-else></div>

							<Button v-if="currentQuestion < questions.length - 1" @click="nextQuestion" variant="primary" iconRight="ph ph-arrow-right" :disabled="answers[currentQuestion] === null"> Next </Button>
							<Button v-else @click="finishQuiz" variant="accent" iconRight="ph ph-check" :disabled="answers[currentQuestion] === null"> Finish </Button>
						</div>
					</div>
				</div>

				<!-- Results screen -->
				<div v-else-if="quizState === 'results'" class="p-8">
					<div class="text-center mb-6">
						<div class="inline-flex items-center justify-center bg-sky-100 p-4 rounded-full mb-4">
							<i class="ph ph-trophy text-4xl text-sky-600"></i>
						</div>
						<h2 class="text-2xl font-semibold text-sky-800 mb-2">Your Results</h2>
						<p class="text-sky-700">Based on your answers, we've determined your swimming profile.</p>
					</div>

					<div class="bg-gradient-to-r from-sky-50 to-blue-50 p-6 rounded-lg mb-6">
						<div class="flex flex-col md:flex-row items-center md:items-start gap-6">
							<!-- Avatar circle -->
							<div class="flex-shrink-0">
								<div class="h-24 w-24 rounded-full flex items-center justify-center bg-sky-500 text-white">
									<i :class="`ph text-4xl ${getSwimmerTypeIcon(results.swimmerType)}`"></i>
								</div>
							</div>

							<!-- Result details -->
							<div class="flex-grow text-center md:text-left">
								<h3 class="text-xl font-bold text-sky-800 mb-1">{{ results.swimmerType }}</h3>
								<p class="text-sky-700 mb-3">{{ results.description }}</p>

								<div class="flex flex-wrap gap-4 justify-center md:justify-start">
									<div class="bg-white px-4 py-2 rounded-full text-sm flex items-center gap-1 shadow-sm">
										<i class="ph ph-chart-bar text-sky-500"></i>
										<span
											>Score: <strong>{{ results.score }}</strong
											>/45</span
										>
									</div>
									<div class="bg-white px-4 py-2 rounded-full text-sm flex items-center gap-1 shadow-sm">
										<i class="ph ph-swim text-sky-500"></i>
										<span
											>Level: <strong>{{ getSwimmerLevel(results.score) }}</strong></span
										>
									</div>
								</div>
							</div>
						</div>
					</div>

					<!-- Assignment section -->
					<div class="mb-6">
						<h3 class="text-lg font-semibold text-sky-800 mb-3">Your Pool Assignment</h3>

						<div class="bg-white border border-sky-100 p-4 rounded-lg flex flex-col md:flex-row gap-4 items-center">
							<div class="bg-sky-100 h-16 w-16 rounded-lg flex items-center justify-center flex-shrink-0">
								<i class="ph ph-map-pin text-3xl text-sky-500"></i>
							</div>
							<div class="flex-grow text-center md:text-left">
								<h4 class="font-medium text-sky-800">{{ results.poolName }}</h4>
								<p class="text-sky-700 text-sm">{{ results.poolDescription }}</p>
							</div>
							<div class="bg-sky-50 px-4 py-2 rounded-lg text-sky-700 flex items-center gap-1 flex-shrink-0">
								<i class="ph ph-door text-xl"></i>
								<span>Locker #{{ results.lockerNumber }}</span>
							</div>
						</div>
					</div>

					<!-- Action buttons -->
					<div class="flex flex-col sm:flex-row gap-4 justify-center">
						<Button @click="viewMemberCard" variant="primary" size="lg" iconRight="ph ph-identification-card"> View Membership Card </Button>
						<Button @click="retakeQuiz" variant="outline" size="lg"> Retake Quiz </Button>
					</div>
				</div>
			</div>
		</div>
</template>

<script>
import { ref, reactive, computed } from "vue";
import { useRouter } from "vue-router";
import Button from "../components/ui/Button.vue";
import Alert from "../components/ui/Alert.vue";
import quizService from "../services/quizService";
import { quizQuestions, swimmerTypes, poolAssignmentRules } from "../data/quizData";

export default {
	name: "QuizView",
	components: {
		Button,
		Alert,
	},
	setup() {
		const router = useRouter();
		const quizState = ref("start"); // start, question, results
		const currentQuestion = ref(0);
		const questions = ref(quizQuestions);
		const answers = ref(Array(questions.value.length).fill(null));
		const isSubmitting = ref(false);
		const apiBaseUrl = import.meta.env.VITE_API_URL?.split("/api")[0] || "http://localhost:3000";

		const handleImageError = (e) => {
			// Remplacer par une icône en cas d'erreur de chargement
			e.target.style.display = "none";
			e.target.parentNode.innerHTML = '<i class="ph ph-images text-6xl text-sky-300"></i>';
		};

		// Alert state
		const alert = reactive({
			show: false,
			type: "info",
			title: "",
			message: "",
		});

		// Results storage
		const results = reactive({
			score: 0,
			swimmerType: "",
			description: "",
			poolName: "",
			poolDescription: "",
			lockerNumber: "",
		});

		// Get current question data
		const currentQuestionData = computed(() => {
			return questions.value[currentQuestion.value] || null;
		});

		// Start the quiz
		const startQuiz = () => {
			quizState.value = "question";
			currentQuestion.value = 0;
			answers.value = Array(questions.value.length).fill(null);
		};

		// Select an answer
		const selectAnswer = (index) => {
			answers.value[currentQuestion.value] = index;
		};

		// Navigation functions
		const nextQuestion = () => {
			if (currentQuestion.value < questions.value.length - 1) {
				currentQuestion.value++;
			}
		};

		const previousQuestion = () => {
			if (currentQuestion.value > 0) {
				currentQuestion.value--;
			}
		};

		// Calculate results
		const calculateResults = () => {
			// Calculate total score
			let totalScore = 0;
			answers.value.forEach((answer, index) => {
				if (answer !== null) {
					totalScore += questions.value[index].options[answer].points;
				}
			});

			// Determine swimmer type
			let swimmerType = swimmerTypes.find((type) => totalScore >= type.minScore && totalScore <= type.maxScore) || swimmerTypes[0];

			// Mock user data (in a real app, would come from user profile)
			const userAge = 30; // Example age

			// Determine pool assignment
			let poolAssignment = poolAssignmentRules.find((pool) => totalScore >= pool.minScore && totalScore <= pool.maxScore && userAge >= pool.minAge && userAge <= pool.maxAge) || poolAssignmentRules[0];

			// Generate a random locker number (would be assigned from backend in real app)
			const lockerPrefix = poolAssignment.name.charAt(0);
			const lockerNumber = `${lockerPrefix}${100 + Math.floor(Math.random() * 900)}`;

			// Store results
			results.score = totalScore;
			results.swimmerType = swimmerType.type;
			results.description = swimmerType.description;
			results.poolName = poolAssignment.name;
			results.poolDescription = poolAssignment.description;
			results.lockerNumber = lockerNumber;

			return totalScore;
		};

		// Get level description based on score percentage
		const getSwimmerLevel = (score) => {
			const percentage = (score / 45) * 100;
			if (percentage < 25) return "Beginner";
			if (percentage < 50) return "Intermediate";
			if (percentage < 75) return "Advanced";
			return "Expert";
		};

		// Get icon based on swimmer type
		const getSwimmerTypeIcon = (type) => {
			switch (type) {
				case "Turtle":
					return "ph-turtle";
				case "Dolphin":
					return "ph-whale";
				case "Shark":
					return "ph-shark";
				case "Whale":
					return "ph-fish";
				default:
					return "ph-swim";
			}
		};

		// Finish the quiz
		const finishQuiz = async () => {
			console.log('Authentication token:', localStorage.getItem('token'));
			try {
				isSubmitting.value = true;

				// Vérifier si toutes les questions ont été répondues
				const unansweredQuestions = answers.value.filter((answer) => answer === null).length;
				if (unansweredQuestions > 0) {
					alert.show = true;
					alert.type = "error";
					alert.title = "Incomplete Quiz";
					alert.message = `Please answer all questions before submitting (${unansweredQuestions} remaining).`;
					return;
				}

				// Calculer les résultats localement
				const totalScore = calculateResults();

				// Préparer les données à envoyer au serveur
				const resultsData = {
					answers: answers.value.map((answer, index) => ({
						questionId: questions.value[index].id,
						selectedOption: answer,
					})),
					score: totalScore,
					swimmerType: results.swimmerType,
					preferences: {},
				};

				console.log("Sending data:", JSON.stringify(resultsData, null, 2));

				// Envoyer les résultats au serveur
				try {
					// Afficher un message de chargement
					alert.show = true;
					alert.type = "info";
					alert.title = "Processing";
					alert.message = "Saving your results and preparing your membership...";

					// Appeler l'API
					const response = await quizService.submitResults(resultsData);

					// Si la réponse contient des données de membership, les utiliser
					if (response.membership) {
						// Mettre à jour les résultats avec les données du serveur
						results.poolName = response.membership.pool.name;
						results.poolDescription = response.membership.pool.description;
						results.lockerNumber = response.membership.locker.number;

						// Stocker ces données pour la carte de membre
						localStorage.setItem("membershipData", JSON.stringify(response.membership));
						localStorage.setItem("swimmerType", results.swimmerType); // Ajoutez cette ligne
					}

					// Afficher un message de succès
					alert.show = true;
					alert.type = "success";
					alert.title = "Success";
					alert.message = "Your results have been saved. You are now a member!";

					// Attendre un peu avant d'afficher les résultats
					setTimeout(() => {
						alert.show = false;
						quizState.value = "results";
					}, 2000);
				} catch (error) {
					console.error("Error saving results to server:", error);
					alert.show = true;
					alert.type = "error";
					alert.title = "Server Error";
					alert.message = "There was a problem saving your results. Your membership card could not be created.";

					// Afficher quand même les résultats
					setTimeout(() => {
						quizState.value = "results";
					}, 3000);
				}
			} catch (error) {
				console.error("Error completing quiz:", error);
				alert.show = true;
				alert.type = "error";
				alert.title = "Error";
				alert.message = "An unexpected error occurred. Please try again.";
			} finally {
				isSubmitting.value = false;
			}
		};

		// View membership card
		const viewMemberCard = () => {
			router.push("/member-card");
		};

		// Retake quiz
		const retakeQuiz = () => {
			quizState.value = "start";
		};

		return {
			quizState,
			currentQuestion,
			questions,
			answers,
			alert,
			results,
			isSubmitting,
			currentQuestionData,
			startQuiz,
			selectAnswer,
			nextQuestion,
			previousQuestion,
			finishQuiz,
			getSwimmerLevel,
			getSwimmerTypeIcon,
			viewMemberCard,
			retakeQuiz,
			apiBaseUrl,
			handleImageError,
		};
	},
};
</script>
