<template>
  <div class="cart-page">
    <h3>我的购物车</h3>
    <div class="cart-header card rect">
      <label
        ><input type="checkbox" v-model="selectAll" @change="toggleSelectAll" />
        全选</label
      >
      <div
        style="margin-left: auto; display: flex; gap: 8px; align-items: center"
      >
        <button class="btn" @click="clearCart">清空购物车</button>
      </div>
    </div>

    <div class="cart-body">
      <div class="cart-list">
        <div v-for="item in items" :key="item.id" class="cart-item card rect">
          <div class="left-col">
            <input type="checkbox" v-model="item.selected" />
          </div>
          <div class="mid-col">
            <div class="item-row">
              <img
                :src="item.image"
                class="item-img"
                @click="gotoProduct(item.id)"
              />
              <div class="item-info">
                <div class="item-name">{{ item.name }}</div>
                <div class="item-desc text-muted">{{ item.description }}</div>
                <div class="item-params" v-if="item.params">
                  <span v-for="(v, k) in item.params" :key="k" class="param"
                    >{{ k }}: {{ v }}</span
                  >
                </div>
                <div class="item-price">¥{{ item.price }}</div>
              </div>
            </div>
          </div>
          <div class="right-col">
            <div class="qty-control">
              <button
                class="qty-btn"
                @click="decrease(item)"
                :disabled="item.count <= 1"
              >
                -
              </button>
              <div class="qty-display">{{ item.count }}</div>
              <button class="qty-btn" @click="increase(item)">+</button>
            </div>
            <button class="btn btn-link remove" @click="removeItem(item)">
              移除
            </button>
          </div>
        </div>
      </div>

      <aside class="checkout-card card rect">
        <div class="checkout-title">结算明细</div>
        <div class="selected-pics">
          <img
            v-for="it in selectedItems"
            :key="it.id"
            :src="it.image"
            class="thumb"
          />
        </div>
        <div class="summary-row">
          <div>商品总价</div>
          <div class="value">¥{{ totalPrice.toFixed(2) }}</div>
        </div>
        <div class="summary-row">
          <div>总共减价</div>
          <div class="value">-¥{{ totalDiscount.toFixed(2) }}</div>
        </div>
        <div class="summary-row total">
          <div>合计</div>
          <div class="value">¥{{ finalTotal.toFixed(2) }}</div>
        </div>
        <div class="note text-muted">
          共减：-¥{{ totalDiscount.toFixed(2) }}
        </div>
        <button
          class="btn btn-primary"
          style="width: 100%; margin-top: 12px"
          @click="openCheckoutModal"
        >
          创建订单
        </button>
      </aside>
    </div>

    <div v-if="showCheckoutModal" class="modal-overlay">
      <div class="checkout-modal">
        <div class="modal-header">
          <h2>订单确认</h2>
          <span class="close-btn" @click="closeCheckoutModal">&times;</span>
        </div>

        <div class="modal-body">
          <div class="order-summary">
            <p>商品合计: ¥{{ finalTotal.toFixed(2) }}</p>
            <p>共减花费: ¥{{ totalDiscount.toFixed(2) }}</p>
          </div>

          <div class="selected-items">
            <h3>选购商品</h3>
            <div class="item-icons">
              <img
                v-for="item in selectedItems"
                :key="item.id"
                :src="item.image"
                :alt="item.name"
                class="item-icon"
              />
            </div>
          </div>

          <div class="delivery-address">
            <h3>送货地址</h3>
            <div class="address-content">
              <p v-if="deliveryAddress">
                {{ deliveryAddress.addr }}, {{ deliveryAddress.name }},
                {{ deliveryAddress.phoneNumber }}
              </p>
              <p v-else>暂无地址，请先添加地址</p>
              <router-link to="/profile/addresses" class="select-address-btn"
                >选择地址</router-link
              >
            </div>
          </div>
        </div>

        <div class="modal-footer">
          <button class="btn-cancel" @click="closeCheckoutModal">
            暂不支付
          </button>
          <button
            class="btn-pay"
            :disabled="!deliveryAddress"
            @click="createOrder"
          >
            立即支付
          </button>
        </div>
      </div>
    </div>

    <div v-if="showScoreModal" class="modal-overlay">
      <div class="score-modal">
        <div class="modal-header">
          <h2>选择积分</h2>
          <span class="close-btn" @click="closeScoreModal">&times;</span>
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
          <button class="btn-cancel" @click="closeScoreModal">取消支付</button>
          <button class="btn-pay" @click="payOrder">立即支付</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useAuth } from "../../composables/useAuth";
import { shop, user, order } from "../../api";
import { showToast } from "../../composables/useToast";
import { useRouter } from "vue-router";

const router = useRouter();
const { isLoggedIn, currentUser } = useAuth();

const items = ref([]);

const showCheckoutModal = ref(false);
const deliveryAddress = ref(null);
const showScoreModal = ref(false);
const selectedScore = ref(0);
const userScore = ref(0);
const orderId = ref(null);

