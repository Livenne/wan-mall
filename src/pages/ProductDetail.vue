<template>
  <div class="page-container">
    <div style="display: flex; gap: 20px; align-items: flex-start">
      <div style="flex: 1">
        <div class="card rect" style="padding: 12px">
          <div
            class="product-gallery"
            style="display: flex; gap: 12px; align-items: flex-start"
          >
            <div class="thumbs" ref="thumbsRef">
              <div
                v-for="(p, idx) in displayedPics"
                :key="idx"
                :class="['thumb-item', { active: p === currentImage }]"
                @click="setCurrent(p)"
              >
                <img :src="p" :alt="detail.name" />
              </div>
            </div>
            <div class="main-image-wrap" ref="galleryCardRef">
              <img
                :src="currentImage"
                ref="mainImgRef"
                class="main-image"
                :alt="detail.name"
                @load="onMainLoad"
              />
            </div>
          </div>
        </div>
        <div style="margin-top: 12px">
          <h4>详情参数</h4>
          <div class="card rect" style="padding: 12px">
            <div v-if="detail.args && typeof detail.args === 'object'">
              <div
                v-for="(v, k) in detail.args"
                :key="k"
                style="
                  display: flex;
                  gap: 12px;
                  padding: 6px 0;
                  border-bottom: 1px solid #fafafa;
                "
              >
                <div style="color: #666; min-width: 120px">{{ k }}</div>
                <div style="color: #333">{{ v }}</div>
              </div>
            </div>
            <div v-else class="text-muted">无参数信息</div>
          </div>
        </div>
      </div>

      <aside style="width: 420px">
        <div
          class="card rect shopping-panel"
          ref="sidebarRef"
          style="padding: 16px"
        >
          <h3>{{ detail.name }}</h3>
          <div
            class="desc-muted"
            style="margin-top: 6px; color: var(--muted); font-size: 13px"
          >
            {{ detail.description }}
          </div>
          <div class="sales" style="margin-top: 6px">
            {{ detail.sales || 0 }}人已购买
          </div>

          <div class="price-block" style="margin-top: 12px">
            <div class="price-current">¥{{ detail.price }}</div>
            <div class="price-meta">
              <div class="price-original">
                原价 ¥{{
                  (Number(detail.price) || 0) + (Number(detail.discount) || 0)
                }}
              </div>
              <div class="price-discount">
                直降 {{ detail.discount || 0 }} 元
              </div>
            </div>
            <div class="sold">已售 {{ detail.sales || 0 }}+</div>
          </div>

          <div
            class="ship-row"
            style="
              margin-top: 12px;
              display: flex;
              align-items: center;
              gap: 8px;
            "
          >
            <img
              src="/sendPackage.svg"
              alt="send"
              style="width: 20px; height: 20px"
            />
            <div>发货地: {{ detail.addr || "默认" }}</div>
          </div>

          <div class="qty-section" style="margin-top: 12px">
            <div class="qty-label" style="margin-bottom: 8px; font-weight: 600">
              数量
            </div>
            <div class="qty-control">
              <button class="qty-btn" @click="decrease">-</button>
              <div class="qty-display">{{ count }}</div>
              <button class="qty-btn" @click="increase">+</button>
            </div>
          </div>

          <div class="panel-actions" style="margin-top: auto">
            <div class="actions-card">
              <div class="actions-left">
                <button
                  class="btn btn-cart"
                  @click="addToCart"
                  :disabled="addLoading"
                >
                  加入购物车
                </button>
                <button class="btn btn-buy" @click="buyNow">立即购买</button>
              </div>
              <div class="actions-right">
                <button
                  class="favorite-btn"
                  :class="{ active: isFavorited }"
                  @click="toggleFavorite"
                  :disabled="favLoading"
                >
                  <img
                    :src="isFavorited ? '/favorite-light.svg' : '/favorite.svg'"
                    alt="fav"
                  />
                  <div class="fav-label">
                    {{ isFavorited ? "已收藏" : "收藏" }}
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </div>

    <section style="margin-top: 20px">
      <div
        style="
          display: flex;
          justify-content: space-between;
          align-items: center;
        "
      >
        <h4>用户评价</h4>
        <button class="btn-add-comment" @click="openCommentModal">
          添加评价
        </button>
      </div>
      <div class="card rect" style="padding: 12px; margin-top: 8px">
        <div v-if="!comments.length" class="text-muted">暂无评价（示例）</div>
        <div v-else class="comments-list">
          <div v-for="c in comments" :key="c.id" class="comment-item">
            <div class="avatar">{{ (c.username || "U").slice(0, 1) }}</div>
            <div class="comment-body">
              <div class="comment-head">
                <div class="username">{{ c.username || "匿名" }}</div>
                <div class="rating">
                  <span v-for="n in getStars(c.rating)" :key="n" class="star"
                    >★</span
                  >
                </div>
                <div class="time">{{ formatTime(c.createTime) }}</div>
              </div>
              <div class="comment-text">{{ c.comment }}</div>
              <div v-if="c.pictures && c.pictures.length" class="comment-pics">
                <img
                  v-for="(p, inx) in c.pictures.split(',')"
                  :key="inx"
                  :src="p"
                  class="comment-pic"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <div v-if="showCommentModal" class="modal-overlay">
      <div class="comment-modal">
        <div class="modal-header">
          <h2>添加评价</h2>
          <span class="close-btn" @click="closeCommentModal">&times;</span>
        </div>

        <div class="modal-body">
          <div class="comment-form">
            <div class="form-group">
              <label>评分</label>
              <div class="rating-input">
                <span
                  v-for="n in 5"
                  :key="n"
                  class="star-option"
                  :class="{ active: n <= rating }"
                  @click="rating = n"
                >
                  {{ n <= rating ? "★" : "☆" }}
                </span>
              </div>
            </div>

            <div class="form-group">
              <label>评价内容</label>
              <textarea
                v-model="commentText"
                placeholder="请分享您的购买体验..."
                class="comment-textarea"
              ></textarea>
            </div>

            <div class="form-group">
              <label>图片URL</label>
              <div
                v-for="(imgUrl, index) in commentImages"
                :key="index"
                class="image-url-input"
              >
                <input
                  v-model="commentImages[index]"
                  placeholder="输入图片URL"
                  class="url-input"
                />
                <button class="remove-url-btn" @click="removeImageUrl(index)">
                  移除
                </button>
              </div>

              <button class="add-url-btn" @click="addImageUrlInput">
                + 添加图片URL
              </button>
            </div>
          </div>
        </div>

        <div class="modal-footer">
          <button class="btn-cancel" @click="closeCommentModal">取消</button>
          <button
            class="btn-submit"
            @click="submitComment"
            :disabled="!rating || !commentText.trim()"
          >
            提交评价
          </button>
        </div>
      </div>
    </div>

    <div v-if="showCheckoutModal" class="modal-overlay">
      <div class="checkout-modal">
        <div class="modal-header">
          <h2>订单确认</h2>
          <span class="close-btn" @click="closeCheckoutModal">&times;</span>
        </div>

        <div class="modal-body">
          <div class="order-summary">
            <p>商品合计: ¥{{ (detail.price * count).toFixed(2) }}</p>
            <p>共减花费: ¥{{ (detail.discount * count).toFixed(2) }}</p>
          </div>

          <div class="selected-items">
            <h3>选购商品</h3>
            <div class="item-icons">
              <img :src="currentImage" :alt="detail.name" class="item-icon" />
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
import { ref, onMounted, onBeforeUnmount, computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { goods, user, shop, order, comment } from "../api";
import { useAuth } from "../composables/useAuth";
import { showToast } from "../composables/useToast";

const props = defineProps({ id: [String, Number] });
const route = useRoute();
const detail = ref({});
const count = ref(1);
const currentImage = ref("");
const mainImgRef = ref(null);
const thumbsRef = ref(null);
const galleryCardRef = ref(null);
const sidebarRef = ref(null);
const comments = ref([]);
const isFavorited = ref(false);
const addLoading = ref(false);
const favLoading = ref(false);
const { isLoggedIn } = useAuth();
const router = useRouter();

const showCommentModal = ref(false);
const rating = ref(0);
const commentText = ref("");
const commentImages = ref([""]);

const showCheckoutModal = ref(false);
const deliveryAddress = ref(null);
const showScoreModal = ref(false);
const selectedScore = ref(0);
const userScore = ref(0);
const orderId = ref(null);

const displayedPics = computed(() => {
  const pics = detail.value.pictures || [];
  const arr = [...pics];
  if (detail.value.cover && !arr.includes(detail.value.cover))
    arr.unshift(detail.value.cover);
  return arr;
});

onMounted(() => {
  const id = route.params.id || props.id;
  goods
    .detail(id)
    .then((r) => {
      detail.value = r.data || r;
      const pics = detail.value.pictures || [];
      currentImage.value = detail.value.cover || (pics.length ? pics[0] : "");
      setTimeout(syncLayout, 60);
      loadComments(id);
      checkFavorite(id);
    })
    .catch(() => {
      detail.value = {
        id,
        name: "示例商品",
        price: 99,
        sales: 12,
        addr: "上海",
        description: "示例描述",
      };
      currentImage.value = "";
    });
});

function setCurrent(src) {
  currentImage.value = src;
}

function loadComments(id) {
  goods
    .comments(id)
    .then((body) => {
      comments.value = body.data || body || [];
    })
    .catch(() => {
      comments.value = [];
    });
}

function checkFavorite(id) {
  try {
    const token = localStorage.getItem("wan_token");
    if (!token) {
      isFavorited.value = false;
      return;
    }
    user
      .favorite(id)
      .then((body) => {
        const v = body && body.data;
        isFavorited.value = !!v;
      })
      .catch(() => {
        isForited.value = false;
      });
  } catch (e) {
    isFavorited.value = false;
  }
}

function requireLogin() {
  if (isLoggedIn.value) return true;
  const redirect = route.fullPath || window.location.pathname;
  router.push({ path: "/login", query: { redirect } });
  return false;
}

function openCommentModal() {
  if (!requireLogin()) return;
  showCommentModal.value = true;
}

function closeCommentModal() {
  showCommentModal.value = false;
  rating.value = 0;
  commentText.value = "";
  commentImages.value = [];
}

function addImageUrlInput() {
  commentImages.value.push("");
}

function removeImageUrl(index) {
  commentImages.value.splice(index, 1);
}

async function submitComment() {
  if (!requireLogin()) return;

  if (!rating.value) {
    showToast("请先选择评分", "error");
    return;
  }

  if (!commentText.value.trim()) {
    showToast("请输入评价内容", "error");
    return;
  }

  try {
    const pictures = [];
    for (const url of commentImages.value) {
      if (url.trim()) {
        try {
          new URL(url.trim());
          pictures.push(url.trim());
        } catch (e) {
          showToast(`请输入有效的图片URL: ${url}`, "error");
          return;
        }
      }
    }

    const commentData = {
      rating: rating.value,
      goodsId: detail.value.id,
      comment: commentText.value,
      pictures: pictures,
    };

    await comment.add(commentData);
    showToast("评价提交成功", "success");

    loadComments(detail.value.id);

    closeCommentModal();
  } catch (error) {
    console.error("提交评价失败:", error);
    showToast("提交评价失败", "error");
  }
}

function toggleFavorite() {
  if (!requireLogin()) return;
  if (favLoading.value) return;
  favLoading.value = true;
  user
    .toggleFavorite(detail.value.id)
    .then((body) => {
      const v = body && body.data;
      isFavorited.value = !!v;
      showToast(isFavorited.value ? "已加入收藏" : "已取消收藏", "success");
    })
    .catch((err) => {
      const msg = err?.message || err?.msg || "操作失败";
      showToast(msg, "error");
    })
    .finally(() => {
      favLoading.value = false;
    });
}

function addToCart() {
  if (!requireLogin()) return;
  if (addLoading.value) return;
  addLoading.value = true;
  shop
    .addCart(detail.value.id)
    .then((body) => {
      showToast("已加入购物车", "success");
    })
    .catch((err) => {
      const msg = err?.message || "加入购物车失败";
      showToast(msg, "error");
    })
    .finally(() => {
      addLoading.value = false;
    });
}

async function buyNow() {
  if (!requireLogin()) return;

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
    const totalPrice = Math.round(detail.value.price * count.value);
    goodsMap[detail.value.id] = totalPrice;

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
  } catch (error) {
    console.error("支付失败:", error);
    showToast("支付失败", "error");
  }
}

