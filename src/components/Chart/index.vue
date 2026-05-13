<template>
  <div :id="`echarts-comp-${uuid}`" class="chart-container"></div>
</template>

<script setup>
import { nextTick, onMounted, ref, watch, markRaw } from 'vue'
import { nanoid } from 'nanoid'
import * as echarts from 'echarts'

const props = defineProps({
  options: {
    type: Object,
    default: () => { }
  }
})

const uuid = ref(nanoid(16))
const chartInstance = ref(null)

const initChart = () => {
  if (chartInstance.value) chartInstance.value = null
  const chartDom = document.getElementById(`echarts-comp-${uuid.value}`)
  if (chartDom) chartInstance.value = markRaw(echarts.init(chartDom))
  setTimeout(() => {
    if (props.options && JSON.stringify(props.options) !== '{}') setEchartsData(props.options)
  }, 500)
}

const setEchartsData = value => {
  chartInstance?.value?.clear()
  chartInstance?.value?.setOption(value)
}

const autoResize = () => {
  chartInstance.value.resize()
}

watch(
  () => props.options,
  value => {
    console.log('value----', value)
    if (value && JSON.stringify(value) !== '{}') {
      initChart()
    }
  },
  {
    deep: true,
    immediate: true
  })

onMounted(() => {
  initChart()
  window.addEventListener('resize', autoResize)
})
</script>

<style lang='scss' scoped>
.chart-container {
  width: 100%;
  height: 100%;
  min-height: 100px;
}
</style>