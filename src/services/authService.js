// 认证服务 - 管理用户登录状态
export const authService = {
  // 获取当前用户信息
  getCurrentUser() {
    // 先从localStorage获取
    const localStorageUser = localStorage.getItem('userInfo')
    if (localStorageUser) {
      return JSON.parse(localStorageUser)
    }
    
    // 再从sessionStorage获取
    const sessionStorageUser = sessionStorage.getItem('userInfo')
    if (sessionStorageUser) {
      return JSON.parse(sessionStorageUser)
    }
    
    return null
  },
  
  // 设置用户信息
  setCurrentUser(userInfo, remember = false) {
    if (remember) {
      localStorage.setItem('userInfo', JSON.stringify(userInfo))
      localStorage.setItem('rememberMe', 'true')
      // 清除sessionStorage中的用户信息
      sessionStorage.removeItem('userInfo')
    } else {
      sessionStorage.setItem('userInfo', JSON.stringify(userInfo))
      // 清除localStorage中的用户信息
      localStorage.removeItem('userInfo')
      localStorage.removeItem('rememberMe')
    }
  },
  
  // 检查是否已登录
  isAuthenticated() {
    return !!this.getCurrentUser()
  },
  
  // 登出
  logout() {
    localStorage.removeItem('userInfo')
    localStorage.removeItem('rememberMe')
    sessionStorage.removeItem('userInfo')
  },
  
  // 获取token
  getToken() {
    const user = this.getCurrentUser()
    return user ? user.token : null
  },
  
  // 获取用户名/昵称
  getUserName() {
    const user = this.getCurrentUser()
    return user ? user.nickname || user.email.split('@')[0] : ''
  }
}