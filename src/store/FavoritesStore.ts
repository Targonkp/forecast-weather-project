import { computed, ref } from "vue";
import { defineStore } from "pinia";
import { FavoritesState } from "@/interfaces/favorites";

const readFavorites = (): FavoritesState["favorites"] => {
  try {
    const storedFavorites = localStorage.getItem("favorites");
    return storedFavorites ? JSON.parse(storedFavorites) : [];
  } catch {
    return [];
  }
};

export const useFavoritesStore = defineStore("FavoritesStore", () => {
  const favorites = ref<FavoritesState["favorites"]>(readFavorites());

  const saveToLocalStorage = () => {
    try {
      localStorage.setItem("favorites", JSON.stringify(favorites.value));
    } catch {
      // Keep the in-memory store usable when storage is unavailable or full.
    }
  };

  const addNewFavorites = (id: number, city: string, country: string | null) => {
    if (!favorites.value.some((favorite) => favorite.id === id)) {
      favorites.value.push({ id, city, country });
      saveToLocalStorage();
    }
  };

  const removeFavorites = (id: number) => {
    favorites.value = favorites.value.filter((favorite) => favorite.id !== id);
    saveToLocalStorage();
  };

  const favoritesCount = computed(() => favorites.value.length);

  return {
    favorites,
    addNewFavorites,
    removeFavorites,
    saveToLocalStorage,
    favoritesCount,
  };
});

export type FavoritesStoreType = ReturnType<typeof useFavoritesStore>;
