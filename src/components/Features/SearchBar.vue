<template>
  <div class="search-container-wrap">
    <div class="search-container">
      <input
        v-model="searchQuery"
        @input="onSearchInput"
        type="text"
        placeholder="Введите город..."
        @keyup.enter="searchWeather"
        name="city-search"
      />
      <button @click="searchWeather" :disabled="loading">
        {{ loading ? "Загрузка..." : "Найти" }}
      </button>
    </div>
    <div class="list-city">
      <div class="list-city-container">
        <TransitionGroup name="list" tag="div">
          <div
            v-for="item of listOfGeolocation"
            :key="`${item.lat},${item.lon}`"
            class="list-city__item"
            @click="handleCityClick(item)"
          >
            {{ item.local_names?.ru || item.name }} ({{ item.country === "UA" ? "()" : item.country
            }}{{ item.state ? ` - ${item.state}` : "" }})
          </div>
          <!--        Если город не найден - массив после запроса пустой-->
          <div v-if="showNotFoundMessage" key="not-found" class="list-city__item not-found">
            Город не найден
          </div>
        </TransitionGroup>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useDestinationStore } from "@/store/DestinationStore";
import { type Location } from "@/interfaces/location";

const store = useDestinationStore();

const searchQuery = ref("");
const hasSearched = ref(false);

const listOfGeolocation = computed<Location[]>(() => store.listLocations);
const loading = computed(() => store.loading);
const error = computed(() => store.error);
const showNotFoundMessage = computed(() => hasSearched.value && listOfGeolocation.value.length === 0);

function onSearchInput(): void {
  // если поле не пустое — hasSearched остается как есть
  // если пользователь удаляет всё — сбрасываю hasSearched
  if (searchQuery.value.trim() === "") {
    store.listLocations = [];
    hasSearched.value = false;
  }
}

async function searchWeather(): Promise<void> {
  const city = searchQuery.value.trim();
  if (city) {
    //получаю длину массива и в зависимости от результата настраиваю показ сообщения "Город не найден"
    await store.fetchGetLocations(city);
    hasSearched.value = listOfGeolocation.value.length === 0;
  }
}

function handleCityClick(item: Location): void {
  const city_name = item.local_names?.ru || item.name;
  const country_name = item.country;
  store.fetchFindCityWeather(city_name, country_name);
  searchQuery.value = ""; // очистка поля  после отправки
  store.listLocations = []; //очистка списка после выбора города
  hasSearched.value = false;
}
</script>

<style lang="scss" scoped>
.search-container-wrap {
  max-width: 500px;
  width: 100%;
  margin: 5px auto 20px;
}

.search-container {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 20px auto 0;
  position: relative;
}

input {
  padding: 10px;
  border: 1px solid #ccc;
  outline: 1px solid #2a4c5e;
  border-radius: 4px;
  font-size: 1rem;
  box-sizing: border-box;
}

button {
  padding: 10px 20px;
  background-color: #2a4c5e;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  transition: 0.2s;

  &:active {
    opacity: 0.8;
    transition: 0.2s;
  }
}

button:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}

.list-city {
  display: flex;
  flex-direction: column;
  max-width: 600px;
  margin: 0 auto;
  position: relative;
}

.list-city-container {
  position: absolute;
  width: 100%;
  top: 0;
  left: 0;
  z-index: 10;
}

.list-city__item {
  padding: 8px 0;
  background-color: #f9f9fb;
  font-size: 16px;
  line-height: 120%;
  color: #2d3748;
  transition: background-color 0.2s ease;
  cursor: pointer;

  &:first-child {
    border-radius: 8px 8px 0 0;
  }

  &:last-child {
    border-radius: 0 0 8px 8px;
  }

  &.not-found {
    display: block;
    color: $red_color;
    font-style: italic;
    text-align: center;
  }
}

.list-city__item:hover {
  background-color: #edf2f7;
}

.list-enter-active {
  transition: all 0.3s ease;
}
.list-leave-active {
  transition: all 0.2s ease;
  position: absolute;
}
.list-enter-from,
.list-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>
