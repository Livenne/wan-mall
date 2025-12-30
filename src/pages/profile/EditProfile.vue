<template>
  <div>
    <h3>修改资料</h3>

    <div
      class="card rect"
      style="padding: 12px; max-width: 520px; margin-bottom: 16px"
    >
      <h4>修改头像</h4>
      <div class="form-row">
        <label class="field">
          <div class="label">头像URL</div>
          <input
            class="finput"
            v-model="avatarUrl"
            placeholder="输入头像图片URL"
          />
        </label>
        <button
          class="btn btn-primary"
          @click="updateAvatar"
          :disabled="updatingAvatar"
        >
          修改头像
        </button>
      </div>
    </div>

    <div
      class="card rect"
      style="padding: 12px; max-width: 520px; margin-bottom: 16px"
    >
      <h4>修改昵称</h4>
      <div class="form-row">
        <label class="field">
          <div class="label">新昵称</div>
          <input
            class="finput"
            v-model="newNickname"
            placeholder="输入新昵称"
          />
        </label>
        <button
          class="btn btn-primary"
          @click="updateNickname"
          :disabled="updatingNickname"
        >
          修改昵称
        </button>
      </div>
    </div>

    <div class="card rect" style="padding: 12px; max-width: 520px">
      <h4>修改密码</h4>
      <div class="form-col">
        <label class="field">
          <div class="label">旧密码</div>
          <input
            type="password"
            class="finput"
            v-model="oldPassword"
            placeholder="输入当前密码"
          />
        </label>
        <label class="field">
          <div class="label">新密码</div>
          <input
            type="password"
            class="finput"
            v-model="newPassword"
            placeholder="输入新密码"
          />
        </label>
        <div style="display: flex; justify-content: flex-end; margin-top: 8px">
          <button
            class="btn btn-primary"
            @click="updatePassword"
            :disabled="updatingPassword"
          >
            修改密码
          </button>
        </div>
      </div>
    </div>
  </div>

  <div v-if="confirmOpen" class="modal-backdrop">
    <div class="modal-card card rect">
      <h4>请确认保存</h4>
      <div style="margin-top: 8px">
        确认后将提交修改。请等待
        <strong>{{ confirmTimer }}</strong> 秒后点击确认。
      </div>
      <div
        style="
          display: flex;
          gap: 8px;
          justify-content: flex-end;
          margin-top: 12px;
        "
      >
        <button class="btn" @click="confirmOpen = false">取消</button>
        <button
          class="btn btn-primary"
          :disabled="confirmTimer > 0"
          @click="confirmSave"
        >
          确认
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { user } from "../../api";
import { showToast } from "../../composables/useToast";

const avatarUrl = ref("");
const updatingAvatar = ref(false);

const newNickname = ref("");
const updatingNickname = ref(false);

const oldPassword = ref("");
const newPassword = ref("");
const updatingPassword = ref(false);

const saving = ref(false);
const confirmOpen = ref(false);
const confirmTimer = ref(3);

function updateAvatar() {
  if (!avatarUrl.value.trim()) {
    showToast("请输入头像URL", "error");
    return;
  }

  updatingAvatar.value = true;

  try {
    new URL(avatarUrl.value.trim());
  } catch (e) {
    showToast("请输入有效的图片URL", "error");
    updatingAvatar.value = false;
    return;
  }

  user
    .updateAvatar({ url: avatarUrl.value.trim() })
    .then(() => {
      showToast("头像已更新", "success");
      avatarUrl.value = "";
    })
    .catch((err) => {
      const msg = err?.message || err?.msg || "更新头像失败";
      showToast(msg, "error");
    })
    .finally(() => {
      updatingAvatar.value = false;
    });
}

function updateNickname() {
  if (!newNickname.value.trim()) {
    showToast("请输入新昵称", "error");
    return;
  }

  updatingNickname.value = true;

  user
    .updateNickname({ nickname: newNickname.value.trim() })
    .then(() => {
      showToast("昵称已更新", "success");
      newNickname.value = "";
    })
    .catch((err) => {
      const msg = err?.message || err?.msg || "更新昵称失败";
      showToast(msg, "error");
    })
    .finally(() => {
      updatingNickname.value = false;
    });
}

function updatePassword() {
  if (!oldPassword.value.trim()) {
    showToast("请输入旧密码", "error");
    return;
  }

  if (!newPassword.value.trim()) {
    showToast("请输入新密码", "error");
    return;
  }

  if (newPassword.value.length < 6) {
    showToast("新密码长度不能少于6位", "error");
    return;
  }

  updatingPassword.value = true;

  user
    .updatePassword({
      oldPassword: oldPassword.value,
      newPassword: newPassword.value,
    })
    .then(() => {
      showToast("密码已更新", "success");
      oldPassword.value = "";
      newPassword.value = "";
    })
    .catch((err) => {
      const msg = err?.message || err?.msg || "更新密码失败";
      showToast(msg, "error");
    })
    .finally(() => {
      updatingPassword.value = false;
    });
}

function onSave() {
  confirmOpen.value = true;
  confirmTimer.value = 3;
  const t = setInterval(() => {
    confirmTimer.value -= 1;
    if (confirmTimer.value <= 0) clearInterval(t);
  }, 1000);
}

function confirmSave() {
  if (confirmTimer.value > 0) return;
  if (saving.value) return;
  saving.value = true;
  const payload = {
    nickname: newNickname.value,
    oldPassword: oldPassword.value,
    newPassword: newPassword.value,
  };
  user
    .updateProfile(payload)
    .then(() => {
      showToast("资料已更新", "success");
      confirmOpen.value = false;
    })
    .catch((err) => {
      const msg = err?.message || err?.msg || "更新失败";
      showToast(msg, "error");
    })
    .finally(() => {
      saving.value = false;
    });
}

defineOptions({ name: "EditProfile" });
</script>

<style scoped>
.form-col {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.form-row {
  display: flex;
  gap: 12px;
  align-items: flex-end;
}
.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1;
}
.label {
  color: #666;
  font-size: 13px;
}
.finput {
  padding: 12px 14px;
  border: 1px solid #ecf0f3;
  border-radius: 10px;
  outline: none;
  background: #fff;
  box-shadow: 0 1px 0 rgba(0, 0, 0, 0.02);
  transition: box-shadow 0.18s, border-color 0.12s, transform 0.08s;
  font-size: 14px;
}
.finput::placeholder {
  color: #bfc8d4;
}
.finput:focus {
  box-shadow: 0 10px 30px rgba(24, 144, 255, 0.08);
  border-color: var(--theme);
  transform: translateY(-1px);
}
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.36);
  display: flex;
  align-items: center;
  justify-content: center;
}
.modal-card {
  width: 420px;
  padding: 16px;
}
</style>
