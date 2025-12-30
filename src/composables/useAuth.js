import { ref, computed } from 'vue'
import { user, setToken } from '../api'

const token = ref(localStorage.getItem('wan_token') || '')

function loginWithToken(t){
  token.value = t
  setToken(t)
}

function logout(){
  token.value = ''
  setToken(null)
}

const isLoggedIn = computed(()=>!!token.value)

async function getUserProfile(){
  if (!token.value) return null
  try {
    const response = await user.profile()
    return response.data || {}
  } catch (error) {
    console.error('获取用户信息失败:', error)
    return null
  }
}

export function useAuth(){
  return { token, isLoggedIn, loginWithToken, logout, getUserProfile }
}

export default useAuth