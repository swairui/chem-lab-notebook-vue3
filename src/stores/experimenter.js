import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useExperimenterStore = defineStore('experimenter', () => {
  const experimenters = ref([])
  const currentExperimenter = ref(null)
  const recordProtection = ref(false)
  
  // Getters
  const isLoggedIn = computed(() => currentExperimenter.value !== null)
  
  // Actions
  function initialize() {
    loadExperimenters()
    restoreSession()
  }
  
  function loadExperimenters() {
    const saved = localStorage.getItem('chemlab_experimenters')
    if (saved) {
      try {
        experimenters.value = JSON.parse(saved)
      } catch (e) {
        experimenters.value = []
      }
    }
    
    // 加载记录保护设置
    const protection = localStorage.getItem('chemlab_record_protection')
    recordProtection.value = protection === 'true'
  }
  
  function saveExperimenters() {
    localStorage.setItem('chemlab_experimenters', JSON.stringify(experimenters.value))
  }
  
  function restoreSession() {
    const saved = localStorage.getItem('chemlab_current_experimenter')
    if (saved) {
      try {
        const id = JSON.parse(saved)
        currentExperimenter.value = experimenters.value.find(e => e.id === id) || null
      } catch (e) {
        currentExperimenter.value = null
      }
    }
  }
  
  function createExperimenter(data) {
    const newExperimenter = {
      id: Date.now().toString(),
      name: data.name,
      employeeId: data.employeeId,
      password: data.password,
      securityQuestion: data.securityQuestion,
      securityAnswer: data.securityAnswer,
      createdAt: new Date().toISOString()
    }
    experimenters.value.push(newExperimenter)
    saveExperimenters()
    return newExperimenter
  }
  
  function updateExperimenter(id, data) {
    const index = experimenters.value.findIndex(e => e.id === id)
    if (index !== -1) {
      experimenters.value[index] = {
        ...experimenters.value[index],
        ...data
      }
      saveExperimenters()
    }
  }
  
  function deleteExperimenter(id) {
    experimenters.value = experimenters.value.filter(e => e.id !== id)
    saveExperimenters()
    if (currentExperimenter.value?.id === id) {
      logout()
    }
  }
  
  function login(id, password) {
    const experimenter = experimenters.value.find(e => e.id === id)
    if (experimenter && experimenter.password === password) {
      currentExperimenter.value = experimenter
      localStorage.setItem('chemlab_current_experimenter', JSON.stringify(id))
      return { success: true }
    }
    return { success: false, error: '密码错误' }
  }
  
  function logout() {
    currentExperimenter.value = null
    localStorage.removeItem('chemlab_current_experimenter')
  }
  
  function setRecordProtection(enabled) {
    recordProtection.value = enabled
    localStorage.setItem('chemlab_record_protection', enabled.toString())
  }
  
  function verifyPassword(id, password) {
    const experimenter = experimenters.value.find(e => e.id === id)
    return experimenter?.password === password
  }
  
  return {
    // State
    experimenters,
    currentExperimenter,
    recordProtection,
    
    // Getters
    isLoggedIn,
    
    // Actions
    initialize,
    createExperimenter,
    updateExperimenter,
    deleteExperimenter,
    login,
    logout,
    setRecordProtection,
    verifyPassword
  }
})
