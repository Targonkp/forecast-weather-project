<template>
  <div class="switch-wrap">
    <label class="switch-label">
      <input
        type="checkbox"
        class="switch-input"
        :checked="props.modelValue"
        @change="onChange"
      />
      <span class="switch-slider" :style="cssVars"></span>
    </label>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";

const props = withDefaults(
  defineProps<{
    modelValue?: boolean;
    switchColor?: string;
  }>(),
  {
    modelValue: false,
    switchColor: "#2c3e50",
  },
);

const emit = defineEmits<{
  (event: "update:modelValue", value: boolean): void;
}>();

const cssVars = computed<Record<string, string>>(() => ({
  "--switch-color": props.switchColor,
}));

function onChange(event: Event): void {
  emit("update:modelValue", (event.target as HTMLInputElement).checked);
}
</script>

<style scoped lang="scss">
.switch-wrap {
  margin: 8px 0;
}

.switch {
  &-label {
    width: 56px;
    height: 28px;
    display: inline-block;
    position: relative;
  }

  &-input {
    display: none;
  }

  &-slider {
    position: absolute;
    cursor: pointer;
    inset: 0;
    background: #ccc;
    border-radius: 30px;

    &:before {
      position: absolute;
      content: "";
      height: 24px;
      width: 24px;
      background: var(--switch-color);
      border-radius: 50%;
      top: 50%;
      left: 3px;
      transition: transform 0.3s;
      transform: translateY(-50%) translateX(0);
    }
  }
}

.switch-input:checked + .switch-slider:before {
  transition: transform 0.35s;
  transform: translateY(-50%) translateX(26px);
}
</style>
