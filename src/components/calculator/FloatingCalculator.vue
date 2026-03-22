<template>
  <div class="calc-trigger" @click="showCalculator = !showCalculator">
    <span>🧮</span>
  </div>
  
  <div class="floating-calc" :class="{ active: showCalculator }" :style="calcStyle">
    <div class="floating-calc-header" @mousedown="startDrag">
      <div class="floating-calc-title">
        <span>🧮</span>
        化学计算器
      </div>
      <button class="floating-calc-close" @click="showCalculator = false">×</button>
    </div>
    
    <div class="floating-calc-body">
      <div class="floating-calc-tabs">
        <button 
          v-for="tab in tabs" 
          :key="tab.id"
          class="floating-calc-tab"
          :class="{ active: activeTab === tab.id }"
          @click="activeTab = tab.id"
        >
          {{ tab.name }}
        </button>
      </div>
      
      <!-- 摩尔计算 -->
      <div v-if="activeTab === 'mole'" class="calc-content">
        <div class="calc-input-group">
          <label class="calc-input-label">质量 (g)</label>
          <input type="number" class="calc-input" v-model.number="moleCalc.mass" @input="calcMole">
        </div>
        <div class="calc-input-group">
          <label class="calc-input-label">摩尔质量 (g/mol)</label>
          <input type="number" class="calc-input" v-model.number="moleCalc.mw" @input="calcMole">
        </div>
        <div class="calc-result">
          <div class="calc-result-row">
            <span class="calc-result-label">物质的量 (mol)</span>
            <span class="calc-result-value">{{ moleCalc.moles?.toFixed(4) || '--' }}</span>
          </div>
          <div class="calc-result-row">
            <span class="calc-result-label">分子数</span>
            <span class="calc-result-value">{{ formatNumber(moleCalc.molecules) }}</span>
          </div>
        </div>
      </div>
      
      <!-- 溶液配制 -->
      <div v-if="activeTab === 'solution'" class="calc-content">
        <div class="calc-grid">
          <div class="calc-input-group">
            <label class="calc-input-label">目标浓度 (mol/L)</label>
            <input type="number" class="calc-input" v-model.number="solutionCalc.concentration" @input="calcSolution">
          </div>
          <div class="calc-input-group">
            <label class="calc-input-label">目标体积 (mL)</label>
            <input type="number" class="calc-input" v-model.number="solutionCalc.volume" @input="calcSolution">
          </div>
        </div>
        <div class="calc-input-group">
          <label class="calc-input-label">摩尔质量 (g/mol)</label>
          <input type="number" class="calc-input" v-model.number="solutionCalc.mw" @input="calcSolution">
        </div>
        <div class="calc-result">
          <div class="calc-result-row">
            <span class="calc-result-label">需称量质量 (g)</span>
            <span class="calc-result-value">{{ solutionCalc.mass?.toFixed(4) || '--' }}</span>
          </div>
          <div class="calc-result-row">
            <span class="calc-result-label">物质的量 (mmol)</span>
            <span class="calc-result-value">{{ solutionCalc.moles?.toFixed(4) || '--' }}</span>
          </div>
        </div>
      </div>
      
      <!-- 稀释计算 -->
      <div v-if="activeTab === 'dilution'" class="calc-content">
        <div class="calc-grid">
          <div class="calc-input-group">
            <label class="calc-input-label">初始浓度 (mol/L)</label>
            <input type="number" class="calc-input" v-model.number="dilutionCalc.c1" @input="calcDilution">
          </div>
          <div class="calc-input-group">
            <label class="calc-input-label">目标浓度 (mol/L)</label>
            <input type="number" class="calc-input" v-model.number="dilutionCalc.c2" @input="calcDilution">
          </div>
        </div>
        <div class="calc-grid">
          <div class="calc-input-group">
            <label class="calc-input-label">目标体积 (mL)</label>
            <input type="number" class="calc-input" v-model.number="dilutionCalc.v2" @input="calcDilution">
          </div>
        </div>
        <div class="calc-result">
          <div class="calc-result-row">
            <span class="calc-result-label">需取初始溶液 (mL)</span>
            <span class="calc-result-value">{{ dilutionCalc.v1?.toFixed(2) || '--' }}</span>
          </div>
          <div class="calc-result-row">
            <span class="calc-result-label">需加水量 (mL)</span>
            <span class="calc-result-value">{{ dilutionCalc.water?.toFixed(2) || '--' }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'

const showCalculator = ref(false)
const activeTab = ref('mole')
const isDragging = ref(false)
const position = reactive({ x: 100, y: 100 })

const tabs = [
  { id: 'mole', name: '摩尔计算' },
  { id: 'solution', name: '溶液配制' },
  { id: 'dilution', name: '稀释计算' }
]

const calcStyle = computed(() => ({
  left: `${position.x}px`,
  top: `${position.y}px`
}))

// 摩尔计算
const moleCalc = reactive({
  mass: null,
  mw: null,
  moles: null,
  molecules: null
})

function calcMole() {
  if (moleCalc.mass && moleCalc.mw) {
    moleCalc.moles = moleCalc.mass / moleCalc.mw
    moleCalc.molecules = moleCalc.moles * 6.022e23
  } else {
    moleCalc.moles = null
    moleCalc.molecules = null
  }
}

// 溶液配制
const solutionCalc = reactive({
  concentration: null,
  volume: null,
  mw: null,
  mass: null,
  moles: null
})

function calcSolution() {
  if (solutionCalc.concentration && solutionCalc.volume && solutionCalc.mw) {
    solutionCalc.moles = solutionCalc.concentration * solutionCalc.volume
    solutionCalc.mass = solutionCalc.moles * solutionCalc.mw / 1000
  } else {
    solutionCalc.mass = null
    solutionCalc.moles = null
  }
}

// 稀释计算
const dilutionCalc = reactive({
  c1: null,
  c2: null,
  v2: null,
  v1: null,
  water: null
})

function calcDilution() {
  if (dilutionCalc.c1 && dilutionCalc.c2 && dilutionCalc.v2) {
    dilutionCalc.v1 = (dilutionCalc.c2 * dilutionCalc.v2) / dilutionCalc.c1
    dilutionCalc.water = dilutionCalc.v2 - dilutionCalc.v1
  } else {
    dilutionCalc.v1 = null
    dilutionCalc.water = null
  }
}

function formatNumber(num) {
  if (!num) return '--'
  if (num >= 1e23) return (num / 1e23).toFixed(2) + '×10²³'
  return num.toExponential(2)
}

function startDrag(e) {
  isDragging.value = true
  const startX = e.clientX - position.x
  const startY = e.clientY - position.y
  
  function onMouseMove(e) {
    position.x = e.clientX - startX
    position.y = e.clientY - startY
  }
  
  function onMouseUp() {
    isDragging.value = false
    document.removeEventListener('mousemove', onMouseMove)
    document.removeEventListener('mouseup', onMouseUp)
  }
  
  document.addEventListener('mousemove', onMouseMove)
  document.addEventListener('mouseup', onMouseUp)
}
</script>

<style lang="scss" scoped>
.calc-trigger {
  position: fixed;
  right: 20px;
  bottom: 20px;
  width: 50px;
  height: 50px;
  background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary));
  border: none;
  border-radius: 50%;
  color: var(--bg-primary);
  font-size: 22px;
  cursor: pointer;
  box-shadow: 0 4px 20px rgba(0, 212, 170, 0.4);
  z-index: 9998;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  
  &:hover {
    transform: scale(1.1);
  }
}

