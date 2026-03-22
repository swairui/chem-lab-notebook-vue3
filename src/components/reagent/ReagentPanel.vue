<template>
  <div class="reagent-panel" :class="{ active: reagentStore.showPanel }">
    <div class="reagent-header">
      <input 
        type="text" 
        class="reagent-search"
        v-model="reagentStore.searchQuery"
        placeholder="搜索试剂..."
      >
    </div>
    
    <div class="reagent-categories">
      <button 
        v-for="cat in reagentStore.categories" 
        :key="cat"
        class="reagent-category-btn"
        :class="{ active: reagentStore.selectedCategory === cat }"
        @click="reagentStore.selectedCategory = cat"
      >
        {{ cat === 'all' ? '全部' : cat }}
      </button>
    </div>
    
    <div class="reagent-list">
      <div 
        v-for="reagent in reagentStore.filteredReagents" 
        :key="reagent.id"
        class="reagent-item"
        @click="insertReagent(reagent)"
      >
        <div class="reagent-name">{{ reagent.name }}</div>
        <div class="reagent-formula">{{ reagent.formula }}</div>
        <div class="reagent-meta">
          <span>MW: {{ reagent.mw }}</span>
          <span v-if="reagent.density">ρ: {{ reagent.density }}</span>
          <span class="reagent-hazard" v-if="reagent.hazard">{{ reagent.hazard }}</span>
        </div>
      </div>
    </div>
    
    <button class="reagent-close" @click="reagentStore.closePanel">×</button>
  </div>
</template>

<script setup>
import { useReagentStore } from '@/stores/reagent'
import { useToastStore } from '@/stores/toast'

const reagentStore = useReagentStore()
const toastStore = useToastStore()

function insertReagent(reagent) {
  // Copy formula to clipboard
  navigator.clipboard.writeText(reagent.formula)
  toastStore.success(`已复制 ${reagent.name} 的分子式`)
}
</script>

<style lang="scss" scoped>
.reagent-panel {
  position: fixed;
  right: 20px;
  top: 80px;
  width: 360px;
  max-height: 500px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
  z-index: 9999;
  display: none;
  flex-direction: column;
  
  &.active {
    display: flex;
  }
}

.reagent-header {
  padding: 12px 14px;
  border-bottom: 1px solid var(--border-color);
}

.reagent-search {
  width: 100%;
  padding: 8px 12px;
  background: var(--bg-tertiary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  color: var(--fg-primary);
  font-size: 12px;
  
  &:focus {
    outline: none;
    border-color: var(--accent-primary);
  }
}

.reagent-categories {
  padding: 8px 12px;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  border-bottom: 1px solid var(--border-color);
}

.reagent-category-btn {
  padding: 4px 10px;
  font-size: 11px;
  background: var(--bg-tertiary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  color: var(--fg-secondary);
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

.reagent-list {
  flex: 1;
  overflow-y: auto;
  padding: 10px;
}

.reagent-item {
  padding: 10px;
  background: var(--bg-tertiary);
  border-radius: var(--radius-sm);
  margin-bottom: 8px;
  cursor: pointer;
  border: 1px solid transparent;
  transition: all 0.15s;
  
  &:hover {
    border-color: var(--accent-primary);
  }
}

.reagent-name {
  font-weight: 600;
  font-size: 13px;
  margin-bottom: 4px;
}

.reagent-formula {
  font-size: 12px;
  color: var(--fg-secondary);
  margin-bottom: 6px;
  font-family: var(--font-mono);
}

.reagent-meta {
  display: flex;
  gap: 12px;
  font-size: 10px;
  color: var(--fg-muted);
}

.reagent-hazard {
  color: var(--accent-danger);
}

.reagent-close {
  position: absolute;
  top: 8px;
  right: 8px;
  background: transparent;
  border: none;
  color: var(--fg-muted);
  font-size: 20px;
  cursor: pointer;
  padding: 4px;
  line-height: 1;
  
  &:hover {
    color: var(--fg-primary);
  }
}
</style>
