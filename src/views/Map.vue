<template>
  <h1>Карта {{ layerTitle }}</h1>
  <div
    class="map-wrap"
    @mousedown="startDrag"
    @mousemove="onDrag"
    @mouseup="endDrag"
    @mouseleave="onMouseLeave"
    @touchstart="startDrag"
    @touchmove="onDrag"
    @touchend="endDrag"
    @touchcancel="onTouchCancel"
  >
    <canvas ref="canvas"></canvas>
    <div class="dropdown-wrap">
      <CustomDropdown @change="onSelectOption" :options="options" selected="Выбрать карту" />
    </div>
  </div>
  <div class="map-caption">
    <span>Источник карты мира: OpenStreetMap.org</span>
  </div>
</template>

<script setup lang="ts">
import { computed, onActivated, onDeactivated, onMounted, ref, watch } from "vue";
import { throttle } from "@/utils/throttle";
import { mapsList } from "@/assets/mapsList";
import CustomDropdown from "@/components/UI/CustomDropdown.vue";

const apiKey = import.meta.env.VITE_OPENWEATHER_API_KEY as string;
const layer = ref<string>("precipitation_new");
const z = 3; //уровень зума, оптимальный для всей Земли
const tileSize = 256;
const isDragging = ref(false);
const offsetX = ref(0);
const offsetY = ref(0);
const lastX = ref(0);
const lastY = ref(0);
const canvas = ref<HTMLCanvasElement | null>(null);

//перебираю массив объектов и получаю массив с названиями на русском + делаю первую букву заглавной
const options = mapsList.map((item) => item.name_ru.charAt(0).toUpperCase() + item.name_ru.slice(1));

const layerTitle = computed((): string => {
  switch (layer.value) {
    case "precipitation_new":
      return "осадков";
    case "clouds_new":
      return "облаков";
    case "pressure_new":
      return "давления на уровне моря";
    case "wind_new":
      return "скорости ветра";
    case "temp_new":
      return "температуры";
    default:
      return "";
  }
});

async function drawTile(ctx: CanvasRenderingContext2D, url: string, x: number, y: number): Promise<void> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      ctx.globalAlpha = 1;
      ctx.drawImage(img, x * tileSize, y * tileSize);
      ctx.globalAlpha = 1;
      resolve();
    };
    img.onerror = reject;
    img.src = url;
  });
}

async function renderMap(): Promise<void> {
  const canvasEl = canvas.value;
  if (!canvasEl) return;

  const ctx = canvasEl.getContext("2d");
  if (!ctx) return;

  const tilesPerAxis = Math.pow(2, z); //при z=2, будет 16 тайлов, при z=3 - 64 тайла

  //Размер итогового canvas
  canvasEl.width = tileSize * tilesPerAxis;
  canvasEl.height = tileSize * (tilesPerAxis - 2);

  console.log(`Рисуем карту: z=${z}, тайлов=${tilesPerAxis ** 2}`);

  //подготовка OSM подложки - начинаю с первого и заканчиваю на один меньше, чтобы карта была прямоугольной
  for (let x = 0; x < tilesPerAxis; x++) {
    for (let y = 1; y < tilesPerAxis - 1; y++) {
      const osmUrl = `https://tile.openstreetmap.org/${z}/${x}/${y}.png`;
      await drawTile(ctx, osmUrl, x, y - 1);
    }
  }

  //Загрузка тайлов для слоя погоды - поверх подложки - начинаю с первого и заканчиваю на один меньше, чтобы карта была прямоугольной
  for (let x = 0; x < tilesPerAxis; x++) {
    for (let y = 1; y < tilesPerAxis - 1; y++) {
      const url = `https://tile.openweathermap.org/map/${layer.value}/${z}/${x}/${y}.png?appid=${apiKey}`;
      await drawTile(ctx, url, x, y - 1);
    }
  }

  console.log("Карта готова");
}

function canvasSizeTransformBase(): void {
  const canvasEl = canvas.value;
  if (!canvasEl) return;
  const wrapper = canvasEl.parentElement as HTMLElement | null;
  if (!wrapper) return;

  const canvasWidth = canvasEl.clientWidth;
  const canvasHeight = canvasEl.clientHeight;

  const wrapWidth = wrapper.clientWidth;
  const wrapHeight = wrapper.clientHeight;

  //ограничение по горизонтали
  const maxOffsetX = 0;
  const minOffsetX = wrapWidth - canvasWidth;

  //ограничение по вертикали
  const maxOffsetY = 0;
  const minOffsetY = wrapHeight - canvasHeight;

  if (offsetX.value < minOffsetX) {
    offsetX.value = minOffsetX;
  }
  if (offsetX.value > maxOffsetX) {
    offsetX.value = maxOffsetX;
  }
  if (offsetY.value < minOffsetY) {
    offsetY.value = minOffsetY;
  }
  if (offsetY.value > maxOffsetY) {
    offsetY.value = maxOffsetY;
  }
  canvasEl.style.transform = `translate(${offsetX.value}px, ${offsetY.value}px)`;
}

const canvasSizeTransform = throttle(canvasSizeTransformBase, 50);

function startDrag(event: MouseEvent | TouchEvent): void {
  isDragging.value = true;

  //проверка - тач или мышь
  const point = event instanceof TouchEvent ? event.touches[0] : event;

  lastX.value = point.clientX;
  lastY.value = point.clientY;
}

function handleDrag(event: MouseEvent | TouchEvent): void {
  if (!isDragging.value) return;

  const point = event instanceof TouchEvent ? event.touches[0] : event;

  const dx = point.clientX - lastX.value;
  const dy = point.clientY - lastY.value;
  lastX.value = point.clientX;
  lastY.value = point.clientY;
  offsetX.value += dx;
  offsetY.value += dy;
  canvasSizeTransform();
}

const onDrag = throttle(handleDrag, 50);

function endDrag(): void {
  isDragging.value = false;
}

function onMouseLeave(): void {
  if (isDragging.value) {
    endDrag();
  }
}

function onTouchCancel(): void {
  onMouseLeave();
}

function onSelectOption(value: string): void {
  //фильтрую массив объектов, нахожу элемент, у которого название на русском соответствует тому, что пришло по клику из emit
  mapsList.filter((item) => {
    if (item.name_ru.toLowerCase() === value.toLowerCase()) {
      layer.value = item.name_en;
    }
  });
}

watch(layer, () => {
  renderMap();
});

onMounted(() => {
  renderMap();
  window.addEventListener("resize", canvasSizeTransform);
});

onActivated(() => {
  window.addEventListener("resize", canvasSizeTransform);
});

onDeactivated(() => {
  window.removeEventListener("resize", canvasSizeTransform);
});
</script>

<style scoped lang="scss">
.map-wrap {
  max-width: 1000px;
  width: 100%;
  margin: 0 auto;
  aspect-ratio: 1/0.65;
  border: 2px solid #333;
  overflow: hidden;
  position: relative;
  background: #818b90;
  cursor: grab;

  @include medium {
    aspect-ratio: 1/0.75;
  }

  @include small {
    aspect-ratio: 1/1;
  }

  @include x-small {
    aspect-ratio: 1/1.25;
  }

  &:active {
    cursor: grabbing;
  }
}

.dropdown-wrap {
  position: absolute;
  top: 8px;
  right: 6px;
  z-index: 10;
}

canvas {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 1;
  transition: transform 0s;
  image-rendering: pixelated;
}

.map-caption {
  margin: 30px 0 20px 0;
  font-size: 22px;
  line-height: 110%;
}
</style>
