<template>
  <div class="upload-area">
    <div class="upload-column">
      <h3>带水印图片上传</h3>
      <el-upload
        class="uploader"
        :action="''"
        :auto-upload="false"
        :on-change="handleWatermarkUpload"
        :before-upload="beforeUpload"
        :file-list="watermarkFileList"
        list-type="picture-card"
        :on-drop="handleDrop"
        :on-dragenter="handleDragEnter"
        :on-dragleave="handleDragLeave"
        :class="{ 'drag-over': isDragging }"
      >
        <div v-if="!watermarkImageUrl" class="upload-content">
          <div class="upload-icon-container">
            <el-icon class="upload-icon"><Plus /></el-icon>
          </div>
          <div class="upload-text">
            <p class="main-text">点击上传</p>
            <p class="sub-text">或拖拽图片到此处</p>
            <p class="file-info">支持 JPG、PNG 格式，最大 5MB</p>
          </div>
        </div>
        <template #file>
          <div class="image-preview">
            <img :src="watermarkImageUrl" alt="带水印图片预览" class="preview-img" />
            <div class="image-mask">
              <div class="file-name">{{ watermarkFileList[0]?.name || '' }}</div>
              <!-- 修复：将 type="text" 替换为 link 属性 -->
              <el-button link class="delete-btn" @click="handleRemove('watermark')">
                <el-icon><Delete /></el-icon>
              </el-button>
            </div>
          </div>
        </template>
      </el-upload>
    </div>
    
    <div class="upload-column">
      <h3>掩码图片上传</h3>
      <el-upload
        class="uploader"
        :action="''"
        :auto-upload="false"
        :on-change="handleMaskUpload"
        :before-upload="beforeUpload"
        :file-list="maskFileList"
        list-type="picture-card"
        :on-drop="handleDrop"
        :on-dragenter="handleDragEnter"
        :on-dragleave="handleDragLeave"
        :class="{ 'drag-over': isDragging }"
      >
        <div v-if="!maskImageUrl" class="upload-content">
          <div class="upload-icon-container">
            <el-icon class="upload-icon"><Plus /></el-icon>
          </div>
          <div class="upload-text">
            <p class="main-text">点击上传</p>
            <p class="sub-text">或拖拽图片到此处</p>
            <p class="file-info">支持 JPG、PNG 格式，最大 5MB</p>
          </div>
        </div>
        <template #file>
          <div class="image-preview">
            <img :src="maskImageUrl" alt="掩码图片预览" class="preview-img" />
            <div class="image-mask">
              <div class="file-name">{{ maskFileList[0]?.name || '' }}</div>
              <!-- 修复：将 type="text" 替换为 link 属性 -->
              <el-button link class="delete-btn" @click="handleRemove('mask')">
                <el-icon><Delete /></el-icon>
              </el-button>
            </div>
          </div>
        </template>
      </el-upload>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus, Delete } from '@element-plus/icons-vue'

// Props
const props = defineProps({
  watermarkImage: {
    type: File,
    default: null
  },
  maskImage: {
    type: File,
    default: null
  }
})

// Emits
const emit = defineEmits(['update:watermarkImage', 'update:maskImage'])

// 图片URL用于预览
const watermarkImageUrl = ref('')
const maskImageUrl = ref('')

// 文件列表（用于element-upload组件）
const watermarkFileList = ref([])
const maskFileList = ref([])

// 拖拽状态
const isDragging = ref(false)

// 监听props变化，更新预览URL（优化：释放旧URL）
watch(() => props.watermarkImage, (newFile, oldFile) => {
  if (oldFile && watermarkImageUrl.value) {
    URL.revokeObjectURL(watermarkImageUrl.value) // 释放旧URL，防止内存泄漏
  }
  if (newFile) {
    watermarkImageUrl.value = URL.createObjectURL(newFile)
    watermarkFileList.value = [{ name: newFile.name, url: watermarkImageUrl.value }]
  } else {
    watermarkImageUrl.value = ''
    watermarkFileList.value = []
  }
}, { immediate: true })

watch(() => props.maskImage, (newFile, oldFile) => {
  if (oldFile && maskImageUrl.value) {
    URL.revokeObjectURL(maskImageUrl.value) // 释放旧URL
  }
  if (newFile) {
    maskImageUrl.value = URL.createObjectURL(newFile)
    maskFileList.value = [{ name: newFile.name, url: maskImageUrl.value }]
  } else {
    maskImageUrl.value = ''
    maskFileList.value = []
  }
}, { immediate: true })

// 组件卸载时彻底释放URL
onUnmounted(() => {
  if (watermarkImageUrl.value) URL.revokeObjectURL(watermarkImageUrl.value)
  if (maskImageUrl.value) URL.revokeObjectURL(maskImageUrl.value)
})

// 处理水印图片上传
const handleWatermarkUpload = (file) => {
  if (beforeUpload(file)) {
    emit('update:watermarkImage', file.raw)
    ElMessage.success('图片上传成功！')
  }
  return false // 阻止默认上传行为
}

