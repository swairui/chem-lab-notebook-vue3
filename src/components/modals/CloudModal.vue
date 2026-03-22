<template>
  <div class="modal-overlay" @click.self="closeModal">
    <div class="modal" style="max-width: 600px;">
      <div class="modal-header">
        <div class="modal-title">☁️ 云端同步</div>
        <button class="modal-close" @click="closeModal">&times;</button>
      </div>
      <div class="modal-body">
        <div class="cloud-panel">
          <div class="cloud-header">
            <div class="cloud-status">
              <span class="sync-dot"></span>
              <span>{{ isConnected ? '已连接云端' : '未连接' }}</span>
            </div>
            <button class="btn btn-secondary" @click="syncNow" :disabled="isSyncing">
              {{ isSyncing ? '同步中...' : '立即同步' }}
            </button>
          </div>
        </div>
        
        <div class="section-title">云端记录</div>
        <div class="cloud-entries">
          <div 
            v-for="record in cloudRecords" 
            :key="record.id"
            class="cloud-entry"
          >
            <div class="cloud-entry-info">
              <div class="cloud-entry-title">{{ record.title }}</div>
              <div class="cloud-entry-meta">
                {{ record.date }} · {{ record.synced ? '已同步' : '待同步' }}
              </div>
            </div>
            <button class="btn-icon" @click="downloadFromCloud(record)" title="下载">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                <polyline points="7 10 12 15 17 10"></polyline>
                <line x1="12" y1="15" x2="12" y2="3"></line>
              </svg>
            </button>
          </div>
          
          <div class="cloud-empty" v-if="cloudRecords.length === 0">
            暂无云端记录
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" @click="closeModal">关闭</button>
        <button class="btn btn-primary" @click="uploadToCloud">上传当前记录</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useModalStore } from '@/stores/modal'
import { useNotebookStore } from '@/stores/notebook'
import { useToastStore } from '@/stores/toast'

const modalStore = useModalStore()
const notebookStore = useNotebookStore()
const toastStore = useToastStore()

const isConnected = ref(true)
const isSyncing = ref(false)

// 模拟云端记录
const cloudRecords = ref([
  { id: 1, title: '酸碱中和反应实验', date: '2024-03-17', synced: true },
  { id: 2, title: '氧化还原滴定', date: '2024-03-15', synced: true }
])

async function syncNow() {
  isSyncing.value = true
  await new Promise(resolve => setTimeout(resolve, 1500))
  isSyncing.value = false
  toastStore.success('同步完成')
}

function downloadFromCloud(record) {
  toastStore.info(`下载: ${record.title}`)
}

function uploadToCloud() {
  if (!notebookStore.currentRecord) {
    toastStore.error('请先选择一条记录')
    return
  }
  toastStore.success('已上传到云端')
}

function closeModal() {
  modalStore.closeModal()
}
</script>

<style lang="scss" scoped>
.cloud-panel {
  margin-bottom: 20px;
}

.cloud-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  background: var(--bg-tertiary);
  border-radius: var(--radius-md);
}

.cloud-status {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}

.sync-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--accent-primary);
  animation: pulse 2s infinite;
}

.section-title {
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--fg-muted);
  margin-bottom: 12px;
}

.cloud-entries {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.cloud-entry {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: var(--bg-tertiary);
  border-radius: var(--radius-md);
  border: 1px solid var(--border-color);
}

.cloud-entry-title {
  font-weight: 500;
  margin-bottom: 4px;
}

.cloud-entry-meta {
  font-size: 11px;
  color: var(--fg-muted);
}

.cloud-empty {
  text-align: center;
  padding: 40px;
  color: var(--fg-muted);
}
</style>
