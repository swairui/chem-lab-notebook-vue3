<template>
  <div class="modal-overlay" @click.self="closeModal">
    <div class="modal" style="max-width: 1300px;">
      <div class="modal-header">
        <div class="modal-title">🧪 化学结构式绘制器</div>
        <button class="modal-close" @click="closeModal">&times;</button>
      </div>
      <div class="modal-body">
        <div class="chemdraw-container">
          <!-- 工具栏 -->
          <div class="chemdraw-toolbar">
            <div class="chemdraw-toolbar-group">
              <span class="chemdraw-label">模式:</span>
              <button 
                v-for="mode in modes" 
                :key="mode.id"
                class="chemdraw-btn"
                :class="{ active: currentMode === mode.id }"
                @click="currentMode = mode.id"
              >
                {{ mode.name }}
              </button>
            </div>
            <div class="chemdraw-divider"></div>
            <div class="chemdraw-toolbar-group">
              <button class="chemdraw-btn" @click="clearCanvas">🗑️ 清空</button>
              <button class="chemdraw-btn" @click="undo">↩️ 撤销</button>
            </div>
            <div class="chemdraw-divider"></div>
            <div class="chemdraw-toolbar-group">
              <span class="chemdraw-label">快捷结构:</span>
              <button class="chemdraw-btn" v-for="preset in presets" :key="preset.id" @click="loadPreset(preset)">
                {{ preset.name }}
              </button>
            </div>
          </div>
          
          <!-- 主区域 -->
          <div class="chemdraw-main">
            <!-- 画布 -->
            <div class="chemdraw-canvas-wrapper">
              <canvas 
                ref="canvasRef" 
                :width="canvasWidth" 
                :height="canvasHeight"
                @mousedown="onMouseDown"
                @mousemove="onMouseMove"
                @mouseup="onMouseUp"
                @dblclick="onDoubleClick"
              ></canvas>
            </div>
            
            <!-- 右侧面板 -->
            <div class="chemdraw-sidebar">
              <!-- 键类型 -->
              <div class="chemdraw-panel">
                <div class="chemdraw-panel-title">键类型</div>
                <div class="bond-palette">
                  <button 
                    v-for="bond in bondTypes" 
                    :key="bond.id"
                    class="bond-btn"
                    :class="{ active: currentBondType === bond.id }"
                    @click="currentBondType = bond.id"
                    :title="bond.name"
                  >
                    <span v-html="bond.icon"></span>
                  </button>
                </div>
              </div>
              
              <!-- 元素选择 -->
              <div class="chemdraw-panel">
                <div class="chemdraw-panel-title">常用元素</div>
                <div class="element-grid">
                  <button 
                    v-for="el in commonElements" 
                    :key="el"
                    class="element-btn"
                    :class="{ active: currentElement === el }"
                    @click="currentElement = el"
                  >
                    {{ el }}
                  </button>
                </div>
              </div>
              
              <!-- 分子信息 -->
              <div class="chemdraw-panel">
                <div class="chemdraw-panel-title">分子信息</div>
                <div class="molecule-info">
                  <div class="info-row">
                    <span>分子式:</span>
                    <span class="info-value">{{ molecularFormula }}</span>
                  </div>
                  <div class="info-row">
                    <span>分子量:</span>
                    <span class="info-value">{{ molecularWeight }}</span>
                  </div>
                  <div class="info-row">
                    <span>原子数:</span>
                    <span class="info-value">{{ atoms.length }}</span>
                  </div>
                </div>
              </div>
              
              <!-- SMILES -->
              <div class="chemdraw-panel">
                <div class="chemdraw-panel-title">SMILES</div>
                <input type="text" class="smiles-input" v-model="smilesInput" placeholder="输入SMILES...">
                <div class="smiles-actions">
                  <button class="btn btn-secondary" @click="loadFromSMILES">加载</button>
                  <button class="btn btn-secondary" @click="copySMILES">复制</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" @click="closeModal">取消</button>
        <button class="btn btn-secondary" @click="exportPNG">导出PNG</button>
        <button class="btn btn-primary" @click="insertStructure">插入结构式</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useModalStore } from '@/stores/modal'
import { useToastStore } from '@/stores/toast'

const modalStore = useModalStore()
const toastStore = useToastStore()

const canvasRef = ref(null)
const canvasWidth = 900
const canvasHeight = 400

// 状态
const currentMode = ref('atom')
const currentBondType = ref(1)
const currentElement = ref('C')
const smilesInput = ref('')

// 数据
const atoms = ref([])
const bonds = ref([])
const history = ref([])

const modes = [
  { id: 'select', name: '选择' },
  { id: 'atom', name: '原子' },
  { id: 'bond', name: '键' },
  { id: 'ring', name: '环' }
]

