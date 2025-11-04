<template>
  <div class="app-container">
    <!-- 顶部导航栏 -->
    <WatermarkNavbar />
    
    <!-- 主要内容区域 - 渐变背景 -->
    <main class="main-content gradient-bg">
      <!-- 头部介绍区域 -->
      <section class="header-section">
        <div class="header-content">
          <h1 class="main-title">SkipClean - AI智能图片去水印工具</h1>
          <p class="subtitle">简单几步，轻松移除图片中的水印，保留原图高清质量</p>
          <div class="steps-container">
            <div class="step-item">
              <div class="step-number">1</div>
              <div class="step-text">上传带水印图片</div>
            </div>
            <div class="step-arrow">→</div>
            <div class="step-item">
              <div class="step-number">2</div>
              <div class="step-text">上传掩码图片</div>
            </div>
            <div class="step-arrow">→</div>
            <div class="step-item">
              <div class="step-number">3</div>
              <div class="step-text">一键去水印</div>
            </div>
          </div>
        </div>
      </section>
      
      <!-- 特性介绍 -->
      <section class="features-section">
        <div class="feature-card">
          <div class="feature-icon">
            <el-icon><Picture /></el-icon>
          </div>
          <h3>支持多种格式</h3>
          <p>支持JPG/PNG/BMP/WEBP等主流图片格式，满足不同需求</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon">
            <el-icon><Cpu /></el-icon>
          </div>
          <h3>AI智能处理</h3>
          <p>采用先进的AI算法，精准识别并移除水印，还原图片质量</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon">
            <el-icon><Lock /></el-icon>
          </div>
          <h3>隐私安全</h3>
          <p>本地处理图片，不上传到服务器，保护您的隐私安全</p>
        </div>
      </section>
      
      <!-- 上传区域 -->
      <section class="upload-section">
        <h2 class="section-title">开始去水印</h2>
        <UploadArea
          :watermarkImage="watermarkImage"
          :maskImage="maskImage"
          @update:watermarkImage="handleWatermarkImageChange"
          @update:maskImage="handleMaskImageChange"
        />
        
        <!-- 处理按钮 -->
        <div class="process-button-container">
          <el-button
            type="primary"
            size="large"
            :disabled="!canProcess || isProcessing"
            @click="processImage"
            :loading="isProcessing"
          >
            {{ isProcessing ? '处理中...' : '开始处理' }}
          </el-button>
        </div>
      </section>
      
      <!-- 结果区域 -->
      <ResultArea
        v-if="showResult"
        :originalImage="watermarkImageUrl"
        :resultImage="resultImageUrl"
        @download="downloadResult"
      />
      
      <!-- 使用说明 -->
      <section class="instruction-section" v-if="!showResult">
        <h2 class="section-title">使用说明</h2>
        <div class="instruction-content">
          <div class="instruction-step">
            <div class="step-icon">
              <el-icon><Upload /></el-icon>
            </div>
            <div class="step-content">
              <div class="step-number">01</div>
              <div class="step-text">上传需要去除水印的图片</div>
            </div>
          </div>
          
          <div class="instruction-step">
            <div class="step-icon">
              <el-icon><Edit /></el-icon>
            </div>
            <div class="step-content">
              <div class="step-number">02</div>
              <div class="step-text">上传与原图相同尺寸的掩码图片，用黑色标记水印区域</div>
            </div>
          </div>
          
          <div class="instruction-step">
            <div class="step-icon">
              <el-icon><Cpu /></el-icon>
            </div>
            <div class="step-content">
              <div class="step-number">03</div>
              <div class="step-text">点击"开始处理"按钮，系统将自动去除水印</div>
            </div>
          </div>
          
          <div class="instruction-step">
            <div class="step-icon">
              <el-icon><Download /></el-icon>
            </div>
            <div class="step-content">
              <div class="step-number">04</div>
              <div class="step-text">处理完成后，可以预览并下载去水印后的图片</div>
            </div>
          </div>
        </div>
      </section>
    </main>
    
      <!-- 页脚 -->
    <footer class="footer">
      <p>© 2025 SkipClean | 智能图片去水印解决方案</p>
    </footer>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import WatermarkNavbar from './components/WatermarkNavbar.vue'
