<template>
  <div class="page-container">
    <div style="display: flex; gap: 16px; align-items: flex-start">
      <aside style="width: 240px">
        <div
          class="card rect profile-nav"
          style="padding: 12px; display: flex; flex-direction: column; gap: 8px"
        >
          <a
            v-for="item in navItems"
            :key="item.path"
            @click.prevent="go(item.path)"
            :class="['nav-item', { active: isActive(item.path) }]"
          >
            <span>{{ item.label }}</span>
          </a>
          <a @click.prevent="doLogout" class="nav-item logout">登出</a>
        </div>
      </aside>
      <section style="flex: 1">
        <router-view />
      </section>
    </div>

    <div v-if="showConfirmDialog" class="dialog-overlay">
      <div class="dialog">
        <div class="dialog-header">
          <h3>{{ confirmTitle }}</h3>
        </div>
        <div class="dialog-body">
          <p>{{ confirmMessage }}</p>
        </div>
        <div class="dialog-footer">
          <button class="btn" @click="cancelAction">取消</button>
          <button class="btn btn-danger" @click="confirmAction">确定</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter, useRoute } from "vue-router";
import { useAuth } from "../composables/useAuth";
import { ref } from "vue";

const router = useRouter();
const route = useRoute();
const { logout } = useAuth();

const showConfirmDialog = ref(false);
const confirmTitle = ref("");
const confirmMessage = ref("");
const confirmCallback = ref(null);

const navItems = [
  { path: "/profile/cart", label: "我的购物车" },
  { path: "/profile/favorites", label: "我的收藏" },
  { path: "/profile/addresses", label: "地址薄" },
  { path: "/profile/edit", label: "个人信息" },
  { path: "/profile/orders", label: "我的订单" },
];

function go(p) {
  router.push(p);
}
function isActive(p) {
  return route.path.startsWith(p);
}

function doLogout() {
  confirmTitle.value = "确认登出";
  confirmMessage.value = "确定要退出登录吗？";
  confirmCallback.value = () => {
    logout();
    router.push("/");
  };
  showConfirmDialog.value = true;
}

function confirmAction() {
  if (confirmCallback.value) {
    confirmCallback.value();
  }
  showConfirmDialog.value = false;
}

function cancelAction() {
  showConfirmDialog.value = false;
}

defineOptions({ name: "Profile" });
</script>

<style scoped>
.profile-nav .nav-item {
  display: block;
  padding: 10px 12px;
  border-radius: 8px;
  color: var(--common);
  text-decoration: none;
  margin-bottom: 6px;
}
.profile-nav .nav-item:hover {
  background: #f5f5f5;
}
.profile-nav .nav-item.active {
  background: linear-gradient(
    90deg,
    rgba(24, 144, 255, 0.06),
    rgba(24, 144, 255, 0.02)
  );
  color: var(--theme);
  font-weight: 700;
}
.profile-nav .nav-item.logout {
  color: var(--danger);
  margin-top: 8px;
}

.dialog-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.dialog {
  background: white;
  border-radius: 12px;
  width: 420px;
  max-width: 90%;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
  overflow: hidden;
}

.dialog-header {
  padding: 20px;
  border-bottom: 1px solid var(--border);
  background: var(--bg-light);
}

.dialog-header h3 {
  margin: 0;
  color: var(--theme);
  font-size: 1.2em;
}

.dialog-body {
  padding: 20px;
  color: var(--common);
}

.dialog-body p {
  margin: 0;
  line-height: 1.6;
}

.dialog-footer {
  padding: 16px 20px;
  border-top: 1px solid var(--border);
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>