const bondTypes = [
  { id: 1, name: '单键', icon: '<svg width="24" height="12"><line x1="2" y1="6" x2="22" y2="6" stroke="currentColor" stroke-width="2"/></svg>' },
  { id: 2, name: '双键', icon: '<svg width="24" height="12"><line x1="2" y1="4" x2="22" y2="4" stroke="currentColor" stroke-width="1.5"/><line x1="2" y1="8" x2="22" y2="8" stroke="currentColor" stroke-width="1.5"/></svg>' },
  { id: 3, name: '三键', icon: '<svg width="24" height="14"><line x1="2" y1="3" x2="22" y2="3" stroke="currentColor" stroke-width="1"/><line x1="2" y1="7" x2="22" y2="7" stroke="currentColor" stroke-width="1"/><line x1="2" y1="11" x2="22" y2="11" stroke="currentColor" stroke-width="1"/></svg>' }
]

const commonElements = ['C', 'H', 'O', 'N', 'S', 'P', 'Cl', 'Br', 'F', 'I']

const presets = [
  { id: 'benzene', name: '苯', smiles: 'c1ccccc1' },
  { id: 'ethanol', name: '乙醇', smiles: 'CCO' },
  { id: 'acetic', name: '乙酸', smiles: 'CC(=O)O' },
  { id: 'pyridine', name: '吡啶', smiles: 'c1ccncc1' }
]

// 原子量
const atomicWeights = {
  C: 12.01, H: 1.008, O: 16.00, N: 14.01, S: 32.07, P: 30.97,
  Cl: 35.45, Br: 79.90, F: 19.00, I: 126.90
}

// 计算属性
const molecularFormula = computed(() => {
  const counts = {}
  atoms.value.forEach(atom => {
    counts[atom.element] = (counts[atom.element] || 0) + 1
  })
  
  let formula = ''
  const order = ['C', 'H', 'O', 'N', 'S', 'P', 'F', 'Cl', 'Br', 'I']
  order.forEach(el => {
    if (counts[el]) {
      formula += el + (counts[el] > 1 ? counts[el] : '')
    }
  })
  
  return formula || '--'
})

const molecularWeight = computed(() => {
  let mw = 0
  atoms.value.forEach(atom => {
    mw += atomicWeights[atom.element] || 0
  })
  return mw > 0 ? mw.toFixed(2) : '--'
})

// 绘图
let ctx = null
let isDrawing = false
let selectedAtom = null
let tempBond = null

onMounted(() => {
  if (canvasRef.value) {
    ctx = canvasRef.value.getContext('2d')
    draw()
  }
})

function draw() {
  if (!ctx) return
  
  // 清空画布
  ctx.fillStyle = '#1a242e'
  ctx.fillRect(0, 0, canvasWidth, canvasHeight)
  
  // 绘制网格
  ctx.strokeStyle = '#2a3a4a'
  ctx.lineWidth = 0.5
  for (let x = 0; x < canvasWidth; x += 20) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, canvasHeight)
    ctx.stroke()
  }
  for (let y = 0; y < canvasHeight; y += 20) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(canvasWidth, y)
    ctx.stroke()
  }
  
  // 绘制键
  bonds.value.forEach(bond => {
    drawBond(bond)
  })
  
  // 绘制临时键
  if (tempBond) {
    ctx.strokeStyle = '#00d4aa'
    ctx.lineWidth = 2
    ctx.setLineDash([5, 5])
    ctx.beginPath()
    ctx.moveTo(tempBond.start.x, tempBond.start.y)
    ctx.lineTo(tempBond.end.x, tempBond.end.y)
    ctx.stroke()
    ctx.setLineDash([])
  }
  
  // 绘制原子
  atoms.value.forEach(atom => {
    drawAtom(atom)
  })
}

function drawAtom(atom) {
  const radius = 16
  
  // 背景
  ctx.beginPath()
  ctx.arc(atom.x, atom.y, radius, 0, Math.PI * 2)
  ctx.fillStyle = atom === selectedAtom ? '#00d4aa' : '#2a3a4a'
  ctx.fill()
  ctx.strokeStyle = '#00d4aa'
  ctx.lineWidth = 2
  ctx.stroke()
  
  // 元素符号
  ctx.fillStyle = '#e8eff6'
  ctx.font = 'bold 14px Source Sans 3'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(atom.element, atom.x, atom.y)
}

