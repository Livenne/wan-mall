<template>
  <div>
    <h3>
      地址簿 <small class="muted">（共 {{ addrs.length }} 个）</small>
    </h3>
    <div
      style="margin: 12px 0 16px; display: flex; gap: 8px; align-items: center"
    >
      <button class="btn btn-primary" @click="openAdd">添加地址</button>
    </div>

    <div class="addr-list">
      <div
        v-for="a in orderedAddrs"
        :key="a.id"
        class="addr-item card rect"
        :class="{ active: a.id === defAddr }"
      >
        <div class="left-col">
          <input
            type="radio"
            name="defAddr"
            :checked="a.id === defAddr"
            @change="setDefault(a.id)"
          />
        </div>
        <div class="body-col">
          <div class="addr-main">
            <div class="addr-line">
              <span class="addr-text">{{ a.addr }}</span>
              <span v-if="a.id === defAddr" class="badge">当前使用</span>
            </div>
            <div class="addr-sub">{{ a.name }} &nbsp; {{ a.phoneNumber }}</div>
          </div>
        </div>
        <div class="actions-col">
          <button class="btn btn-link" @click="openEdit(a)">修改</button>
          <button class="btn btn-link" @click="remove(a)">删除</button>
        </div>
      </div>
    </div>

    <div v-if="showForm" class="modal-backdrop">
      <div class="modal-card card rect">
        <h4>{{ formMode === "add" ? "添加地址" : "修改地址" }}</h4>
        <div class="form-col">
          <label class="field">
            <div class="label">地址</div>
            <input
              class="finput"
              v-model="form.addr"
              placeholder="城市 / 详细地址"
            />
          </label>
          <label class="field">
            <div class="label">收件人</div>
            <input
              class="finput"
              v-model="form.name"
              placeholder="收件人姓名"
            />
          </label>
          <label class="field">
            <div class="label">手机号</div>
            <input
              class="finput"
              v-model="form.phoneNumber"
              placeholder="手机号"
            />
          </label>
          <div class="form-actions">
            <button class="btn" @click="closeForm">取消</button>
            <button class="btn btn-primary" @click="submitForm">确定</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from "vue";
import { user } from "../../api";
import { showToast } from "../../composables/useToast";

const addrs = ref([]);
const defAddr = ref(null);
const showForm = ref(false);
const formMode = ref("add");
const form = ref({ id: null, addr: "", name: "", phoneNumber: "" });

onMounted(() => {
  load();
  user
    .profile()
    .then((b) => {
      const d = b && b.data;
      if (d && d.addr) defAddr.value = d.addr;
    })
    .catch(() => {});
});

function load() {
  user
    .addrs()
    .then((b) => {
      const payload = b && b.data;
      let list = [];
      if (Array.isArray(payload)) list = payload;
      else if (payload && Array.isArray(payload.userAddrList))
        list = payload.userAddrList;
      else if (payload && Array.isArray(payload.data)) list = payload.data;
      addrs.value = list.map((u) => ({
        id: u.id,
        addr: u.addr,
        name: u.name,
        phoneNumber: u.phoneNumber,
      }));
    })
    .catch(() => {
      addrs.value = [];
    });
}

const orderedAddrs = computed(() => {
  const def = defAddr.value;
  if (!def) return addrs.value;
  const others = addrs.value.filter((a) => a.id !== def);
  const first = addrs.value.find((a) => a.id === def);
  return first ? [first, ...others] : addrs.value;
});

function openAdd() {
  formMode.value = "add";
  form.value = { id: null, addr: "", name: "", phoneNumber: "" };
  showForm.value = true;
}
function openEdit(a) {
  formMode.value = "edit";
  form.value = {
    id: a.id,
    addr: a.addr,
    name: a.name,
    phoneNumber: a.phoneNumber,
  };
  showForm.value = true;
}
function closeForm() {
  showForm.value = false;
}

function submitForm() {
  const payload = {
    addr: form.value.addr,
    name: form.value.name,
    phoneNumber: Number(form.value.phoneNumber),
  };
  if (formMode.value === "add") {
    user
      .addAddr(payload)
      .then(() => {
        showToast("地址已添加", "success");
        showForm.value = false;
        load();
      })
      .catch(() => {
        showToast("添加失败", "error");
      });
  } else {
    user
      .updateAddr(form.value.id, payload)
      .then(() => {
        showToast("地址已更新", "success");
        showForm.value = false;
        load();
      })
      .catch(() => {
        showToast("更新失败", "error");
      });
  }
}

function remove(a) {
  if (!a || !a.id) return;
  user
    .removeAddr(a.id)
    .then(() => {
      showToast("已删除", "success");
      load();
    })
    .catch(() => {
      showToast("删除失败", "error");
    });
}

function setDefault(id) {
  if (!id) return;
  user
    .setDefaultAddr(id)
    .then(() => {
      defAddr.value = id;
      showToast("已设为默认地址", "success");
    })
    .catch(() => {
      showToast("设置失败", "error");
    });
}
</script>

<style scoped>
.addr-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.addr-item {
  display: flex;
  gap: 12px;
  align-items: center;
  padding: 12px;
}
.left-col {
  width: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.body-col {
  flex: 1;
}
.addr-main {
  display: flex;
  flex-direction: column;
}
.addr-line {
  display: flex;
  gap: 8px;
  align-items: center;
}
.addr-text {
  font-weight: 600;
}
.badge {
  background: var(--theme);
  color: #fff;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
}
.addr-sub {
  color: #777;
  margin-top: 6px;
}
.actions-col {
  display: flex;
  gap: 6px;
}
.addr-item.active {
  background: linear-gradient(90deg, #fffaf0, #fff);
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
.form-col {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 8px;
}
.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.label {
  color: #666;
  font-size: 13px;
}
.finput {
  padding: 10px 12px;
  border: 1px solid #e6e6e6;
  border-radius: 8px;
  outline: none;
  transition: all 0.15s;
  font-size: 14px;
}
.finput:focus {
  box-shadow: 0 6px 18px rgba(16, 142, 233, 0.08);
  border-color: var(--theme);
}
.form-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}
</style>
