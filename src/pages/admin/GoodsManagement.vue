<template>
  <div class="admin-section">
    <div class="section-header">
      <h2>商品管理</h2>
      <div class="header-actions">
        <input
          type="text"
          class="search-input"
          placeholder="搜索商品名称..."
          v-model="searchQuery"
          @input="filterGoods"
        />
        <button class="btn btn-primary" @click="showAddGoodsForm = true">
          添加商品
        </button>
      </div>
    </div>

    <div class="table-container">
      <table class="admin-table">
        <thead>
          <tr>
            <th>封面</th>
            <th>ID</th>
            <th>商品名称</th>
            <th>价格</th>
            <th>库存</th>
            <th>销量</th>
            <th>类型</th>
            <th>参数</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in filteredGoodsList" :key="item.id">
            <td>
              <img :src="item.cover" :alt="item.name" class="cover-img" />
            </td>
            <td>{{ item.id }}</td>
            <td>{{ item.name }}</td>
            <td>¥{{ item.price }}</td>
            <td>{{ item.inventory || 0 }}</td>
            <td>{{ item.sales || 0 }}</td>
            <td>{{ item.type || "N/A" }}</td>
            <td>{{ formatArgsDisplay(item.args) }}</td>
            <td>
              <button
                class="btn btn-small btn-secondary"
                @click="openEditGoods(item)"
              >
                编辑
              </button>
              <button
                class="btn btn-small btn-danger"
                @click="deleteGoods(item.id)"
              >
                删除
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="showAddGoodsForm || showEditGoodsForm" class="dialog-overlay">
      <div class="dialog">
        <div class="dialog-header">
          <h3>{{ showAddGoodsForm ? "添加商品" : "编辑商品" }}</h3>
        </div>
        <div class="dialog-body">
          <form
            @submit.prevent="
              showAddGoodsForm ? submitAddGoods() : submitEditGoods()
            "
          >
            <div class="form-group">
              <label>商品名称:</label>
              <input
                v-model="currentGoods.name"
                type="text"
                class="form-control"
                required
              />
            </div>
            <div class="form-group">
              <label>价格:</label>
              <input
                v-model="currentGoods.price"
                type="number"
                step="0.01"
                class="form-control"
                required
              />
            </div>
            <div class="form-group">
              <label>库存:</label>
              <input
                v-model="currentGoods.inventory"
                type="number"
                class="form-control"
                required
              />
            </div>
            <div class="form-group">
              <label>类型:</label>
              <input
                v-model="currentGoods.type"
                type="text"
                class="form-control"
              />
            </div>
            <div class="form-group">
              <label>折扣:</label>
              <input
                v-model="currentGoods.discount"
                type="number"
                class="form-control"
              />
            </div>
            <div class="form-group">
              <label>地址:</label>
              <input
                v-model="currentGoods.addr"
                type="text"
                class="form-control"
              />
            </div>
            <div class="form-group">
              <label>封面图片:</label>
              <input
                v-model="currentGoods.cover"
                type="text"
                class="form-control"
                required
              />
            </div>
            <div class="form-group">
              <label>描述:</label>
              <textarea
                v-model="currentGoods.description"
                class="form-control"
              ></textarea>
            </div>
            <div class="form-group">
              <label>参数:</label>
              <input
                v-model="currentGoods.args"
                type="text"
                class="form-control"
                placeholder="如: 颜色:红色,尺寸:XL"
              />
            </div>
            <div class="form-group">
              <label>图片列表:</label>
              <div class="pictures-input">
                <div
                  v-for="(pic, index) in currentGoods.picturesList"
                  :key="index"
                  class="picture-item"
                >
                  <input
                    v-model="currentGoods.picturesList[index]"
                    type="text"
                    class="form-control"
                    :placeholder="`图片URL ${index + 1}`"
                  />
                  <button
                    type="button"
                    class="btn btn-danger btn-small"
                    @click="removePicture(index)"
                  >
                    删除
                  </button>
                </div>
                <button
                  type="button"
                  class="btn btn-secondary"
                  @click="addPicture"
                >
                  添加图片
                </button>
              </div>
            </div>
            <div class="dialog-footer">
              <button type="button" class="btn" @click="closeGoodsForm">
                取消
              </button>
              <button type="submit" class="btn btn-primary">
                {{ showAddGoodsForm ? "添加" : "更新" }}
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
import { ref, onMounted, computed } from "vue";
import { goods, adminGoods } from "../../api";
import { showToast } from "../../composables/useToast";

const goodsList = ref([]);
const filteredGoodsList = ref([]);
const searchQuery = ref("");

const showAddGoodsForm = ref(false);
const showEditGoodsForm = ref(false);
const currentGoods = ref({
  id: null,
  name: "",
  price: 0,
  inventory: 0,
  type: "",
  discount: 0,
  addr: "",
  cover: "",
  description: "",
  args: "",
  picturesList: [""],
});

const showConfirmDialog = ref(false);
const confirmTitle = ref("");
const confirmMessage = ref("");
const confirmCallback = ref(null);
const currentId = ref(null);

async function loadGoodsList() {
  try {
    const response = await goods.list();
    goodsList.value = response.data || [];
    filteredGoodsList.value = goodsList.value;
  } catch (error) {
    console.error("获取商品列表失败:", error);
  }
}

