<template>
  <aside class="sidebar">
    <!-- Logo -->
    <div class="logo">
      <div class="logo-icon">化</div>
      <div>
        <div class="logo-text">
          实验记录本
          <span class="pro-badge">PRO</span>
        </div>
        <div class="logo-subtitle">ChemLab Notebook</div>
      </div>
    </div>
    
    <!-- Actions -->
    <div class="sidebar-actions">
      <button class="btn btn-primary" @click="createNewRecord">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="12" y1="5" x2="12" y2="19"></line>
          <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
        新建实验记录
      </button>
      
      <button class="btn btn-secondary" @click="saveCurrentRecord" style="background: linear-gradient(135deg, #00d4aa, #00b894); color: #0a0f14; border: none;">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
          <polyline points="17 21 17 13 7 13 7 21"></polyline>
          <polyline points="7 3 7 8 15 8"></polyline>
        </svg>
        保存记录
      </button>
      
      <button class="btn btn-secondary" @click="modalStore.openModal('template')">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="3" width="18" height="18" rx="2"></rect>
          <line x1="3" y1="9" x2="21" y2="9"></line>
        </svg>
        实验模板
      </button>
    </div>
    
    <!-- Search & Filter -->
    <div class="search-filter-section">
      <div class="search-box">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="search-icon">
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
        <input 
          type="text" 
          v-model="searchQuery" 
          placeholder="搜索记录..." 
          class="search-input"
          @input="handleSearch"
        >
      </div>
      <div class="filter-row">
        <select v-model="searchType" class="filter-select" @change="handleSearch">
          <option value="all">全部</option>
          <option value="title">按标题</option>
          <option value="experimenter">按实验者</option>
          <option value="category">按分类</option>
        </select>
        <select v-model="categoryFilter" class="filter-select">
          <option value="all">全部分类</option>
          <option value="无机化学">无机化学</option>
          <option value="有机化学">有机化学</option>
          <option value="分析化学">分析化学</option>
          <option value="物理化学">物理化学</option>
        </select>
      </div>
    </div>
    
    <!-- Record List -->
    <div class="record-section">
      <div class="section-title">
        <span>实验记录</span>
        <span class="section-action" @click="modalStore.openModal('cloud')">云端同步</span>
      </div>
      <div class="entry-list">
        <div 
          v-for="record in filteredRecords" 
          :key="record.id"
          class="entry-item"
          :class="{ active: record.id === notebookStore.currentRecordId }"
          @click="loadRecord(record.id)"
        >
          <div class="entry-item-title">{{ record.title }}</div>
          <div class="entry-item-meta">
            <span>{{ record.date }}</span>
            <span class="entry-item-tag" v-if="record.category">{{ record.category }}</span>
          </div>
          <button class="entry-delete-btn" @click.stop="deleteRecord(record.id)">×</button>
        </div>
      </div>
    </div>
    
    <!-- Trash -->
    <div class="trash-section">
      <div class="section-title" style="cursor: pointer;" @click="modalStore.openModal('trash')">
        <span class="flex items-center gap-1">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
          </svg>
          回收站
        </span>
        <span class="trash-count" v-if="notebookStore.trashRecords.length > 0">
          {{ notebookStore.trashRecords.length }}
        </span>
      </div>
    </div>
    
    <!-- Sync Status -->
    <div class="sync-status">
      <span class="sync-dot"></span>
      <span>已同步</span>
    </div>
    
    <!-- Shortcuts -->
    <div class="shortcuts-section">
      <div class="section-title">快捷键</div>
      <div class="shortcuts-list">
        <div><code>Ctrl+B</code> 粗体</div>
        <div><code>Ctrl+I</code> 斜体</div>
        <div><code>Ctrl+D</code> 结构式</div>
        <div><code>Ctrl+F</code> 流程图</div>
      </div>
    </div>
  </aside>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useNotebookStore } from '@/stores/notebook'
import { useModalStore } from '@/stores/modal'
import { useToastStore } from '@/stores/toast'
import { useExperimenterStore } from '@/stores/experimenter'

const notebookStore = useNotebookStore()
const modalStore = useModalStore()
const toastStore = useToastStore()
const experimenterStore = useExperimenterStore()

const searchQuery = ref('')
const searchType = ref('all')
const categoryFilter = ref('all')

const filteredRecords = computed(() => {
  let records = notebookStore.sortedRecords
  
  if (categoryFilter.value !== 'all') {
    records = records.filter(r => r.category === categoryFilter.value)
  }
  
  if (searchQuery.value) {
    records = notebookStore.searchRecords(searchQuery.value, searchType.value)
  }
  
  return records
})

