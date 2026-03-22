<template>
  <div class="app-container">
    <div class="bg-atmosphere"></div>
    <div class="grid-pattern"></div>
    
    <Sidebar />
    
    <main class="main-content">
      <router-view />
    </main>
    
    <!-- 全局模态框 -->
    <TemplateModal v-if="modalStore.activeModal === 'template'" />
    <ExportModal v-if="modalStore.activeModal === 'export'" />
    <ChartModal v-if="modalStore.activeModal === 'chart'" />
    <ChemDrawModal v-if="modalStore.activeModal === 'chemdraw'" />
    <FlowchartModal v-if="modalStore.activeModal === 'flowchart'" />
    <EquationModal v-if="modalStore.activeModal === 'equation'" />
    <OCRModal v-if="modalStore.activeModal === 'ocr'" />
    <SettingsModal v-if="modalStore.activeModal === 'settings'" />
    <CloudModal v-if="modalStore.activeModal === 'cloud'" />
    <TrashModal v-if="modalStore.activeModal === 'trash'" />
    
    <!-- Toast 通知 -->
    <ToastContainer />
    
    <!-- 浮动计算器 -->
    <FloatingCalculator />
    
    <!-- 试剂面板 -->
    <ReagentPanel />
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useNotebookStore } from '@/stores/notebook'
import { useModalStore } from '@/stores/modal'
import { useExperimenterStore } from '@/stores/experimenter'

import Sidebar from '@/components/layout/Sidebar.vue'
import ToastContainer from '@/components/common/ToastContainer.vue'
import FloatingCalculator from '@/components/calculator/FloatingCalculator.vue'
import ReagentPanel from '@/components/reagent/ReagentPanel.vue'

// 模态框
import TemplateModal from '@/components/modals/TemplateModal.vue'
import ExportModal from '@/components/modals/ExportModal.vue'
import ChartModal from '@/components/modals/ChartModal.vue'
import ChemDrawModal from '@/components/modals/ChemDrawModal.vue'
import FlowchartModal from '@/components/modals/FlowchartModal.vue'
import EquationModal from '@/components/modals/EquationModal.vue'
import OCRModal from '@/components/modals/OCRModal.vue'
import SettingsModal from '@/components/modals/SettingsModal.vue'
import CloudModal from '@/components/modals/CloudModal.vue'
import TrashModal from '@/components/modals/TrashModal.vue'

const notebookStore = useNotebookStore()
const modalStore = useModalStore()
const experimenterStore = useExperimenterStore()

onMounted(() => {
  notebookStore.initialize()
  experimenterStore.initialize()
})
</script>

<style lang="scss">
.app-container {
  position: relative;
  z-index: 10;
  display: grid;
  grid-template-columns: 280px 1fr;
  min-height: 100vh;
}

.main-content {
  padding: 24px 40px;
  max-width: 1400px;
}

@media (max-width: 1024px) {
  .app-container {
    grid-template-columns: 1fr;
  }
  
  .main-content {
    padding: 20px;
  }
}
</style>