import UploadArea from './components/UploadArea.vue'
import ResultArea from './components/ResultArea.vue'
import { Picture, Cpu, Lock, Upload, Edit, Download } from '@element-plus/icons-vue'
import watermarkService from '../services/watermarkService.js'
import { authService } from '../services/authService.js'

// 文件引用
const watermarkImage = ref(null)
const maskImage = ref(null)

// 图片URL用于预览
const watermarkImageUrl = ref('')
const maskImageUrl = ref('')
const resultImageUrl = ref('')

// 状态管理
const isProcessing = ref(false)
const showResult = ref(false)
let recordId = null // 用于存储上传返回的记录ID

// 计算属性：判断是否可以处理图片
const canProcess = computed(() => {
  return watermarkImage.value && maskImage.value && authService.isAuthenticated()
})

// 处理水印图片变化
const handleWatermarkImageChange = (file) => {
  watermarkImage.value = file
  if (file) {
    // 释放之前的URL以避免内存泄漏
    if (watermarkImageUrl.value) {
      URL.revokeObjectURL(watermarkImageUrl.value)
    }
    watermarkImageUrl.value = URL.createObjectURL(file)
  }
}

// 处理掩码图片变化
const handleMaskImageChange = (file) => {
  maskImage.value = file
  if (file) {
    // 释放之前的URL以避免内存泄漏
    if (maskImageUrl.value) {
      URL.revokeObjectURL(maskImageUrl.value)
    }
    maskImageUrl.value = URL.createObjectURL(file)
  }
}

// 处理图片去水印
const processImage = async () => {
  if (!authService.isAuthenticated()) {
    ElMessage.warning('请先登录')
    return
  }
  
  if (!canProcess.value) {
    ElMessage.warning('请上传两张图片')
    return
  }
  
  isProcessing.value = true
  showResult.value = false
  
  try {
    // 1. 上传图片
    ElMessage.info('正在上传图片...')
    const uploadResult = await watermarkService.uploadImages(watermarkImage.value, maskImage.value)
    
    if (!uploadResult.success) {
      if (uploadResult.code === 401) {
        ElMessage.error('登录已过期，请重新登录')
        // 可以在这里添加跳转到登录页面的逻辑
      } else {
        ElMessage.error(uploadResult.error || '上传失败')
      }
      return
    }
    
    recordId = uploadResult.recordId
    ElMessage.info('图片上传成功，正在处理...')
    
    // 2. 处理图片
    const processResult = await watermarkService.processImage(recordId)
    
    if (!processResult.success) {
      if (processResult.code === 401) {
        ElMessage.error('登录已过期，请重新登录')
      } else {
        ElMessage.error(processResult.error || '处理失败')
      }
      return
    }
    
    // 3. 下载处理结果
    ElMessage.info('处理成功，正在获取结果...')
    const downloadResult = await watermarkService.downloadResult(recordId)
    
    if (!downloadResult.success) {
      if (downloadResult.code === 401) {
        ElMessage.error('登录已过期，请重新登录')
      } else {
        ElMessage.error(downloadResult.error || '获取结果失败')
      }
      return
    }
    
    // 显示结果
    if (resultImageUrl.value) {
      URL.revokeObjectURL(resultImageUrl.value)
    }
    
    resultImageUrl.value = URL.createObjectURL(downloadResult.blob)
    showResult.value = true
    ElMessage.success('处理成功')
  } catch (error) {
    console.error('处理图片失败:', error)
    ElMessage.error('处理失败，请重试')
  } finally {
    isProcessing.value = false
  }
}

// 下载结果图片
const downloadResult = async () => {
  if (!recordId) {
    ElMessage.warning('没有可下载的图片')
    return
  }
  
  try {
    const result = await watermarkService.downloadResult(recordId)
    
    if (!result.success) {
      ElMessage.error(result.error || '下载失败')
      return
    }
    
    const timestamp = Date.now()
    const fileName = `watermark_removed_${timestamp}.png`
    
    // 创建下载链接
    const a = document.createElement('a')
    const url = URL.createObjectURL(result.blob)
    a.href = url
    a.download = fileName
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    
    // 释放URL
    setTimeout(() => URL.revokeObjectURL(url), 100)
    
    ElMessage.success('下载成功')
  } catch (error) {
    console.error('下载失败:', error)
    ElMessage.error('下载失败，请重试')
  }
}

