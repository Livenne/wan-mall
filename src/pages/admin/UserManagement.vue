<template>
  <div class="admin-section">
    <div class="section-header">
      <h2>用户管理</h2>
      <div class="header-actions">
        <input
          type="text"
          class="search-input"
          placeholder="搜索用户名或昵称..."
          v-model="searchQuery"
          @input="filterUsers"
        />
        <button class="btn btn-primary" @click="showAddUserForm = true">
          添加用户
        </button>
      </div>
    </div>

    <div class="table-container">
      <table class="admin-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>用户名</th>
            <th>昵称</th>
            <th>邮箱</th>
            <th>级别</th>
            <th>积分</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="user in filteredUserList" :key="user.id">
            <td>{{ user.id }}</td>
            <td>{{ user.username || "N/A" }}</td>
            <td>{{ user.nickname || "N/A" }}</td>
            <td>{{ user.email || "N/A" }}</td>
            <td>
              <span
                :class="[
                  'level',
                  user.level > 999 ? 'level-admin' : 'level-normal',
                ]"
              >
                {{ user.level }}
              </span>
            </td>
            <td>{{ user.score || 0 }}</td>
            <td>
              <button
                class="btn btn-small btn-secondary"
                @click="openEditUser(user)"
              >
                编辑
              </button>
              <button
                class="btn btn-small btn-danger"
                @click="deleteUser(user.id)"
              >
                删除
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="showAddUserForm || showEditUserForm" class="dialog-overlay">
      <div class="dialog">
        <div class="dialog-header">
          <h3>{{ showAddUserForm ? "添加用户" : "编辑用户" }}</h3>
        </div>
        <div class="dialog-body">
          <form
            @submit.prevent="
              showAddUserForm ? submitAddUser() : submitEditUser()
            "
          >
            <div class="form-group">
              <label>用户名:</label>
              <input
                v-model="currentUser.username"
                type="text"
                class="form-control"
                required
              />
            </div>
            <div class="form-group">
              <label>昵称:</label>
              <input
                v-model="currentUser.nickname"
                type="text"
                class="form-control"
              />
            </div>
            <div class="form-group">
              <label>密码:</label>
              <input
                v-model="currentUser.password"
                type="password"
                class="form-control"
                :required="showAddUserForm"
              />
            </div>
            <div class="form-group">
              <label>邮箱:</label>
              <input
                v-model="currentUser.email"
                type="email"
                class="form-control"
              />
            </div>
            <div class="form-group">
              <label>级别:</label>
              <input
                v-model="currentUser.level"
                type="number"
                class="form-control"
              />
            </div>
            <div class="form-group">
              <label>积分:</label>
              <input
                v-model="currentUser.score"
                type="number"
                class="form-control"
              />
            </div>
            <div class="form-group">
              <label>头像:</label>
              <input
                v-model="currentUser.avatar"
                type="text"
                class="form-control"
              />
            </div>
            <div class="dialog-footer">
              <button type="button" class="btn" @click="closeUserForm">
                取消
              </button>
              <button type="submit" class="btn btn-primary">
                {{ showAddUserForm ? "添加" : "更新" }}
              </button>
            </div>
          </form>
        </div>
      </div>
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
import { ref, onMounted } from "vue";
import { admin } from "../../api";
import { showToast } from "../../composables/useToast";

const userList = ref([]);
const filteredUserList = ref([]);
const searchQuery = ref("");

const showAddUserForm = ref(false);
const showEditUserForm = ref(false);
const currentUser = ref({
  id: null,
  username: "",
  nickname: "",
  password: "",
  email: "",
  level: 1,
  score: 0,
  avatar: "",
});

const showConfirmDialog = ref(false);
const confirmTitle = ref("");
const confirmMessage = ref("");
const confirmCallback = ref(null);
const currentId = ref(null);

async function loadUsersList() {
  try {
    const response = await admin.userList();
    userList.value = response.data || [];
    filteredUserList.value = userList.value;
  } catch (error) {
    console.error("获取用户列表失败:", error);
  }
}

function filterUsers() {
  if (!searchQuery.value.trim()) {
    filteredUserList.value = userList.value;
  } else {
    const query = searchQuery.value.toLowerCase();
    filteredUserList.value = userList.value.filter(
      (user) =>
        user.username.toLowerCase().includes(query) ||
        (user.nickname && user.nickname.toLowerCase().includes(query))
    );
  }
}

