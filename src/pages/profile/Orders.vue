<template>
  <div class="orders-page">
    <h3>我的订单</h3>

    <div v-if="loading" class="loading">加载中...</div>
    <div v-else-if="orders.length === 0" class="no-orders">暂无订单</div>
    <div v-else class="orders-list">
      <div v-for="order in orders" :key="order.id" class="order-item card rect">
        <div class="order-header">
          <div class="order-id">订单号: {{ order.id }}</div>
          <div class="order-status" :class="order.status">
            {{ order.status }}
          </div>
        </div>

        <div class="order-details">
          <div class="order-cost">金额: ¥{{ order.cost }}</div>
          <div class="order-time">{{ formatDate(order.createTime) }}</div>
        </div>

        <div class="order-payment">
          <div class="order-pay-method">支付方式: {{ order.payMethod }}</div>
          <div class="order-status">支付状态: {{ order.status }}</div>
        </div>

        <div class="order-address">地址: {{ order.addr }}</div>

        <div class="order-goods">
          <h4>商品列表</h4>
          <div class="goods-images">
            <img
              v-for="goodsId in getGoodsIds(order.goodsMap)"
              :key="goodsId"
              :src="getGoodsImage(goodsId)"
              :alt="getGoodsName(goodsId)"
              class="goods-image"
              @error="onImageError"
            />
          </div>
        </div>

        <div class="order-actions" v-if="order.status === '未支付'">
          <button class="btn btn-pay" @click="openPayModal(order)">
            立即支付
          </button>
        </div>
      </div>
    </div>

    <div v-if="showPayModal" class="modal-overlay">
      <div class="pay-modal">
        <div class="modal-header">
          <h2>选择积分</h2>
          <span class="close-btn" @click="closePayModal">&times;</span>
        </div>

        <div class="modal-body">
          <div class="score-selector">
            <label for="score-input">使用积分:</label>
            <input
              type="number"
              id="score-input"
              v-model="selectedScore"
              :max="userScore"
              min="0"
              placeholder="输入要使用的积分"
            />
            <p>当前积分: {{ userScore }}</p>
          </div>
        </div>

        <div class="modal-footer">
          <button class="btn-cancel" @click="closePayModal">取消支付</button>
          <button class="btn-pay" @click="confirmPay">立即支付</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { user, goods, order } from "../../api";
import { showToast } from "../../composables/useToast";

const orders = ref([]);
const loading = ref(true);
const goodsMap = ref({});

const showPayModal = ref(false);
const selectedScore = ref(0);
const userScore = ref(0);
const currentOrder = ref(null);

async function loadOrders() {
  try {
    const response = await user.orders();
    if (response && response.data && Array.isArray(response.data.orderList)) {
      orders.value = response.data.orderList;
    } else if (response && Array.isArray(response)) {
      orders.value = response;
    } else if (response && response.data && Array.isArray(response.data)) {
      orders.value = response.data;
    } else {
      orders.value = [];
    }

    const allGoodsIds = new Set();
    orders.value.forEach((order) => {
      const ids = getGoodsIds(order.goodsMap);
      ids.forEach((id) => allGoodsIds.add(id));
    });

    for (const goodsId of allGoodsIds) {
      try {
        const goodsResponse = await goods.detail(goodsId);
        if (goodsResponse && goodsResponse.data) {
          goodsMap.value[goodsId] = goodsResponse.data;
        }
      } catch (error) {
        console.error(`获取商品 ${goodsId} 详情失败:`, error);
      }
    }
  } catch (error) {
    console.error("获取订单列表失败:", error);
    showToast("获取订单列表失败", "error");
  } finally {
    loading.value = false;
  }
}

function getGoodsIds(goodsMapStr) {
  if (!goodsMapStr) return [];

  return goodsMapStr
    .split(",")
    .map((pair) => {
      const [id] = pair.split(":");
      return id.trim();
    })
    .filter((id) => id);
}

