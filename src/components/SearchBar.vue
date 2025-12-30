<template>
  <div class="search-bar card">
    <input
      v-model="q"
      @keyup.enter="doSearch"
      placeholder="搜索商品、品牌、类别"
    />
    <button class="btn btn-primary" @click="doSearch">搜索</button>
  </div>
</template>

<script setup>
import { ref, watch } from "vue";
import { useRouter } from "vue-router";
const props = defineProps({ value: { type: String, default: "" } });
const q = ref(props.value);
const router = useRouter();

function doSearch() {
  router.push({ name: "Search", query: { q: q.value } });
}

watch(
  () => props.value,
  (v) => {
    q.value = v;
  }
);
</script>

<style scoped>
.search-bar {
  display: flex;
  gap: 8px;
  padding: 8px;
  border-radius: 12px;
  align-items: center;
}
.search-bar input {
  flex: 1;
  padding: 8px;
  border-radius: 8px;
  border: 1px solid #eee;
}
</style>
