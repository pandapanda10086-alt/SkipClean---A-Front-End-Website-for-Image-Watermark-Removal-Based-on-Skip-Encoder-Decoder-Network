import { createRouter, createWebHistory } from 'vue-router'
import { isLoggedIn, initUserInfo } from '../stores/user.js'

// 导入页面组件
const Home = () => import('../views/Home.vue')
const Auth = () => import('../views/Auth.vue')

// 初始化用户信息
initUserInfo()

// 路由配置
const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home,
    meta: {
      requiresAuth: false // 首页暂时不需要登录
    }
  },
  {
    path: '/auth',
    name: 'Auth',
    component: Auth,
    meta: {
      requiresAuth: false,
      hideNav: true // 在登录注册页面隐藏导航栏
    }
  },
  // 404页面
  {
    path: '/:pathMatch(.*)*',
    redirect: '/' // 未匹配的路由重定向到首页
  }
]

// 创建路由实例
const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
  // 如果页面需要登录但用户未登录
  if (to.meta.requiresAuth && !isLoggedIn.value) {
    // 保存用户想要访问的页面
    sessionStorage.setItem('redirectPath', to.fullPath)
    // 重定向到登录页面
    next('/auth')
  } else {
    next()
  }
})

export default router