<template>
  <div class="carousel card rect" v-if="items && items.length">
    <div class="viewport">
      <div
        class="slides"
        :style="{ transform: `translateX(-${current * 100}%)` }"
      >
        <div
          class="slide"
          v-for="(it, idx) in items"
          :key="it.id"
          @click="open(it)"
        >
          <img v-if="it.cover" :src="it.cover" alt="cover" />
          <div v-else class="img-placeholder">No Image</div>
          <div class="slide-caption">
            <div class="title">{{ it.name }}</div>
            <div class="price">¥{{ it.price }}</div>
          </div>
        </div>
      </div>
    </div>

    <button class="arrow prev" @click.stop="prev">‹</button>
    <button class="arrow next" @click.stop="next">›</button>

    <div class="dots">
      <button
        v-for="(it, idx) in items"
        :key="idx"
        :class="{ active: idx === current }"
        @click="go(idx)"
      ></button>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from "vue";
import { useRouter } from "vue-router";
const props = defineProps({ items: { type: Array, default: () => [] } });
const current = ref(0);
const timer = ref(null);
const router = useRouter();

function start() {
  stop();
  timer.value = setInterval(() => {
    current.value = (current.value + 1) % props.items.length;
  }, 3000);
}
function stop() {
  if (timer.value) {
    clearInterval(timer.value);
    timer.value = null;
  }
}
function prev() {
  current.value = (current.value - 1 + props.items.length) % props.items.length;
}
function next() {
  current.value = (current.value + 1) % props.items.length;
}
function go(i) {
  current.value = i;
}
function open(item) {
  if (item && item.id)
    router.push({ name: "ProductDetail", params: { id: item.id } });
}

watch(
  () => props.items,
  (v) => {
    current.value = 0;
    if (v && v.length) start();
    else stop();
  },
  { immediate: true }
);

onMounted(() => {
  if (props.items && props.items.length) start();
});
onBeforeUnmount(() => stop());
</script>

<style scoped>
.carousel {
  position: relative;
  overflow: hidden;
  padding: 0;
}
.viewport {
  width: 100%;
  height: 260px;
}
.slides {
  display: flex;
  transition: transform 0.45s ease;
}
.slide {
  min-width: 100%;
  height: 260px;
  position: relative;
  display: flex;
  align-items: flex-end;
  overflow: hidden;
}
.slide img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.img-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(90deg, #f8f8f8, #eee);
  color: var(--muted);
}
.slide-caption {
  position: absolute;
  left: 12px;
  bottom: 12px;
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  padding: 8px 12px;
  border-radius: 8px;
}
.slide-caption .title {
  font-weight: 600;
  color: var(--common);
}
.slide-caption .price {
  color: var(--theme);
  font-weight: 700;
}
.arrow {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  background: rgba(0, 0, 0, 0.4);
  color: #fff;
  border: none;
  padding: 6px 10px;
  border-radius: 6px;
  cursor: pointer;
}
.prev {
  left: 12px;
}
.next {
  right: 12px;
}
.dots {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  bottom: 8px;
  display: flex;
  gap: 6px;
}
.dots button {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  border: none;
  background: rgba(255, 255, 255, 0.6);
  cursor: pointer;
}
.dots button.active {
  background: var(--theme);
}
</style>
