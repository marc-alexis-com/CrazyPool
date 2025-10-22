// client/src/router/index.js
import { createRouter, createWebHistory } from "vue-router";
import authService from "../services/authService";
import adminRoutes, { adminGuard } from "./admin.routes";

// Lazy-loaded route components
const HomeView = () => import("../views/HomeView.vue");
const LoginView = () => import("../views/LoginView.vue");
const RegisterView = () => import("../views/RegisterView.vue");
const ProfileView = () => import("../views/ProfileView.vue");
const QuizView = () => import("../views/QuizView.vue");
const MemberCardView = () => import("../views/MemberCardView.vue");
const HelpView = () => import("../views/HelpView.vue");
const NotFoundView = () => import("../views/NotFoundView.vue");
const TermsView = () => import("../views/TermsView.vue");

// Main routes
const routes = [
	{
		path: "/",
		name: "home",
		component: HomeView,
		meta: { title: "Home" },
	},
	{
		path: "/login",
		name: "login",
		component: LoginView,
		meta: { title: "Login", guest: true },
	},
	{
		path: "/register",
		name: "register",
		component: RegisterView,
		meta: { title: "Register", guest: true },
	},
	{
		path: "/profile",
		name: "profile",
		component: ProfileView,
		meta: { title: "Profile", requiresAuth: true },
	},
	{
		path: "/quiz",
		name: "quiz",
		component: QuizView,
		meta: { title: "Swimming Aptitude Quiz", requiresAuth: true },
	},
	{
		path: "/member-card",
		name: "memberCard",
		component: MemberCardView,
		meta: { title: "Membership Card", requiresAuth: true },
	},
	{
		path: "/help",
		name: "help",
		component: HelpView,
		meta: { title: "Help" },
	},
	{
		path: "/:pathMatch(.*)*",
		name: "notFound",
		component: NotFoundView,
		meta: { title: "Page Not Found" },
	},
	{
		path: "/terms",
		name: "terms",
		component: TermsView,
	},
	...adminRoutes,
];

const router = createRouter({
	history: createWebHistory(import.meta.env.BASE_URL),
	routes,
});

// Navigation guard
router.beforeEach((to, from, next) => {
	// Set page title
	document.title = `CrazyPool - ${to.meta.title || "Welcome"}`;

	const isAuthenticated = authService.isAuthenticated();

	// Routes that require authentication
	if (to.meta.requiresAuth && !isAuthenticated) {
		next({ name: "login", query: { redirect: to.fullPath } });
		return;
	}

	// Routes for guests only (like login page)
	if (to.meta.guest && isAuthenticated) {
		next({ name: "home" });
		return;
	}

	// Apply admin guard for admin routes
	if (to.meta.requiresAdmin) {
		return adminGuard(to, from, next);
	}

	next();
});

export default router;
