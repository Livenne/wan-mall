<template>
  <div>
    <header ref="el" :class="['header', 'card', { fixed: isFixed }]">
      <div class="page-container header-inner">
        <div class="logo-container" @click="goHome">
          <img src="/logo.jpg" alt="WAN Mall Logo" class="logo-img" />
          <span class="logo-text">WAN Mall</span>
        </div>
        <SearchBar class="search-inline" />
        <nav class="nav-actions">
          <template v-if="isLoggedIn">
            <router-link to="/profile" class="profile-link"
              >个人中心</router-link
            >
            <router-link v-if="isAdmin" to="/admin" class="admin-link"
              >后台管理</router-link
            >
          </template>
          <template v-else>
            <button class="btn btn-primary" @click="goLogin">登录</button>
          </template>
        </nav>
      </div>
    </header>
    <div v-show="isFixed" :style="{ height: placeholderHeight + 'px' }"></div>
  </div>
</template>

<script setup>
import SearchBar from "./SearchBar.vue";
import { useRouter, useRoute } from "vue-router";
import { useAuth } from "../composables/useAuth";
import { ref, onMounted, onBeforeUnmount, computed } from "vue";

const router = useRouter();
const route = useRoute();
const { isLoggedIn, getUserProfile } = useAuth();

const el = ref(null);
const isFixed = ref(false);
const placeholderHeight = ref(0);
const userProfile = ref({});
let threshold = 0;

const isAdmin = computed(() => {
  return (
    userProfile.value &&
    userProfile.value.level &&
    userProfile.value.level > 999
  );
});

async function loadUserProfile() {
  try {
    const profile = await getUserProfile();
    userProfile.value = profile || {};
  } catch (error) {
    console.error("获取用户信息失败:", error);
  }
}

function goHome() {
  router.push("/");
}
function goLogin() {
  const redirect = route.fullPath || "/";
  router.push({ path: "/login", query: { redirect } });
}

function onScroll() {
  if (!el.value) return;
  const scrollY = window.scrollY || window.pageYOffset;
  if (scrollY > threshold) {
    if (!isFixed.value) {
      placeholderHeight.value = el.value.getBoundingClientRect().height;
      isFixed.value = true;
    }
  } else {
    if (isFixed.value) isFixed.value = false;
  }
}

onMounted(() => {
  if (el.value) {
    const rect = el.value.getBoundingClientRect();
    threshold = rect.bottom + window.scrollY;
  }
  window.addEventListener("scroll", onScroll, { passive: true });

  if (isLoggedIn.value) {
    loadUserProfile();
  }
});

onBeforeUnmount(() => {
  window.removeEventListener("scroll", onScroll);
});
</script>

<style scoped>
.header {
  padding: 12px 0;
  z-index: 1000;
  background: var(--bg);
  border-bottom: 1px solid rgba(0, 0, 0, 0.12);
}
.header.fixed {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
}
.header-inner {
  display: flex;
  align-items: center;
  gap: 16px;
}
.logo-container {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 700;
  color: var(--theme);
  cursor: pointer;
}
.logo-img {
  height: 32px;
  width: auto;
}
.logo-text {
  font-size: 1.2em;
  font-weight: bold;
}
.nav-actions {
  margin-left: auto;
  display: flex;
  gap: 12px;
  color: var(--common);
}
.profile-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border-radius: 10px;
  background: linear-gradient(
    90deg,
    rgba(24, 144, 255, 0.06),
    rgba(24, 144, 255, 0.02)
  );
  text-decoration: none;
  border: 1px solid rgba(24, 144, 255, 0.12);
  color: var(--theme);
  font-weight: 600;
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.02) inset;
}
.profile-link .icon {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: linear-gradient(
    180deg,
    rgba(24, 144, 255, 0.14),
    rgba(24, 144, 255, 0.06)
  );
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--theme);
  font-size: 14px;
}
.profile-link:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 20px rgba(24, 144, 255, 0.06);
}

.admin-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border-radius: 10px;
  background: linear-gradient(
    90deg,
    rgba(240, 100, 40, 0.08),
    rgba(240, 100, 40, 0.04)
  );
  text-decoration: none;
  border: 1px solid rgba(240, 100, 40, 0.12);
  color: #d46b08;
  font-weight: 600;
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.02) inset;
}
.admin-link:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 20px rgba(240, 100, 40, 0.08);
}

.nav-actions .btn {
  padding: 6px 10px;
  border-radius: 8px;
}
.search-inline {
  flex: 1;
  max-width: 520px;
}
</style>
