<template>
	<div class="max-w-6xl mx-auto p-6 flex flex-col md:flex-row gap-8">
		<!-- Table of Contents -->
		<nav class="hidden md:block w-1/4 sticky top-20">
			<h2 class="text-xl font-semibold text-sky-800 mb-4">On this page</h2>
			<ul class="space-y-2 text-sky-700">
				<li><a href="#acceptance" class="hover:text-sky-900">Acceptance of Terms</a></li>
				<li><a href="#accounts" class="hover:text-sky-900">User Accounts</a></li>
				<li><a href="#intellectual-property" class="hover:text-sky-900">Intellectual Property</a></li>
				<li><a href="#user-conduct" class="hover:text-sky-900">User Conduct</a></li>
				<li><a href="#liability" class="hover:text-sky-900">Limitation of Liability</a></li>
				<li><a href="#changes" class="hover:text-sky-900">Changes to Terms</a></li>
				<li><a href="#contact" class="hover:text-sky-900">Contact Us</a></li>
			</ul>
		</nav>

		<!-- Main Content -->
		<div class="w-full md:w-3/4 space-y-6">
			<div class="text-center mb-8">
				<h1 class="text-4xl font-bold text-sky-800 mb-2">Terms of Use</h1>
				<p class="text-sky-600">Last updated: April 25, 2025</p>
			</div>

			<!-- Accordion Modules -->
			<details id="acceptance" class="bg-white rounded-lg shadow-md" open>
				<summary class="cursor-pointer p-4 bg-sky-600 text-sky-50 rounded-lg font-semibold text-lg hover:bg-sky-700 transition-color duration-150 ease-in-out">1. Acceptance of Terms</summary>
				<div class="p-6 text-sky-700 space-y-4">
					<p>By accessing or using CrazyPool, you agree to be bound by these Terms and our Privacy Policy. If you do not agree, please do not use our platform.</p>
				</div>
			</details>

			<details id="accounts" class="bg-white rounded-lg shadow-md">
				<summary class="cursor-pointer p-4 bg-sky-600 text-sky-50 rounded-lg font-semibold text-lg hover:bg-sky-700 transition-color duration-150 ease-in-out">2. User Accounts</summary>
				<div class="p-6 text-sky-700 space-y-3">
					<p>You must register an account with accurate information. You are responsible for all activity under your account.</p>
					<p>Keep your password secure and notify us immediately of any breach.</p>
				</div>
			</details>

			<details id="intellectual-property" class="bg-white rounded-lg shadow-md">
				<summary class="cursor-pointer p-4 bg-sky-600 text-sky-50 rounded-lg font-semibold text-lg hover:bg-sky-700 transition-color duration-150 ease-in-out">3. Intellectual Property</summary>
				<div class="p-6 text-sky-700">All content on CrazyPool (text, graphics, logos, images, code) is owned or licensed by CrazyPool and protected by copyright and other intellectual property laws.</div>
			</details>

			<details id="user-conduct" class="bg-white rounded-lg shadow-md">
				<summary class="cursor-pointer p-4 bg-sky-600 text-sky-50 rounded-lg font-semibold text-lg hover:bg-sky-700 transition-color duration-150 ease-in-out">4. User Conduct</summary>
				<div class="p-6 text-sky-700">
					<ul class="list-disc list-inside space-y-2">
						<li>No uploading of harmful, offensive, or illegal content.</li>
						<li>No attempts to hack, scrape, or disrupt our services.</li>
						<li>Respect other users: no harassment, hate speech, or spam.</li>
					</ul>
				</div>
			</details>

			<details id="liability" class="bg-white rounded-lg shadow-md">
				<summary class="cursor-pointer p-4 bg-sky-600 text-sky-50 rounded-lg font-semibold text-lg hover:bg-sky-700 transition-color duration-150 ease-in-out">5. Limitation of Liability</summary>
				<div class="p-6 text-sky-700">CrazyPool is provided “as is.” We are not liable for any direct or indirect damages arising from your use of the site.</div>
			</details>

			<details id="changes" class="bg-white rounded-lg shadow-md">
				<summary class="cursor-pointer p-4 bg-sky-600 text-sky-50 rounded-lg font-semibold text-lg hover:bg-sky-700 transition-color duration-150 ease-in-out">6. Changes to Terms</summary>
				<div class="p-6 text-sky-700">We may update these Terms at any time. We will post the new version here with a revised "Last updated" date.</div>
			</details>

			<details id="contact" class="bg-white rounded-lg shadow-md">
				<summary class="cursor-pointer p-4 bg-sky-600 text-sky-50 rounded-lg font-semibold text-lg hover:bg-sky-700 transition-color duration-150 ease-in-out">7. Contact Us</summary>
				<div class="p-6 text-sky-700 space-y-4">
					<p>If you have questions about these Terms, please reach out:</p>
					<div class="bg-sky-50 p-4 rounded-lg">
						<p class="font-medium text-sky-800">Email: support@crazypool.com</p>
						<p class="font-medium text-sky-800">Phone: +33 6 99 97 51 95</p>
					</div>
					<button @click="scrollToTop" class="mt-4 bg-sky-600 hover:bg-sky-700 text-white font-medium py-2 px-4 rounded-lg transition-colors">Back to top</button>
				</div>
			</details>
		</div>
	</div>
</template>

<script setup>
import { onMounted } from "vue";

function scrollToTop() {
	window.scrollTo({ top: 0, behavior: "smooth" });
}

// Highlight active section in TOC
onMounted(() => {
	const links = document.querySelectorAll("nav ul li a");
	window.addEventListener("scroll", () => {
		const fromTop = window.scrollY + 100;
		links.forEach((link) => {
			const section = document.querySelector(link.getAttribute("href"));
			if (section && section.offsetTop <= fromTop && section.offsetTop + section.offsetHeight > fromTop) {
				link.classList.add("text-sky-900", "font-semibold");
			} else {
				link.classList.remove("text-sky-900", "font-semibold");
			}
		});
	});
});
</script>

<style scoped>
/* Plus de style CSS personnalisé, tout est géré par les classes Tailwind */
</style>
