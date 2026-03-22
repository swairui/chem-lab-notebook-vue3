<template>
  <div class="editor-view">
    <!-- Top Bar -->
    <div class="top-bar">
      <div class="top-bar-left">
        <button class="btn-icon" @click="saveRecord" title="保存记录" style="background: var(--accent-primary); color: var(--bg-primary);">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
            <polyline points="17 21 17 13 7 13 7 21"></polyline>
            <polyline points="7 3 7 8 15 8"></polyline>
          </svg>
        </button>
        <button class="btn-icon" @click="modalStore.openModal('export')" title="导出">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline points="7 10 12 15 17 10"></polyline>
            <line x1="12" y1="15" x2="12" y2="3"></line>
          </svg>
        </button>
        <button class="btn-icon" @click="modalStore.openModal('equation')" title="方程式编辑器">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M4 7h6M4 17h6M14 7h6M14 17h6M7 4v6M17 4v6M7 14v6M17 14v6"></path>
          </svg>
        </button>
        <button class="btn-icon" @click="modalStore.openModal('chart')" title="数据图表">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="20" x2="18" y2="10"></line>
            <line x1="12" y1="20" x2="12" y2="4"></line>
            <line x1="6" y1="20" x2="6" y2="14"></line>
          </svg>
        </button>
        <button class="btn-icon" @click="modalStore.openModal('chemdraw')" title="化学结构式">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="3"></circle>
            <circle cx="12" cy="4" r="2"></circle>
            <circle cx="12" cy="20" r="2"></circle>
            <circle cx="4" cy="12" r="2"></circle>
            <circle cx="20" cy="12" r="2"></circle>
          </svg>
        </button>
        <button class="btn-icon" @click="modalStore.openModal('flowchart')" title="实验流程图">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="3" width="7" height="7"></rect>
            <rect x="14" y="3" width="7" height="7"></rect>
            <rect x="14" y="14" width="7" height="7"></rect>
            <rect x="3" y="14" width="7" height="7"></rect>
          </svg>
        </button>
        <button class="btn-icon" @click="modalStore.openModal('ocr')" title="图片识别">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="3" width="18" height="18" rx="2"></rect>
            <circle cx="8.5" cy="8.5" r="1.5"></circle>
            <path d="M21 15l-5-5L5 21"></path>
          </svg>
        </button>
        <button class="btn-icon" @click="toggleReagentPanel" title="常用试剂库">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M10 2v7.31"></path>
            <path d="M14 9.3V1.99"></path>
            <path d="M8.5 2h7"></path>
            <path d="M14 9.3a6.5 6.5 0 1 1-4 0"></path>
            <path d="M5.58 16.5h12.85"></path>
          </svg>
        </button>
        <button class="btn-icon" @click="modalStore.openModal('cloud')" title="云同步">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"></path>
          </svg>
        </button>
      </div>
      <div class="top-bar-right">
        <div class="experimenter-display" v-if="experimenterStore.isLoggedIn">
          {{ experimenterStore.currentExperimenter?.name }}
        </div>
        <button class="btn-icon" @click="modalStore.openModal('settings')" title="设置">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="3"></circle>
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
          </svg>
        </button>
        <button class="btn-icon" @click="toggleView" title="切换视图">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="3" width="7" height="7"></rect>
            <rect x="14" y="3" width="7" height="7"></rect>
            <rect x="14" y="14" width="7" height="7"></rect>
            <rect x="3" y="14" width="7" height="7"></rect>
          </svg>
        </button>
      </div>
    </div>

    <!-- Editor Header -->
    <div class="editor-header">
      <input 
        type="text" 
        class="title-input" 
        v-model="title"
        placeholder="实验标题..."
      >
      <div class="meta-row">
        <div class="meta-item">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="4" width="18" height="18" rx="2"></rect>
            <line x1="16" y1="2" x2="16" y2="6"></line>
            <line x1="8" y1="2" x2="8" y2="6"></line>
            <line x1="3" y1="10" x2="21" y2="10"></line>
          </svg>
          <input type="date" v-model="date">
        </div>
        <div class="meta-item">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
            <circle cx="12" cy="7" r="4"></circle>
          </svg>
          <input type="text" placeholder="实验者" v-model="experimenter">
        </div>
        <div class="meta-item">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path>
          </svg>
          <select v-model="category">
            <option>无机化学</option>
            <option>有机化学</option>
            <option>分析化学</option>
            <option>物理化学</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Toolbar -->
    <div class="toolbar">
      <div class="toolbar-group">
        <button class="toolbar-btn format-btn" @click="formatText('bold')" title="粗体 (Ctrl+B)">
          <strong>B</strong>
        </button>
        <button class="toolbar-btn format-btn" @click="formatText('italic')" title="斜体 (Ctrl+I)">
          <em>I</em>
        </button>
      </div>
      <div class="toolbar-group">
        <button class="toolbar-btn heading-btn" @click="insertHeading(1)">H1</button>
        <button class="toolbar-btn heading-btn" @click="insertHeading(2)">H2</button>
        <button class="toolbar-btn heading-btn" @click="insertHeading(3)">H3</button>
      </div>
      <div class="toolbar-group">
        <button class="toolbar-btn" @click="insertList('ul')">• 列表</button>
        <button class="toolbar-btn" @click="insertList('ol')">1. 编号</button>
        <button class="toolbar-btn" @click="modalStore.openModal('table')">⊞ 表格</button>
      </div>
      <div class="toolbar-group">
        <button class="toolbar-btn emoji-btn" @click="modalStore.openModal('equation')">📊 方程式</button>
      </div>
      <div class="toolbar-group">
        <button class="toolbar-btn emoji-btn" @click="modalStore.openModal('chemdraw')">🧪 结构式</button>
        <button class="toolbar-btn emoji-btn" @click="modalStore.openModal('chart')">📈 图表</button>
      </div>
      <div class="toolbar-group">
        <button class="toolbar-btn emoji-btn" @click="modalStore.openModal('flowchart')">📋 流程图</button>
      </div>
    </div>

    <!-- Editor Area -->
    <div class="editor-area" :class="{ 'single-pane': !showPreview }">
      <div class="editor-pane">
        <div class="pane-header">
          <div class="pane-header-left">
            <span class="dot"></span>
            Markdown 编辑
          </div>
          <span class="pane-hint">支持 LaTeX 化学式</span>
        </div>
        <textarea 
          ref="editorRef"
          class="editor-textarea" 
          v-model="content"
          placeholder="在此输入实验内容..."
          @input="handleInput"
          @keydown="handleKeydown"
        ></textarea>
      </div>
      <div class="editor-pane" v-if="showPreview">
        <div class="pane-header">
          <div class="pane-header-left">
            <span class="dot" style="background: var(--accent-secondary);"></span>
            实时预览
          </div>
          <span class="pane-hint">所见即所得</span>
        </div>
        <div class="preview-pane" v-html="renderedContent"></div>
      </div>
    </div>

    <!-- Status Bar -->
    <div class="status-bar">
      <div class="status-item">
        <span class="status-dot"></span>
        <span>就绪</span>
      </div>
      <div class="status-item">
        <span>{{ charCount }} 字符</span>
        <span>·</span>
        <span>{{ wordCount }} 词</span>
      </div>
      <div class="saved-indicator" v-if="isSaved">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
        已自动保存
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, nextTick } from 'vue'
import { useNotebookStore } from '@/stores/notebook'
import { useModalStore } from '@/stores/modal'
import { useToastStore } from '@/stores/toast'
import { useExperimenterStore } from '@/stores/experimenter'
import { useMarkdown } from '@/composables/useMarkdown'
import { useReagentStore } from '@/stores/reagent'

