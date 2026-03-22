<template>
  <div class="modal-overlay" @click.self="closeModal">
    <div class="modal" style="max-width: 1000px;">
      <div class="modal-header">
        <div class="modal-title">📊 创建数据图表</div>
        <button class="modal-close" @click="closeModal">&times;</button>
      </div>
      <div class="modal-body">
        <div class="chart-layout">
          <!-- 左侧设置 -->
          <div class="chart-settings">
            <div class="data-input-group">
              <label class="data-input-label">图表标题</label>
              <input type="text" class="data-input" v-model="chartConfig.title">
            </div>
            <div class="data-input-group">
              <label class="data-input-label">X 轴标签</label>
              <input type="text" class="data-input" v-model="chartConfig.xLabel">
            </div>
            <div class="data-input-group">
              <label class="data-input-label">Y 轴标签</label>
              <input type="text" class="data-input" v-model="chartConfig.yLabel">
            </div>
            <div class="data-input-group">
              <label class="data-input-label">图表类型</label>
              <select class="data-input" v-model="chartConfig.type">
                <option value="line">折线图</option>
                <option value="bar">柱状图</option>
                <option value="scatter">散点图</option>
                <option value="pie">饼图</option>
                <option value="doughnut">环形图</option>
                <option value="radar">雷达图</option>
              </select>
            </div>
            
            <div class="data-input-group">
              <label class="data-input-label">数据系列</label>
              <div class="series-list">
                <div v-for="(series, index) in chartConfig.series" :key="index" class="series-item">
                  <input type="text" class="data-input" v-model="series.name" placeholder="系列名称">
                  <button class="btn-icon" @click="removeSeries(index)">×</button>
                </div>
                <button class="btn btn-secondary" @click="addSeries" style="width: 100%;">+ 添加系列</button>
              </div>
            </div>
          </div>
          
          <!-- 右侧数据和预览 -->
          <div class="chart-preview">
            <div class="data-input-group">
              <label class="data-input-label">数据表格</label>
              <div class="data-table-wrapper">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>X</th>
                      <th v-for="(series, index) in chartConfig.series" :key="index">{{ series.name || `系列${index + 1}` }}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(row, rowIndex) in chartData" :key="rowIndex">
                      <td><input type="text" v-model="row.x"></td>
                      <td v-for="(series, colIndex) in chartConfig.series" :key="colIndex">
                        <input type="number" v-model.number="row.values[colIndex]">
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <button class="btn btn-secondary" @click="addDataRow" style="margin-top: 8px;">+ 添加数据行</button>
            </div>
            
            <div class="chart-container">
              <canvas ref="chartCanvas"></canvas>
            </div>
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" @click="closeModal">取消</button>
        <button class="btn btn-primary" @click="insertChart">插入图表</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch, nextTick } from 'vue'
import { useModalStore } from '@/stores/modal'
import { useToastStore } from '@/stores/toast'
import { Chart, registerables } from 'chart.js'

Chart.register(...registerables)

const modalStore = useModalStore()
const toastStore = useToastStore()

const chartCanvas = ref(null)
let chartInstance = null

const chartConfig = reactive({
  title: '实验数据图表',
  xLabel: '时间',
  yLabel: '数值',
  type: 'line',
  series: [{ name: '数据1', color: '#00d4aa' }]
})

const chartData = ref([
  { x: '1', values: [10] },
  { x: '2', values: [15] },
  { x: '3', values: [12] },
  { x: '4', values: [18] },
  { x: '5', values: [20] }
])

const colors = ['#00d4aa', '#00a8ff', '#ffb347', '#ff6b6b', '#a855f7', '#22c55e']

function addSeries() {
  chartConfig.series.push({ name: `数据${chartConfig.series.length + 1}`, color: colors[chartConfig.series.length % colors.length] })
  chartData.value.forEach(row => row.values.push(0))
}

function removeSeries(index) {
  if (chartConfig.series.length > 1) {
    chartConfig.series.splice(index, 1)
    chartData.value.forEach(row => row.values.splice(index, 1))
  }
}

function addDataRow() {
  chartData.value.push({ x: String(chartData.value.length + 1), values: chartConfig.series.map(() => 0) })
}

function renderChart() {
  if (!chartCanvas.value) return
  
  if (chartInstance) {
    chartInstance.destroy()
  }
  
  const ctx = chartCanvas.value.getContext('2d')
  
  const datasets = chartConfig.series.map((series, index) => ({
    label: series.name,
    data: chartData.value.map(row => row.values[index]),
    borderColor: colors[index % colors.length],
    backgroundColor: colors[index % colors.length] + '33',
    tension: 0.3
  }))
  
  chartInstance = new Chart(ctx, {
    type: chartConfig.type === 'doughnut' ? 'doughnut' : chartConfig.type,
    data: {
      labels: chartData.value.map(row => row.x),
      datasets
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        title: {
          display: true,
          text: chartConfig.title,
          color: '#e8eff6'
        },
        legend: {
          labels: { color: '#8b9db0' }
        }
      },
      scales: chartConfig.type === 'pie' || chartConfig.type === 'doughnut' || chartConfig.type === 'radar' ? {} : {
        x: {
          title: { display: true, text: chartConfig.xLabel, color: '#8b9db0' },
          ticks: { color: '#8b9db0' },
          grid: { color: '#2a3a4a' }
        },
        y: {
          title: { display: true, text: chartConfig.yLabel, color: '#8b9db0' },
          ticks: { color: '#8b9db0' },
          grid: { color: '#2a3a4a' }
        }
      }
    }
  })
}

watch([chartConfig, chartData], () => {
  nextTick(renderChart)
}, { deep: true })

onMounted(() => {
  nextTick(renderChart)
})

function closeModal() {
  modalStore.closeModal()
}

function insertChart() {
  if (!chartCanvas.value) return
  
  // Convert canvas to image
  const imageUrl = chartCanvas.value.toDataURL('image/png')
  
  // Insert markdown image
  const markdown = `\n![${chartConfig.title}](${imageUrl})\n`
  
  toastStore.success('图表已生成，请复制图片')
  closeModal()
}
</script>

<style lang="scss" scoped>
.chart-layout {
  display: grid;
  grid-template-columns: 260px 1fr;
  gap: 20px;
}

.chart-settings {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.chart-preview {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.data-input-group {
  margin-bottom: 0;
}

.data-input-label {
  font-size: 11px;
  color: var(--fg-muted);
  margin-bottom: 6px;
  display: block;
}

.data-input {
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

.series-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.series-item {
  display: flex;
  gap: 8px;
  
  input {
    flex: 1;
  }
}

.data-table-wrapper {
  max-height: 200px;
  overflow: auto;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
  
  th, td {
    padding: 6px 8px;
    border: 1px solid var(--border-color);
    text-align: center;
  }
  
  th {
    background: var(--bg-tertiary);
    font-weight: 600;
  }
  
  input {
    width: 100%;
    background: transparent;
    border: none;
    color: var(--fg-primary);
    text-align: center;
    font-size: 12px;
    
    &:focus {
      outline: none;
    }
  }
}

.chart-container {
  min-height: 260px;
  background: var(--bg-tertiary);
  border-radius: var(--radius-md);
  padding: 16px;
}
</style>
