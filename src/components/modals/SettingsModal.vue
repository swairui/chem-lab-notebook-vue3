<template>
  <div class="modal-overlay" @click.self="closeModal">
    <div class="modal" style="max-width: 700px;">
      <div class="modal-header">
        <div class="modal-title">⚙️ 设置</div>
        <button class="modal-close" @click="closeModal">&times;</button>
      </div>
      <div class="modal-body">
        <div class="settings-container">
          <!-- 实验员管理 -->
          <div class="settings-section">
            <div class="settings-section-title">实验员管理</div>
            
            <div class="experimenter-list" v-if="experimenterStore.experimenters.length > 0">
              <div 
                v-for="exp in experimenterStore.experimenters" 
                :key="exp.id"
                class="experimenter-item"
              >
                <div class="experimenter-info">
                  <div class="experimenter-name">{{ exp.name }}</div>
                  <div class="experimenter-id">工号: {{ exp.employeeId }}</div>
                </div>
                <div class="experimenter-actions">
                  <button class="btn-icon" @click="editExperimenter(exp)" title="编辑">✏️</button>
                  <button class="btn-icon" @click="deleteExperimenter(exp.id)" title="删除">🗑️</button>
                </div>
              </div>
            </div>
            
            <div class="add-experimenter-form">
              <input 
                type="text" 
                v-model="newExperimenter.name" 
                placeholder="姓名"
                class="input"
              >
              <input 
                type="text" 
                v-model="newExperimenter.employeeId" 
                placeholder="工号"
                class="input"
              >
              <input 
                type="password" 
                v-model="newExperimenter.password" 
                placeholder="密码"
                class="input"
              >
              <button class="btn btn-primary" @click="addExperimenter">添加实验员</button>
            </div>
          </div>
          
          <!-- 记录保护 -->
          <div class="settings-section">
            <div class="settings-section-title">记录保护</div>
            <div class="setting-item">
              <div class="setting-info">
                <div class="setting-name">启用记录保护</div>
                <div class="setting-desc">编辑/删除记录时需要验证密码</div>
              </div>
              <label class="toggle-switch">
                <input 
                  type="checkbox" 
                  :checked="experimenterStore.recordProtection"
                  @change="toggleRecordProtection"
                >
                <span class="toggle-slider"></span>
              </label>
            </div>
          </div>
          
          <!-- 编辑器设置 -->
          <div class="settings-section">
            <div class="settings-section-title">编辑器设置</div>
            <div class="setting-item">
              <div class="setting-info">
                <div class="setting-name">自动保存</div>
                <div class="setting-desc">编辑时自动保存记录</div>
              </div>
              <label class="toggle-switch">
                <input type="checkbox" v-model="settings.autoSave">
                <span class="toggle-slider"></span>
              </label>
            </div>
            <div class="setting-item">
              <div class="setting-info">
                <div class="setting-name">实时预览</div>
                <div class="setting-desc">显示Markdown预览面板</div>
              </div>
              <label class="toggle-switch">
                <input type="checkbox" v-model="settings.showPreview">
                <span class="toggle-slider"></span>
              </label>
            </div>
            <div class="setting-item">
              <div class="setting-info">
                <div class="setting-name">字体大小</div>
              </div>
              <select v-model="settings.fontSize" class="input" style="width: 120px;">
                <option value="12">12px</option>
                <option value="13">13px</option>
                <option value="14">14px</option>
                <option value="16">16px</option>
              </select>
            </div>
          </div>
          
          <!-- 数据管理 -->
          <div class="settings-section">
            <div class="settings-section-title">数据管理</div>
            <div class="data-actions">
              <button class="btn btn-secondary" @click="exportData">📤 导出所有数据</button>
              <button class="btn btn-secondary" @click="importData">📥 导入数据</button>
              <button class="btn btn-secondary" style="color: #ef4444;" @click="clearAllData">🗑️ 清除所有数据</button>
            </div>
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" @click="closeModal">关闭</button>
        <button class="btn btn-primary" @click="saveSettings">保存设置</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useModalStore } from '@/stores/modal'
import { useExperimenterStore } from '@/stores/experimenter'
import { useNotebookStore } from '@/stores/notebook'
import { useToastStore } from '@/stores/toast'

const modalStore = useModalStore()
const experimenterStore = useExperimenterStore()
const notebookStore = useNotebookStore()
const toastStore = useToastStore()

