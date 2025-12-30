<template>
  <div>
    <h3>我的收藏</h3>
    <div class="card rect" style="padding: 12px">
      <div v-if="!items.length" class="text-muted">暂无收藏</div>
      <div v-else class="product-grid" style="margin-top: 12px">
        <div v-for="it in items" :key="it.id" class="product-wrap">
          <ProductCard :item="it" />
          <button class="fav-btn" @click.stop="toggleFav(it)">
            <img
              style="
                margin-right: 15px;
                margin-top: 5px;
                padding: 3px;
                border-radius: 5px;
                background-color: rgb(0, 0, 0, 0.15);
              "
              :src="it.favorited ? '/favorite-light.svg' : '/favorite.svg'"
              alt="fav"
            />
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import ProductCard from "../../components/ProductCard.vue";
import { user } from "../../api";
import { showToast } from "../../composables/useToast";

const items = ref([]);

onMounted(() => {
  user
    .favorites()
    .then((body) => {
      const payload = body && body.data;
      let list = [];
      if (Array.isArray(payload)) list = payload;
      else if (payload && Array.isArray(payload.goodsList))
        list = payload.goodsList;
      else if (payload && Array.isArray(payload.data)) list = payload.data;
      items.value = list.map((g) => ({
        id: g.id,
        name: g.name,
        price: Number(g.price) || 0,
        cover:
          g.cover ||
          (g.pictures
            ? Array.isArray(g.pictures)
              ? g.pictures[0]
              : g.pictures.split
              ? g.pictures.split(",")[0]
              : ""
            : ""),
        description: g.description,
        favorited: false,
      }));
      items.value.forEach((it) => {
        user
          .favorite(it.id)
          .then((b) => {
            const v = b && b.data;
            it.favorited = !!v;
          })
          .catch(() => {
            it.favorited = false;
          });
      });
    })
    .catch(() => {
      items.value = [];
    });
});

function toggleFav(item) {
  if (!item || !item.id) return;
  user
    .toggleFavorite(item.id)
    .then((b) => {
      const v = b && b.data;
      item.favorited = !!v;
      showToast(item.favorited ? "已收藏" : "已取消收藏", "success");
    })
    .catch(() => {
      showToast("操作失败", "error");
    });
}
</script>

<style scoped>
.product-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 12px;
  align-items: start;
}
.product-wrap {
  position: relative;
}
.fav-btn {
  position: absolute;
  top: 8px;
  right: 8px;
  border: 0;
  background: transparent;
  padding: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
.fav-btn img {
  width: 22px;
  height: 22px;
}
</style>
