<!-- client/src/components/ui/Button.vue -->
<template>
	<button :class="['font-medium transition-colors cursor-pointer focus:outline-none', sizeClasses[size], disabled ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : variantClasses[variant], rounded === 'full' ? 'rounded-full' : 'rounded-lg', block ? 'w-full' : '', customClass]" :disabled="disabled" @click="$emit('click', $event)">
		<div class="flex items-center justify-center gap-2">
			<i v-if="iconLeft" :class="[iconLeft, 'text-2xl']"></i>
			<slot></slot>
			<i v-if="iconRight" :class="[iconRight, 'text-2xl']"></i>
		</div>
	</button>
</template>

<script>
export default {
	name: "Button",
	props: {
		variant: {
			type: String,
			default: "primary",
			validator: (value) => ["primary", "secondary", "outline", "accent", "danger"].includes(value),
		},
		size: {
			type: String,
			default: "md",
			validator: (value) => ["sm", "md", "lg"].includes(value),
		},
		iconLeft: {
			type: String,
			default: "",
		},
		iconRight: {
			type: String,
			default: "",
		},
		disabled: {
			type: Boolean,
			default: false,
		},
		rounded: {
			type: String,
			default: "lg",
			validator: (value) => ["lg", "full"].includes(value),
		},
		block: {
			type: Boolean,
			default: false,
		},
		customClass: {
			type: String,
			default: "",
		},
	},
	emits: ["click"],
	setup(props) {
		// Button styling based on variant
		const variantClasses = {
			primary: "bg-sky-600 hover:bg-sky-700 text-white",
			secondary: "bg-blue-700 hover:bg-blue-800 text-white",
			outline: "bg-white hover:bg-gray-100 text-sky-700 border border-sky-300",
			accent: "bg-teal-500 hover:bg-teal-600 text-white",
			danger: "bg-red-500 hover:bg-red-600 text-white",
		};

		// Button styling based on size
		const sizeClasses = {
			sm: "py-1 px-2 text-xs",
			md: "py-2 px-4",
			lg: "py-3 px-6 text-lg",
		};

		return {
			variantClasses,
			sizeClasses,
		};
	},
};
</script>
