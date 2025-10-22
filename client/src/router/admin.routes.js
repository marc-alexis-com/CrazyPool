// client/src/router/admin.routes.js - Updated file with user detail route

import authService from "../services/authService";

// Admin routes
const AdminDashboard = () => import("../views/admin/DashboardView.vue");
const AdminUsers = () => import("../views/admin/UsersView.vue");
const AdminUserDetail = () => import("../views/admin/UserDetailView.vue"); // New component
const AdminPools = () => import("../views/admin/PoolsView.vue");

// Admin route configuration
const adminRoutes = [
	{
		path: "/admin",
		name: "admin",
		component: AdminDashboard,
		meta: { title: "Admin Dashboard", requiresAuth: true, requiresAdmin: true },
	},
	{
		path: "/admin/users",
		name: "adminUsers",
		component: AdminUsers,
		meta: { title: "Manage Users", requiresAuth: true, requiresAdmin: true },
	},
	{
		path: "/admin/users/:id",
		name: "adminUserDetail",
		component: AdminUserDetail,
		meta: { title: "User Details", requiresAuth: true, requiresAdmin: true },
		props: true,
	},
	{
		path: "/admin/pools",
		name: "adminPools",
		component: AdminPools,
		meta: { title: "Manage Pools", requiresAuth: true, requiresAdmin: true },
	},
];

// Navigation guard middleware for admin routes
export const adminGuard = (to, from, next) => {
	const isAuthenticated = authService.isAuthenticated();
	const isAdmin = authService.isAdmin();

	// Routes that require admin role
	if (to.meta.requiresAdmin && !isAdmin) {
		// Not an admin, redirect to home
		next({ name: "home" });
		return;
	}

	// Allow navigation
	next();
};

export default adminRoutes;
