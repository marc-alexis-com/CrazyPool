<!-- client/src/components/admin/PoolOccupancyChart.vue -->
<template>
	<div class="relative h-full w-full">
		<!-- SVG-based pie chart for pool occupancy -->
		<svg class="w-full h-full" viewBox="0 0 100 100">
			<!-- Colored segments for each pool -->
			<g v-if="chartData.length > 0">
				<path v-for="(segment, index) in chartData" :key="index" :d="segment.path" :fill="getPoolColor(index)" class="transition-all duration-300 ease-in-out hover:opacity-80" @mouseenter="highlightSegment(index)" @mouseleave="resetHighlight" />
			</g>

			<!-- Empty state circle if no data -->
			<circle v-else cx="50" cy="50" r="40" fill="#e5e7eb" />

			<!-- Center circle with total members -->
			<circle cx="50" cy="50" r="25" fill="white" class="drop-shadow-sm" />
			<text x="50" y="48" text-anchor="middle" class="text-xl font-bold text-blue-800">{{ totalMembers }}</text>
			<text x="50" y="64" text-anchor="middle" class="text-sm text-gray-500">Members</text>
		</svg>

		<!-- Tooltip for segment info on hover -->
		<div v-if="activeSegment !== null" class="absolute bg-white p-2 rounded shadow-lg text-sm z-10 pointer-events-none" :style="tooltipStyle">
			<p class="font-semibold">{{ pools[activeSegment]?.name }}</p>
			<p>{{ pools[activeSegment]?.members }} members ({{ calculatePercentage(pools[activeSegment]?.members) }}%)</p>
		</div>
	</div>
</template>

<script>
import { ref, computed, watch } from "vue";

export default {
	name: "PoolOccupancyChart",
	props: {
		pools: {
			type: Array,
			required: true,
		},
		totalMembers: {
			type: Number,
			default: 0,
		},
	},
	setup(props) {
		const activeSegment = ref(null);

		// Generate pie chart segments based on pool data
		const chartData = computed(() => {
			if (!props.pools || !props.pools.length || !props.totalMembers) {
				return [];
			}

			const segments = [];
			let startAngle = 0;

			props.pools.forEach((pool) => {
				// Calculate percentage of total
				const percentage = props.totalMembers > 0 ? pool.members / props.totalMembers : 0;
				const angle = percentage * Math.PI * 2;

				if (percentage > 0) {
					// Generate SVG arc path
					const endAngle = startAngle + angle;
					const largeArcFlag = angle > Math.PI ? 1 : 0;

					// Calculate points on the circle
					const x1 = 50 + 40 * Math.cos(startAngle);
					const y1 = 50 + 40 * Math.sin(startAngle);
					const x2 = 50 + 40 * Math.cos(endAngle);
					const y2 = 50 + 40 * Math.sin(endAngle);

					// Create SVG path string
					const path = `
            M 50 50
            L ${x1} ${y1}
            A 40 40 0 ${largeArcFlag} 1 ${x2} ${y2}
            Z
          `;

					segments.push({
						path,
						startAngle,
						endAngle,
						percentage,
					});

					startAngle = endAngle;
				}
			});

			return segments;
		});

		// Calculate tooltip position based on segment angles
		const tooltipStyle = computed(() => {
			if (activeSegment === null) {
				return { display: "none" };
			}

			const segment = chartData.value[activeSegment];
			if (!segment) return { display: "none" };

			// Position tooltip based on the middle angle of the segment
			const midAngle = (segment.startAngle + segment.endAngle) / 2;
			const x = 50 + 30 * Math.cos(midAngle);
			const y = 50 + 30 * Math.sin(midAngle);

			return {
				left: `${x}%`,
				top: `${y}%`,
				transform: "translate(-50%, -50%)",
			};
		});

		// Highlight a segment on hover
		const highlightSegment = (index) => {
			activeSegment.value = index;
		};

		// Reset highlight
		const resetHighlight = () => {
			activeSegment.value = null;
		};

		// Calculate percentage for display
		const calculatePercentage = (members) => {
			return props.totalMembers > 0 ? Math.round((members / props.totalMembers) * 100) : 0;
		};

		// Get color for pool segment
		const getPoolColor = (index) => {
			const colors = ["#2563eb", "#14b8a6", "#9333ea", "#f59e0b"];
			return colors[index % colors.length];
		};

		// Watch for changes in pool data to reset active segment
		watch(
			() => props.pools,
			() => {
				activeSegment.value = null;
			},
			{ deep: true }
		);

		return {
			chartData,
			activeSegment,
			tooltipStyle,
			highlightSegment,
			resetHighlight,
			calculatePercentage,
			getPoolColor,
		};
	},
};
</script>