function syncThumbsHeight() {
  try {
    const main = mainImgRef.value;
    const thumbs = thumbsRef.value;
    if (!main || !thumbs) return;
    const h = main.clientHeight;
    thumbs.style.height = h + "px";
  } catch (e) {}
}

function onMainLoad() {
  syncThumbsHeight();
}

function syncLayout() {
  try {
    syncThumbsHeight();
    const gallery = galleryCardRef.value;
    const side = sidebarRef.value;
    if (gallery && side) {
      side.style.height = gallery.clientHeight + "px";
    }
  } catch (e) {}
}

window.addEventListener("resize", syncLayout);

onBeforeUnmount(() => {
  window.removeEventListener("resize", syncLayout);
});

function increase() {
  const max = Number(detail.value.inventory) || 9999;
  if (count.value < max) count.value++;
}
function decrease() {
  if (count.value > 1) count.value--;
}
function formatTime(ts) {
  if (!ts) return "";
  let t = Number(ts);
  if (isNaN(t)) return "";
  if (t < 1e11) t = t * 1000;
  const d = new Date(t);
  return d.toLocaleString();
}

function getStars(val) {
  let n = Number(val) || 0;
  n = Math.max(0, Math.min(5, Math.floor(n)));
  return Array.from({ length: n }, (_, i) => i);
}
</script>

