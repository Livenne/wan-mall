<template>
  <div class="page-container">
    <div
      class="card rect"
      style="max-width: 520px; margin: 40px auto; padding: 20px"
    >
      <h2>注册</h2>
      <div
        style="
          display: flex;
          flex-direction: column;
          gap: 10px;
          margin-top: 12px;
        "
      >
        <input v-model="form.email" placeholder="邮箱" />
        <input v-model="form.username" placeholder="用户名" />
        <input v-model="form.nickname" placeholder="昵称" />
        <input v-model="form.password" type="password" placeholder="密码" />
        <input
          v-model="form.confirmPassword"
          type="password"
          placeholder="确认密码"
        />
        <div style="display: flex; gap: 8px; align-items: center">
          <button class="btn btn-primary" @click="submit">注册</button>
          <button class="btn-ghost" @click.prevent="goLogin">去登录</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive } from "vue";
import { useRouter, useRoute } from "vue-router";
import { auth } from "../api";
import { useAuth } from "../composables/useAuth";
import { showToast } from "../composables/useToast";

const router = useRouter();
const route = useRoute();
const { loginWithToken } = useAuth();
const form = reactive({
  email: "",
  username: "",
  nickname: "",
  password: "",
  confirmPassword: "",
});

function goLogin() {
  const redirect = route.query.redirect || "/";
  router.push({ path: "/login", query: { redirect } });
}

function submit() {
  if (form.password !== form.confirmPassword) {
    showToast("密码不一致", "error");
    return;
  }
  auth
    .register(form)
    .then((body) => {
      const payload = body.data;
      let t = null;
      if (payload && typeof payload === "object") t = payload.token || null;
      else t = payload;
      if (t) {
        loginWithToken(t);
        const redirect = route.query.redirect || "/";
        router.push(redirect);
      } else {
        showToast("注册成功但未返回 token", "error");
      }
    })
    .catch((err) => {
      const msg = err?.message || "注册失败";
      showToast(msg, "error");
    });
}
</script>

<style scoped>
input {
  padding: 10px;
  border-radius: 8px;
  border: 1px solid #eee;
}
.btn-ghost {
  padding: 8px 12px;
  border-radius: 8px;
  border: 1px solid rgba(0, 0, 0, 0.06);
  background: transparent;
  color: var(--theme);
  font-weight: 600;
}
.btn-ghost:hover {
  background: rgba(24, 144, 255, 0.03);
}
</style>
