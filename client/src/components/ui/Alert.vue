<!-- client/src/components/ui/Alert.vue -->
<template>
	<div :class="['border-l-4 p-4 rounded-r-lg', typeClasses[type].bg, typeClasses[type].border, typeClasses[type].text]" role="alert">
		<div class="flex items-center space-x-3">
			<!-- Icône centrée verticalement -->
			<div class="flex items-center justify-center h-full">
				<i :class="[typeClasses[type].icon, 'text-4xl']"></i>
			</div>

			<!-- Texte aligné à gauche -->
			<div class="flex flex-col text-left">
				<p class="font-medium">{{ title }}</p>
				<p class="text-sm">{{ message }}</p>
			</div>
		</div>
	</div>
</template>

<script>
export default {
	name: "Alert",
	props: {
		type: {
			type: String,
			default: "info",
			validator: (value) => ["info", "success", "warning", "error"].includes(value),
		},
		title: {
			type: String,
			default: "",
		},
		message: {
			type: String,
			required: true,
		},
	},
	setup() {
		// Alert styling based on type
		const typeClasses = {
			info: {
				bg: "bg-sky-100",
				border: "border-sky-500",
				text: "text-sky-700",
				icon: "ph-fill ph-info text-sky-600",
			},
			success: {
				bg: "bg-green-100",
				border: "border-green-500",
				text: "text-green-700",
				icon: "ph-fill ph-check-circle text-green-700",
			},
			warning: {
				bg: "bg-amber-100",
				border: "border-amber-500",
				text: "text-amber-700",
				icon: "ph-fill ph-warning text-amber-700",
			},
			error: {
				bg: "bg-red-100",
				border: "border-red-500",
				text: "text-red-700",
				icon: "ph-fill ph-x-circle text-red-700",
			},
		};

		return {
			typeClasses,
		};
	},
};
</script>