.floating-calc {
  position: fixed;
  z-index: 10000;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
  min-width: 320px;
  display: none;
  user-select: none;
  
  &.active {
    display: block;
  }
}

.floating-calc-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 14px;
  background: var(--bg-tertiary);
  border-radius: var(--radius-lg) var(--radius-lg) 0 0;
  cursor: move;
  border-bottom: 1px solid var(--border-color);
}

.floating-calc-title {
  font-weight: 600;
  font-size: 13px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.floating-calc-close {
  background: none;
  border: none;
  color: var(--fg-muted);
  cursor: pointer;
  font-size: 18px;
  padding: 4px;
  line-height: 1;
  
  &:hover {
    color: var(--fg-primary);
  }
}

.floating-calc-body {
  padding: 14px;
}

.floating-calc-tabs {
  display: flex;
  gap: 6px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}

.floating-calc-tab {
  padding: 6px 12px;
  background: var(--bg-tertiary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  color: var(--fg-secondary);
  font-size: 11px;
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

.calc-content {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.calc-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.calc-input-group {
  margin-bottom: 0;
}

.calc-input-label {
  font-size: 11px;
  color: var(--fg-muted);
  margin-bottom: 4px;
  display: block;
}

.calc-input {
  width: 100%;
  padding: 8px 10px;
  background: var(--bg-tertiary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  color: var(--fg-primary);
  font-size: 13px;
  
  &:focus {
    outline: none;
    border-color: var(--accent-primary);
  }
}

.calc-result {
  background: var(--bg-tertiary);
  border-radius: var(--radius-sm);
  padding: 10px;
  margin-top: 4px;
}

.calc-result-row {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  margin-bottom: 6px;
  
  &:last-child {
    margin-bottom: 0;
  }
}

.calc-result-label {
  color: var(--fg-muted);
}

.calc-result-value {
  color: var(--accent-primary);
  font-weight: 600;
}
</style>
