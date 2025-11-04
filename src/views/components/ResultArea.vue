<template>
  <div class="result-area">
    <h2>处理结果</h2>
    
    <div class="result-columns">
      <!-- 原图展示 -->
      <div class="result-column">
        <h3>原图（带水印）</h3>
        <div class="image-container">
          <img :src="originalImage" alt="原图" class="result-img" />
        </div>
      </div>
      
      <!-- 去水印结果图展示 -->
      <div class="result-column">
        <h3>去水印结果</h3>
        <div class="image-container">
          <img :src="resultImage" alt="去水印结果" class="result-img" />
        </div>
      </div>
    </div>
    
    <!-- 下载按钮 -->
    <div class="download-container">
      <el-button
        type="primary"
        size="large"
        @click="$emit('download')"
        :disabled="!resultImage"
      >
        <el-icon><Download /></el-icon>
        下载结果
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { Download } from '@element-plus/icons-vue'

// Props
defineProps({
  originalImage: {
    type: String,
    default: ''
  },
  resultImage: {
    type: String,
    default: ''
  }
})

// Emits
defineEmits(['download'])
</script>

<style scoped>
.result-area {
  background: rgba(255, 255, 255, 0.95);
  padding: 30px;
  border-radius: 15px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  margin-top: 40px;
  backdrop-filter: blur(10px);
  position: relative;
  overflow: hidden;
}

.result-area::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #1677ff, #36cfc9);
}

.result-area h2 {
  margin-top: 0;
  margin-bottom: 30px;
  font-size: 24px;
  color: #303133;
  text-align: center;
  font-weight: 600;
  position: relative;
  display: inline-block;
  left: 50%;
  transform: translateX(-50%);
}

.result-area h2::after {
  content: '';
  position: absolute;
  bottom: -10px;
  left: 50%;
  transform: translateX(-50%);
  width: 40px;
  height: 3px;
  background: linear-gradient(90deg, #1677ff, #36cfc9);
  border-radius: 2px;
}

.result-columns {
  display: flex;
  gap: 40px;
  margin-bottom: 30px;
  align-items: stretch;
}

.result-column {
  flex: 1;
  background: rgba(255, 255, 255, 0.8);
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.result-column:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 24px rgba(22, 119, 255, 0.15);
}

.result-column h3 {
  margin-top: 0;
  margin-bottom: 20px;
  font-size: 18px;
  color: #303133;
  text-align: center;
  font-weight: 500;
}

.image-container {
  border: 2px solid #f0f0f0;
  border-radius: 12px;
  overflow: hidden;
  min-height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #fafafa;
  background-image: linear-gradient(45deg, #f5f7fa 25%, transparent 25%),
                    linear-gradient(-45deg, #f5f7fa 25%, transparent 25%),
                    linear-gradient(45deg, transparent 75%, #f5f7fa 75%),
                    linear-gradient(-45deg, transparent 75%, #f5f7fa 75%);
  background-size: 20px 20px;
  background-position: 0 0, 0 10px, 10px -10px, -10px 0px;
  transition: border-color 0.3s ease, box-shadow 0.3s ease;
}

.result-column:hover .image-container {
  border-color: #1677ff;
  box-shadow: 0 4px 16px rgba(22, 119, 255, 0.1);
}

.result-img {
  max-width: 100%;
  max-height: 500px;
  object-fit: contain;
  border-radius: 8px;
  transition: transform 0.3s ease;
}

.image-container:hover .result-img {
  transform: scale(1.02);
}

.download-container {
  text-align: center;
  margin-top: 30px;
}

.download-container .el-button--primary {
  background: linear-gradient(135deg, #1677ff, #36cfc9);
  border: none;
  padding: 14px 40px;
  font-size: 16px;
  font-weight: 600;
  border-radius: 50px;
  box-shadow: 0 4px 20px rgba(22, 119, 255, 0.3);
  transition: all 0.3s ease;
  overflow: hidden;
  position: relative;
  z-index: 1;
}

.download-container .el-button--primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 30px rgba(22, 119, 255, 0.4);
  background: linear-gradient(135deg, #36cfc9, #1677ff);
}

.download-container .el-button--primary::before {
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

.download-container .el-button--primary:hover::before {
  width: 300px;
  height: 300px;
}

/* 响应式布局 */
@media (max-width: 768px) {
  .result-columns {
    flex-direction: column;
    gap: 20px;
  }
}
</style>