<style scoped>
.img-placeholder {
  background: #f7f7f7;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--muted);
}

.product-gallery {
  min-height: 200px;
}
.thumbs {
  width: 96px;
  flex: 0 0 96px;
  overflow-y: auto;
  padding: 6px;
  border-radius: 8px;
  background: #fafafa;
}
.thumb-item {
  height: 88px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 8px;
  cursor: pointer;
  flex: 0 0 88px;
}
.thumb-item img {
  max-width: 84px;
  max-height: 84px;
  object-fit: cover;
  border-radius: 6px;
  border: 1px solid #eee;
}
.main-image-wrap {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}
.main-image {
  width: 100%;
  height: auto;
  max-height: 600px;
  border-radius: 10px;
  object-fit: contain;
  background: #fff;
}
.thumb-item.active img {
  box-shadow: 0 0 0 3px rgba(24, 144, 255, 0.12);
  border-color: var(--theme);
}

.comments-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 8px;
}
.comment-item {
  display: flex;
  gap: 12px;
  padding: 10px;
  border-bottom: 1px solid #f0f0f0;
}
.avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: linear-gradient(180deg, #f5f7fa, #eef6ff);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  color: var(--theme);
}
.comment-body {
  flex: 1;
}
.comment-head {
  display: flex;
  gap: 12px;
  align-items: center;
  margin-bottom: 6px;
}
.username {
  font-weight: 600;
}
.rating {
  color: var(--theme);
  font-weight: 600;
}
.time {
  margin-left: auto;
  color: #999;
  font-size: 12px;
}
.comment-text {
  margin-bottom: 8px;
}
.comment-pics {
  display: flex;
  gap: 8px;
}
.comment-pic {
  width: 84px;
  height: 84px;
  object-fit: cover;
  border-radius: 6px;
  border: 1px solid #eee;
}

