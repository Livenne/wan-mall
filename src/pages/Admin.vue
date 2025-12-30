<template>
  <div class="admin-page">
    <div v-if="!isAdmin" class="permission-denied">
      <h2>权限不足</h2>
      <p>您没有权限访问管理后台。只有管理员账户才能访问此页面。</p>
      <button class="btn btn-primary" @click="goHome">返回首页</button>
    </div>

    <div v-else class="admin-container">
      <div class="page-container">
        <h1>管理后台</h1>

        <div class="admin-layout">
          <div class="sidebar">
            <ul style="display: flex; flex-direction: column; gap: 8px">
              <li
                :class="{ active: isActive('/admin/goods') }"
                @click="go('/admin/goods')"
              >
                <div class="nav-item">
                  <span class="title">商品管理</span>
                </div>
              </li>
              <li
                :class="{ active: isActive('/admin/users') }"
                @click="go('/admin/users')"
              >
                <div class="nav-item">
                  <span class="title">用户管理</span>
                </div>
              </li>
            </ul>
          </div>

          <div class="main-content">
            <router-view />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import { useAuth } from "../composables/useAuth";

const router = useRouter();
const route = useRoute();
const { getUserProfile } = useAuth();

const isAdmin = ref(false);

async function checkPermission() {
  try {
    const profile = await getUserProfile();
    if (profile && profile.level && profile.level > 999) {
      isAdmin.value = true;
    } else {
      isAdmin.value = false;
      router.push("/");
    }
  } catch (error) {
    console.error("检查权限失败:", error);
    isAdmin.value = false;
    router.push("/");
  }
}

function go(path) {
  router.push(path);
}

function isActive(path) {
  return route.path.startsWith(path);
}

function goHome() {
  router.push("/");
}

onMounted(async () => {
  await checkPermission();

  if (isAdmin.value && route.path === "/admin") {
    router.push("/admin/goods");
  }
});
</script>

<style scoped>
.admin-page {
  padding: 20px 0;
  min-height: calc(100vh - 120px);
}

.permission-denied {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 70vh;
  text-align: center;
}

.permission-denied h2 {
  color: #e74c3c;
  margin-bottom: 16px;
}

.permission-denied p {
  margin-bottom: 24px;
  color: var(--common);
  font-size: 1.1em;
}

.admin-container {
  background: var(--bg);
}

.admin-layout {
  display: flex;
  gap: 20px;
  margin-top: 20px;
  min-height: 600px;
}

.sidebar {
  width: 220px;
  background: var(--bg-card);
  border-radius: 12px;
  padding: 12px;
  gap: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.04);
  height: fit-content;
}

.sidebar ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.sidebar li {
  padding: 0;
  cursor: pointer;
  transition: all 0.3s ease;
}

.sidebar li:hover {
  background: var(--bg-light);
}

.sidebar li.active {
  background: linear-gradient(
    90deg,
    rgba(24, 144, 255, 0.06),
    rgba(24, 144, 255, 0.02)
  );
  font-weight: bold;
  border-radius: 8px;
}

.sidebar .nav-item {
  display: block;
  padding: 10px 12px;
  color: var(--common);
  text-decoration: none;
  border-radius: 8px;
}

.sidebar .nav-item:hover {
  background: var(--bg-light);
  color: var(--theme);
}

.sidebar .nav-item.active {
  background: linear-gradient(
    90deg,
    rgba(24, 144, 255, 0.06),
    rgba(24, 144, 255, 0.02)
  );
  color: var(--theme);
  font-weight: 700;
}

.sidebar .nav-item .title {
  flex: 1;
}

.main-content {
  flex: 1;
  background: var(--bg-card);
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.04);
}
</style>