function drawBond(bond) {
  const atom1 = atoms.value.find(a => a.id === bond.atom1)
  const atom2 = atoms.value.find(a => a.id === bond.atom2)
  if (!atom1 || !atom2) return
  
  ctx.strokeStyle = '#8b9db0'
  ctx.lineWidth = 2
  
  const dx = atom2.x - atom1.x
  const dy = atom2.y - atom1.y
  const len = Math.sqrt(dx * dx + dy * dy)
  const ux = -dy / len * 4
  const uy = dx / len * 4
  
  if (bond.type === 1) {
    // 单键
    ctx.beginPath()
    ctx.moveTo(atom1.x, atom1.y)
    ctx.lineTo(atom2.x, atom2.y)
    ctx.stroke()
  } else if (bond.type === 2) {
    // 双键
    ctx.beginPath()
    ctx.moveTo(atom1.x + ux, atom1.y + uy)
    ctx.lineTo(atom2.x + ux, atom2.y + uy)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(atom1.x - ux, atom1.y - uy)
    ctx.lineTo(atom2.x - ux, atom2.y - uy)
    ctx.stroke()
  } else if (bond.type === 3) {
    // 三键
    ctx.beginPath()
    ctx.moveTo(atom1.x, atom1.y)
    ctx.lineTo(atom2.x, atom2.y)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(atom1.x + ux * 1.5, atom1.y + uy * 1.5)
    ctx.lineTo(atom2.x + ux * 1.5, atom2.y + uy * 1.5)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(atom1.x - ux * 1.5, atom1.y - uy * 1.5)
    ctx.lineTo(atom2.x - ux * 1.5, atom2.y - uy * 1.5)
    ctx.stroke()
  }
}

// 事件处理
function onMouseDown(e) {
  const rect = canvasRef.value.getBoundingClientRect()
  const x = e.clientX - rect.left
  const y = e.clientY - rect.top
  
  if (currentMode.value === 'atom') {
    // 添加原子
    saveHistory()
    atoms.value.push({
      id: Date.now(),
      element: currentElement.value,
      x,
      y
    })
    draw()
  } else if (currentMode.value === 'bond') {
    // 选择起始原子
    selectedAtom = findAtomAt(x, y)
    if (selectedAtom) {
      isDrawing = true
    }
  } else if (currentMode.value === 'select') {
    selectedAtom = findAtomAt(x, y)
    if (selectedAtom) {
      isDrawing = true
    }
  }
}

function onMouseMove(e) {
  if (!isDrawing) return
  
  const rect = canvasRef.value.getBoundingClientRect()
  const x = e.clientX - rect.left
  const y = e.clientY - rect.top
  
  if (currentMode.value === 'bond' && selectedAtom) {
    tempBond = {
      start: { x: selectedAtom.x, y: selectedAtom.y },
      end: { x, y }
    }
    draw()
  } else if (currentMode.value === 'select' && selectedAtom) {
    selectedAtom.x = x
    selectedAtom.y = y
    draw()
  }
}

function onMouseUp(e) {
  if (!isDrawing) return
  
  const rect = canvasRef.value.getBoundingClientRect()
  const x = e.clientX - rect.left
  const y = e.clientY - rect.top
  
  if (currentMode.value === 'bond' && selectedAtom) {
    const targetAtom = findAtomAt(x, y)
    if (targetAtom && targetAtom !== selectedAtom) {
      saveHistory()
      bonds.value.push({
        id: Date.now(),
        atom1: selectedAtom.id,
        atom2: targetAtom.id,
        type: currentBondType.value
      })
    }
  }
  
  isDrawing = false
  selectedAtom = null
  tempBond = null
  draw()
}

function onDoubleClick(e) {
  const rect = canvasRef.value.getBoundingClientRect()
  const x = e.clientX - rect.left
  const y = e.clientY - rect.top
  
  const atom = findAtomAt(x, y)
  if (atom) {
    const newElement = prompt('输入元素符号:', atom.element)
    if (newElement) {
      atom.element = newElement
      draw()
    }
  }
}

function findAtomAt(x, y) {
  return atoms.value.find(atom => {
    const dx = atom.x - x
    const dy = atom.y - y
    return Math.sqrt(dx * dx + dy * dy) < 20
  })
}

// 操作
function saveHistory() {
  history.value.push({
    atoms: JSON.parse(JSON.stringify(atoms.value)),
    bonds: JSON.parse(JSON.stringify(bonds.value))
  })
  if (history.value.length > 50) {
    history.value.shift()
  }
}

function undo() {
  if (history.value.length > 0) {
    const state = history.value.pop()
    atoms.value = state.atoms
    bonds.value = state.bonds
    draw()
  }
}

function clearCanvas() {
  saveHistory()
  atoms.value = []
  bonds.value = []
  draw()
}

