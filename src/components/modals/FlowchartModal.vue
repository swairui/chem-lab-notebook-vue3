<template>
  <div class="modal-overlay" @click.self="closeModal">
    <div class="modal" style="max-width: 1000px;">
      <div class="modal-header">
        <div class="modal-title">🔬 实验流程图绘制</div>
        <button class="modal-close" @click="closeModal">&times;</button>
      </div>
      <div class="modal-body">
        <div class="flowchart-container">
          <!-- 工具栏 -->
          <div class="flowchart-toolbar">
            <div class="fc-toolbar-section">
              <span class="fc-label">模式:</span>
              <button 
                class="fc-btn"
                :class="{ active: currentMode === 'select' }"
                @click="currentMode = 'select'"
              >
                选择
              </button>
              <button 
                class="fc-btn"
                :class="{ active: currentMode === 'add' }"
                @click="currentMode = 'add'"
              >
                添加
              </button>
              <button 
                class="fc-btn"
                :class="{ active: currentMode === 'connect' }"
                @click="currentMode = 'connect'"
              >
                连接
              </button>
            </div>
            <div class="fc-toolbar-section">
              <button class="fc-btn" @click="clearCanvas">清空</button>
            </div>
          </div>
          
          <div class="flowchart-main">
            <!-- 侧边栏 -->
            <div class="flowchart-sidebar">
              <div class="fc-sidebar-section">
                <div class="fc-section-title">流程节点</div>
                <div class="fc-equipment-grid">
                  <button 
                    v-for="node in flowNodes" 
                    :key="node.id"
                    class="fc-eq-btn"
                    :class="{ active: selectedNodeType === node.id }"
                    @click="selectNodeType(node.id)"
                  >
                    {{ node.icon }} {{ node.name }}
                  </button>
                </div>
              </div>
              
              <div class="fc-sidebar-section">
                <div class="fc-section-title">玻璃仪器</div>
                <div class="fc-equipment-grid">
                  <button 
                    v-for="equip in equipment" 
                    :key="equip.id"
                    class="fc-eq-btn"
                    @click="addEquipment(equip)"
                  >
                    {{ equip.name }}
                  </button>
                </div>
              </div>
            </div>
            
            <!-- 画布 -->
            <div class="flowchart-canvas-wrapper">
              <canvas 
                ref="canvasRef"
                :width="canvasWidth"
                :height="canvasHeight"
                @mousedown="onMouseDown"
                @mousemove="onMouseMove"
                @mouseup="onMouseUp"
              ></canvas>
            </div>
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" @click="closeModal">取消</button>
        <button class="btn btn-primary" @click="insertFlowchart">插入流程图</button>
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

const canvasRef = ref(null)
const canvasWidth = 700
const canvasHeight = 400

const currentMode = ref('select')
const selectedNodeType = ref('step')

const flowNodes = [
  { id: 'start', name: '开始', icon: '▶', shape: 'oval' },
  { id: 'end', name: '结束', icon: '⏹', shape: 'oval' },
  { id: 'step', name: '步骤', icon: '▢', shape: 'rect' },
  { id: 'decision', name: '判断', icon: '◇', shape: 'diamond' }
]

const equipment = [
  { id: 'beaker', name: '烧杯' },
  { id: 'flask', name: '锥形瓶' },
  { id: 'test_tube', name: '试管' },
  { id: 'funnel', name: '漏斗' },
  { id: 'burette', name: '滴定管' },
  { id: 'thermometer', name: '温度计' }
]

// 数据
const nodes = ref([])
const connections = ref([])
let ctx = null
let selectedNode = null
let isDragging = false
let tempConnection = null

onMounted(() => {
  if (canvasRef.value) {
    ctx = canvasRef.value.getContext('2d')
    draw()
  }
})

function selectNodeType(type) {
  selectedNodeType.value = type
  currentMode.value = 'add'
}

function addEquipment(equip) {
  // 添加设备节点
  nodes.value.push({
    id: Date.now(),
    type: 'step',
    text: equip.name,
    x: 350,
    y: 200,
    width: 100,
    height: 50
  })
  draw()
}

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
  
  // 绘制连接线
  connections.value.forEach(conn => {
    const node1 = nodes.value.find(n => n.id === conn.from)
    const node2 = nodes.value.find(n => n.id === conn.to)
    if (node1 && node2) {
      drawConnection(node1, node2)
    }
  })
  
  // 绘制临时连接线
  if (tempConnection && selectedNode) {
    ctx.strokeStyle = '#00d4aa'
    ctx.lineWidth = 2
    ctx.setLineDash([5, 5])
    ctx.beginPath()
    ctx.moveTo(selectedNode.x, selectedNode.y)
    ctx.lineTo(tempConnection.x, tempConnection.y)
    ctx.stroke()
    ctx.setLineDash([])
  }
  
  // 绘制节点
  nodes.value.forEach(node => {
    drawNode(node)
  })
}

function drawNode(node) {
  const { x, y, width, height, type, text } = node
  const isSelected = node === selectedNode
  
  ctx.fillStyle = isSelected ? '#00d4aa' : '#2a3a4a'
  ctx.strokeStyle = '#00d4aa'
  ctx.lineWidth = 2
  
  if (type === 'start' || type === 'end') {
    // 椭圆形
    ctx.beginPath()
    ctx.ellipse(x, y, width / 2, height / 2, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
  } else if (type === 'decision') {
    // 菱形
    ctx.beginPath()
    ctx.moveTo(x, y - height / 2)
    ctx.lineTo(x + width / 2, y)
    ctx.lineTo(x, y + height / 2)
    ctx.lineTo(x - width / 2, y)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
  } else {
    // 矩形
    ctx.beginPath()
    ctx.roundRect(x - width / 2, y - height / 2, width, height, 8)
    ctx.fill()
    ctx.stroke()
  }
  
  // 文字
  ctx.fillStyle = isSelected ? '#0a0f14' : '#e8eff6'
  ctx.font = '13px Source Sans 3'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text || type, x, y)
}