onMounted(() => {
  user
    .cart()
    .then((body) => {
      const list = (body && (body.data?.goodsList || body.data || body)) || [];
      if (Array.isArray(list) && list.length) {
        items.value = list.map((g) => {
          let params;
          try {
            if (g.args && typeof g.args === "string") {
              if (g.args.trim().startsWith("{")) params = JSON.parse(g.args);
              else {
                params = {};
                g.args.split(";").forEach((p) => {
                  const [k, v] = p.split(":") || [];
                  if (k) params[k.trim()] = (v || "").trim();
                });
              }
            } else if (typeof g.args === "object") params = g.args;
          } catch (e) {
            params = undefined;
          }

          const cover =
            g.cover ||
            (g.pictures ? g.pictures.split(",").filter(Boolean)[0] : "");
          return {
            id: g.id,
            name: g.name,
            description: g.description,
            image: cover || "/assets/sample1.jpg",
            price: Number(g.price) || 0,
            discount: Number(g.discount) || 0,
            inventory: Number(g.inventory) || 0,
            params,
            count: Number(g.count) || 1,
            selected: true,
          };
        });
        persist();
        return;
      }
      const raw = localStorage.getItem("wan_cart");
      if (raw) {
        try {
          items.value = JSON.parse(raw);
        } catch (e) {
          items.value = sampleItems();
        }
      } else {
        items.value = sampleItems();
      }
    })
    .catch(() => {
      const raw = localStorage.getItem("wan_cart");
      if (raw) {
        try {
          items.value = JSON.parse(raw);
        } catch (e) {
          items.value = sampleItems();
        }
      } else {
        items.value = sampleItems();
      }
    });
});

function sampleItems() {
  return [
    {
      id: 1,
      name: "示例商品 1",
      description: "示例描述",
      image: "/assets/sample1.jpg",
      price: 99,
      discount: 10,
      params: { 颜色: "红", 尺寸: "M" },
      count: 1,
      selected: true,
    },
    {
      id: 2,
      name: "示例商品 2",
      description: "示例描述",
      image: "/assets/sample2.jpg",
      price: 199,
      discount: 20,
      params: { 型号: "A1" },
      count: 2,
      selected: false,
    },
  ];
}

const selectAll = ref(false);

const selectedItems = computed(() => items.value.filter((i) => i.selected));
const totalPrice = computed(() =>
  selectedItems.value.reduce(
    (s, i) => s + (Number(i.price) || 0) * (Number(i.count) || 1),
    0
  )
);
const totalDiscount = computed(() =>
  selectedItems.value.reduce(
    (s, i) => s + (Number(i.discount) || 0) * (Number(i.count) || 1),
    0
  )
);
const finalTotal = computed(() => totalPrice.value - totalDiscount.value);

function toggleSelectAll() {
  items.value.forEach((i) => (i.selected = selectAll.value));
  persist();
}

function increase(item) {
  item.count = (Number(item.count) || 0) + 1;
  persist();
}
function decrease(item) {
  if ((Number(item.count) || 0) > 1) {
    item.count = Number(item.count) - 1;
    persist();
  }
}

function gotoProduct(id) {
  if (!id) return;
  router.push({ path: `/goods/${id}` });
}
function removeItem(item) {
  if (item && item.id) {
    shop
      .removeCart(item.id)
      .then(() => {
        items.value = items.value.filter((i) => i.id !== item.id);
        persist();
        showToast("已移除该商品", "success");
      })
      .catch(() => {
        showToast("移除失败", "error");
      });
    return;
  }
  items.value = items.value.filter((i) => i.id !== item.id);
  persist();
}

function clearCart() {
  if (!items.value.length) {
    showToast("购物车已是空的", "info");
    return;
  }
  const ids = items.value.map((i) => i.id).filter(Boolean);
  if (!ids.length) {
    items.value = [];
    persist();
    showToast("已清空购物车", "success");
    return;
  }
  Promise.allSettled(ids.map((id) => shop.removeCart(id)))
    .then(() => {
      items.value = [];
      persist();
      showToast("已清空购物车", "success");
    })
    .catch(() => {
      items.value = [];
      persist();
      showToast("清空购物车失败（部分项可能未删除）", "error");
    });
}

function persist() {
  localStorage.setItem("wan_cart", JSON.stringify(items.value));
}

function requireLogin() {
  if (isLoggedIn.value) return true;
  router.push({ path: "/login", query: { redirect: "/profile/cart" } });
  return false;
}

async function openCheckoutModal() {
  if (!requireLogin()) return;
  if (!selectedItems.value.length) {
    showToast("请选择商品", "error");
    return;
  }

  try {
    const profileResponse = await user.profile();
    const userAddrId = profileResponse.data.addr;
    userScore.value = profileResponse.data.score || 0;

    if (userAddrId && userAddrId !== 0) {
      const addrListResponse = await user.addrs();
      const addrList = addrListResponse.data || [];

      const addr = addrList.find((a) => a.id === userAddrId);
      if (addr) {
        deliveryAddress.value = addr;
      } else {
        deliveryAddress.value = null;
      }
    } else {
      deliveryAddress.value = null;
    }

    showCheckoutModal.value = true;
  } catch (error) {
    console.error("获取地址信息失败:", error);
    showToast("获取地址信息失败", "error");
  }
}

