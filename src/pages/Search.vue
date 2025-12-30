<template>
  <div class="page-container">
    <div
      style="display: flex; justify-content: space-between; align-items: center"
    >
      <h3>搜索结果：{{ q }}</h3>
      <div class="text-muted">筛选：综合 销量 价格 发货地（界面示例）</div>
    </div>

    <div style="margin-top: 12px; display: flex; gap: 12px; flex-wrap: wrap">
      <ProductCard v-for="it in items" :key="it.id" :item="it" />
    </div>
  </div>
</template>

<script setup>
import ProductCard from "../components/ProductCard.vue";
import { goods } from "../api";
import { ref, onMounted } from "vue";
import { useRoute } from "vue-router";

const items = ref([]);
const q = ref("");
const route = useRoute();

onMounted(() => {
  q.value = route.query.kw || route.query.q || "";
  if (!q.value) {
    items.value = [];
    return;
  }
  goods
    .search(q.value)
    .then((body) => {
      items.value = body.data || body;
    })
    .catch(() => {
      items.value = Array.from({ length: 6 }).map((_, i) => ({
        id: i + 1,
        name: `${q.value || "示例"} 商品 ${i + 1}`,
        price: (i + 1) * 20,
      }));
    });
});
</script>
