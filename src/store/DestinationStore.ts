import { defineStore } from "pinia";
import { reactive, toRefs } from "vue";

import { getCurrentWeather } from "@/api/current_weather.api";
import { getIp } from "@/api/ip.api";
import { getGeoByIp } from "@/api/geo_ip.api";
import { getForecastWeather } from "@/api/forecast_weather.api";
import { getLocations } from "@/api/locations.api";

import { Location } from "@/interfaces/location";
import type { DestinationState } from "@/interfaces/destination";

const CACHE_DURATION_MINUTES = 10;

export const useDestinationStore = defineStore("DestinationStore", () => {
  const state = reactive<DestinationState>({
    ip: null,
    id: null,
    city: null,
    country: null,
    error: null,
    loading: false,
    currentWeather: null,
    lastGeoDataFetchedAt: null,
    lastForecastFetchedAt: null,
    listLocations: [],
    listForecasts: null,
  });

  function isCacheValid(): boolean {
    if (!state.lastGeoDataFetchedAt) return false;
    return (
      Date.now() - state.lastGeoDataFetchedAt <
      CACHE_DURATION_MINUTES * 60 * 1000
    );
  }

  async function fetchGetLocations(cityName: string) {
    try {
      const data: Location[] = await getLocations(cityName);
      //привожу к более универсальному типу - в частности, меняю ё на е для упрощенного поиска
      const normalize = (str: string | undefined | null): string =>
        str?.trim().toLowerCase().replace(/ё/g, "е") || "";
      state.listLocations = data.filter(
        (item: Location) =>
          normalize(item.name) === normalize(cityName) ||
          normalize(item.local_names?.ru) === normalize(cityName),
      );
    } catch (err: unknown) {
      console.error(err);
      state.error = err instanceof Error ? err.message : String(err);
      throw err;
    }
  }

  async function fetchGeoData() {
    if (isCacheValid()) return;

    state.loading = true;
    state.error = null;

    try {
      const ipData = await getIp();
      state.ip = ipData.ip;

      //проверка, определяется ли IP
      if (!state.ip) {
        state.error = "IP не определён";
        return;
      }

      const geoData = await getGeoByIp(state.ip);
      state.city = geoData.city;
      state.country = geoData.country_code;

      //проверка определен ли город или страна
      if (!state.city || !state.country) {
        state.error = "Город не определён";
        return;
      }
      //после всех проверок отправляю запрос на получение текущей погоды
      const weatherData = await getCurrentWeather(state.city, state.country);
      state.currentWeather = weatherData;
      state.id = weatherData.id;
      state.city = weatherData.name;
      state.country = weatherData.sys.country;
      state.lastGeoDataFetchedAt = Date.now();
      state.error = null;
    } catch (err: unknown) {
      console.error("Failed to fetch city:", err);
      state.error =
        err instanceof Error
          ? err.message
          : "Не удалось определить ваше местоположение";
      state.ip = null;
      state.city = null;
      state.country = null;
      state.currentWeather = null;
      throw err;
    } finally {
      state.loading = false;
    }
  }

  async function fetchFindCityWeather(cityName: string, countryCode?: string) {
    //проверка, есть ли название города - нужна, так как функция getCurrentWeather ожидает string.
    if (!cityName || cityName.trim() === "") {
      state.error = "Введите название города";
      return;
    }

    const normalizedCountryCode = countryCode ?? "";

    state.loading = true;
    state.id = null;
    state.error = null;
    state.city = null;
    state.currentWeather = null;
    state.lastForecastFetchedAt = null;

    try {
      const weatherData = await getCurrentWeather(cityName, normalizedCountryCode);
      if (weatherData.cod === 404)
        throw new Error("Город не найден. Проверьте название");

      state.id = weatherData.id;
      state.city = weatherData.name;
      state.country = weatherData.sys.country;
      state.currentWeather = weatherData;

      //далее вызываю функцию для получения прогноза на ближайшие 5 дней
      await fetchWeatherForecast();
    } catch (err: unknown) {
      console.error("Failed to fetch city:", err);
      state.error =
        err instanceof Error
          ? err.message
          : "Не удалось получить погоду для этого города";
      state.city = null;
      state.currentWeather = null;
    } finally {
      state.loading = false;
    }
  }

  async function fetchWeatherForecast() {
    if (
      state.lastForecastFetchedAt &&
      Date.now() - state.lastForecastFetchedAt <
        CACHE_DURATION_MINUTES * 60 * 1000
    ) {
      return; // Кэш свежий
    }

    state.loading = true;

    try {
      //проверка, есть ли название города или страны - нужна, так как функция getForecastWeather ожидает string.
      if (!state.city || !state.country) {
        state.error = "Город или страна не заданы";
        return;
      }
      state.listForecasts = await getForecastWeather(state.city, state.country);
      state.lastForecastFetchedAt = Date.now();
    } catch (err: unknown) {
      console.error("Failed to forecast:", err);
      state.error =
        err instanceof Error
          ? err.message
          : "Не удалось получить данные о прогнозе погоды";
      state.ip = null;
      state.city = null;
      state.country = null;
    } finally {
      state.loading = false;
    }
  }

  return {
    ...toRefs(state),
    isCacheValid,
    fetchGetLocations,
    fetchGeoData,
    fetchFindCityWeather,
    fetchWeatherForecast,
  };
});

export type DestinationStoreType = ReturnType<typeof useDestinationStore>;
