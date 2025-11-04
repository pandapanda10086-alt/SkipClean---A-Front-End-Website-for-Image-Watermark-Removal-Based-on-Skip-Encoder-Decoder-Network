import { ref, computed } from 'vue'
import { authService } from '../services/apiService.js'

// 用户状态管理
const userInfo = ref(null)
const isLoading = ref(false)

// 计算属性
const isLoggedIn = computed(() => !!userInfo.value)

// 初始化用户信息
const initUserInfo = () => {
  // 从apiService获取用户信息
  const user = authService.getCurrentUser()
  if (user) {
    userInfo.value = user
  }
}

// 登录
const login = async (username, password, remember = false) => {
  isLoading.value = true
  
  try {
    // 调用后端登录API
    const response = await authService.login(username, password)
    
    // 构造用户数据对象
    const userData = {
      username,
      nickname: username,
      token: response.token,
      userId: response.userId
    }
    
    userInfo.value = userData
    
    // 保存到本地存储
    authService.setCurrentUser(userData, remember)
    
    return { success: true, user: userData }
  } catch (error) {
    console.error('登录失败:', error)
    return { success: false, error: error.message || '登录失败' }
  } finally {
    isLoading.value = false
  }
}

// 注册
const register = async (username, password, email, phone) => {
  isLoading.value = true
  
  try {
    // 调用后端注册API
    const response = await authService.register(username, password, email, phone)
    
    // 构造用户数据对象
    const newUser = {
      username,
      email,
      phone,
      nickname: username,
      userId: response.userId
    }
    
    return { success: true, user: newUser }
  } catch (error) {
    console.error('注册失败:', error)
    return { success: false, error: error.message || '注册失败' }
  } finally {
    isLoading.value = false
  }
}

// 登出
const logout = () => {
  userInfo.value = null
  
  // 清除本地存储
  localStorage.removeItem('userInfo')
  localStorage.removeItem('rememberMe')
  sessionStorage.removeItem('userInfo')
}

// 更新用户信息
const updateUserInfo = (updates) => {
  if (userInfo.value) {
    userInfo.value = { ...userInfo.value, ...updates }
    
    // 更新本地存储
    const rememberMe = localStorage.getItem('rememberMe') === 'true'
    const storage = rememberMe ? localStorage : sessionStorage
    storage.setItem('userInfo', JSON.stringify(userInfo.value))
  }
}

// 导出
export {
  userInfo,
  isLoading,
  isLoggedIn,
  initUserInfo,
  login,
  register,
  logout,
  updateUserInfo
}