function deleteUser(id) {
  currentId.value = id;
  confirmTitle.value = "删除用户";
  confirmMessage.value = `确定要删除ID为 ${id} 的用户吗？此操作不可恢复。`;
  confirmCallback.value = async () => {
    try {
      await admin.deleteUser(id);
      showToast("用户删除成功", "success");
      await loadUsersList();
    } catch (error) {
      console.error("删除用户失败:", error);
      showToast("用户删除失败", "error");
    }
  };
  showConfirmDialog.value = true;
}

function openEditUser(user) {
  currentUser.value = {
    id: user.id,
    username: user.username || "",
    nickname: user.nickname || "",
    password: user.password || "",
    email: user.email || "",
    level: user.level || 1,
    score: user.score || 0,
    avatar: user.avatar || "",
  };

  showEditUserForm.value = true;
}

async function submitAddUser() {
  try {
    const userData = {
      level: currentUser.value.level,
      score: currentUser.value.score,
      email: currentUser.value.email,
      avatar: currentUser.value.avatar,
      username: currentUser.value.username,
      nickname: currentUser.value.nickname,
      password: currentUser.value.password,
    };

    await admin.addUser(userData);
    showToast("用户添加成功", "success");

    resetUserForm();
    showAddUserForm.value = false;

    await loadUsersList();
  } catch (error) {
    console.error("添加用户失败:", error);
    showToast("用户添加失败", "error");
  }
}

async function submitEditUser() {
  try {
    const userData = {
      level: currentUser.value.level,
      score: currentUser.value.score,
      email: currentUser.value.email,
      avatar: currentUser.value.avatar,
      username: currentUser.value.username,
      nickname: currentUser.value.nickname,
    };

    if (currentUser.value.password) {
      userData.password = currentUser.value.password;
    }

    await admin.updateUser(currentUser.value.id, userData);
    showToast("用户更新成功", "success");

    resetUserForm();
    showEditUserForm.value = false;

    await loadUsersList();
  } catch (error) {
    console.error("更新用户失败:", error);
    showToast("更新用户失败", "error");
  }
}

function closeUserForm() {
  showAddUserForm.value = false;
  showEditUserForm.value = false;
  resetUserForm();
}

function resetUserForm() {
  currentUser.value = {
    id: null,
    username: "",
    nickname: "",
    password: "",
    email: "",
    level: 1,
    score: 0,
    avatar: "",
  };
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

onMounted(async () => {
  await loadUsersList();
});
</script>

<style scoped>
.admin-section {
  padding: 20px;
  background: var(--bg-card);
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.04);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border);
}

.section-header h2 {
  margin: 0;
  color: var(--theme);
  font-size: 1.3em;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.search-input {
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  font-size: 14px;
  width: 200px;
}

.search-input:focus {
  outline: none;
  border-color: var(--theme);
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
}

.table-container {
  overflow-x: auto;
}

.admin-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 800px;
}

.admin-table th,
.admin-table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid var(--border);
}

.admin-table th {
  background-color: var(--bg-light);
  font-weight: 600;
  color: var(--common);
}

.admin-table tbody tr:hover {
  background-color: var(--bg-light);
}

.level-admin {
  background-color: rgba(240, 100, 40, 0.2);
  color: #d46b08;
  padding: 4px 8px;
  border-radius: 4px;
  font-weight: 600;
}

.level-normal {
  background-color: rgba(66, 153, 225, 0.2);
  color: #2563eb;
  padding: 4px 8px;
  border-radius: 4px;
}

.btn-small {
  padding: 4px 10px;
  margin-right: 6px;
  font-size: 0.85em;
}

.btn-secondary {
  background: #f0f2f5;
  color: #535a6c;
  border: 1px solid #d9dce3;
}

.btn-danger {
  background: #ffe6e6;
  color: #e74c3c;
  border: 1px solid #f5c6c6;
}

.btn-secondary:hover {
  background: #e4e7eb;
}

.btn-danger:hover {
  background: #f8d0d0;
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
  width: 500px;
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

.form-group {
  margin-bottom: 15px;
  display: flex;
  align-items: center;
}

.form-group label {
  display: inline-block;
  width: 100px;
  margin-bottom: 0;
  font-weight: normal;
  color: var(--common);
}

.form-control {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  font-size: 14px;
  background-color: #fff;
}

.form-control:focus {
  outline: none;
  border-color: var(--theme);
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
}
</style>
