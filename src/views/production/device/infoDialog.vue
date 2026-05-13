<template>
  <el-drawer v-model="show" :title="detail.facilityName" direction="rtl" size="80%" :before-close="handleClose">
    <el-descriptions class="margin-top" :title="`出厂编号：${detail.factoryNumber}`" :column="5">
      <el-descriptions-item label="所属产品：">{{ detail.productName || '-' }}</el-descriptions-item>
      <el-descriptions-item label="运行状态：">
        <el-tag :type="detail.runningStatus === '0' ? 'primary' : 'danger'">{{ detail.runningStatus === '0' ? '正常'
          :
          '异常' }}</el-tag>
      </el-descriptions-item>
      <el-descriptions-item label="上线状态：">
        <el-tag :type="detail.onlineStatus === '0' ? 'primary' : 'danger'">{{ detail.onlineStatus === '0' ? '在线' :
          '离线' }}</el-tag>
      </el-descriptions-item>
      <el-descriptions-item label="最后上线时间：">{{ detail.onlineTime || '-' }}</el-descriptions-item>
      <el-descriptions-item label="设备编号：">{{ detail.facilityNumber || '-' }}</el-descriptions-item>
      <el-descriptions-item label="创建人：">{{ detail.createBy || '-' }}</el-descriptions-item>
      <el-descriptions-item label="创建时间：">{{ detail.createTime || '-' }}</el-descriptions-item>
    </el-descriptions>
    <el-tabs v-model="activeName" type="card" class="demo-tabs" @tab-click="handleTabClick">
      <el-tab-pane label="历史数据" name="1">
        <el-table v-if="activeName === '1'" :data="historyData" style="width: 100%">
          <el-table-column v-for="(item, i) in historyHeaderList" :key="i" :prop="item.modelIdentify"
            :label="`${item.modelUnits ? `${item.modelName}/${item.modelUnits}` : item.modelName}`" sortable>
            <template #default="{ row }">
              <el-tooltip class="box-item" effect="dark"
                :content="row.overData[item.modelIdentify] && row.overData[item.modelIdentify] === '1' ? '过高' : row.overData[item.modelIdentify] && row.overData[item.modelIdentify] === '-1' ? '过低' : '正常'"
                placement="top">
                <span
                  :style="{ color: row.overData[item.modelIdentify] && row.overData[item.modelIdentify] === '1' ? '#F56C6C' : row.overData[item.modelIdentify] && row.overData[item.modelIdentify] === '-1' ? '#409EFF' : '' }">
                  {{ row[item.modelIdentify] && item.id ? Number(Number(row[item.modelIdentify]).toFixed(3)) :
                    row[item.modelIdentify] }}
                  <el-icon v-if="row.overData[item.modelIdentify] && row.overData[item.modelIdentify] === '1'">
                    <Top />
                  </el-icon>
                  <el-icon v-if="row.overData[item.modelIdentify] && row.overData[item.modelIdentify] === '-1'">
                    <Bottom />
                  </el-icon>
                </span>
              </el-tooltip>
            </template>
          </el-table-column>
        </el-table>
        <pagination :total="historyTotal" v-model:page="historyQueryParams.pageNum"
          v-model:limit="historyQueryParams.pageSize" @pagination="getHistoryList" />
      </el-tab-pane>
      <el-tab-pane label="报警数据" name="2">
        <el-row :gutter="10" class="mb8">
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete"
              v-hasPermi="['hg-business:facility:remove']">删除</el-button>
          </el-col>
        </el-row>
        <el-table v-if="activeName === '2'" :data="warningData" style="width: 100%"
          @selection-change="handleSelectionChange">
          <el-table-column type="selection" width="55" align="center" />
          <el-table-column v-for="(item, i) in historyHeaderList" :key="i" :prop="item.modelIdentify"
            :label="`${item.modelUnits ? `${item.modelName}/${item.modelUnits}` : item.modelName}`" sortable>
            <template #default="{ row }">
              <el-tooltip class="box-item" effect="dark"
                :content="row.overData[item.modelIdentify] && row.overData[item.modelIdentify] === '1' ? '过高' : row.overData[item.modelIdentify] && row.overData[item.modelIdentify] === '-1' ? '过低' : '正常'"
                placement="top">
                <span
                  :style="{ color: row.overData[item.modelIdentify] && row.overData[item.modelIdentify] === '1' ? '#F56C6C' : row.overData[item.modelIdentify] && row.overData[item.modelIdentify] === '-1' ? '#409EFF' : '' }">
                  {{ row[item.modelIdentify] && item.id ? Number(Number(row[item.modelIdentify]).toFixed(3)) :
                    row[item.modelIdentify] }}
                  <el-icon v-if="row.overData[item.modelIdentify] && row.overData[item.modelIdentify] === '1'">
                    <Top />
                  </el-icon>
                  <el-icon v-if="row.overData[item.modelIdentify] && row.overData[item.modelIdentify] === '-1'">
                    <Bottom />
                  </el-icon>
                </span>
              </el-tooltip>
            </template>
          </el-table-column>
          <el-table-column label="操作" align="center" fixed="right" width="80" class-name="small-padding fixed-width">
            <template #default="scope">
              <el-tooltip content="删除" placement="top">
                <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)"
                  v-hasPermi="['hg-business:facility:remove']"></el-button>
              </el-tooltip>
            </template>
          </el-table-column>
        </el-table>
        <pagination :total="warningTotal" v-model:page="warningQueryParams.pageNum"
          v-model:limit="warningQueryParams.pageSize" @pagination="getWarningList" />
      </el-tab-pane>
      <el-tab-pane label="统计分析" name="3">
        <el-form :model="queryParams" ref="queryRef" :inline="true" :rules="rules" label-width="100px">
          <el-row>
            <el-col :span="5">
              <el-form-item label="属性名称" prop="modelProperty">
                <el-select v-model="queryParams.modelProperty" placeholder="请选择属性名称" clearable>
                  <el-option v-for="item in propList" :key="item.modelIdentify" :label="item.modelName"
                    :value="item.modelIdentify" />
                </el-select>
              </el-form-item></el-col>
            <el-col :span="7">
              <el-form-item label="日期范围" prop="dateRange">
                <el-date-picker v-model="dateRange" type="daterange" value-format="YYYY-MM-DD" range-separator="-"
                  start-placeholder="开始日期" end-placeholder="结束日期" @change="handleDateChange"
                  style="margin-right: 10px;" />
              </el-form-item></el-col>
            <el-col :span="4">
              <el-form-item>
                <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
              </el-form-item></el-col>
          </el-row>
        </el-form>
        <div class="chart-box">
          <Chart ref="chartRef" v-if="showChart" :options="lineOptions" />
          <el-empty v-else description="暂无数据" />
        </div>
      </el-tab-pane>
    </el-tabs>
  </el-drawer>
