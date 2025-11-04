<template>
  <div class="auth-page">
    <Login
      v-if="currentView === 'login'"
      @switch-to-register="switchToRegister"
      @login-success="handleAuthSuccess"
    />
    <Register
      v-else
      @switch-to-login="switchToLogin"
      @register-success="handleAuthSuccess"
    />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import Login from './components/Login.vue'
import Register from './components/Register.vue'

const router = useRouter()
const currentView = ref('login')

// 切换到注册页面
const switchToRegister = () => {
  currentView.value = 'register'
}

// 切换到登录页面
const switchToLogin = () => {
  currentView.value = 'login'
}

// 处理认证成功
const handleAuthSuccess = (userInfo) => {
  // 保存用户信息到状态管理（在实际项目中应该使用Vuex或Pinia）
  sessionStorage.setItem('userInfo', JSON.stringify(userInfo))
  
  // 跳转到首页或用户之前访问的页面
  const redirectPath = sessionStorage.getItem('redirectPath') || '/'
  router.push(redirectPath)
}
</script>

<style scoped>
.auth-page {
  min-height: 100vh;
  width: 100%;
}
</style>