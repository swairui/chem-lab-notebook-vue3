<template>
  <div class="modal-overlay" @click.self="closeModal">
    <div class="modal" style="max-width: 800px;">
      <div class="modal-header">
        <div class="modal-title">📷 图片识别 (OCR)</div>
        <button class="modal-close" @click="closeModal">&times;</button>
      </div>
      <div class="modal-body">
        <div class="ocr-container">
          <!-- 上传区域 -->
          <div 
            class="ocr-upload-area"
            :class="{ 'has-image': imageUrl }"
            @click="triggerUpload"
            @dragover.prevent
            @drop.prevent="handleDrop"
          >
            <input 
              type="file" 
              ref="fileInput"
              accept="image/*"
              @change="handleFileSelect"
              style="display: none;"
            >
            <div v-if="!imageUrl" class="upload-placeholder">
              <div class="upload-icon">📷</div>
              <div class="upload-text">点击或拖拽上传图片</div>
              <div class="upload-hint">支持 JPG、PNG 格式</div>
            </div>
            <img v-else :src="imageUrl" class="preview-image">
          </div>
          
          <!-- 识别结果 -->
          <div class="ocr-result" v-if="recognizedText">
            <div class="result-header">
              <span>识别结果</span>
              <button class="btn btn-secondary" @click="copyResult">复制文本</button>
            </div>
            <div class="result-content">
              <textarea v-model="recognizedText" class="result-textarea"></textarea>
            </div>
          </div>
          
          <!-- 操作按钮 -->
          <div class="ocr-actions" v-if="imageUrl">
            <button class="btn btn-primary" @click="startOCR" :disabled="isProcessing">
              {{ isProcessing ? '识别中...' : '开始识别' }}
            </button>
            <button class="btn btn-secondary" @click="clearImage">清除图片</button>
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" @click="closeModal">取消</button>
        <button class="btn btn-primary" @click="insertText" :disabled="!recognizedText">插入文本</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useModalStore } from '@/stores/modal'
import { useToastStore } from '@/stores/toast'

const modalStore = useModalStore()
const toastStore = useToastStore()

const fileInput = ref(null)
const imageUrl = ref('')
const recognizedText = ref('')
const isProcessing = ref(false)

function triggerUpload() {
  fileInput.value?.click()
}

function handleFileSelect(e) {
  const file = e.target.files?.[0]
  if (file) {
    loadImage(file)
  }
}

function handleDrop(e) {
  const file = e.dataTransfer?.files?.[0]
  if (file && file.type.startsWith('image/')) {
    loadImage(file)
  }
}

function loadImage(file) {
  const reader = new FileReader()
  reader.onload = (e) => {
    imageUrl.value = e.target.result
    recognizedText.value = ''
  }
  reader.readAsDataURL(file)
}

function clearImage() {
  imageUrl.value = ''
  recognizedText.value = ''
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

async function startOCR() {
  if (!imageUrl.value) return
  
  isProcessing.value = true
  
  // 模拟OCR识别（实际项目中应调用真实OCR API）
  await new Promise(resolve => setTimeout(resolve, 1500))
  
  // 模拟识别结果
  recognizedText.value = `## 实验记录

### 实验目的
研究酸碱中和反应的基本原理。

### 实验步骤
1. 取 10mL NaOH 溶液于烧杯中
2. 滴加酚酞指示剂
3. 用 HCl 溶液滴定
4. 观察颜色变化

### 数据记录
| 次数 | 体积(mL) | 现象 |
|------|----------|------|
| 1    | 10.00    | 无色 |
| 2    | 10.12    | 浅粉 |`
  
  isProcessing.value = false
  toastStore.success('识别完成')
}

function copyResult() {
  navigator.clipboard.writeText(recognizedText.value)
  toastStore.success('已复制到剪贴板')
}

function insertText() {
  navigator.clipboard.writeText(recognizedText.value)
  toastStore.success('文本已复制，可粘贴到编辑器')
  closeModal()
}

function closeModal() {
  modalStore.closeModal()
}
</script>

<style lang="scss" scoped>
.ocr-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.ocr-upload-area {
  border: 2px dashed var(--border-color);
  border-radius: var(--radius-lg);
  padding: 40px;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
  min-height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
  
  &:hover {
    border-color: var(--accent-primary);
    background: rgba(0, 212, 170, 0.05);
  }
  
  &.has-image {
    padding: 16px;
  }
}

.upload-placeholder {
  color: var(--fg-muted);
}

.upload-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.upload-text {
  font-size: 16px;
  margin-bottom: 8px;
  color: var(--fg-secondary);
}

.upload-hint {
  font-size: 12px;
}

.preview-image {
  max-width: 100%;
  max-height: 300px;
  border-radius: var(--radius-md);
}

.ocr-result {
  background: var(--bg-tertiary);
  border-radius: var(--radius-md);
  overflow: hidden;
}

.result-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: var(--bg-card);
  border-bottom: 1px solid var(--border-color);
  font-size: 13px;
  font-weight: 500;
}

.result-content {
  padding: 16px;
}

.result-textarea {
  width: 100%;
  min-height: 200px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  padding: 12px;
  color: var(--fg-primary);
  font-family: var(--font-mono);
  font-size: 13px;
  resize: vertical;
  
  &:focus {
    outline: none;
    border-color: var(--accent-primary);
  }
}

.ocr-actions {
  display: flex;
  gap: 12px;
}
</style>