// 清理函数：组件卸载时释放URL
import { onUnmounted } from 'vue'
onUnmounted(() => {
  if (watermarkImageUrl.value) URL.revokeObjectURL(watermarkImageUrl.value)
  if (maskImageUrl.value) URL.revokeObjectURL(maskImageUrl.value)
  if (resultImageUrl.value) URL.revokeObjectURL(resultImageUrl.value)
})
</script>

<style scoped>
.app-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: #f5f7fa;
  background-image: 
    linear-gradient(120deg, rgba(22, 119, 255, 0.05) 0%, transparent 50%),
    linear-gradient(60deg, rgba(22, 119, 255, 0.03) 0%, transparent 50%);
}

.main-content {
  flex: 1;
  padding: 40px 20px;
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
  position: relative;
}

.gradient-bg {
  background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 25%, #e0e7ff 50%, #fce7f3 75%, #fef3c7 100%);
  background-size: 200% 200%;
  animation: gradientFlow 15s ease infinite;
}

@keyframes gradientFlow {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}

/* 头部介绍区域 */
.header-section {
  text-align: center;
  margin-bottom: 60px;
  padding: 60px 20px;
  background: linear-gradient(135deg, #1677ff 0%, #36cfc9 100%);
  color: white;
  border-radius: 20px;
  box-shadow: 0 10px 30px rgba(22, 119, 255, 0.2);
  position: relative;
  overflow: hidden;
}

.header-section::before {
  content: '';
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);
  animation: floating 8s ease-in-out infinite;
}

@keyframes floating {
  0%, 100% { transform: translate(0, 0) rotate(0deg); }
  25% { transform: translate(10px, -10px) rotate(2deg); }
  50% { transform: translate(0, 10px) rotate(0deg); }
  75% { transform: translate(-10px, -5px) rotate(-2deg); }
}

.main-title {
  font-size: 42px;
  margin-bottom: 16px;
  font-weight: 600;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.subtitle {
  font-size: 18px;
  margin-bottom: 40px;
  opacity: 0.9;
}

.steps-container {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
  flex-wrap: wrap;
}

.step-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.step-number {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 18px;
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
}

.step-item:hover .step-number {
  transform: scale(1.1);
  background-color: rgba(255, 255, 255, 0.3);
}

.step-text {
  font-size: 16px;
  font-weight: 500;
}

.step-arrow {
  font-size: 24px;
  font-weight: bold;
  opacity: 0.8;
}

/* 特性介绍 */
.features-section {
  display: flex;
  gap: 30px;
  margin-bottom: 60px;
  justify-content: center;
  flex-wrap: wrap;
}

.feature-card {
  background: white;
  padding: 30px;
  border-radius: 15px;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.08);
  text-align: center;
  max-width: 320px;
  flex: 1;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  overflow: hidden;
  position: relative;
}

.feature-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #1677ff, #36cfc9);
}

.feature-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.12);
}

.feature-icon {
  width: 80px;
  height: 80px;
  background-color: #ecf5ff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 20px;
  font-size: 32px;
  color: #1677ff;
}

.feature-card h3 {
  margin-bottom: 12px;
  font-size: 20px;
  color: #303133;
}

.feature-card p {
  color: #606266;
  font-size: 15px;
  line-height: 1.6;
}

/* 上传区域 */
.upload-section {
  margin-bottom: 60px;
}

.section-title {
  text-align: center;
  font-size: 28px;
  margin-bottom: 40px;
  color: #303133;
  position: relative;
}

