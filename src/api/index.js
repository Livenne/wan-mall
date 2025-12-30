import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
})

const backendApi = axios.create({
  baseURL: '/api',
  timeout: 10000,
})

function setBackendToken(token){
  if (token){
    backendApi.defaults.headers.common['Authorization'] = `Bearer ${token}`
  } else {
    delete backendApi.defaults.headers.common['Authorization']
  }
}

function setToken(token){
  if (token){
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`
    localStorage.setItem('wan_token', token)
  } else {
    delete api.defaults.headers.common['Authorization']
    localStorage.removeItem('wan_token')
  }
}

const stored = localStorage.getItem('wan_token')
if (stored){ setToken(stored) }

api.interceptors.request.use(config => {
  try{
    const t = localStorage.getItem('wan_token')
    if (t){ config.headers = config.headers || {}; config.headers['Authorization'] = `Bearer ${t}` }
  }catch(e){}
  return config
})

backendApi.interceptors.request.use(config => {
  try{
    const t = localStorage.getItem('wan_token')
    if (t){ config.headers = config.headers || {}; config.headers['Authorization'] = `Bearer ${t}` }
  }catch(e){}
  return config
})

api.interceptors.response.use(response => {
  const body = response && response.data
  if (!body) return Promise.reject({ message: '空响应' })
  if (body.code === 200) return body
  if (body.code === 401) {
    setToken(null)
    return Promise.reject(body)
  }
  return Promise.reject(body)
}, error => {
  const body = error?.response?.data
  if (body?.code === 401) setToken(null)
  return Promise.reject(body || { message: error.message || '网络错误' })
})

backendApi.interceptors.response.use(response => {
  const body = response && response.data
  if (!body) return Promise.reject({ message: '空响应' })
  if (body.code === 200) return body
  if (body.code === 401) {
    setToken(null)
    return Promise.reject(body)
  }
  return Promise.reject(body)
}, error => {
  const body = error?.response?.data
  if (body?.code === 401) setToken(null)
  return Promise.reject(body || { message: error.message || '网络错误' })
})

export const auth = {
  login(data){ return api.post('/auth/login', data) },
  register(data){ return api.post('/auth/register', data) },
}

export const goods = {
  recommend(){ return api.get('/goods/recommend') },
  list(){ return api.get('/goods/recommend') },
  search(kw){ return api.get('/goods/search', { params: { kw } }) },
  comments(id){ return api.get(`/goods/get/${id}/comments`) },
  detail(id){ return api.get(`/goods/get/${id}`) }
}

export const shop = {
  addCart(id){ return api.post(`/shop/cart/add/${id}`) },
  subCart(id){ return api.post(`/shop/cart/sub/${id}`) },
  removeCart(id){ return api.post(`/shop/cart/remove/${id}`) },
  createOrder(data){ return api.post('/shop/order/create', data) },
  payOrder(data){ return api.post('/shop/order/pay', data) }
}

export const user = {
  favorite(id){ return api.get(`/user/favorite/${id}`) }
}

user.cart = function(){ return api.get('/user/cart') }
user.favorites = function(){ return api.get('/user/favorites') }
user.orders = function(){ return api.get('/user/orders') }

user.addrs = function(){ return api.get('/user/addr') }
user.addAddr = function(data){ return api.post('/user/addr/add', data) }
user.removeAddr = function(id){ return api.post(`/user/addr/remove/${id}`) }
user.updateAddr = function(id, data){ return api.post(`/user/addr/update/${id}`, data) }
user.setDefaultAddr = function(id){ return api.post(`/user/addr/setdef/${id}`) }

user.profile = function(){ return api.get('/user/profile') }
user.updateProfile = function(data){ return api.post('/user/profile/update', data) }

user.updateAvatar = function(data){ return api.post('/user/avatar/update', data) }
user.updateNickname = function(data){ return api.post('/user/nickname/update', data) }
user.updatePassword = function(data){ return api.post('/user/password/update', data) }

user.toggleFavorite = function(id){ return api.post(`/user/favorite/${id}`) }

export const admin = {
  userList: function(){ return api.get('/admin/user/list') },
  deleteUser: function(id){ return backendApi.post(`/admin/user/delete/${id}`) },
  addUser: function(data){ return backendApi.post('/admin/user/add', data) },
  updateUser: function(id, data){ return backendApi.post(`/admin/user/update/${id}`, data) }
}

export const adminGoods = {
  remove: function(id){ return backendApi.post(`/admin/goods/remove/${id}`) },
  add: function(data){ return backendApi.post('/admin/goods/add', data) },
  update: function(id, data){ return backendApi.post(`/admin/goods/update/${id}`, data) }
}

export const order = {
  create: async (data) => {
    const response = await api.post('/shop/order/create', data);
    return response.data;
  },
  
  pay: async (data) => {
    const response = await api.post('/shop/order/pay', data);
    return response.data;
  }
};

export const comment = {
  add: async (data) => {
    const response = await api.post('/shop/comment', data);
    return response.data;
  }
};

export { api as default, setToken }