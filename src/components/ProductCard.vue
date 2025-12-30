<template>
  <div class="product-card card rect">
    <div class="cover" @click="open">
      <img v-if="item.cover" :src="item.cover" alt="cover" class="cover-img" />
      <div v-else class="img-placeholder">图片</div>
    </div>
    <div class="meta">
      <div class="name">{{ item.name }}</div>
      <div class="price">¥{{ item.price }}</div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from "vue-router";
const props = defineProps({ item: { type: Object, required: true } });
const router = useRouter();
function open() {
  router.push({ name: "ProductDetail", params: { id: props.item.id } });
}
</script>

<style scoped>
.product-card {
  width: 200px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.img-placeholder {
  height: 140px;
  border-radius: 8px;
  background: #f3f3f3;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--muted);
}
.cover-img {
  width: 100%;
  height: 140px;
  object-fit: cover;
  border-radius: 8px;
}
.name {
  font-size: 14px;
  color: var(--common);
  height: 36px;
  overflow: hidden;
}
.price {
  color: var(--theme);
  font-weight: 700;
}
</style>
