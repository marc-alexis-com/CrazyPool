<!-- client/src/components/form/Input.vue -->
<template>
	<div>
		<label v-if="label" :for="id" :class="['block text-sm font-medium mb-1 cursor-pointer', validationStatus === 'error' ? 'text-red-600' : validationStatus === 'success' ? 'text-green-600' : 'text-sky-800']">
			{{ label }}
		</label>

		<div class="relative">
			<input :id="id" :type="type" :value="modelValue" :placeholder="placeholder" :disabled="disabled" :readonly="readonly" :class="['w-full px-3 py-2 border rounded-lg focus:outline-none', validationStatus === 'error' ? 'border-red-500 focus:ring-2 focus:ring-red-500 focus:border-red-500' : validationStatus === 'success' ? 'border-green-500 focus:ring-2 focus:ring-green-500 focus:border-green-500' : 'border-sky-200 focus:ring-2 focus:ring-sky-500 focus:border-sky-500', disabled ? 'bg-gray-100 text-gray-500 cursor-not-allowed' : '', iconRight ? 'pr-10' : '']" @input="$emit('update:modelValue', $event.target.value)" @blur="$emit('blur', $event)" @focus="$emit('focus', $event)" />

			<i v-if="iconRight" :class="['absolute right-3 top-1/2 transform -translate-y-1/2 text-xl', iconRight]"></i>
		</div>

		<p v-if="helperText" :class="['mt-1 text-sm', validationStatus === 'error' ? 'text-red-600' : validationStatus === 'success' ? 'text-green-600' : 'text-gray-500']">
			{{ helperText }}
		</p>
	</div>
</template>

<script>
export default {
	name: "Input",
	props: {
		id: {
			type: String,
			required: true,
		},
		modelValue: {
			type: [String, Number],
			default: "",
		},
		label: {
			type: String,
			default: "",
		},
		type: {
			type: String,
			default: "text",
		},
		placeholder: {
			type: String,
			default: "",
		},
		helperText: {
			type: String,
			default: "",
		},
		validationStatus: {
			type: String,
			default: "",
			validator: (value) => ["", "success", "error"].includes(value),
		},
		disabled: {
			type: Boolean,
			default: false,
		},
		readonly: {
			type: Boolean,
			default: false,
		},
		iconRight: {
			type: String,
			default: "",
		},
	},
	emits: ["update:modelValue", "blur", "focus"],
};
</script>
