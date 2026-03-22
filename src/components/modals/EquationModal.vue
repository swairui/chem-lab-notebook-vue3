<template>
  <div class="modal-overlay" @click.self="closeModal">
    <div class="modal" style="max-width: 900px;">
      <div class="modal-header">
        <div class="modal-title">⚗️ 方程式编辑器</div>
        <button class="modal-close" @click="closeModal">&times;</button>
      </div>
      <div class="modal-body">
        <div class="equation-editor">
          <!-- 快捷按钮 -->
          <div class="equation-toolbar">
            <button class="eq-btn" v-for="btn in quickButtons" :key="btn.label" @click="insertSymbol(btn.code)">
              {{ btn.label }}
            </button>
          </div>
          
          <!-- 输入区域 -->
          <div class="equation-input-area">
            <div class="equation-input-group">
              <label>LaTeX 输入</label>
              <textarea 
                v-model="latexInput" 
                placeholder="输入LaTeX公式，如: H_2O, \frac{a}{b}, \rightarrow"
                @input="renderPreview"
              ></textarea>
            </div>
            
            <div class="equation-preview">
              <label>预览</label>
              <div class="preview-box" v-html="renderedLatex"></div>
            </div>
          </div>
          
          <!-- 常用化学方程式 -->
          <div class="equation-presets">
            <div class="preset-title">常用化学方程式</div>
            <div class="preset-grid">
              <button 
                v-for="preset in equationPresets" 
                :key="preset.name" 
                class="preset-btn"
                @click="loadPreset(preset)"
              >
                <div class="preset-name">{{ preset.name }}</div>
                <div class="preset-latex">{{ preset.latex }}</div>
              </button>
            </div>
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" @click="closeModal">取消</button>
        <button class="btn btn-primary" @click="insertEquation">插入方程式</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useModalStore } from '@/stores/modal'
import { useToastStore } from '@/stores/toast'

const modalStore = useModalStore()
const toastStore = useToastStore()

const latexInput = ref('')
const renderedLatex = ref('')

const quickButtons = [
  { label: '→', code: '\\rightarrow' },
  { label: '←', code: '\\leftarrow' },
  { label: '⇌', code: '\\rightleftharpoons' },
  { label: '⇄', code: '\\xrightleftharpoons{}' },
  { label: '↑', code: '\\uparrow' },
  { label: '↓', code: '\\downarrow' },
  { label: 'Δ', code: '\\Delta' },
  { label: '₂', code: '_2' },
  { label: '₃', code: '_3' },
  { label: '⁺', code: '^+' },
  { label: '⁻', code: '^-' },
  { label: '²⁺', code: '^{2+}' },
  { label: '²⁻', code: '^{2-}' },
  { label: '(s)', code: '(s)' },
  { label: '(l)', code: '(l)' },
  { label: '(g)', code: '(g)' },
  { label: '(aq)', code: '(aq)' },
  { label: '催化剂', code: '\\xrightarrow{催化剂}' }
]

const equationPresets = [
  { 
    name: '酸碱中和', 
    latex: 'H^+ + OH^- \\rightarrow H_2O'
  },
  { 
    name: '燃烧反应', 
    latex: 'C + O_2 \\xrightarrow{点燃} CO_2'
  },
  { 
    name: '置换反应', 
    latex: 'Zn + H_2SO_4 \\rightarrow ZnSO_4 + H_2\\uparrow'
  },
  { 
    name: '酯化反应', 
    latex: 'CH_3COOH + C_2H_5OH \\xrightleftharpoons[浓H_2SO_4]{\\Delta} CH_3COOC_2H_5 + H_2O'
  },
  { 
    name: '氧化还原', 
    latex: '2MnO_4^- + 5H_2O_2 + 6H^+ \\rightarrow 2Mn^{2+} + 5O_2\\uparrow + 8H_2O'
  },
  { 
    name: '电离方程', 
    latex: 'NaCl = Na^+ + Cl^-'
  }
]

function insertSymbol(code) {
  latexInput.value += code
  renderPreview()
}

function loadPreset(preset) {
  latexInput.value = preset.latex
  renderPreview()
}

function renderPreview() {
  if (!latexInput.value) {
    renderedLatex.value = '<span class="placeholder">预览区域</span>'
    return
  }
  
  renderedLatex.value = `\\[${latexInput.value}\\]`
  
  // 触发 MathJax 渲染
  if (window.MathJax && window.MathJax.typesetPromise) {
    setTimeout(() => {
      window.MathJax.typesetPromise()
    }, 0)
  }
}

function insertEquation() {
  if (!latexInput.value) {
    toastStore.error('请输入方程式')
    return
  }
  
  // 返回 LaTeX 格式
  const equation = `$$${latexInput.value}$$`
  navigator.clipboard.writeText(equation)
  toastStore.success('方程式已复制到剪贴板')
  closeModal()
}

function closeModal() {
  modalStore.closeModal()
}

onMounted(() => {
  renderPreview()
})
</script>

<style lang="scss" scoped>
.equation-editor {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.equation-toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 12px;
  background: var(--bg-tertiary);
  border-radius: var(--radius-md);
}

.eq-btn {
  padding: 6px 12px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  color: var(--fg-primary);
  font-size: 13px;
  cursor: pointer;
  transition: all 0.15s;
  
  &:hover {
    border-color: var(--accent-primary);
    background: rgba(0, 212, 170, 0.1);
  }
}

.equation-input-area {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.equation-input-group,
.equation-preview {
  label {
    font-size: 11px;
    color: var(--fg-muted);
    margin-bottom: 8px;
    display: block;
    text-transform: uppercase;
    letter-spacing: 0.1em;
  }
}

.equation-input-group textarea {
  width: 100%;
  height: 120px;
  padding: 12px;
  background: var(--bg-tertiary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  color: var(--fg-primary);
  font-family: var(--font-mono);
  font-size: 14px;
  resize: none;
  
  &:focus {
    outline: none;
    border-color: var(--accent-primary);
  }
}

.preview-box {
  height: 120px;
  padding: 12px;
  background: var(--bg-tertiary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  
  .placeholder {
    color: var(--fg-muted);
    font-size: 13px;
  }
}

.equation-presets {
  margin-top: 8px;
}

.preset-title {
  font-size: 11px;
  color: var(--fg-muted);
  margin-bottom: 10px;
  text-transform: uppercase;
  letter-spacing: 0.1em;
}

.preset-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.preset-btn {
  padding: 12px;
  background: var(--bg-tertiary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  text-align: left;
  cursor: pointer;
  transition: all 0.15s;
  
  &:hover {
    border-color: var(--accent-primary);
    transform: translateY(-2px);
  }
}

.preset-name {
  font-weight: 600;
  font-size: 13px;
  margin-bottom: 4px;
}

.preset-latex {
  font-size: 11px;
  color: var(--fg-muted);
  font-family: var(--font-mono);
}
</style>
