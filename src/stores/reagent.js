import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

// 常用试剂数据库
const REAGENT_DATABASE = [
  { id: 1, name: '盐酸', formula: 'HCl', mw: 36.46, density: 1.18, concentration: '37%', cas: '7647-01-0', hazard: '腐蚀性', category: '酸' },
  { id: 2, name: '硫酸', formula: 'H₂SO₄', mw: 98.08, density: 1.84, concentration: '98%', cas: '7664-93-9', hazard: '腐蚀性', category: '酸' },
  { id: 3, name: '硝酸', formula: 'HNO₃', mw: 63.01, density: 1.42, concentration: '68%', cas: '7697-37-2', hazard: '腐蚀性/氧化性', category: '酸' },
  { id: 4, name: '氢氧化钠', formula: 'NaOH', mw: 40.00, density: 2.13, concentration: '', cas: '1310-73-2', hazard: '腐蚀性', category: '碱' },
  { id: 5, name: '氢氧化钾', formula: 'KOH', mw: 56.11, density: 2.04, concentration: '', cas: '1310-58-3', hazard: '腐蚀性', category: '碱' },
  { id: 6, name: '氨水', formula: 'NH₃·H₂O', mw: 35.05, density: 0.91, concentration: '25%', cas: '1336-21-6', hazard: '刺激性', category: '碱' },
  { id: 7, name: '乙醇', formula: 'C₂H₅OH', mw: 46.07, density: 0.789, concentration: '95%', cas: '64-17-5', hazard: '易燃', category: '有机溶剂' },
  { id: 8, name: '甲醇', formula: 'CH₃OH', mw: 32.04, density: 0.791, concentration: '99%', cas: '67-56-1', hazard: '易燃/有毒', category: '有机溶剂' },
  { id: 9, name: '丙酮', formula: 'C₃H₆O', mw: 58.08, density: 0.791, concentration: '99%', cas: '67-64-1', hazard: '易燃', category: '有机溶剂' },
  { id: 10, name: '乙酸乙酯', formula: 'C₄H₈O₂', mw: 88.11, density: 0.902, concentration: '99%', cas: '141-78-6', hazard: '易燃', category: '有机溶剂' },
  { id: 11, name: '二氯甲烷', formula: 'CH₂Cl₂', mw: 84.93, density: 1.33, concentration: '99%', cas: '75-09-2', hazard: '有毒', category: '有机溶剂' },
  { id: 12, name: '氯仿', formula: 'CHCl₃', mw: 119.38, density: 1.48, concentration: '99%', cas: '67-66-3', hazard: '有毒', category: '有机溶剂' },
  { id: 13, name: '高锰酸钾', formula: 'KMnO₄', mw: 158.03, density: 2.70, concentration: '', cas: '7722-64-7', hazard: '氧化性', category: '氧化剂' },
  { id: 14, name: '过氧化氢', formula: 'H₂O₂', mw: 34.02, density: 1.11, concentration: '30%', cas: '7722-84-1', hazard: '氧化性', category: '氧化剂' },
  { id: 15, name: '硫代硫酸钠', formula: 'Na₂S₂O₃', mw: 158.11, density: 1.67, concentration: '', cas: '7772-98-7', hazard: '', category: '还原剂' },
  { id: 16, name: '氯化钠', formula: 'NaCl', mw: 58.44, density: 2.16, concentration: '', cas: '7647-14-5', hazard: '', category: '盐' },
  { id: 17, name: '碳酸钠', formula: 'Na₂CO₃', mw: 105.99, density: 2.54, concentration: '', cas: '497-19-8', hazard: '', category: '盐' },
  { id: 18, name: 'EDTA', formula: 'C₁₀H₁₆N₂O₈', mw: 292.24, density: '', concentration: '', cas: '60-00-4', hazard: '', category: '配位剂' },
  { id: 19, name: '酚酞', formula: 'C₂₀H₁₄O₄', mw: 318.32, density: '', concentration: '', cas: '77-09-8', hazard: '', category: '指示剂' },
  { id: 20, name: '甲基橙', formula: 'C₁₄H₁₄N₃NaO₃S', mw: 327.33, density: '', concentration: '', cas: '547-58-0', hazard: '', category: '指示剂' }
]

export const useReagentStore = defineStore('reagent', () => {
  const reagents = ref(REAGENT_DATABASE)
  const showPanel = ref(false)
  const searchQuery = ref('')
  const selectedCategory = ref('all')
  
  const categories = computed(() => {
    const cats = new Set(reagents.value.map(r => r.category))
    return ['all', ...Array.from(cats)]
  })
  
  const filteredReagents = computed(() => {
    let results = reagents.value
    
    if (selectedCategory.value !== 'all') {
      results = results.filter(r => r.category === selectedCategory.value)
    }
    
    if (searchQuery.value) {
      const query = searchQuery.value.toLowerCase()
      results = results.filter(r => 
        r.name.toLowerCase().includes(query) ||
        r.formula.toLowerCase().includes(query)
      )
    }
    
    return results
  })
  
  function togglePanel() {
    showPanel.value = !showPanel.value
  }
  
  function closePanel() {
    showPanel.value = false
  }
  
  function selectReagent(reagent) {
    // Emit event or insert into editor
    return reagent
  }
  
  return {
    reagents,
    showPanel,
    searchQuery,
    selectedCategory,
    categories,
    filteredReagents,
    togglePanel,
    closePanel,
    selectReagent
  }
})
