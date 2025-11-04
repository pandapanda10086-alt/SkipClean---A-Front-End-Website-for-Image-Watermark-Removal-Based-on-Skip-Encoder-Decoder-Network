<template>
  <nav class="navbar">
    <div class="navbar-container">
      <!-- Logo 和 网站名称 -->
      <div class="logo-section">
        <div class="logo">
          <img src="../../assets/skipclean-logo.svg" alt="SkipClean Logo" class="logo-image" />
        </div>
        
        <div class="site-name">
          <h1>SkipClean</h1>
        </div>
      </div>
      
      <!-- 用户区域 -->
      <div class="user-section">
        <!-- 已登录状态 -->
        <div class="user-info" v-if="isLoggedIn">
          <el-dropdown @command="handleDropdownCommand">
            <span class="user-name">{{ userName }}</span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item>个人中心</el-dropdown-item>
                <el-dropdown-item divided @click="handleLogout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
        
        <!-- 未登录状态 -->
        <div class="auth-buttons" v-else>
          <el-button type="text" @click="$emit('show-login')" class="login-btn">登录</el-button>
          <el-button type="primary" @click="$emit('show-register')" class="register-btn">注册</el-button>
        </div>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import { authService } from '../../services/authService'

// 定义emits
const emit = defineEmits(['show-login', 'show-register', 'logout'])

// 用户状态
const isLoggedIn = ref(false)
const userName = ref('')

// 更新用户状态
const updateUserStatus = () => {
  isLoggedIn.value = authService.isAuthenticated()
  userName.value = isLoggedIn.value ? authService.getUserName() : ''
}

// 处理退出登录
const handleLogout = () => {
  authService.logout()
  updateUserStatus()
  ElMessage.success('已退出登录')
  emit('logout')
}

// 处理下拉菜单命令
const handleDropdownCommand = (command) => {
  // 可以根据command处理不同的操作
  console.log('Dropdown command:', command)
}

// 监听storage变化，同步登录状态
const handleStorageChange = () => {
  updateUserStatus()
}

// 组件挂载时初始化
onMounted(() => {
  updateUserStatus()
  window.addEventListener('storage', handleStorageChange)
})

// 组件卸载时清理
onUnmounted(() => {
  window.removeEventListener('storage', handleStorageChange)
})
</script>

<style scoped>
.navbar {
  background: linear-gradient(90deg, #1677ff, #36cfc9);
  box-shadow: 0 4px 20px rgba(22, 119, 255, 0.2);
  position: sticky;
  top: 0;
  z-index: 1000;
  backdrop-filter: blur(10px);
}

.navbar-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 24px;
  max-width: 1200px;
  margin: 0 auto;
  transition: padding 0.3s ease;
}

.logo-section {
  display: flex;
  align-items: center;
}

.logo {
  margin-right: 12px;
}

.logo-image {
  width: 44px;
  height: 44px;
  transition: transform 0.3s ease;
}

.logo:hover .logo-image {
  transform: scale(1.1) rotate(5deg);
}

.site-name h1 {
  margin: 0;
  font-size: 26px;
  color: white;
  font-weight: 700;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease;
}

.site-name:hover h1 {
  transform: scale(1.05);
}

/* 用户区域样式 */
.user-section {
  display: flex;
  align-items: center;
}

/* 用户信息样式 */
.user-info {
  cursor: pointer;
}

.user-name {
  color: white;
  font-size: 16px;
  font-weight: 500;
  position: relative;
  padding-right: 20px;
  transition: color 0.3s ease;
}

.user-name:hover {
  color: #f0f9ff;
}

.user-name::after {
  content: '▼';
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%) scale(0.7);
  transition: transform 0.3s ease;
}

.user-info:hover .user-name::after {
  transform: translateY(-50%) scale(0.7) rotate(180deg);
}

/* 登录注册按钮样式 */
.auth-buttons {
  display: flex;
  gap: 12px;
  align-items: center;
}

.login-btn {
  color: white;
  font-size: 16px;
  padding: 8px 16px;
  border-radius: 50px;
  transition: all 0.3s ease;
}

.login-btn:hover {
  background-color: rgba(255, 255, 255, 0.1);
  color: #f0f9ff;
}

.register-btn {
  background-color: white;
  color: #1677ff;
  font-size: 16px;
  font-weight: 600;
  padding: 8px 20px;
  border-radius: 50px;
  border: none;
  transition: all 0.3s ease;
}

.register-btn:hover {
  background-color: #f0f9ff;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(255, 255, 255, 0.3);
}

/* 下拉菜单样式 */
:deep(.el-dropdown-menu) {
  border-radius: 12px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
  border: 1px solid #f0f0f0;
  overflow: hidden;
}

:deep(.el-dropdown-item) {
  padding: 12px 20px;
  font-size: 15px;
  transition: all 0.3s ease;
}

:deep(.el-dropdown-item:hover) {
  background-color: #f0f9ff;
  color: #1677ff;
}

:deep(.el-dropdown-item__divider) {
  margin: 4px 0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .navbar-container {
    padding: 10px 16px;
  }
  
  .site-name h1 {
    font-size: 20px;
  }
  
  .logo-image {
    width: 36px;
    height: 36px;
  }
  
  .login-btn,
  .register-btn {
    font-size: 14px;
    padding: 6px 12px;
  }
  
  .user-name {
    font-size: 14px;
    padding-right: 18px;
  }
}

@media (max-width: 480px) {
  .navbar-container {
    padding: 8px 12px;
  }
  
  .site-name h1 {
    font-size: 18px;
  }
  
  .logo-image {
    width: 32px;
    height: 32px;
  }
  
  .logo {
    margin-right: 8px;
  }
}
  </style>