function handleSearch() {
  // Search is reactive through computed
}

function createNewRecord() {
  modalStore.openModal('template')
}

function saveCurrentRecord() {
  if (!notebookStore.currentRecord) {
    toastStore.error('请先选择或创建一条记录')
    return
  }
  
  // The actual save is handled by the EditorView
  toastStore.success('记录已保存 ✓')
}

function loadRecord(id) {
  notebookStore.setCurrentRecord(id)
}

function deleteRecord(id) {
  if (confirm('确定要将此记录移入回收站吗？')) {
    notebookStore.deleteRecord(id)
    toastStore.success('已移入回收站')
  }
}
</script>

<style lang="scss" scoped>
.sidebar {
  background: var(--bg-secondary);
  border-right: 1px solid var(--border-color);
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  height: 100vh;
  position: sticky;
  top: 0;
  overflow-y: auto;
}

.logo {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--border-light);
}

.logo-icon {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary));
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  font-weight: 700;
  color: var(--bg-primary);
  font-family: var(--font-display);
}

.logo-text {
  font-family: var(--font-display);
  font-size: 16px;
  font-weight: 600;
}

.logo-subtitle {
  font-size: 10px;
  color: var(--fg-muted);
  text-transform: uppercase;
  letter-spacing: 0.1em;
}

.pro-badge {
  background: linear-gradient(135deg, var(--accent-purple), #7c3aed);
  color: white;
  font-size: 9px;
  padding: 2px 6px;
  border-radius: 4px;
  font-weight: 600;
  margin-left: 4px;
}

.sidebar-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.search-filter-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 12px;
}

.search-box {
  position: relative;
}

.search-icon {
  position: absolute;
  left: 10px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--fg-muted);
}

.search-input {
  width: 100%;
  padding: 8px 12px 8px 32px;
  background: var(--bg-tertiary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  color: var(--fg-primary);
  font-size: 12px;
}

.filter-row {
  display: flex;
  gap: 8px;
}

.filter-select {
  flex: 1;
  padding: 6px 8px;
  background: var(--bg-tertiary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  color: var(--fg-primary);
  font-size: 11px;
}

.section-title {
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: var(--fg-muted);
  margin-bottom: 10px;
  font-weight: 500;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.section-action {
  cursor: pointer;
  color: var(--accent-primary);
  
  &:hover {
    text-decoration: underline;
  }
}

.entry-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.entry-item {
  padding: 10px 12px;
  background: var(--bg-tertiary);
  border-radius: var(--radius-sm);
  cursor: pointer;
  border: 1px solid transparent;
  transition: all 0.15s;
  position: relative;
  
  &:hover {
    background: var(--bg-card);
    border-color: var(--border-color);
    
    .entry-delete-btn {
      opacity: 1;
    }
  }
  
  &.active {
    background: var(--bg-card);
    border-color: var(--accent-primary);
    box-shadow: 0 0 20px var(--glow-primary);
  }
}

.entry-item-title {
  font-size: 13px;
  font-weight: 500;
  margin-bottom: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.entry-item-meta {
  font-size: 11px;
  color: var(--fg-muted);
  display: flex;
  align-items: center;
  gap: 8px;
}

.entry-item-tag {
  background: var(--accent-primary);
  color: var(--bg-primary);
  padding: 2px 6px;
  border-radius: 3px;
  font-size: 9px;
  font-weight: 600;
}

.entry-delete-btn {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  background: var(--accent-danger);
  color: white;
  border: none;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  font-size: 12px;
  cursor: pointer;
  opacity: 0;
  transition: opacity 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.trash-section {
  margin-top: 12px;
}

.trash-count {
  background: var(--bg-tertiary);
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 10px;
  color: var(--fg-muted);
}

.sync-status {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  background: var(--bg-tertiary);
  border-radius: var(--radius-sm);
  font-size: 12px;
}

.sync-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--accent-primary);
  animation: pulse 2s infinite;
}

.shortcuts-section {
  margin-top: auto;
  padding-top: 16px;
  border-top: 1px solid var(--border-light);
}

.shortcuts-list {
  font-size: 11px;
  color: var(--fg-muted);
  line-height: 1.8;
  
  code {
    background: var(--bg-tertiary);
    padding: 2px 6px;
    border-radius: 3px;
  }
}

@media (max-width: 1024px) {
  .sidebar {
    display: none;
  }
}
</style>
