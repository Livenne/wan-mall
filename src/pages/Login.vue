<template>
  <div class="page-container">
    <div
      class="card rect"
      style="max-width: 420px; margin: 40px auto; padding: 20px"
    >
      <h2>登录</h2>
      <div
        style="
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-top: 12px;
        "
      >
        <input v-model="form.username" placeholder="用户名" />
        <input v-model="form.password" type="password" placeholder="密码" />
        <div style="display: flex; gap: 8px; align-items: center">
          <button class="btn btn-primary" @click="submit">登录</button>
          <button class="btn-ghost" @click.prevent="goRegister">去注册</button>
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
const form = reactive({ username: "", password: "" });

function goRegister() {
  const redirect = route.query.redirect || "/";
  router.push({ path: "/register", query: { redirect } });
}

function submit() {
  auth
    .login(form)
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
        showToast("登录成功但未返回 token", "error");
      }
    })
    .catch((err) => {
      const msg = err?.message || "登录失败";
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