function drawConnection(node1, node2) {
  ctx.strokeStyle = '#8b9db0'
  ctx.lineWidth = 2
  
  // 计算连接点
  const dx = node2.x - node1.x
  const dy = node2.y - node1.y
  const len = Math.sqrt(dx * dx + dy * dy)
  
  const startX = node1.x + (dx / len) * (node1.width / 2)
  const startY = node1.y + (dy / len) * (node1.height / 2)
  const endX = node2.x - (dx / len) * (node2.width / 2)
  const endY = node2.y - (dy / len) * (node2.height / 2)
  
  ctx.beginPath()
  ctx.moveTo(startX, startY)
  ctx.lineTo(endX, endY)
  ctx.stroke()
  
  // 箭头
  const arrowSize = 10
  const angle = Math.atan2(endY - startY, endX - startX)
  ctx.beginPath()
  ctx.moveTo(endX, endY)
  ctx.lineTo(endX - arrowSize * Math.cos(angle - Math.PI / 6), endY - arrowSize * Math.sin(angle - Math.PI / 6))
  ctx.lineTo(endX - arrowSize * Math.cos(angle + Math.PI / 6), endY - arrowSize * Math.sin(angle + Math.PI / 6))
  ctx.closePath()
  ctx.fillStyle = '#8b9db0'
  ctx.fill()
}

function onMouseDown(e) {
  const rect = canvasRef.value.getBoundingClientRect()
  const x = e.clientX - rect.left
  const y = e.clientY - rect.top
  
  if (currentMode.value === 'add') {
    // 添加节点
    nodes.value.push({
      id: Date.now(),
      type: selectedNodeType.value,
      text: selectedNodeType.value === 'start' ? '开始' : selectedNodeType.value === 'end' ? '结束' : '步骤',
      x,
      y,
      width: 100,
      height: 50
    })
    draw()
  } else if (currentMode.value === 'select') {
    selectedNode = findNodeAt(x, y)
    if (selectedNode) {
      isDragging = true
    }
    draw()
  } else if (currentMode.value === 'connect') {
    selectedNode = findNodeAt(x, y)
    if (selectedNode) {
      isDragging = true
    }
  }
}

function onMouseMove(e) {
  const rect = canvasRef.value.getBoundingClientRect()
  const x = e.clientX - rect.left
  const y = e.clientY - rect.top
  
  if (isDragging && selectedNode) {
    if (currentMode.value === 'select') {
      selectedNode.x = x
      selectedNode.y = y
      draw()
    } else if (currentMode.value === 'connect') {
      tempConnection = { x, y }
      draw()
    }
  }
}

function onMouseUp(e) {
  const rect = canvasRef.value.getBoundingClientRect()
  const x = e.clientX - rect.left
  const y = e.clientY - rect.top
  
  if (currentMode.value === 'connect' && selectedNode) {
    const targetNode = findNodeAt(x, y)
    if (targetNode && targetNode !== selectedNode) {
      connections.value.push({
        from: selectedNode.id,
        to: targetNode.id
      })
    }
  }
  
  isDragging = false
  selectedNode = null
  tempConnection = null
  draw()
}

function findNodeAt(x, y) {
  return nodes.value.find(node => {
    return Math.abs(node.x - x) < node.width / 2 && Math.abs(node.y - y) < node.height / 2
  })
}

function clearCanvas() {
  nodes.value = []
  connections.value = []
  draw()
}

function insertFlowchart() {
  const url = canvasRef.value.toDataURL('image/png')
  navigator.clipboard.writeText(`![流程图](${url})`)
  toastStore.success('流程图已生成')
  closeModal()
}

function closeModal() {
  modalStore.closeModal()
}
</script>

<style lang="scss" scoped>
.flowchart-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.flowchart-toolbar {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 10px 14px;
  background: var(--bg-tertiary);
  border-radius: var(--radius-md);
}

.fc-toolbar-section {
  display: flex;
  align-items: center;
  gap: 6px;
}

.fc-label {
  font-size: 11px;
  color: var(--fg-muted);
}

.fc-btn {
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
  }
  
  &.active {
    background: var(--accent-primary);
    color: var(--bg-primary);
    border-color: var(--accent-primary);
  }
}

.flowchart-main {
  display: grid;
  grid-template-columns: 180px 1fr;
  gap: 12px;
}

.flowchart-sidebar {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.fc-sidebar-section {
  background: var(--bg-tertiary);
  border-radius: var(--radius-md);
  padding: 12px;
}

.fc-section-title {
  font-size: 11px;
  color: var(--fg-muted);
  margin-bottom: 10px;
  text-transform: uppercase;
  letter-spacing: 0.1em;
}

.fc-equipment-grid {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.fc-eq-btn {
  padding: 8px 12px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  color: var(--fg-secondary);
  font-size: 12px;
  cursor: pointer;
  text-align: left;
  transition: all 0.15s;
  
  &:hover {
    border-color: var(--accent-primary);
  }
  
  &.active {
    border-color: var(--accent-primary);
    background: rgba(0, 212, 170, 0.1);
  }
}

.flowchart-canvas-wrapper {
  background: var(--bg-tertiary);
  border-radius: var(--radius-md);
  overflow: hidden;
  
  canvas {
    display: block;
    cursor: crosshair;
  }
}
</style>