function getGoodsImage(goodsId) {
  const goodsInfo = goodsMap.value[goodsId];
  return (
    goodsInfo?.cover ||
    goodsInfo?.pictures?.split(",")[0] ||
    "/assets/sample1.jpg"
  );
}

function getGoodsName(goodsId) {
  const goodsInfo = goodsMap.value[goodsId];
  return goodsInfo?.name || `商品${goodsId}`;
}

function formatDate(timestamp) {
  if (!timestamp) return "";
  const date = new Date(timestamp);
  return date.toLocaleString("zh-CN");
}

function onImageError(e) {
  e.target.src = "/assets/sample1.jpg";
}

function openPayModal(order) {
  currentOrder.value = order;
  selectedScore.value = 0;
  userScore.value = 0;

  user
    .profile()
    .then((response) => {
      userScore.value = response.data.score || 0;
      showPayModal.value = true;
    })
    .catch((error) => {
      console.error("获取用户信息失败:", error);
      showToast("获取用户信息失败", "error");
    });
}

function closePayModal() {
  showPayModal.value = false;
  currentOrder.value = null;
}

async function confirmPay() {
  if (!currentOrder.value) {
    showToast("订单信息错误", "error");
    return;
  }

  try {
    await order.pay({
      orderId: currentOrder.value.id,
      score: selectedScore.value,
    });

    showToast("支付成功", "success");
    closePayModal();

    await loadOrders();
  } catch (error) {
    console.error("支付失败:", error);
    showToast("支付失败", "error");
  }
}

onMounted(() => {
  loadOrders();
});
</script>

<style scoped>
.orders-page {
  padding: 20px;
}

.orders-page h3 {
  margin-bottom: 20px;
  color: #333;
}

.loading {
  text-align: center;
  padding: 40px;
  color: #666;
}

.no-orders {
  text-align: center;
  padding: 40px;
  color: #999;
}

.orders-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.order-item {
  padding: 16px;
  border: 1px solid #eee;
  border-radius: 8px;
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid #f0f0f0;
}

.order-id {
  font-weight: bold;
  color: #333;
}

.order-status {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  color: white;
}

.order-status.已支付 {
  background-color: #28a745;
}

.order-status.未支付 {
  background-color: #dc3545;
}

.order-details {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
  color: #666;
}

.order-cost {
  font-weight: bold;
  color: #e74c3c;
}

.order-time {
  font-size: 12px;
}

.order-payment {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
  color: #666;
  font-size: 14px;
}

.order-pay-method {
  color: #555;
}

.order-status {
  color: #fff;
}

.order-address {
  margin-bottom: 16px;
  padding: 8px;
  background-color: #f9f9f9;
  border-radius: 4px;
  color: #555;
}

.order-goods h4 {
  margin: 0 0 12px 0;
  color: #333;
  font-size: 14px;
}

.goods-images {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}

.goods-image {
  width: 60px;
  height: 60px;
  object-fit: cover;
  border-radius: 4px;
  border: 1px solid #eee;
}

.order-actions {
  text-align: right;
}

.btn-pay {
  padding: 8px 16px;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  background-color: #007bff;
  color: white;
  cursor: pointer;
}

.btn-pay:hover {
  background-color: #0056b3;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.pay-modal {
  background: white;
  border-radius: 8px;
  width: 400px;
  max-width: 90%;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  overflow: hidden;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #eee;
  background: #f9f9f9;
}

.modal-header h2 {
  margin: 0;
  color: #333;
}

.close-btn {
  font-size: 24px;
  cursor: pointer;
  color: #999;
}

.close-btn:hover {
  color: #333;
}

.modal-body {
  padding: 20px;
}

.score-selector {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.score-selector label {
  font-weight: bold;
}

.score-selector input {
  padding: 8px;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  width: 100%;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 20px;
  border-top: 1px solid #eee;
}

.btn-cancel,
.btn-pay {
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.btn-cancel {
  background: #f0f0f0;
  color: #333;
}

.btn-cancel:hover {
  background: #e0e0e0;
}

.btn-pay {
  background: #28a745;
  color: white;
}

.btn-pay:hover {
  background: #218838;
}
</style>