.rating .star {
  color: #fadb14;
  margin-right: 2px;
}

.shopping-panel {
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
}
.price-current {
  font-size: 28px;
  color: var(--theme);
  font-weight: 800;
}
.price-meta {
  display: flex;
  gap: 12px;
  align-items: center;
  margin-top: 6px;
}
.price-original {
  color: #999;
  text-decoration: line-through;
}
.price-discount {
  background: linear-gradient(90deg, #fff2f0, #fff);
  color: #ff4d4f;
  padding: 4px 8px;
  border-radius: 6px;
  font-weight: 700;
}
.sold {
  color: #999;
  margin-top: 6px;
}
.qty-control {
  display: inline-flex;
  align-items: center;
  border: 1px solid #eee;
  border-radius: 8px;
  overflow: hidden;
}
.qty-btn {
  width: 40px;
  height: 40px;
  border: 0;
  background: #fafafa;
  cursor: pointer;
}
.qty-display {
  min-width: 54px;
  text-align: center;
  line-height: 40px;
}
.panel-actions {
  display: flex;
  gap: 8px;
}

.actions-card {
  display: flex;
  gap: 8px;
  padding: 10px;
  border-radius: 10px;
  border: 1px solid rgba(0, 0, 0, 0.04);
  background: var(--bg);
  align-items: center;
  width: 100%;
}
.actions-left {
  display: flex;
  gap: 8px;
  flex: 1;
}
.actions-left .btn {
  flex: 1;
  min-height: 48px;
}
.actions-right {
  width: 76px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.btn-cart {
  background: linear-gradient(90deg, #e6f7ff, #fff);
  border: 1px solid rgba(24, 144, 255, 0.12);
  color: var(--theme);
  padding: 10px 14px;
  border-radius: 8px;
  font-weight: 700;
}
.btn-buy {
  background: linear-gradient(90deg, #fff7e6, #fff);
  border: 1px solid rgba(250, 140, 22, 0.12);
  color: #fa8c16;
  padding: 10px 14px;
  border-radius: 8px;
  font-weight: 700;
}
.favorite-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 6px 8px;
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  color: var(--common);
  cursor: pointer;
  min-height: 48px;
}
.favorite-btn img {
  width: 22px;
  height: 22px;
}
.fav-label {
  margin-top: 6px;
  font-size: 13px;
}
.btn-cart {
  background: linear-gradient(90deg, #e6f7ff, #fff);
  border: 1px solid rgba(24, 144, 255, 0.12);
  color: var(--theme);
  padding: 10px 14px;
  border-radius: 8px;
  font-weight: 700;
}
.btn-buy {
  background: linear-gradient(90deg, #fff7e6, #fff);
  border: 1px solid rgba(250, 140, 22, 0.12);
  color: #fa8c16;
  padding: 10px 14px;
  border-radius: 8px;
  font-weight: 700;
}
.favorite-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 8px 10px;
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  color: var(--common);
  cursor: pointer;
}
.fav-label {
  margin-top: 4px;
  font-size: 13px;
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
  margin-left: 10px;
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

.comment-modal {
  background: white;
  border-radius: 8px;
  width: 500px;
  max-width: 90%;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  overflow: hidden;
}

.comment-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-group label {
  font-weight: 600;
  color: #333;
}

.rating-input {
  display: flex;
  gap: 4px;
}

.star-option {
  font-size: 24px;
  cursor: pointer;
  color: #ccc;
}

.star-option.active {
  color: #fadb14;
}

.comment-textarea {
  width: 100%;
  min-height: 100px;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  resize: vertical;
  font-family: inherit;
}

.image-url-input {
  display: flex;
  gap: 8px;
  margin-top: 8px;
  margin-bottom: 8px;
}

.url-input {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.add-url-btn,
.remove-url-btn {
  padding: 8px 12px;
  background: var(--theme);
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.remove-url-btn {
  background: #ff4d4f;
}

.add-url-btn:hover,
.remove-url-btn:hover {
  opacity: 0.9;
}

.image-previews {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
}

.image-preview {
  position: relative;
  width: 80px;
  height: 80px;
}

.image-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 4px;
  border: 1px solid #eee;
}

.remove-img {
  position: absolute;
  top: -6px;
  right: -6px;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #ff4d4f;
  color: white;
  border-radius: 50%;
  cursor: pointer;
  font-size: 12px;
}

.btn-submit {
  background: #007bff;
  color: white;
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.btn-submit:hover:not(:disabled) {
  background: #0056b3;
}

.btn-submit:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.btn-add-comment {
  background: var(--theme);
  color: white;
  border: none;
  padding: 6px 12px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.btn-add-comment:hover {
  background: #000;
}
</style>