const notebookStore = useNotebookStore()
const modalStore = useModalStore()
const toastStore = useToastStore()
const experimenterStore = useExperimenterStore()
const reagentStore = useReagentStore()

const editorRef = ref(null)
const title = ref('')
const content = ref('')
const date = ref(new Date().toISOString().split('T')[0])
const experimenter = ref('')
const category = ref('无机化学')
const showPreview = ref(true)
const isSaved = ref(false)

const { renderMarkdown } = useMarkdown()

const renderedContent = computed(() => renderMarkdown(content.value))

const charCount = computed(() => content.value.length)
const wordCount = computed(() => {
  const words = content.value.trim().split(/\s+/).filter(w => w)
  return words.length
})

// Watch for current record changes
watch(() => notebookStore.currentRecord, (record) => {
  if (record) {
    title.value = record.title
    content.value = record.content
    date.value = record.date
    experimenter.value = record.experimenter
    category.value = record.category || '无机化学'
  }
}, { immediate: true })

// Auto-save
watch([title, content, date, experimenter, category], () => {
  if (notebookStore.currentRecordId) {
    autoSave()
  }
})

let saveTimeout = null
function autoSave() {
  clearTimeout(saveTimeout)
  saveTimeout = setTimeout(() => {
    saveRecord(true)
  }, 1000)
}

