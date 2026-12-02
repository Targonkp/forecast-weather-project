<template>
  <main>
    <block-wrap>
      <slot></slot>
    </block-wrap>
  </main>
</template>

<script setup lang="ts">
import BlockWrap from "@/components/Common/BlockWrap.vue";
</script>

<style lang="scss" scoped>
main {
  flex-grow: 1;
  display: flex;
  flex-direction: column;
}
</style>
