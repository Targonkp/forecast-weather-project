<template>
  <div class="chart-container">
    <h2 class="chart-header">График - {{ header }}</h2>
    <div class="chart-scroll-wrapper">
      <div class="chart-wrap">
        <Bar :data="chartData" :options="options" />
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { Chart as ChartJS, Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale } from "chart.js";
import { Bar } from "vue-chartjs";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

defineProps({
  header: {
    type: String,
    required: true,
  },
  chartData: {
    type: Object,
    required: true,
  },
  options: {
    type: Object,
    required: true,
  },
});
</script>

<style lang="scss" scoped>
.chart-container {
  margin: 12px 0 8px 0;
}

.chart-scroll-wrapper {
  margin: 20px 0;
  overflow-x: auto;
  width: 100%;
}

.chart-wrap {
  aspect-ratio: 3 / 1;
  min-width: 800px;
  position: relative;
}

.chart-wrap canvas {
  width: 100% !important;
  height: 100% !important;
  display: block;
}
</style>
