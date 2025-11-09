import axios from 'axios'
import { authService } from './authService.js'

// 基础URL
const baseUrl = 'http://localhost:8060'

// 创建axios实例
const apiClient = axios.create({
  baseURL: baseUrl,
  timeout: 3050000,
  headers: {
    'Content-Type': 'multipart/form-data'
  }
})

// 请求拦截器：添加token
apiClient.interceptors.request.use(
  config => {
    const token = authService.getToken()
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`
    }
    return config
  },
  error => {
    return Promise.reject(error)
  }
)

/**
 * 图片处理服务
 */
const watermarkService = {
  /**
   * 上传图片
   * @param {File} originalFile - 原始图片文件
   * @param {File} maskFile - 掩码图片文件
   * @returns {Promise<Object>} - 返回上传结果
   */
  async uploadImages(originalFile, maskFile) {
    try {
      const formData = new FormData()
      formData.append('originalFile', originalFile)
      formData.append('maskFile', maskFile)
      
      const response = await apiClient.post('/watermark/upload', formData)
      
      if (response.data.code === 200) {
        return {
          success: true,
          recordId: response.data.recordId
        }
      } else {
        return {
          success: false,
          error: response.data.message || '上传失败'
        }
      }
    } catch (error) {
      console.error('上传图片失败:', error)
      return {
        success: false,
        error: error.response?.data?.message || '网络错误，请稍后重试'
      }
    }
  },

  /**
   * 处理图片
   * @param {number} recordId - 记录ID
   * @returns {Promise<Object>} - 返回处理结果
   */
  async processImage(recordId) {
    try {
      const response = await apiClient.post(`/watermark/process?recordId=${recordId}`)
      
      if (response.data.code === 200) {
        return {
          success: true,
          message: response.data.message
        }
      } else if (response.data.code === 401) {
        return {
          success: false,
          error: '登录已过期，请重新登录',
          code: 401
        }
      } else {
        return {
          success: false,
          error: response.data.message || '处理失败'
        }
      }
    } catch (error) {
      console.error('处理图片失败:', error)
      return {
        success: false,
        error: error.response?.data?.message || '网络错误，请稍后重试'
      }
    }
  },

  /**
   * 下载处理后的图片
   * @param {number} recordId - 记录ID
   * @returns {Promise<Object>} - 返回下载结果，包含blob对象
   */
  async downloadResult(recordId) {
    try {
      const response = await apiClient.get(`/watermark/download?recordId=${recordId}`, {
        responseType: 'blob' // 重要：设置响应类型为blob
      })
      
      return {
        success: true,
        blob: response.data,
        filename: `result_${recordId}.png` // 默认文件名
      }
    } catch (error) {
      console.error('下载图片失败:', error)
      return {
        success: false,
        error: error.response?.data ? 
          await new Response(error.response.data).text() : 
          '网络错误，请稍后重试'
      }
    }
  }
}

export default watermarkService