<template>
  <div class="modal-overlay" @click.self="closeModal">
    <div class="modal" style="max-width: 700px;">
      <div class="modal-header">
        <div class="modal-title">选择实验模板</div>
        <button class="modal-close" @click="closeModal">&times;</button>
      </div>
      <div class="modal-body">
        <div class="template-grid">
          <div 
            v-for="template in notebookStore.templates" 
            :key="template.id"
            class="template-card"
            @click="selectTemplate(template)"
          >
            <div class="template-icon">{{ template.icon }}</div>
            <div class="template-name">{{ template.name }}</div>
            <div class="template-desc">{{ template.desc }}</div>
            <div class="template-actions">
              <button class="template-action-btn" @click.stop="editTemplate(template)">编辑</button>
              <button class="template-action-btn template-action-delete" @click.stop="deleteTemplate(template.id)">删除</button>
            </div>
          </div>
          
          <!-- New template card -->
          <div class="template-card template-card-new" @click="createNewTemplate">
            <div class="template-icon">+</div>
            <div class="template-name">新建模板</div>
            <div class="template-desc">创建自定义模板</div>
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" @click="closeModal">取消</button>
        <button class="btn btn-primary" @click="createNewTemplate">+ 新建模板</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useNotebookStore } from '@/stores/notebook'
import { useModalStore } from '@/stores/modal'
import { useToastStore } from '@/stores/toast'

const notebookStore = useNotebookStore()
const modalStore = useModalStore()
const toastStore = useToastStore()

function closeModal() {
  modalStore.closeModal()
}

function selectTemplate(template) {
  // Create new record with template content
  notebookStore.createRecord({
    title: template.name + ' - ' + new Date().toLocaleDateString('zh-CN'),
    content: template.content,
    date: new Date().toISOString().split('T')[0],
    category: '无机化学'
  })
  
  closeModal()
  toastStore.success('已创建新记录')
}

function createNewTemplate() {
  const name = prompt('请输入模板名称：')
  if (name) {
    notebookStore.createTemplate({
      name,
      icon: '📝',
      desc: '自定义模板',
      content: '## 实验目的\n\n## 实验步骤\n\n## 数据记录\n\n## 结论'
    })
    toastStore.success('模板已创建')
  }
}

function editTemplate(template) {
  const content = prompt('编辑模板内容：', template.content)
  if (content !== null) {
    notebookStore.updateTemplate(template.id, { content })
    toastStore.success('模板已更新')
  }
}

function deleteTemplate(id) {
  if (confirm('确定要删除此模板吗？')) {
    notebookStore.deleteTemplate(id)
    toastStore.success('模板已删除')
  }
}
</script>

<style lang="scss" scoped>
.template-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 14px;
}

.template-card {
  background: var(--bg-tertiary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  padding: 16px;
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
  
  &:hover {
    border-color: var(--accent-primary);
    transform: translateY(-2px);
    
    .template-actions {
      display: flex;
    }
  }
  
  &.template-card-new {
    border: 2px dashed var(--border-color);
    background: transparent;
    
    &:hover {
      border-color: var(--accent-primary);
      background: rgba(0, 212, 170, 0.05);
    }
    
    .template-icon {
      background: transparent;
      border: 2px dashed var(--fg-muted);
    }
  }
}

.template-icon {
  width: 36px;
  height: 36px;
  background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary));
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  margin-bottom: 10px;
}

.template-name {
  font-weight: 600;
  margin-bottom: 4px;
  font-size: 14px;
}

.template-desc {
  font-size: 11px;
  color: var(--fg-muted);
}

.template-actions {
  display: none;
  position: absolute;
  top: 8px;
  right: 8px;
  gap: 4px;
}

.template-action-btn {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 4px;
  padding: 4px 8px;
  font-size: 11px;
  cursor: pointer;
  color: var(--fg-secondary);
  transition: all 0.2s;
  
  &:hover {
    background: var(--accent-primary);
    color: var(--bg-primary);
    border-color: var(--accent-primary);
  }
  
  &.template-action-delete:hover {
    background: #ef4444;
    border-color: #ef4444;
    color: white;
  }
}
</style>