function formatArgsDisplay(args) {
  if (!args) return "N/A";

  if (typeof args === "object") {
    try {
      const parsed = JSON.parse(args);
      if (typeof parsed === "object") {
        return Object.entries(parsed)
          .map(([key, value]) => `${key}:${value}`)
          .join(",");
      }
    } catch (e) {
      if (Array.isArray(args)) {
        return args.join(",");
      } else {
        return Object.entries(args)
          .map(([key, value]) => `${key}:${value}`)
          .join(",");
      }
    }
  }

  return args;
}

function filterGoods() {
  if (!searchQuery.value.trim()) {
    filteredGoodsList.value = goodsList.value;
  } else {
    const query = searchQuery.value.toLowerCase();
    filteredGoodsList.value = goodsList.value.filter((good) =>
      good.name.toLowerCase().includes(query)
    );
  }
}

function deleteGoods(id) {
  currentId.value = id;
  confirmTitle.value = "删除商品";
  confirmMessage.value = `确定要删除ID为 ${id} 的商品吗？此操作不可恢复。`;
  confirmCallback.value = async () => {
    try {
      await adminGoods.remove(id);
      showToast("商品删除成功", "success");
      await loadGoodsList();
    } catch (error) {
      console.error("删除商品失败:", error);
      showToast("商品删除失败", "error");
    }
  };
  showConfirmDialog.value = true;
}

function openEditGoods(item) {
  let picturesList = [""];
  if (item.pictures) {
    if (Array.isArray(item.pictures)) {
      picturesList = item.pictures.filter((pic) => pic.trim() !== "");
    } else if (typeof item.pictures === "string") {
      picturesList = item.pictures
        .split(",")
        .filter((pic) => pic.trim() !== "");
    }

    if (picturesList.length === 0) {
      picturesList = [""];
    }
  }

  let args = item.args || "";
  if (typeof args === "object") {
    if (Array.isArray(args)) {
      args = args.join(",");
    } else {
      try {
        args = Object.entries(args)
          .map(([key, value]) => `${key}:${value}`)
          .join(",");
      } catch (e) {
        args = String(args);
      }
    }
  }

  currentGoods.value = {
    id: item.id,
    name: item.name,
    price: item.price,
    inventory: item.inventory || 0,
    type: item.type || "",
    discount: item.discount || 0,
    addr: item.addr || "",
    cover: item.cover,
    description: item.description || "",
    args: args,
    picturesList: picturesList,
  };

  showEditGoodsForm.value = true;
}

function addPicture() {
  currentGoods.value.picturesList.push("");
}

function removePicture(index) {
  if (currentGoods.value.picturesList.length > 1) {
    currentGoods.value.picturesList.splice(index, 1);
  } else if (currentGoods.value.picturesList.length === 1) {
    currentGoods.value.picturesList[0] = "";
  }
}

async function submitAddGoods() {
  try {
    const pictures = currentGoods.value.picturesList
      .filter((pic) => pic.trim() !== "")
      .join(",");

    const goodsData = {
      ...currentGoods.value,
      pictures: pictures,
    };

    delete goodsData.picturesList;
    delete goodsData.id;

    await adminGoods.add(goodsData);
    showToast("商品添加成功", "success");

    resetGoodsForm();
    showAddGoodsForm.value = false;

    await loadGoodsList();
  } catch (error) {
    console.error("添加商品失败:", error);
    showToast("商品添加失败", "error");
  }
}

async function submitEditGoods() {
  try {
    const pictures = currentGoods.value.picturesList
      .filter((pic) => pic.trim() !== "")
      .join(",");

    const goodsData = {
      price: currentGoods.value.price,
      discount: currentGoods.value.discount,
      inventory: currentGoods.value.inventory,
      name: currentGoods.value.name,
      type: currentGoods.value.type,
      args: currentGoods.value.args,
      addr: currentGoods.value.addr,
      cover: currentGoods.value.cover,
      pictures: pictures,
      description: currentGoods.value.description,
    };

    await adminGoods.update(currentGoods.value.id, goodsData);
    showToast("商品更新成功", "success");

    resetGoodsForm();
    showEditGoodsForm.value = false;

    await loadGoodsList();
  } catch (error) {
    console.error("更新商品失败:", error);
    showToast("更新商品失败", "error");
  }
}

function closeGoodsForm() {
  showAddGoodsForm.value = false;
  showEditGoodsForm.value = false;
  resetGoodsForm();
}

function resetGoodsForm() {
  currentGoods.value = {
    id: null,
    name: "",
    price: 0,
    inventory: 0,
    type: "",
    discount: 0,
    addr: "",
    cover: "",
    description: "",
    args: "",
    picturesList: [""],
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
  await loadGoodsList();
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

.section-header h2 {
  margin: 0;
  color: var(--theme);
  font-size: 1.3em;
}

.table-container {
  overflow-x: auto;
}

.admin-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 900px;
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

.cover-img {
  width: 50px;
  height: 50px;
  object-fit: cover;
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
  width: 600px;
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
  width: 120px;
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

.pictures-input {
  margin-top: 10px;
}

.picture-item {
  display: flex;
  gap: 10px;
  margin-bottom: 10px;
  align-items: center;
}

.picture-item .form-control {
  flex: 1;
}
</style>