const newExperimenter = reactive({
  name: '',
  employeeId: '',
  password: ''
})

const settings = reactive({
  autoSave: true,
  showPreview: true,
  fontSize: '13'
})

function addExperimenter() {
  if (!newExperimenter.name || !newExperimenter.password) {
    toastStore.error('请填写姓名和密码')
    return
  }
  
  experimenterStore.createExperimenter({
    name: newExperimenter.name,
    employeeId: newExperimenter.employeeId,
    password: newExperimenter.password
  })
  
  newExperimenter.name = ''
  newExperimenter.employeeId = ''
  newExperimenter.password = ''
  
  toastStore.success('实验员已添加')
}

function editExperimenter(exp) {
  const name = prompt('修改姓名:', exp.name)
  if (name) {
    experimenterStore.updateExperimenter(exp.id, { name })
    toastStore.success('已更新')
  }
}

function deleteExperimenter(id) {
  if (confirm('确定要删除此实验员吗？')) {
    experimenterStore.deleteExperimenter(id)
    toastStore.success('已删除')
  }
}

function toggleRecordProtection() {
  experimenterStore.setRecordProtection(!experimenterStore.recordProtection)
  toastStore.success(experimenterStore.recordProtection ? '记录保护已启用' : '记录保护已关闭')
}

function exportData() {
  const data = {
    records: notebookStore.records,
    templates: notebookStore.templates,
    experimenters: experimenterStore.experimenters,
    exportedAt: new Date().toISOString()
  }
  
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `chem-lab-backup-${new Date().toISOString().split('T')[0]}.json`
  a.click()
  URL.revokeObjectURL(url)
  
  toastStore.success('数据已导出')
}

function importData() {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = '.json'
  input.onchange = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target.result)
          if (data.records) {
            localStorage.setItem('chem-notebook-records', JSON.stringify(data.records))
          }
          toastStore.success('数据已导入，请刷新页面')
        } catch (err) {
          toastStore.error('导入失败：文件格式错误')
        }
      }
      reader.readAsText(file)
    }
  }
  input.click()
}

function clearAllData() {
  if (confirm('确定要清除所有数据吗？此操作不可恢复！')) {
    if (confirm('再次确认：这将删除所有实验记录和设置！')) {
      localStorage.clear()
      toastStore.success('数据已清除，请刷新页面')
    }
  }
}

function saveSettings() {
  localStorage.setItem('chemlab_settings', JSON.stringify(settings))
  toastStore.success('设置已保存')
  closeModal()
}

function closeModal() {
  modalStore.closeModal()
}
</script>

<style lang="scss" scoped>
.settings-container {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.settings-section {
  background: var(--bg-tertiary);
  border-radius: var(--radius-md);
  padding: 16px;
}

.settings-section-title {
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 16px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--border-color);
}

.experimenter-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
}

.experimenter-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px;
  background: var(--bg-card);
  border-radius: var(--radius-sm);
}

.experimenter-name {
  font-weight: 500;
}

.experimenter-id {
  font-size: 11px;
  color: var(--fg-muted);
}

.experimenter-actions {
  display: flex;
  gap: 8px;
}

.add-experimenter-form {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr auto;
  gap: 8px;
  align-items: end;
}

.setting-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 0;
  border-bottom: 1px solid var(--border-light);
  
  &:last-child {
    border-bottom: none;
  }
}

.setting-info {
  flex: 1;
}

.setting-name {
  font-weight: 500;
  margin-bottom: 4px;
}

.setting-desc {
  font-size: 11px;
  color: var(--fg-muted);
}

.toggle-switch {
  position: relative;
  width: 44px;
  height: 24px;
  
  input {
    opacity: 0;
    width: 0;
    height: 0;
  }
  
  input:checked + .toggle-slider {
    background: var(--accent-primary);
  }
  
  input:checked + .toggle-slider::before {
    transform: translateX(20px);
  }
}

.toggle-slider {
  position: absolute;
  cursor: pointer;
  inset: 0;
  background: var(--bg-card);
  border-radius: 12px;
  transition: 0.3s;
  
  &::before {
    content: '';
    position: absolute;
    height: 18px;
    width: 18px;
    left: 3px;
    bottom: 3px;
    background: white;
    border-radius: 50%;
    transition: 0.3s;
  }
}

.data-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}
</style>
