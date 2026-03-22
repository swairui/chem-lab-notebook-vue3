<template>
  <div class="modal-overlay" @click.self="closeModal">
    <div class="modal" style="max-width: 600px;">
      <div class="modal-header">
        <div class="modal-title">🗑️ 回收站</div>
        <button class="modal-close" @click="closeModal">&times;</button>
      </div>
      <div class="modal-body">
        <div class="trash-list" v-if="notebookStore.trashRecords.length > 0">
          <div 
            v-for="record in notebookStore.trashRecords" 
            :key="record.id"
            class="trash-item"
          >
            <div class="trash-item-info">
              <div class="trash-item-title">{{ record.title }}</div>
              <div class="trash-item-meta">
                删除于 {{ formatDate(record.deletedAt) }}
              </div>
            </div>
            <div class="trash-item-actions">
              <button class="btn btn-secondary" @click="restoreRecord(record.id)" style="background: rgba(0, 212, 170, 0.2); color: #00d4aa;">
                恢复
              </button>
              <button class="btn btn-secondary" @click="permanentDelete(record.id)" style="background: rgba(239, 68, 68, 0.2); color: #ef4444;">
                彻底删除
              </button>
            </div>
          </div>
        </div>
        
        <div class="trash-empty" v-else>
          <div class="trash-empty-icon">🗑️</div>
          <div class="trash-empty-text">回收站为空</div>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" @click="closeModal">关闭</button>
        <button 
          class="btn btn-secondary" 
          style="color: #ef4444;"
          @click="emptyTrash"
          :disabled="notebookStore.trashRecords.length === 0"
        >
          清空回收站
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useModalStore } from '@/stores/modal'
import { useNotebookStore } from '@/stores/notebook'
import { useToastStore } from '@/stores/toast'

const modalStore = useModalStore()
const notebookStore = useNotebookStore()
const toastStore = useToastStore()

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleString('zh-CN')
}

function restoreRecord(id) {
  notebookStore.restoreRecord(id)
  toastStore.success('记录已恢复')
}

function permanentDelete(id) {
  if (confirm('确定要彻底删除此记录吗？此操作不可恢复！')) {
    notebookStore.permanentDelete(id)
    toastStore.success('记录已彻底删除')
  }
}

function emptyTrash() {
  if (confirm('确定要清空回收站吗？此操作不可恢复！')) {
    notebookStore.emptyTrash()
    toastStore.success('回收站已清空')
  }
}

function closeModal() {
  modalStore.closeModal()
}
</script>

<style lang="scss" scoped>
.trash-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.trash-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  background: var(--bg-tertiary);
  border-radius: var(--radius-md);
  border: 1px solid var(--border-color);
}

.trash-item-title {
  font-weight: 500;
  margin-bottom: 4px;
}

.trash-item-meta {
  font-size: 11px;
  color: var(--fg-muted);
}

.trash-item-actions {
  display: flex;
  gap: 8px;
}

.trash-empty {
  text-align: center;
  padding: 60px 20px;
}

.trash-empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
  opacity: 0.5;
}

.trash-empty-text {
  color: var(--fg-muted);
}
</style>