// 处理掩码图片上传
const handleMaskUpload = (file) => {
  if (beforeUpload(file)) {
    emit('update:maskImage', file.raw)
    ElMessage.success('图片上传成功！')
  }
  return false // 阻止默认上传行为
}

// 上传前检查
const beforeUpload = (file) => {
  console.log('上传文件:', file.raw);
  
  // 检查文件类型
  const isJPG = file.raw.type == 'image/jpeg'
  const isPNG = file.raw.type == 'image/png'
  console.log('文件类型:', file.raw.type)
  const isImage = isJPG || isPNG
  
  if (!isImage) {
    ElMessage.error('只能上传 JPG 或 PNG 格式的图片！')
    return false
  }
  
  // 检查文件大小（5MB）
  const isLt5M = file.size / 1024 / 1024 < 5
  if (!isLt5M) {
    ElMessage.error('图片大小不能超过 5MB！')
    return false
  }
  
  return true
}

// 处理移除图片
const handleRemove = (type) => {
  if (type === 'watermark') {
    if (watermarkImageUrl.value) URL.revokeObjectURL(watermarkImageUrl.value)
    emit('update:watermarkImage', null)
  } else if (type === 'mask') {
    if (maskImageUrl.value) URL.revokeObjectURL(maskImageUrl.value)
    emit('update:maskImage', null)
  }
  ElMessage.success('图片已移除')
}

// 拖拽事件
const handleDragEnter = () => { isDragging.value = true }
const handleDragLeave = () => { isDragging.value = false }
const handleDrop = () => { isDragging.value = false }
</script>

<style scoped>
.upload-area {
  display: flex;
  gap: 30px;
  margin-bottom: 30px;
  justify-content: center;
  flex-wrap: wrap;
  padding: 0 20px;
}

.upload-column {
  flex: 1;
  min-width: 300px;
  max-width: 450px;
  background-color: #fff;
  padding: 24px;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.06);
  transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
  border: 1px solid #f5f5f5;
  position: relative;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.97);
  backdrop-filter: blur(15px);
}

.upload-column:hover {
  transform: translateY(-3px);
  box-shadow: 0 12px 40px rgba(22, 119, 255, 0.18);
  border-color: #e6f7ff;
}

.upload-column::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 4px;
  background: linear-gradient(90deg, #1677ff 0%, #36cfc9 100%);
  opacity: 0;
  transition: opacity 0.3s ease;
  border-radius: 0 0 16px 16px;
}

.upload-column:hover::after {
  opacity: 1;
}

.upload-column h3 {
  margin-top: 0;
  margin-bottom: 24px;
  font-size: 20px;
  color: #1f2329;
  text-align: center;
  font-weight: 600;
  position: relative;
  display: inline-block;
  left: 50%;
  transform: translateX(-50%);
  letter-spacing: 0.5px;
}

.upload-column h3::after {
  content: '';
  position: absolute;
  bottom: -8px;
  left: 50%;
  transform: translateX(-50%);
  width: 40px;
  height: 3px;
  background: linear-gradient(90deg, #1677ff, #36cfc9);
  border-radius: 2px;
  transition: width 0.3s ease;
}

.upload-column:hover h3::after {
  width: 60px;
}

.uploader {
  display: flex;
  justify-content: center;
}

.upload-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 20px;
  text-align: center;
}

.upload-icon-container {
  position: relative;
  margin-bottom: 20px;
}

.upload-icon-container::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 100px;
  height: 100px;
  background: linear-gradient(135deg, #d6e4ff 0%, #bae0ff 100%);
  border-radius: 50%;
  opacity: 0.3;
  z-index: 0;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% { transform: translate(-50%, -50%) scale(1); opacity: 0.3; }
  50% { transform: translate(-50%, -50%) scale(1.1); opacity: 0.5; }
  100% { transform: translate(-50%, -50%) scale(1); opacity: 0.3; }
}

