import { createRouter, createWebHistory } from 'vue-router'
import Home from '../pages/Home.vue'
import Login from '../pages/Login.vue'
import Register from '../pages/Register.vue'
import ProductDetail from '../pages/ProductDetail.vue'
import Search from '../pages/Search.vue'
import Profile from '../pages/Profile.vue'
import Cart from '../pages/profile/Cart.vue'
import Favorites from '../pages/profile/Favorites.vue'
import Addresses from '../pages/profile/Addresses.vue'
import EditProfile from '../pages/profile/EditProfile.vue'
import Admin from '../pages/Admin.vue'
import GoodsManagement from '../pages/admin/GoodsManagement.vue'
import UserManagement from '../pages/admin/UserManagement.vue'

const routes = [
  { path: '/', name: 'Home', component: Home },
  { path: '/login', name: 'Login', component: Login },
  { path: '/register', name: 'Register', component: Register },
  { path: '/goods/:id', name: 'ProductDetail', component: ProductDetail, props: true },
  { path: '/search', name: 'Search', component: Search },
  {
    path: '/profile',
    name: 'Profile',
    component: () => import('../pages/Profile.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        redirect: '/profile/cart'
      },
      {
        path: 'edit',
        name: 'EditProfile',
        component: () => import('../pages/profile/EditProfile.vue')
      },
      {
        path: 'favorites',
        name: 'ProfileFavorites',
        component: () => import('../pages/profile/Favorites.vue')
      },
      {
        path: 'cart',
        name: 'ProfileCart',
        component: () => import('../pages/profile/Cart.vue')
      },
      {
        path: 'orders',
        name: 'ProfileOrders',
        component: () => import('../pages/profile/Orders.vue')
      },
      {
        path: 'addresses',
        name: 'ProfileAddresses',
        component: () => import('../pages/profile/Addresses.vue')
      }
    ]
  },
  { path: '/admin', name: 'Admin', component: Admin, redirect: '/admin/goods', meta: { requiresAuth: true, requiresAdmin: true },
    children: [
      { path: 'goods', component: GoodsManagement },
      { path: 'users', component: UserManagement }
    ]
  }
]

const router = createRouter({ history: createWebHistory(), routes })

router.beforeEach(async (to, from, next) => {
  const token = localStorage.getItem('wan_token')
  if ((to.path === '/login' || to.path === '/register') && token) {
    if (from && from.path && from.path !== to.path) return next(from.fullPath)
    return next('/')
  }
  if (to.path.startsWith('/profile') && !token) {
    return next({ path: '/login', query: { redirect: to.fullPath } })
  }
  if (to.matched.some(record => record.meta.requiresAdmin)) {
    if (!token) {
      return next({ path: '/login', query: { redirect: to.fullPath } })
    }
    
    try {
      const api = await import('../api')
      const response = await api.user.profile()
      const profile = response.data || {}
      if (profile && profile.level && profile.level > 999) {
        next()
      } else {
        next('/')
      }
    } catch (error) {
      console.error('检查用户权限失败:', error)
      next({ path: '/login', query: { redirect: to.fullPath } })
    }
  } else {
    next()
  }
})

export default router