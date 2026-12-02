<template>
  <current-time />
  <search-bar />
  <city-show />
  <favorites-list />
</template>

<script setup lang="ts">
import { ref } from "vue";
import CityShow from "@/components/Features/CityShow.vue";
import CurrentTime from "@/components/Features/CurrentTime.vue";
import SearchBar from "@/components/Features/SearchBar.vue";
import FavoritesList from "@/components/Features/Favorites/FavoritesList.vue";

const cityListVisible = ref(false);
</script>

<style lang="scss" scoped></style>