function saveRecord(silent = false) {
  if (!notebookStore.currentRecordId) {
    // Create new record
    notebookStore.createRecord({
      title: title.value || '未命名实验',
      content: content.value,
      date: date.value,
      experimenter: experimenterStore.currentExperimenter?.name || experimenter.value,
      category: category.value
    })
  } else {
    // Update existing record
    notebookStore.updateRecord(notebookStore.currentRecordId, {
      title: title.value,
      content: content.value,
      date: date.value,
      experimenter: experimenterStore.currentExperimenter?.name || experimenter.value,
      category: category.value
    })
  }
  
  isSaved.value = true
  setTimeout(() => isSaved.value = false, 2000)
  
  if (!silent) {
    toastStore.success('记录已保存 ✓')
  }
}

function handleInput() {
  // Input is handled by v-model
}

function handleKeydown(e) {
  // Ctrl+B for bold
  if (e.ctrlKey && e.key === 'b') {
    e.preventDefault()
    formatText('bold')
  }
  // Ctrl+I for italic
  if (e.ctrlKey && e.key === 'i') {
    e.preventDefault()
    formatText('italic')
  }
  // Ctrl+D for chemdraw
  if (e.ctrlKey && e.key === 'd') {
    e.preventDefault()
    modalStore.openModal('chemdraw')
  }
  // Ctrl+S for save
  if (e.ctrlKey && e.key === 's') {
    e.preventDefault()
    saveRecord()
  }
  // Tab for indentation
  if (e.key === 'Tab') {
    e.preventDefault()
    insertAtCursor('  ')
  }
}

function formatText(type) {
  const textarea = editorRef.value
  if (!textarea) return
  
  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  const selectedText = content.value.substring(start, end)
  
  let wrapper = ''
  switch (type) {
    case 'bold':
      wrapper = '**'
      break
    case 'italic':
      wrapper = '*'
      break
  }
  
  const newText = wrapper + selectedText + wrapper
  content.value = content.value.substring(0, start) + newText + content.value.substring(end)
  
  nextTick(() => {
    textarea.focus()
    textarea.setSelectionRange(start + wrapper.length, end + wrapper.length)
  })
}

function insertHeading(level) {
  const prefix = '#'.repeat(level) + ' '
  insertAtCursor(prefix)
}

function insertList(type) {
  const prefix = type === 'ul' ? '- ' : '1. '
  insertAtCursor(prefix)
}

function insertAtCursor(text) {
  const textarea = editorRef.value
  if (!textarea) return
  
  const start = textarea.selectionStart
  content.value = content.value.substring(0, start) + text + content.value.substring(start)
  
  nextTick(() => {
    textarea.focus()
    textarea.setSelectionRange(start + text.length, start + text.length)
  })
}

function toggleView() {
  showPreview.value = !showPreview.value
}

function toggleReagentPanel() {
  reagentStore.togglePanel()
}
</script>

<style lang="scss" scoped>
.editor-view {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
  gap: 16px;
}

.top-bar-left,
.top-bar-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.experimenter-display {
  padding: 6px 12px;
  background: var(--bg-tertiary);
  border-radius: var(--radius-sm);
  font-size: 12px;
  color: var(--accent-primary);
}

.editor-header {
  margin-bottom: 16px;
}

.title-input {
  font-family: var(--font-display);
  font-size: 26px;
  font-weight: 700;
  background: transparent;
  border: none;
  color: var(--fg-primary);
  width: 100%;
  outline: none;
  
  &::placeholder {
    color: var(--fg-muted);
  }
}

.meta-row {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-top: 10px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--fg-secondary);
  
  input, select {
    background: var(--bg-tertiary);
    border: 1px solid var(--border-light);
    border-radius: var(--radius-sm);
    padding: 5px 10px;
    color: var(--fg-primary);
    font-size: 12px;
    outline: none;
    
    &:focus {
      border-color: var(--accent-primary);
    }
  }
}

.toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background: linear-gradient(135deg, rgba(30, 40, 55, 0.8), rgba(20, 30, 45, 0.9));
  border-radius: 12px;
  margin-bottom: 16px;
  flex-wrap: wrap;
  border: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
}

.toolbar-group {
  display: flex;
  align-items: center;
  gap: 4px;
  padding-right: 12px;
  border-right: 1px solid rgba(255, 255, 255, 0.1);
  
  &:last-child {
    border-right: none;
    padding-right: 0;
  }
}

.toolbar-btn {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.08);
  color: var(--fg-secondary);
  padding: 8px 14px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 13px;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 6px;
  font-family: var(--font-body);
  font-weight: 500;
  
  &:hover {
    background: rgba(255, 255, 255, 0.12);
    border-color: rgba(255, 255, 255, 0.2);
    color: var(--fg-primary);
    transform: translateY(-1px);
  }
  
  &.format-btn {
    min-width: 36px;
    padding: 8px;
    justify-content: center;
  }
  
  &.heading-btn {
    font-family: var(--font-display);
    font-weight: 700;
  }
  
  &.emoji-btn {
    background: linear-gradient(135deg, rgba(0, 180, 148, 0.15), rgba(0, 212, 170, 0.1));
    border-color: rgba(0, 212, 170, 0.3);
    
    &:hover {
      background: linear-gradient(135deg, rgba(0, 180, 148, 0.25), rgba(0, 212, 170, 0.2));
      border-color: rgba(0, 212, 170, 0.5);
    }
  }
}

.editor-area {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  min-height: 450px;
  flex: 1;
  
  &.single-pane {
    grid-template-columns: 1fr;
  }
}

.editor-pane {
  background: var(--bg-card);
  border-radius: var(--radius-lg);
  border: 1px solid var(--border-light);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.pane-header {
  padding: 10px 14px;
  background: var(--bg-tertiary);
  border-bottom: 1px solid var(--border-light);
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--fg-muted);
  font-weight: 500;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.pane-header-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--accent-primary);
}

.pane-hint {
  font-size: 10px;
  color: var(--fg-muted);
}

.editor-textarea {
  flex: 1;
  background: transparent;
  border: none;
  padding: 16px;
  color: var(--fg-primary);
  font-family: var(--font-mono);
  font-size: 13px;
  line-height: 1.7;
  resize: none;
  outline: none;
}

.preview-pane {
  padding: 16px;
  overflow-y: auto;
  line-height: 1.7;
  
  :deep(h1), :deep(h2), :deep(h3) {
    font-family: var(--font-display);
    margin: 14px 0 8px 0;
    color: var(--fg-primary);
  }
  
  :deep(h1) { font-size: 22px; }
  :deep(h2) { font-size: 18px; }
  :deep(h3) { font-size: 15px; }
  
  :deep(p) {
    margin: 10px 0;
    color: var(--fg-secondary);
  }
  
  :deep(ul), :deep(ol) {
    margin: 10px 0;
    padding-left: 20px;
    color: var(--fg-secondary);
  }
  
  :deep(code) {
    background: var(--bg-tertiary);
    padding: 2px 6px;
    border-radius: 4px;
    font-family: var(--font-mono);
    font-size: 12px;
    color: var(--accent-primary);
  }
  
  :deep(pre) {
    background: var(--bg-tertiary);
    padding: 14px;
    border-radius: var(--radius-md);
    overflow-x: auto;
    margin: 14px 0;
    border: 1px solid var(--border-light);
  }
  
  :deep(table) {
    width: 100%;
    border-collapse: collapse;
    margin: 14px 0;
    font-size: 13px;
    
    th, td {
      padding: 8px 12px;
      border: 1px solid var(--border-color);
      text-align: left;
    }
    
    th {
      background: var(--bg-tertiary);
      font-weight: 600;
    }
  }
}

.status-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 0;
  margin-top: 20px;
  border-top: 1px solid var(--border-light);
  font-size: 11px;
  color: var(--fg-muted);
}

.status-item {
  display: flex;
  align-items: center;
  gap: 6px;
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--accent-primary);
}

.saved-indicator {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--accent-primary);
}

@media (max-width: 1024px) {
  .editor-area {
    grid-template-columns: 1fr;
  }
}
</style>
