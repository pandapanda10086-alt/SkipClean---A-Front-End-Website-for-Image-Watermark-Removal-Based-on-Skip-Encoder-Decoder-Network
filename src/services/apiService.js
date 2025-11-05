// API服务 - 与后端交互的核心服务

// 后端基础URL
const baseUrl = "http://localhost:8060";

// 创建axios实例
const createAxiosInstance = () => {
  // 创建基本的请求函数
  const request = async (url, options = {}) => {
    try {
      // 构建完整URL
      const fullUrl = `${baseUrl}${url}`;
      
      // 处理请求选项
      const config = {
        method: options.method || 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      };
      
      // 添加token（如果有）
      const token = getToken();
      if (token) {
        config.headers['Authorization'] = `Bearer ${token}`;
      }
      
      // 处理FormData
      if (options.formData) {
        delete config.headers['Content-Type'];
        config.body = options.formData;
      } else if (options.body) {
        config.body = JSON.stringify(options.body);
      }
      
      // 发送请求
      const response = await fetch(fullUrl, config);
      
      // 处理非JSON响应（如文件下载）
      if (url.includes('/download')) {
        return response;
      }
      
      // 解析JSON响应
      const data = await response.json();
      
      // 处理错误
      if (!response.ok || data.code !== 200) {
        throw new Error(data.message || '请求失败');
      }
      
      return data;
    } catch (error) {
      console.error('API请求错误:', error);
      throw error;
    }
  };
  
  return {
    get: (url, options = {}) => request(url, { ...options, method: 'GET' }),
    post: (url, options = {}) => request(url, { ...options, method: 'POST' }),
    put: (url, options = {}) => request(url, { ...options, method: 'PUT' }),
    delete: (url, options = {}) => request(url, { ...options, method: 'DELETE' }),
  };
};

// 获取token
const getToken = () => {
  const user = JSON.parse(localStorage.getItem('userInfo') || sessionStorage.getItem('userInfo') || 'null');
  return user ? user.token : null;
};

// 用户认证服务
export const authService = {
  // 用户注册
  async register(username, password, email, phone) {
    const api = createAxiosInstance();
    const formData = new FormData();
    formData.append('username', username);
    formData.append('password', password);
    formData.append('email', email);
    if (phone) {
      formData.append('phone', phone);
    }
    return api.post('/user/register', {
      formData
    });
  },
  
  // 用户登录
  async login(username, password) {
    const api = createAxiosInstance();
    const formData = new FormData();
    formData.append('username', username);
    formData.append('password', password);
    return api.post('/user/login', {
      formData
    });
  },
  
  // 获取当前用户信息
  getCurrentUser() {
    const localStorageUser = localStorage.getItem('userInfo');
    if (localStorageUser) {
      return JSON.parse(localStorageUser);
    }
    
    const sessionStorageUser = sessionStorage.getItem('userInfo');
    if (sessionStorageUser) {
      return JSON.parse(sessionStorageUser);
    }
    
    return null;
  },
  
  // 设置用户信息
  setCurrentUser(userInfo, remember = false) {
    if (remember) {
      localStorage.setItem('userInfo', JSON.stringify(userInfo));
      localStorage.setItem('rememberMe', 'true');
      sessionStorage.removeItem('userInfo');
    } else {
      sessionStorage.setItem('userInfo', JSON.stringify(userInfo));
      localStorage.removeItem('userInfo');
      localStorage.removeItem('rememberMe');
    }
  },
  
  // 检查是否已登录
  isAuthenticated() {
    return !!this.getCurrentUser();
  },
  
  // 登出
  logout() {
    localStorage.removeItem('userInfo');
    localStorage.removeItem('rememberMe');
    sessionStorage.removeItem('userInfo');
  },
  
  // 获取token
  getToken() {
    return getToken();
  },
  
  // 获取用户名
  getUserName() {
    const user = this.getCurrentUser();
    return user ? user.username || user.email.split('@')[0] : '';
  }
};

// 图片处理服务
export const watermarkService = {
  // 上传图片
  async uploadImages(originalFile, maskFile) {
    const api = createAxiosInstance();
    const formData = new FormData();
    formData.append('originalFile', originalFile);
    formData.append('maskFile', maskFile);
    
    return api.post('/watermark/upload', {
      formData
    });
  },
  
  // 处理图片
  async processImage(recordId) {
    const api = createAxiosInstance();
    return api.post(`/watermark/process?recordId=${recordId}`);
  },
  
  // 下载结果图
  async downloadResult(recordId) {
    const api = createAxiosInstance();
    const response = await api.get(`/watermark/download?recordId=${recordId}`);
    
    // 处理文件下载
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `result_${recordId}.jpg`;
    document.body.appendChild(a);
    a.click();
    
    // 清理
    setTimeout(() => {
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    }, 100);
    
    return response;
  }
};

// 导出默认服务
export default {
  auth: authService,
  watermark: watermarkService
};