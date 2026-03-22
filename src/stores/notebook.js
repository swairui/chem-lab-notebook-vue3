import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useNotebookStore = defineStore('notebook', () => {
  // State
  const records = ref([])
  const trashRecords = ref([])
  const currentRecordId = ref(null)
  const templates = ref([])
  
  // Getters
  const currentRecord = computed(() => {
    return records.value.find(r => r.id === currentRecordId.value) || null
  })
  
  const sortedRecords = computed(() => {
    return [...records.value].sort((a, b) => 
      new Date(b.updatedAt) - new Date(a.updatedAt)
    )
  })
  
  // Actions
  function initialize() {
    loadRecords()
    loadTrash()
    loadTemplates()
    
    // 如果没有记录，添加示例
    if (records.value.length === 0) {
      addSampleRecords()
    }
  }
  
  function loadRecords() {
    const saved = localStorage.getItem('chem-notebook-records')
    if (saved) {
      try {
        records.value = JSON.parse(saved)
      } catch (e) {
        records.value = []
      }
    }
  }
  
  function saveRecords() {
    localStorage.setItem('chem-notebook-records', JSON.stringify(records.value))
  }
  
  function loadTrash() {
    const saved = localStorage.getItem('chemlab_trash')
    if (saved) {
      try {
        trashRecords.value = JSON.parse(saved)
      } catch (e) {
        trashRecords.value = []
      }
    }
  }
  
  function saveTrash() {
    localStorage.setItem('chemlab_trash', JSON.stringify(trashRecords.value))
  }
  
  function loadTemplates() {
    const saved = localStorage.getItem('chemlab_templates')
    if (saved) {
      try {
        templates.value = JSON.parse(saved)
      } catch (e) {
        templates.value = []
      }
    }
    
    // 默认模板
    if (templates.value.length === 0) {
      templates.value = [
        {
          id: 'default-1',
          name: '基础实验',
          icon: '🧪',
          desc: '标准实验记录模板',
          content: `## 实验目的\n\n描述实验目的...\n\n## 实验原理\n\n描述实验原理...\n\n## 实验步骤\n\n1. 步骤一\n2. 步骤二\n3. 步骤三\n\n## 数据记录\n\n| 项目 | 数值 |\n|------|------|\n|      |      |\n\n## 结论\n\n实验结论...`
        },
        {
          id: 'default-2',
          name: '滴定实验',
          icon: '🔬',
          desc: '酸碱滴定/氧化还原滴定',
          content: `## 实验目的\n\n## 实验原理\n\n$$反应方程式$$\n\n## 试剂\n\n- 滴定剂：\n- 被滴定溶液：\n- 指示剂：\n\n## 数据记录\n\n| 次数 | 初读数(mL) | 终读数(mL) | 消耗体积(mL) |\n|------|-----------|-----------|-------------|\n| 1    |           |           |             |\n| 2    |           |           |             |\n| 3    |           |           |             |\n\n## 计算与结果\n\n## 结论`
        },
        {
          id: 'default-3',
          name: '有机合成',
          icon: '⚗️',
          desc: '有机合成实验记录',
          content: `## 实验目的\n\n## 反应方程式\n\n$$反应方程式$$\n\n## 试剂与用量\n\n| 试剂 | 分子量 | 用量 | 摩尔数 | 当量 |\n|------|--------|------|--------|------|\n|      |        |      |        |      |\n\n## 实验步骤\n\n1. \n2. \n3. \n\n## 后处理\n\n## 产率计算\n\n- 理论产量：\n- 实际产量：\n- 产率：\n\n## 表征数据\n\n## 结论与讨论`
        }
      ]
      saveTemplates()
    }
  }
  
  function saveTemplates() {
    localStorage.setItem('chemlab_templates', JSON.stringify(templates.value))
  }
  
  function addSampleRecords() {
    records.value = [
      {
        id: Date.now(),
        title: '酸碱中和反应实验',
        content: `## 实验目的\n\n研究酸碱中和反应的基本原理，观察反应现象。\n\n## 实验原理\n\n酸碱中和反应是酸和碱作用生成盐和水的反应。本质是氢离子（$H^+$）与氢氧根离子（$OH^-$）结合生成水。\n\n$$H^+ + OH^- \\rightarrow H_2O$$\n\n## 实验步骤\n\n1. 取 10mL 0.1mol/L NaOH 溶液于烧杯中\n2. 滴加 2-3 滴酚酞指示剂，溶液变红\n3. 用 0.1mol/L HCl 溶液滴定\n4. 观察颜色变化\n\n## 化学方程式\n\n**总反应：**\n\n$$NaOH + HCl \\rightarrow NaCl + H_2O$$\n\n**离子方程式：**\n\n$$H^+ + OH^- \\rightarrow H_2O$$\n\n## 实验现象\n\n- 滴加酚酞后，溶液呈**红色**\n- 滴定过程中，红色逐渐**变浅**\n- 中和点时，溶液变为**无色**\n\n## 数据记录\n\n| 滴定次数 | NaOH体积(mL) | HCl体积(mL) | 现象 |\n|---------|-------------|-------------|------|\n| 1 | 10.00 | 9.85 | 无色 |\n| 2 | 10.00 | 10.12 | 浅粉 |\n| 3 | 10.00 | 9.98 | 无色 |\n\n## 结论\n\n本实验成功验证了酸碱中和反应的原理，测得 HCl 溶液浓度约为 0.102 mol/L。`,
        date: new Date().toISOString().split('T')[0],
        experimenter: '张三',
        category: '无机化学',
        tags: ['滴定', '酸碱'],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ]
    saveRecords()
  }
  
  function createRecord(data) {
    const newRecord = {
      id: Date.now(),
      title: data.title || '未命名实验',
      content: data.content || '',
      date: data.date || new Date().toISOString().split('T')[0],
      experimenter: data.experimenter || '',
      category: data.category || '无机化学',
      tags: data.tags || [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    records.value.unshift(newRecord)
    currentRecordId.value = newRecord.id
    saveRecords()
    return newRecord
  }
  
  function updateRecord(id, data) {
    const index = records.value.findIndex(r => r.id === id)
    if (index !== -1) {
      records.value[index] = {
        ...records.value[index],
        ...data,
        updatedAt: new Date().toISOString()
      }
      saveRecords()
    }
  }
  
  function deleteRecord(id) {
    const record = records.value.find(r => r.id === id)
    if (record) {
      // 移入回收站
      trashRecords.value.unshift({
        ...record,
        deletedAt: new Date().toISOString()
      })
      saveTrash()
      
      // 从主列表移除
      records.value = records.value.filter(r => r.id !== id)
      saveRecords()
      
      if (currentRecordId.value === id) {
        currentRecordId.value = null
      }
    }
  }
  
  function restoreRecord(id) {
    const record = trashRecords.value.find(r => r.id === id)
    if (record) {
      const { deletedAt, ...restoredRecord } = record
      records.value.unshift(restoredRecord)
      saveRecords()
      
      trashRecords.value = trashRecords.value.filter(r => r.id !== id)
      saveTrash()
    }
  }
  
  function permanentDelete(id) {
    trashRecords.value = trashRecords.value.filter(r => r.id !== id)
    saveTrash()
  }
  
  function emptyTrash() {
    trashRecords.value = []
    saveTrash()
  }
  
  function setCurrentRecord(id) {
    currentRecordId.value = id
  }
  
  function createTemplate(template) {
    templates.value.push({
      id: Date.now().toString(),
      ...template
    })
    saveTemplates()
  }
  
  function updateTemplate(id, data) {
    const index = templates.value.findIndex(t => t.id === id)
    if (index !== -1) {
      templates.value[index] = { ...templates.value[index], ...data }
      saveTemplates()
    }
  }
  
  function deleteTemplate(id) {
    templates.value = templates.value.filter(t => t.id !== id)
    saveTemplates()
  }
  
  function searchRecords(query, type = 'all') {
    if (!query) return sortedRecords.value
    
    const lowerQuery = query.toLowerCase()
    return sortedRecords.value.filter(record => {
      switch (type) {
        case 'title':
          return record.title.toLowerCase().includes(lowerQuery)
        case 'experimenter':
          return record.experimenter?.toLowerCase().includes(lowerQuery)
        case 'category':
          return record.category?.toLowerCase().includes(lowerQuery)
        default:
          return record.title.toLowerCase().includes(lowerQuery) ||
                 record.experimenter?.toLowerCase().includes(lowerQuery) ||
                 record.content.toLowerCase().includes(lowerQuery)
      }
    })
  }
  
  function filterByCategory(category) {
    if (category === 'all') return sortedRecords.value
    return sortedRecords.value.filter(r => r.category === category)
  }
  
  return {
    // State
    records,
    trashRecords,
    currentRecordId,
    templates,
    
    // Getters
    currentRecord,
    sortedRecords,
    
    // Actions
    initialize,
    createRecord,
    updateRecord,
    deleteRecord,
    restoreRecord,
    permanentDelete,
    emptyTrash,
    setCurrentRecord,
    createTemplate,
    updateTemplate,
    deleteTemplate,
    searchRecords,
    filterByCategory,
    saveRecords
  }
})