</template>

<script setup>
import { nextTick, onMounted, ref } from 'vue'
import { getFacility, getFacilityDataListApi, getFacilityStatisticApi, delAlarm } from '@/api/production/device'
import { getModelPropsListApi } from '@/api/production/model'
import { baseLineDataZoomOption } from '@/utils/chart/options'
import { cloneDeep, next } from 'lodash-es'
import Chart from '@/components/Chart/index'

const { proxy } = getCurrentInstance()
const show = ref(false)
const detail = ref({})
const activeName = ref('1')
const historyData = ref([])
const historyHeaderList = ref([])
const warningData = ref([])
const historyTotal = ref(0)
const historyQueryParams = ref({
  pageNum: 1,
  pageSize: 10,
  facilityId: ''
})
const warningTotal = ref(0)
const warningQueryParams = ref({
  pageNum: 1,
  pageSize: 10,
  facilityId: '',
  runningStatus: 1
})
const dateRange = ref([])
const queryParams = ref({
  modelProperty: '',
  beginTime: '',
  endTime: '',
})
const propList = ref([])
const lineOptions = ref({})
const showChart = ref(false)
const queryRef = ref(null)
const rules = ref({
  modelProperty: [{ required: true, message: '请选择属性名称', trigger: 'change' }]
})

const handleDateChange = e => {
  console.log(e)
}

const formatDataZoom = arr => {
  if (arr.length <= 10) {
    return 100
  } else {
    const num = ((10 / arr.length).toFixed(1)) * 100
    return num < 10 ? 10 : num
  }
}

const ids = ref([])
const single = ref(true)
const multiple = ref(true)

/** 删除按钮操作 */
function handleDelete(row) {
  console.log(ids.value)
  const alarmIds = row.id || ids.value
  proxy.$modal.confirm('是否确认删除当前数据项?').then(async () => {
    await delAlarm(alarmIds)
  }).then(() => {
    proxy.$modal.msgSuccess("删除成功")
    getWarningList()
  }).catch(() => { })
}
/** 多选框选中数据 */
function handleSelectionChange(selection) {
  ids.value = selection.map(item => item.id)
  single.value = selection.length != 1
  multiple.value = !selection.length
}

const chartRef = ref(null)
const formatLineData = (data) => {
  const opt = cloneDeep(baseLineDataZoomOption)
  const arr = data.map(v => {
    return [v.alarmTime, Number(v.alarmNum).toFixed(1)]
  })
  const name = propList.value.find(v => v.modelIdentify === queryParams.value.modelProperty).modelName
  arr.unshift(['时间', name])
  opt.dataset.source = arr
  opt.xAxis.name = '时间'
  opt.dataZoom[0].end = formatDataZoom(arr)
  const unit = propList.value.find(v => v.modelIdentify === queryParams.value.modelProperty).modelUnits
  opt.yAxis[0].name = `单位：${unit}`
  lineOptions.value = opt
}

