<template>
  <div id="app">
    <!-- 导航栏 -->
    <el-header v-if="!showAuth" class="app-header">
      <div class="header-content">
        <div class="header-left">
          <div class="logo-container">
            <img src="./assets/skipclean-logo.svg" alt="SkipClean Logo" class="logo" />
            <span class="logo-text">SkipClean</span>
          </div>
        </div>
        
        <div class="header-right">
          <template v-if="isLoggedIn">
            <el-dropdown>
              <div class="user-info">
                <el-avatar :size="36" class="user-avatar">
                  {{ userInfo.nickname[0] || 'U' }}
                </el-avatar>
                <span class="user-name">{{ userInfo.nickname }}</span>
                <el-icon class="el-icon--right"><ArrowDown /></el-icon>
              </div>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item>个人中心</el-dropdown-item>
                  <el-dropdown-item divided @click="handleLogout">退出登录</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
          <template v-else>
            <el-button type="primary" plain @click="showAuthModal">登录/注册</el-button>
          </template>
        </div>
      </div>
    </el-header>
    
    <!-- 主内容区 -->
      <main class="app-main" v-if="showRouterView">
        <transition name="fade" mode="out-in">
          <Home />
        </transition>
      </main>
      
      <!-- 认证模态框 -->
      <el-dialog
        v-model="showAuth"
        title=""
        width="480px"
        :show-close="false"
        :modal="true"
        :destroy-on-close="false"
        class="auth-dialog"
      >
        <Login
          v-if="authView === 'login'"
          @switch-to-register="switchToRegister"
          @login-success="handleAuthSuccess"
        />
        <Register
          v-else
          @switch-to-login="switchToLogin"
          @register-success="handleAuthSuccess"
        />
      </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { ArrowDown } from '@element-plus/icons-vue'
import Login from './views/components/Login.vue'
import Register from './views/components/Register.vue'
import Home from './views/Home.vue'
import { userInfo, isLoggedIn, logout, initUserInfo } from './stores/user.js'

// 认证相关状态
const showAuth = ref(false)
const authView = ref('login')
const showRouterView = ref(true)

// 初始化用户信息
onMounted(() => {
  initUserInfo()
})

// 显示认证模态框
const showAuthModal = () => {
  showAuth.value = true
  authView.value = 'login'
}

// 切换到注册视图
const switchToRegister = () => {
  authView.value = 'register'
}

// 切换到登录视图
const switchToLogin = () => {
  authView.value = 'login'
}

// 处理认证成功
const handleAuthSuccess = () => {
  showAuth.value = false
  ElMessage.success('登录成功')
}

// 处理登出
const handleLogout = () => {
  logout()
  ElMessage.success('已退出登录')
}
</script>

<style>
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  padding: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

#app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

/* 导航栏样式 */
.app-header {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid #f0f0f0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  height: 64px;
  padding: 0;
  position: sticky;
  top: 0;
  z-index: 1000;
}

.header-content {
  max-width: 1400px;
  margin: 0 auto;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
}

.logo-container {
  display: flex;
  align-items: center;
  text-decoration: none;
  color: inherit;
}

.logo {
  width: 36px;
  height: 36px;
  margin-right: 12px;
}

.logo-text {
  font-size: 20px;
  font-weight: 600;
  color: #1677ff;
}

/* 用户信息样式 */
.user-info {
  display: flex;
  align-items: center;
  cursor: pointer;
  padding: 4px 12px;
  border-radius: 20px;
  transition: background-color 0.3s;
}

.user-info:hover {
  background-color: #f5f5f5;
}

.user-avatar {
  margin-right: 8px;
}

.user-name {
  font-weight: 500;
  margin-right: 4px;
}

.login-link {
  text-decoration: none;
}

/* 主内容区样式 */
.app-main {
  flex: 1;
  padding: 24px;
  max-width: 1400px;
  margin: 0 auto;
  width: 100%;
}

/* 认证模态框样式 */
.auth-dialog .el-dialog__header {
  display: none;
}

.auth-dialog .el-dialog__body {
  padding: 0;
}

.el-dialog__wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 过渡动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}


/* 响应式设计 */
@media (max-width: 768px) {
  .header-content {
    padding: 0 16px;
  }
  
  .logo-text {
    font-size: 18px;
  }
  
  .app-main {
    padding: 16px;
  }
  
  .user-name {
    display: none;
  }
}
</style>