function loadPreset(preset) {
  // 简化版：直接加载预设结构
  clearCanvas()
  
  if (preset.id === 'benzene') {
    const cx = 450, cy = 200, r = 60
    for (let i = 0; i < 6; i++) {
      const angle = (i * 60 - 90) * Math.PI / 180
      atoms.value.push({
        id: i + 1,
        element: 'C',
        x: cx + r * Math.cos(angle),
        y: cy + r * Math.sin(angle)
      })
    }
    for (let i = 0; i < 6; i++) {
      bonds.value.push({
        id: i + 1,
        atom1: i + 1,
        atom2: (i + 1) % 6 + 1,
        type: i % 2 === 0 ? 2 : 1
      })
    }
  } else if (preset.id === 'ethanol') {
    atoms.value = [
      { id: 1, element: 'C', x: 350, y: 200 },
      { id: 2, element: 'C', x: 450, y: 200 },
      { id: 3, element: 'O', x: 550, y: 200 }
    ]
    bonds.value = [
      { id: 1, atom1: 1, atom2: 2, type: 1 },
      { id: 2, atom1: 2, atom2: 3, type: 1 }
    ]
  } else if (preset.id === 'acetic') {
    atoms.value = [
      { id: 1, element: 'C', x: 350, y: 200 },
      { id: 2, element: 'C', x: 450, y: 200 },
      { id: 3, element: 'O', x: 550, y: 150 },
      { id: 4, element: 'O', x: 550, y: 250 }
    ]
    bonds.value = [
      { id: 1, atom1: 1, atom2: 2, type: 1 },
      { id: 2, atom1: 2, atom2: 3, type: 2 },
      { id: 3, atom1: 2, atom2: 4, type: 1 }
    ]
  }
  
  draw()
}

function loadFromSMILES() {
  toastStore.info('SMILES解析功能开发中')
}

function copySMILES() {
  navigator.clipboard.writeText(smilesInput.value)
  toastStore.success('已复制到剪贴板')
}

function exportPNG() {
  const url = canvasRef.value.toDataURL('image/png')
  const a = document.createElement('a')
  a.href = url
  a.download = 'structure.png'
  a.click()
  toastStore.success('已导出PNG')
}

function insertStructure() {
  const url = canvasRef.value.toDataURL('image/png')
  // 这里应该将图片插入到编辑器
  toastStore.success('结构式已生成')
  closeModal()
}

function closeModal() {
  modalStore.closeModal()
}
</script>

<style lang="scss" scoped>
.chemdraw-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.chemdraw-toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  background: var(--bg-tertiary);
  border-radius: var(--radius-md);
  flex-wrap: wrap;
}

.chemdraw-toolbar-group {
  display: flex;
  align-items: center;
  gap: 6px;
}

.chemdraw-label {
  font-size: 11px;
  color: var(--fg-muted);
  margin-right: 4px;
}

.chemdraw-btn {
  padding: 6px 12px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  color: var(--fg-secondary);
  font-size: 12px;
  cursor: pointer;
  transition: all 0.15s;
  
  &:hover {
    border-color: var(--accent-primary);
    color: var(--fg-primary);
  }
  
  &.active {
    background: var(--accent-primary);
    color: var(--bg-primary);
    border-color: var(--accent-primary);
  }
}

.chemdraw-divider {
  width: 1px;
  height: 24px;
  background: var(--border-color);
}

.chemdraw-main {
  display: grid;
  grid-template-columns: 1fr 220px;
  gap: 12px;
}

.chemdraw-canvas-wrapper {
  background: var(--bg-tertiary);
  border-radius: var(--radius-md);
  overflow: hidden;
  
  canvas {
    display: block;
    cursor: crosshair;
  }
}

.chemdraw-sidebar {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.chemdraw-panel {
  background: var(--bg-tertiary);
  border-radius: var(--radius-md);
  padding: 12px;
}

.chemdraw-panel-title {
  font-size: 11px;
  color: var(--fg-muted);
  margin-bottom: 10px;
  text-transform: uppercase;
  letter-spacing: 0.1em;
}

.bond-palette {
  display: flex;
  gap: 6px;
}

.bond-btn {
  width: 36px;
  height: 28px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  color: var(--fg-secondary);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  
  &:hover {
    border-color: var(--accent-primary);
  }
  
  &.active {
    border-color: var(--accent-primary);
    background: rgba(0, 212, 170, 0.1);
  }
}

.element-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 6px;
}

.element-btn {
  padding: 8px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  color: var(--fg-secondary);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  
  &:hover {
    border-color: var(--accent-primary);
  }
  
  &.active {
    background: var(--accent-primary);
    color: var(--bg-primary);
    border-color: var(--accent-primary);
  }
}

.molecule-info {
  font-size: 12px;
}

.info-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 6px;
  
  &:last-child {
    margin-bottom: 0;
  }
}

.info-value {
  color: var(--accent-primary);
  font-weight: 600;
}

.smiles-input {
  width: 100%;
  padding: 8px 10px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  color: var(--fg-primary);
  font-size: 12px;
  font-family: var(--font-mono);
  margin-bottom: 8px;
}

.smiles-actions {
  display: flex;
  gap: 6px;
  
  button {
    flex: 1;
    padding: 6px;
    font-size: 11px;
  }
}
</style>