function closeCheckoutModal() {
  showCheckoutModal.value = false;
  deliveryAddress.value = null;
}

async function createOrder() {
  if (!deliveryAddress.value) {
    showToast("请先设置地址", "error");
    return;
  }

  try {
    const goodsMap = {};
    selectedItems.value.forEach((item) => {
      const totalPrice = Math.round(item.price * item.count);
      goodsMap[item.id] = totalPrice;
    });

    const addrStr = `${deliveryAddress.value.addr},${deliveryAddress.value.name},${deliveryAddress.value.phoneNumber}`;

    const response = await order.create({
      addr: addrStr,
      payMethod: "test",
      goodsMap: goodsMap,
    });

    let orderIdValue;
    if (response && response.data && response.data.orderId) {
      orderIdValue = response.data.orderId;
    } else if (response && response.orderId) {
      orderIdValue = response.orderId;
    } else if (response && response.data && typeof response.data === "object") {
      const data = response.data;
      orderIdValue =
        data.orderId ||
        data.id ||
        (Array.isArray(data)
          ? null
          : Object.values(data).find((v) => typeof v === "number" && v > 0));
    }

    if (!orderIdValue) {
      throw new Error("服务器返回数据格式错误，未找到订单ID");
    }

    orderId.value = orderIdValue;

    for (const item of selectedItems.value) {
      try {
        await shop.subCart(item.id);
      } catch (error) {
        console.error(`减少商品 ${item.id} 数量失败:`, error);
      }
    }

    showCheckoutModal.value = false;
    showScoreModal.value = true;
  } catch (error) {
    console.error("创建订单失败:", error);
    showToast(error.message || "创建订单失败", "error");
  }
}

function closeScoreModal() {
  showScoreModal.value = false;
  selectedScore.value = 0;
}

async function payOrder() {
  try {
    await order.pay({
      orderId: orderId.value,
      score: selectedScore.value,
    });

    showToast("支付成功", "success");

    showScoreModal.value = false;
    selectedScore.value = 0;

    const purchasedIds = selectedItems.value.map((item) => item.id);
    items.value = items.value.filter((item) => !purchasedIds.includes(item.id));
    persist();
  } catch (error) {
    console.error("支付失败:", error);
    showToast("支付失败", "error");
  }
}
</script>

<style scoped>
.cart-header {
  display: flex;
  align-items: center;
  padding: 12px;
  margin-bottom: 12px;
}
.cart-body {
  display: flex;
  gap: 16px;
}
.cart-list {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.cart-item {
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
.mid-col {
  flex: 1;
}
.item-row {
  display: flex;
  gap: 12px;
}
.item-img {
  width: 120px;
  height: 120px;
  object-fit: cover;
  border-radius: 8px;
}
.item-info {
  flex: 1;
}
.item-name {
  font-weight: 700;
}
.item-desc {
  color: #777;
  margin-top: 6px;
}
.item-params {
  margin-top: 6px;
}
.param {
  display: inline-block;
  margin-right: 8px;
  color: #555;
}
.item-price {
  margin-top: 8px;
  color: var(--theme);
  font-weight: 700;
}
.right-col {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
}
.qty-control {
  display: flex;
  align-items: center;
  border: 1px solid #eee;
  border-radius: 8px;
  overflow: hidden;
}
.qty-btn {
  width: 34px;
  height: 34px;
  border: 0;
  background: #fafafa;
  cursor: pointer;
}
.qty-display {
  min-width: 54px;
  text-align: center;
}
.remove {
  background: transparent;
  color: #999;
}
.checkout-card {
  width: 320px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.selected-pics {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.thumb {
  width: 48px;
  height: 48px;
  object-fit: cover;
  border-radius: 6px;
}
.summary-row {
  display: flex;
  justify-content: space-between;
}
.summary-row.total {
  font-size: 20px;
  font-weight: 800;
}
.note {
  font-size: 12px;
  text-align: right;
}
.checkout-title {
  font-weight: 700;
  margin-bottom: 8px;
}
.cart-page input[type="checkbox"] {
  transform: scale(1.18);
  margin-right: 8px;
}
.cart-header input[type="checkbox"] {
  transform: scale(1.28);
}
.left-col {
  width: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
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

.checkout-modal,
.score-modal {
  background: white;
  border-radius: 8px;
  width: 500px;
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

.order-summary p {
  margin: 8px 0;
}

.selected-items h3,
.delivery-address h3 {
  margin-top: 0;
  margin-bottom: 10px;
  color: #333;
}

.item-icons {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.item-icon {
  width: 50px;
  height: 50px;
  object-fit: cover;
  border-radius: 4px;
  border: 1px solid #eee;
}

.delivery-address .address-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.delivery-address p {
  margin: 0;
  flex: 1;
}

.select-address-btn {
  background: #007bff;
  color: white;
  padding: 6px 12px;
  border-radius: 4px;
  text-decoration: none;
  font-size: 14px;
}

.select-address-btn:hover {
  background: #0056b3;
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

.btn-pay:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.score-selector {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.score-selector input {
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
}
</style>