:deep(.upload-icon) {
  font-size: 50px;
  color: #1677ff;
  transition: all 0.3s ease;
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 80px;
  height: 80px;
  margin: 0 auto;
  border-radius: 50%;
  background: linear-gradient(135deg, #ecf5ff 0%, #f0f9ff 100%);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.12);
}

:deep(.el-upload--picture-card:hover .upload-icon) {
  color: #4096ff;
  transform: scale(1.1) rotate(5deg);
  background: linear-gradient(135deg, #d6e4ff 0%, #bae0ff 100%);
  box-shadow: 0 8px 24px rgba(22, 119, 255, 0.2);
}

.upload-text {
  position: relative;
  z-index: 1;
}

.main-text {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 8px;
  transition: all 0.3s ease;
}

.sub-text {
  font-size: 14px;
  color: #606266;
  margin-bottom: 12px;
  transition: all 0.3s ease;
}

.file-info {
  font-size: 12px;
  color: #909399;
  margin: 0;
  padding: 6px 12px;
  background: rgba(22, 119, 255, 0.05);
  border-radius: 16px;
  display: inline-block;
}

:deep(.el-upload--picture-card:hover .main-text) { color: #1677ff; }
:deep(.el-upload--picture-card:hover .sub-text) { color: #4096ff; }

/* 覆盖Element UI上传组件样式 */
:deep(.el-upload--picture-card) {
  width: 100%;
  height: 360px;
  border: 2px dashed #dcdfe6;
  border-radius: 16px;
  background-color: rgba(255, 255, 255, 0.85);
  transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
  position: relative;
  backdrop-filter: blur(10px);
  overflow: hidden;
  cursor: pointer;
}

:deep(.el-upload--picture-card::before) {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: linear-gradient(45deg, #f5f7fa 25%, transparent 25%),
                    linear-gradient(-45deg, #f5f7fa 25%, transparent 25%),
                    linear-gradient(45deg, transparent 75%, #f5f7fa 75%),
                    linear-gradient(-45deg, transparent 75%, #f5f7fa 75%);
  background-size: 20px 20px;
  background-position: 0 0, 0 10px, 10px -10px, -10px 0px;
  opacity: 0.3;
  border-radius: 16px;
  transition: opacity 0.3s ease;
}

:deep(.el-upload--picture-card:hover) {
  border-color: #1677ff;
  background-color: #f0f9ff;
  transform: translateY(-2px);
  box-shadow: 0 12px 28px rgba(22, 119, 255, 0.2);
}

:deep(.el-upload--picture-card:hover::before) {
  opacity: 0.1;
  background-image: linear-gradient(45deg, #e6f7ff 25%, transparent 25%),
                    linear-gradient(-45deg, #e6f7ff 25%, transparent 25%),
                    linear-gradient(45deg, transparent 75%, #e6f7ff 75%),
                    linear-gradient(-45deg, transparent 75%, #e6f7ff 75%);
}

:deep(.el-upload--picture-card.drag-over) {
  border-color: #67c23a;
  background-color: #f0f9f0;
  box-shadow: 0 12px 28px rgba(103, 194, 58, 0.2);
}

:deep(.el-upload--picture-card.drag-over::before) {
  background-image: linear-gradient(45deg, #f0f9f0 25%, transparent 25%),
                    linear-gradient(-45deg, #f0f9f0 25%, transparent 25%),
                    linear-gradient(45deg, transparent 75%, #f0f9f0 75%),
                    linear-gradient(-45deg, transparent 75%, #f0f9f0 75%);
}

:deep(.el-upload--picture-card.drag-over .upload-icon) {
  color: #67c23a;
  background: linear-gradient(135deg, #f0f9f0 0%, #e1f3d8 100%);
}

:deep(.el-upload--picture-card.drag-over .main-text) { color: #67c23a; }

:deep(.el-upload-list__item--picture-card) {
  width: 100%;
  height: 360px;
  border-radius: 16px;
  overflow: hidden;
  border: 1px solid #e8e8e8;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
}

:deep(.el-upload-list__item--picture-card:hover) {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  transform: translateY(-2px);
}

.image-preview {
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: 16px;
  overflow: hidden;
}

.preview-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  border-radius: 16px;
  transition: transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
}

.image-preview:hover .preview-img { transform: scale(1.03); }

.image-mask {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, rgba(0, 0, 0, 0.4) 0%, rgba(0, 0, 0, 0.1) 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: all 0.3s ease;
  border-radius: 16px;
  backdrop-filter: blur(4px);
}

.image-preview:hover .image-mask { opacity: 1; }

.file-name {
  position: absolute;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  color: white;
  background: rgba(0, 0, 0, 0.5);
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 14px;
  max-width: 80%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  backdrop-filter: blur(6px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

/* 删除按钮样式 */
.delete-btn {
  background: linear-gradient(135deg, #fff 0%, #f0f0f0 100%);
  color: #ff4d4f;
  border-radius: 50%;
  width: 50px;
  height: 50px;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
  box-shadow: 0 6px 20px rgba(255, 77, 79, 0.25);
  border: none;
  position: relative;
  z-index: 1;
}

.delete-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, #ff4d4f 0%, #ff7875 100%);
  border-radius: 50%;
  opacity: 0;
  transition: opacity 0.3s ease;
  z-index: -1;
}

.delete-btn:hover {
  transform: scale(1.2);
  box-shadow: 0 8px 28px rgba(255, 77, 79, 0.4);
  color: white;
}

.delete-btn:hover::before { opacity: 1; }

/* 响应式设计 */
@media (max-width: 768px) {
  .upload-area { flex-direction: column; align-items: center; gap: 20px; }
  .upload-column { min-width: 100%; max-width: 100%; padding: 20px; }
  :deep(.el-upload--picture-card),
  :deep(.el-upload-list__item--picture-card) { height: 280px; }
  .upload-column h3 { font-size: 18px; }
  :deep(.upload-icon) { font-size: 40px; width: 70px; height: 70px; }
  .upload-icon-container::before { width: 90px; height: 90px; }
  .main-text { font-size: 16px; }
  .sub-text { font-size: 13px; }
}

@media (max-width: 480px) {
  :deep(.el-upload--picture-card),
  :deep(.el-upload-list__item--picture-card) { height: 240px; }
  .upload-column { padding: 16px; }
  :deep(.upload-icon) { font-size: 36px; width: 60px; height: 60px; }
  .upload-icon-container::before { width: 80px; height: 80px; }
}
</style>