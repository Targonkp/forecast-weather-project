<template>
  <div class="main-chart-wrap">
    <div class="switch-parameters-wrap">
      <div class="switch-parameters__item">
        <span>Температура</span>
        <app-switch v-model="temp" switch-color="#f87979" />
      </div>
      <div class="switch-parameters__item">
        <span>По ощущениям</span>
        <app-switch v-model="temp_feel" switch-color="#4dc34d" />
      </div>
      <div class="switch-parameters__item">
        <span>Скорость ветра</span>
        <app-switch v-model="wind" switch-color="#4347ac" />
      </div>
    </div>
    <chart-bar-component
      v-if="temp"
      :header="'температура'"
      :chartData="chartDataTemp"
      :options="chartOptionsTemp"
    />
    <chart-bar-component
      v-if="temp_feel"
      :header="'температура по ощущению'"
      :chartData="chartDataFeelTemp"
      :options="chartOptionsFeelTemp"
    />
    <chart-bar-component
      v-if="wind"
      :header="'скорость ветра'"
      :chartData="chartDataWind"
      :options="chartOptionsWind"
    />
  </div>
</template>

<script lang="ts" setup>
import { ref, computed } from "vue";
import { useDestinationStore } from "@/store/DestinationStore";

import AppSwitch from "@/components/UI/AppSwitch.vue";
import ChartBarComponent from "@/components/Features/ChartBar/ChartBarComponent.vue";

import { ForecastListItem } from "@/interfaces/forecast";

const destinationStore = useDestinationStore();

const temp = ref<boolean>(true);
const temp_feel = ref<boolean>(true);
const wind = ref<boolean>(false);

// форматирование дат
const labelsTransform = computed(() => {
  const forecasts: ForecastListItem[] = destinationStore.listForecasts?.list || [];

  return forecasts.map((item: ForecastListItem) => {
    const newDateTime = item.dt_txt.slice(0, 16);
    const [yearPart, timePart] = newDateTime.split(" ");
    const [year, month, day] = yearPart.split("-");
    const shortYear = year.slice(2);

    return `${day}.${month}.${shortYear} ${timePart}`;
  });
});

// температура
const chartDataTemp = computed(() => {
  const forecasts: ForecastListItem[] = destinationStore.listForecasts?.list || [];

  const temperatures = forecasts.map((item: ForecastListItem) => Math.round(item.main.temp));

  return {
    labels: labelsTransform.value,
    datasets: [
      {
        label: "Температура",
        backgroundColor: "#f87979",
        borderWidth: 1,
        borderColor: "rgba(60,4,4,0.5)",
        data: temperatures,
        fill: false,
        tension: 0.2,
      },
    ],
  };
});

const chartOptionsTemp = {
  responsive: true,
  maintainAspectRatio: false,
  scales: {
    y: { grid: { color: "#ae9494" } },
    x: { grid: { display: false, color: "#ae9494" } },
  },
  plugins: {
    tooltip: {
      callbacks: {
        label: (context: any) => {
          const value = context.parsed.y;
          return value > 0 ? `+${value}°C` : `${value}°C`;
        },
      },
    },
    legend: {
      labels: {
        font: { size: 20, weight: "bold" },
      },
    },
  },
};

// ощущаемая температура
const chartDataFeelTemp = computed(() => {
  const forecasts: ForecastListItem[] = destinationStore.listForecasts?.list || [];

  const temperatures = forecasts.map((item: ForecastListItem) => Math.round(item.main.feels_like));

  return {
    labels: labelsTransform.value,
    datasets: [
      {
        label: "Температура по ощущению",
        backgroundColor: "#4dc34d",
        borderWidth: 1,
        borderColor: "rgba(13,41,23,0.5)",
        data: temperatures,
        fill: false,
        tension: 0.2,
      },
    ],
  };
});

const chartOptionsFeelTemp = {
  responsive: true,
  maintainAspectRatio: false,
  scales: {
    y: { grid: { color: "#126c12" } },
    x: { grid: { display: false, color: "#126c12" } },
  },
  plugins: {
    tooltip: {
      callbacks: {
        label: (context: any) => {
          const value = context.parsed.y;
          return value > 0 ? `+${value}°C` : `${value}°C`;
        },
      },
    },
    legend: {
      labels: {
        font: { size: 20, weight: "bold" },
      },
    },
  },
};

// ветер
const chartDataWind = computed(() => {
  const forecasts: ForecastListItem[] = destinationStore.listForecasts?.list || [];

  const wind_speed = forecasts.map((item: ForecastListItem) => Math.round(item.wind.speed));

  return {
    labels: labelsTransform.value,
    datasets: [
      {
        label: "Скорость ветра",
        backgroundColor: "#4347ac",
        borderWidth: 1,
        borderColor: "rgb(0,0,12)",
        data: wind_speed,
        fill: false,
        tension: 0.2,
      },
    ],
  };
});

const chartOptionsWind = {
  responsive: true,
  maintainAspectRatio: false,
  scales: {
    y: { grid: { color: "#87CEFA" } },
    x: { grid: { display: false, color: "#87CEFA" } },
  },
  plugins: {
    tooltip: {
      callbacks: {
        label: (context: any) => context.parsed.y + " м/с",
      },
    },
    legend: {
      labels: {
        font: { size: 20, weight: "bold" },
      },
    },
  },
};

// метод
const takeValue = (value: boolean) => {
  temp.value = value;
};
</script>

<style scoped lang="scss">
.main-chart-wrap {
  margin: 30px 0 10px 0;
}

.switch-parameters {
  &-wrap {
    margin: 16px auto;
    display: flex;
    flex-direction: column;
    align-items: center;
    max-width: 300px;
    width: 100%;
  }

  &__item {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;

    span {
      flex-basis: 120px;
      text-align: left;
    }
  }
}
</style>
