<template>
  <main class="page-container">
    <Carousel :items="carouselItems" />

    <section class="grid-row" style="margin-top: 16px">
      <div style="flex: 1">
        <div class="card rect top-card" style="padding: 12px">
          <div class="top-grid">
            <aside class="cat-col">
              <h4>分类</h4>
              <ul class="cat-list">
                <li
                  v-for="c in categories"
                  :key="c"
                  class="cat-item"
                  @click="onCategory(c)"
                >
                  {{ c }}
                </li>
              </ul>
            </aside>

            <div class="hot-col">
              <h4>热门关键词</h4>
              <div class="hot-list">
                <button
                  v-for="k in hotKeywords"
                  :key="k"
                  class="hot-badge"
                  @click="onKeyword(k.substring(2))"
                >
                  {{ k }}
                </button>
              </div>
            </div>

            <aside class="profile-col">
              <div class="profile-card card rect">
                <div class="profile-info">
                  <div class="avatar-wrap">
                    <img
                      :src="profile.avatar || '/avatar.svg'"
                      class="avatar"
                    />
                    <div class="nick">{{ profile.nickname || "未登录" }}</div>
                  </div>
                  <div class="stats">
                    <div>
                      <strong>{{ profile.cartCount || 0 }}</strong> 购物车
                    </div>
                    <div>
                      <strong>{{ stats.pending || 0 }}</strong> 待付款
                    </div>
                    <div>
                      <strong>{{ profile.score || 0 }}</strong> 积分
                    </div>
                  </div>
                  <div class="shortcuts">
                    <router-link
                      to="/profile/orders"
                      class="shortcut"
                      @click="go('/profile')"
                    >
                      <img src="/order.svg" alt="order" />
                      <div>订单</div>
                    </router-link>
                    <router-link
                      to="/profile/favorites"
                      class="shortcut"
                      @click="go('/profile/favorites')"
                    >
                      <img src="/star.svg" alt="fav" />
                      <div>收藏</div>
                    </router-link>
                    <router-link
                      to="/profile/addresses"
                      class="shortcut"
                      @click="go('/profile/addresses')"
                    >
                      <img src="/addr.svg" alt="addr" />
                      <div>地址</div>
                    </router-link>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>

        <div style="margin-top: 16px">
          <h3>猜你喜欢</h3>
          <div class="product-grid" style="margin-top: 12px">
            <ProductCard v-for="it in items" :key="it.id" :item="it" />
          </div>
        </div>
      </div>
    </section>
  </main>
</template>

<script setup>
import Carousel from "../components/Carousel.vue";
import ProductCard from "../components/ProductCard.vue";
import { goods, user } from "../api";
import { ref, reactive, onMounted, computed } from "vue";
import { useRouter } from "vue-router";

const items = ref([]);
const stats = reactive({ cartCount: 0, pending: 0, points: 0 });
const profile = ref({});
const router = useRouter();

const rawCats = [
  "衣装",
  "电脑",
  "家具",
  "运动",
  "美妆",
  "食品",
  "玩具",
  "书籍",
  "配件",
  "数码",
  "家电",
  "手机",
];
const categories = Array.from(new Set(rawCats));

function onCategory(c) {
  router.push({ path: "/search", query: { kw: c } });
}

function onKeyword(k) {
  router.push({ path: "/search", query: { kw: k } });
}

const hotKeywords = Array.from({ length: 12 }).map((_, i) => {
  const seeds = [
    "热卖",
    "爆款",
    "推荐",
    "限时",
    "新品",
    "优惠",
    "折扣",
    "热销",
    "精选",
    "畅销",
  ];
  const names = [
    "手机",
    "耳机",
    "包包",
    "运动",
    "家居",
    "美妆",
    "数码",
    "电脑",
    "旅行",
    "健康",
    "服饰",
    "玩具",
  ];
  return (
    seeds[Math.floor(Math.random() * seeds.length)] +
    names[Math.floor(Math.random() * names.length)]
  );
});
const carouselItems = computed(() => {
  if (!items.value || !items.value.length) return [];
  const list = [...items.value];
  return list.slice(0, 5);
});

onMounted(() => {
  goods
    .recommend()
    .then((r) => {
      const payload = r && r.data;
      let list = [];
      if (Array.isArray(payload)) list = payload;
      else if (payload && Array.isArray(payload.goodsList))
        list = payload.goodsList;
      else if (payload && Array.isArray(payload.data)) list = payload.data;
      else list = [];
      items.value = list.filter(Boolean);
    })
    .catch(() => {
      items.value = Array.from({ length: 8 }).map((_, i) => ({
        id: i + 1,
        name: `示例商品 ${i + 1}`,
        price: (i + 1) * 10,
      }));
    });

  user
    .profile()
    .then((b) => {
      profile.value = (b && b.data) || {};
      stats.points = profile.value.score || 0;
    })
    .catch(() => {});

  try {
    if (raw) stats.cartCount = JSON.parse(raw).length || 0;
  } catch (e) {}
});
</script>

<style scoped>
h3 {
  margin: 0 0 8px 0;
}
.product-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 12px;
  align-items: start;
}

.top-card .top-grid {
  display: grid;
  grid-template-columns: 220px 1fr 240px;
  gap: 12px;
  align-items: start;
}
.cat-col h4,
.hot-col h4 {
  margin: 0 0 8px 0;
}
.cat-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 3px;
  white-space: nowrap;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.cat-item {
  padding: 8px 10px;
  border-radius: 8px;
  cursor: pointer;
  color: var(--common);
}
.cat-item:hover {
  background: #f5f7fa;
  color: var(--theme);
  transform: translateY(-2px);
}
.hot-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.hot-badge {
  background: #fff2f0;
  border: 1px solid #ffecec;
  padding: 6px 10px;
  border-radius: 20px;
  cursor: pointer;
}
.hot-badge:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.06);
}
.profile-card {
  display: flex;
  gap: 12px;
  align-items: center;
  padding: 12px;
}
.avatar {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  object-fit: cover;
  border: 2px solid #fff;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.06);
}
.profile-info {
  display: flex;
  flex-direction: column;
  width: 100%;
  gap: 12px;
}
.avatar-wrap {
  display: flex;
}
.nick {
  font-weight: 700;
  margin: auto 6px;
}
.stats {
  display: flex;
  justify-content: space-between;
  gap: 6px;
  color: #333;
  margin-bottom: 8px;
  div {
    display: flex;
    flex-direction: column;
    align-items: center;
  }
}
.shortcuts {
  display: flex;
  justify-content: space-between;
  gap: 8px;
}
.shortcut {
  display: flex;
  flex-direction: column;
  align-items: center;
  border: 0;
  background: transparent;
  cursor: pointer;
  padding: 8px;
  color: #333;
  text-decoration: none;
  white-space: nowrap;
  border-radius: 8px;
}
.shortcut img {
  width: 22px;
  height: 22px;
  margin-bottom: 6px;
}
.shortcut:hover {
  background: linear-gradient(
    90deg,
    rgba(24, 144, 255, 0.06),
    rgba(24, 144, 255, 0.02)
  );
  transform: translateY(-3px);
}
</style>