.section-title::after {
  content: '';
  display: block;
  width: 60px;
  height: 4px;
  background: linear-gradient(90deg, #1677ff, #36cfc9);
  margin: 15px auto 0;
  border-radius: 2px;
}

.process-button-container {
  text-align: center;
  margin: 40px 0;
}

.process-button-container .el-button--primary {
  background: linear-gradient(135deg, #1677ff, #36cfc9);
  border: none;
  padding: 14px 40px;
  font-size: 18px;
  font-weight: 600;
  border-radius: 50px;
  box-shadow: 0 4px 20px rgba(22, 119, 255, 0.3);
  transition: all 0.3s ease;
  overflow: hidden;
  position: relative;
  z-index: 1;
}

.process-button-container .el-button--primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 30px rgba(22, 119, 255, 0.4);
  background: linear-gradient(135deg, #36cfc9, #1677ff);
}

.process-button-container .el-button--primary::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: 0;
  height: 0;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  transform: translate(-50%, -50%);
  transition: width 0.6s, height 0.6s;
  z-index: -1;
}

.process-button-container .el-button--primary:hover::before {
  width: 300px;
  height: 300px;
}

/* 使用说明 */
.instruction-section {
  background: white;
  padding: 40px;
  border-radius: 20px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.06);
  margin-bottom: 60px;
  position: relative;
  overflow: hidden;
  border: 1px solid #f5f5f5;
  background: rgba(255, 255, 255, 0.97);
  backdrop-filter: blur(10px);
}

.instruction-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #1677ff 0%, #36cfc9 100%);
  border-radius: 4px 4px 0 0;
}

.instruction-content {
  max-width: 800px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.instruction-step {
  display: flex;
  align-items: flex-start;
  gap: 20px;
  padding: 20px;
  background: linear-gradient(135deg, #f8f9fa 0%, #f0f2f5 100%);
  border-radius: 12px;
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
  position: relative;
  overflow: hidden;
}

.instruction-step::after {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 4px;
  background: linear-gradient(180deg, #1677ff 0%, #36cfc9 100%);
  border-radius: 4px;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.instruction-step:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.1);
  background: linear-gradient(135deg, #e6f7ff 0%, #f0f9ff 100%);
}

.instruction-step:hover::after {
  opacity: 1;
}

.step-icon {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: linear-gradient(135deg, #1677ff 0%, #36cfc9 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 4px 16px rgba(22, 119, 255, 0.2);
  transition: all 0.3s ease;
}

.instruction-step:hover .step-icon {
  transform: scale(1.1) rotate(5deg);
  box-shadow: 0 6px 24px rgba(22, 119, 255, 0.3);
}

.step-icon .el-icon {
  font-size: 24px;
  color: white;
}

.step-content {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 16px;
}

.step-number {
  font-size: 20px;
  font-weight: 700;
  color: #1677ff;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  flex-shrink: 0;
}

.step-text {
  font-size: 16px;
  color: #303133;
  line-height: 1.6;
  font-weight: 500;
}

/* 响应式设计 - 使用说明 */
@media (max-width: 768px) {
  .instruction-section {
    padding: 30px 20px;
    margin-bottom: 40px;
  }
  
  .instruction-step {
    padding: 16px;
    gap: 16px;
  }
  
  .step-icon {
    width: 44px;
    height: 44px;
  }
  
  .step-icon .el-icon {
    font-size: 20px;
  }
  
  .step-content {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .step-number {
    font-size: 18px;
  }
  
  .step-text {
    font-size: 15px;
  }
}

@media (max-width: 480px) {
  .instruction-section {
    padding: 24px 16px;
  }
  
  .instruction-step {
    gap: 12px;
  }
  
  .step-icon {
    width: 40px;
    height: 40px;
  }
  
  .step-icon .el-icon {
    font-size: 18px;
  }
  
  .step-text {
    font-size: 14px;
  }
}

/* 页脚 */
.footer {
  text-align: center;
  padding: 30px;
  background-color: white;
  border-top: 1px solid #ebeef5;
  margin-top: auto;
}

.footer p {
  margin: 0;
  color: #606266;
  font-size: 14px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .main-content {
    padding: 20px 15px;
  }
  
  .header-section {
    padding: 40px 15px;
    margin-bottom: 40px;
  }
  
  .main-title {
    font-size: 28px;
  }
  
  .subtitle {
    font-size: 16px;
  }
  
  .features-section {
    flex-direction: column;
    gap: 20px;
  }
  
  .step-arrow {
    display: none;
  }
  
  .steps-container {
    flex-direction: column;
    gap: 30px;
  }
  
  .section-title {
    font-size: 24px;
  }
}
</style>