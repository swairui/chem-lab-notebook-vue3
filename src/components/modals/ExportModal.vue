<template>
  <div class="modal-overlay" @click.self="closeModal">
    <div class="modal" style="max-width: 600px;">
      <div class="modal-header">
        <div class="modal-title">导出实验记录</div>
        <button class="modal-close" @click="closeModal">&times;</button>
      </div>
      <div class="modal-body">
        <div class="export-options">
          <div class="export-option" @click="exportDocument('pdf')">
            <div class="export-icon">📄</div>
            <div class="export-name">PDF 文档</div>
            <div class="export-desc">适合打印和存档</div>
          </div>
          <div class="export-option" @click="exportDocument('word')">
            <div class="export-icon">📝</div>
            <div class="export-name">Word 文档</div>
            <div class="export-desc">可继续编辑</div>
          </div>
          <div class="export-option" @click="exportDocument('markdown')">
            <div class="export-icon">📋</div>
            <div class="export-name">Markdown</div>
            <div class="export-desc">纯文本格式</div>
          </div>
          <div class="export-option" @click="exportDocument('html')">
            <div class="export-icon">🌐</div>
            <div class="export-name">HTML</div>
            <div class="export-desc">网页格式</div>
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" @click="closeModal">取消</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useModalStore } from '@/stores/modal'
import { useNotebookStore } from '@/stores/notebook'
import { useToastStore } from '@/stores/toast'
import { useMarkdown } from '@/composables/useMarkdown'

const modalStore = useModalStore()
const notebookStore = useNotebookStore()
const toastStore = useToastStore()
const { renderMarkdown } = useMarkdown()

function closeModal() {
  modalStore.closeModal()
}

function exportDocument(format) {
  const record = notebookStore.currentRecord
  if (!record) {
    toastStore.error('请先选择一条记录')
    return
  }
  
  let content = ''
  let filename = record.title
  let mimeType = 'text/plain'
  
  switch (format) {
    case 'markdown':
      content = `# ${record.title}\n\n日期: ${record.date}\n实验者: ${record.experimenter}\n分类: ${record.category}\n\n---\n\n${record.content}`
      filename += '.md'
      break
      
    case 'html':
      const htmlContent = renderMarkdown(record.content)
      content = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <title>${record.title}</title>
  <style>
    body { font-family: 'Noto Serif SC', serif; max-width: 800px; margin: 40px auto; padding: 20px; line-height: 1.8; }
    h1, h2, h3 { color: #1a1a1a; }
    table { border-collapse: collapse; width: 100%; }
    th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
    th { background: #f5f5f5; }
    code { background: #f0f0f0; padding: 2px 6px; border-radius: 4px; }
  </style>
</head>
<body>
  <h1>${record.title}</h1>
  <p><strong>日期:</strong> ${record.date} | <strong>实验者:</strong> ${record.experimenter} | <strong>分类:</strong> ${record.category}</p>
  <hr>
  ${htmlContent}
</body>
</html>`
      filename += '.html'
      mimeType = 'text/html'
      break
      
    case 'pdf':
      toastStore.info('PDF导出需要后端支持，已导出为HTML格式')
      exportDocument('html')
      return
      
    case 'word':
      toastStore.info('Word导出需要后端支持，已导出为Markdown格式')
      exportDocument('markdown')
      return
  }
  
  // Download file
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
  
  toastStore.success(`已导出为 ${format.toUpperCase()} 格式`)
  closeModal()
}
</script>

<style lang="scss" scoped>
.export-options {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.export-option {
  background: var(--bg-tertiary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  padding: 20px;
  cursor: pointer;
  text-align: center;
  transition: all 0.2s;
  
  &:hover {
    border-color: var(--accent-primary);
    transform: translateY(-2px);
  }
}

.export-icon {
  font-size: 28px;
  margin-bottom: 10px;
}

.export-name {
  font-weight: 600;
  margin-bottom: 4px;
}

.export-desc {
  font-size: 11px;
  color: var(--fg-muted);
}
</style>