// 统计分析查询
const handleQuery = () => {
  queryRef.value.validate(async valid => {
    if (valid) {
      const params = { modelProperty: queryParams.value.modelProperty, facilityNumber: detail.value.facilityNumber }
      if (dateRange.value) {
        Object.assign(params, { beginTime: dateRange.value[0], endTime: dateRange.value[1] })
      }
      const { data } = await getFacilityStatisticApi(params)
      if (data && data.length > 0) {
        formatLineData(data)
        showChart.value = true
      } else {
        showChart.value = false
        lineOptions.value = {}
      }
    }
  })
}

const getModelPropsList = async (id) => {
  const { data } = await getModelPropsListApi({ productId: id })
  if (data) {
    historyHeaderList.value = [...data, { modelName: '推送时间', modelIdentify: 'createTime', modelUnits: '' }]
    propList.value = data
  }
}

// 处理 数据范围异常字段
const formatOverData = (exceptionModelsStr) => {
  if (exceptionModelsStr) {
    const rangeList = exceptionModelsStr.split(',').map(range => {
      return range.split(':')
    })
    const obj = {}
    if (rangeList.length > 0) {
      rangeList.map(v => {
        if (v && v.length > 1) {
          Object.assign(obj, { [v[0]]: v[1] })
        }
      })
    }
    return obj
  } else {
    return {}
  }
}

const getHistoryList = async () => {
  const { rows, total } = await getFacilityDataListApi(historyQueryParams.value)
  if (rows && rows.length > 0) {
    const arr = rows.map(v => {
      const data = JSON.parse(v.payload)
      // 将异常提示字段exceptionModels组装为对象格式用于table中判断字段的样式
      let overData = formatOverData(v.exceptionModels)
      Object.assign(data, { overData, createTime: v.createTime ? v.createTime.substring(0, v.createTime.length - 3) : '' })
      return data
    })
    historyData.value = arr
    historyTotal.value = total
  } else {
    historyData.value = rows
    historyTotal.value = total
  }
}

const getWarningList = async () => {
  const { rows, total } = await getFacilityDataListApi(warningQueryParams.value)
  if (rows && rows.length > 0) {
    const arr = rows.map(v => {
      const data = JSON.parse(v.payload)
      // 将异常提示字段exceptionModels组装为对象格式用于table中判断字段的样式
      let overData = formatOverData(v.exceptionModels)
      Object.assign(data, { overData, createTime: v.createTime ? v.createTime.substring(0, v.createTime.length - 3) : '', id: v.id })
      return data
    })
    console.log('arr', arr)
    warningData.value = arr
    warningTotal.value = total
  } else {
    warningData.value = rows
    warningTotal.value = total
  }
}

// 点击tab
const handleTabClick = (tab, event) => {
  console.log(tab, event)
}
// 获取详情
const getDetail = async (id) => {
  const { data } = await getFacility(id)
  if (data) {
    detail.value = data
    getModelPropsList(data.productId)
  }
}

const reset = () => {
  activeName.value = '1'
  historyQueryParams.value = {
    pageNum: 1,
    pageSize: 10,
    facilityId: ''
  }
  warningQueryParams.value = {
    pageNum: 1,
    pageSize: 10,
    facilityId: '',
    runningStatus: 1
  }
  historyData.value = []
  warningData.value = []
  historyHeaderList.value = []
  lineOptions.value = {}
  showChart.value = false
  historyTotal.value = 0
  warningTotal.value = 0
  dateRange.value = []
  queryParams.value = {
    modelProperty: '',
    beginTime: '',
    endTime: '',
  }
  queryRef.value.resetFields()
}

const handleClose = (done) => {
  reset()
  done()
}

const open = (id) => {
  getDetail(id)
  historyQueryParams.value.facilityId = id
  warningQueryParams.value.facilityId = id
  getHistoryList()
  getWarningList()
  show.value = true
}

onMounted(() => { })

defineExpose({
  open
})
</script>

<style lang='scss' scoped>
:deep(.el-descriptions__body .el-descriptions__table .el-descriptions__cell) {
  font-size: 12px;
}

:deep(.el-descriptions__title) {
  font-size: 24px;
  font-weight: bold;
}

:deep(.el-descriptions__body .el-descriptions__table .el-descriptions__cell) {
  font-size: 16px;
}

:deep(.el-tabs__item) {
  font-size: 16px;
  font-weight: bold;
}

:deep(.el-form-item) {
  width: 100%;
}

:deep(.el-form .el-select) {
  width: 100%;
  padding-right: 10px;
  box-sizing: border-box;
}

.chart-box {
  width: 100%;
  height: 400px;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
<style>
.el-drawer__body {
  padding: 0 var(--el-drawer-padding-primary) var(--el-drawer-padding-primary);
}

.el-drawer__title {
  font-size: 24px;
  font-weight: bold;
}
</style>