<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" :rules="rules" label-width="100px">
      <el-row>
        <el-col :span="4">
          <el-form-item label="客户名称" prop="clientId">
            <el-select v-model.trim="queryParams.clientId" filterable reserve-keyword placeholder="请选择客户"
              :loading="loading" clearable @change="handleClientChange">
              <el-option v-for="item in clientList" :key="item.id" :label="item.clientName" :value="item.id" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="产品名称" prop="productId">
            <el-select v-model="queryParams.productId" placeholder="请选择产品" clearable @change="handleProductChange">
              <el-option v-for="item in productList" :key="item.id" :label="item.productName" :value="item.id" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="设备名称" prop="facilityId">
            <el-select v-model="queryParams.facilityId" placeholder="请选择设备" clearable>
              <el-option v-for="item in facilityList" :key="item.id" :label="item.facilityName" :value="item.id" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="日期范围" prop="dateRange">
            <el-date-picker v-model="dateRange" type="daterange" value-format="YYYY-MM-DD" range-separator="-"
              start-placeholder="开始日期" end-placeholder="结束日期" style="margin-right: 10px;" @change="handleDateChange" />
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item>
            <el-tag size="large" style="margin-right: 10px;">合计：{{ historyTotal }}条数据</el-tag>
            <el-button v-hasPermi="['dataCenter:historyData:list']" type="primary" icon="Search"
              @click="handleQuery">搜索</el-button>
            <el-button v-hasPermi="['hg-business:facility-info:export']" type="warning" icon="Download"
              @click="handleExport">导出</el-button>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <el-table v-if="historyHeaderList.length > 0" :data="historyData" style="width: 100%">
      <el-table-column v-for="(item, i) in historyHeaderList" :key="i" :prop="item.modelIdentify"
        :label="`${item.modelUnits ? `${item.modelName}/${item.modelUnits}` : item.modelName}`" sortable>
        <template #default="{ row }">
          <el-tooltip class="box-item" effect="dark"
            :content="row.overData[item.modelIdentify] && row.overData[item.modelIdentify] === '1' ? '过高' : row.overData[item.modelIdentify] && row.overData[item.modelIdentify] === '-1' ? '过低' : '正常'"
            placement="top" :disabled="!row.overData[item.modelIdentify]">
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
    <el-empty v-if="historyHeaderList.length <= 0" description="请输入查询条件后搜索" />
    <pagination v-if="historyData.length > 0" :total="historyTotal" v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" @pagination="getHistoryList" />
  </div>
</template>

<script setup>
import { nextTick, onMounted, ref } from 'vue'
import { getModelPropsListApi } from '@/api/production/model'
import { getFacilityDataListApi, getFacilitySelectListApi } from '@/api/production/device'
import { getClientSelectOptions } from '@/api/client'
import { getProductSelectByClientIdApi } from '@/api/production/product'
import useUserStore from "@/store/modules/user"

const { proxy } = getCurrentInstance()
const userStore = useUserStore()
const dateRange = ref([])
const queryParams = ref({
  clientId: '',
  productId: '',
  facilityId: '',
  beginTime: '',
  endTime: '',
  pageNum: 1,
  pageSize: 10,
})
const historyHeaderList = ref([])
const historyData = ref([])
const loading = ref(false)
const clientList = ref([])
const productList = ref([])
const facilityList = ref([])
const queryRef = ref(null)
const historyTotal = ref(0)
const rules = ref({
  clientId: [{ required: true, message: '请选择客户', trigger: 'change' }],
  productId: [{ required: true, message: '请选择产品', trigger: 'change' }],
})

const getClientList = async (name) => {
  const { data } = await getClientSelectOptions({ clientName: name })
  clientList.value = data
  if (data && data.length > 0) {
    if (userStore.user.clientId) {
      queryParams.value.clientId = data[0].id
      handleClientChange(data[0].id)
    }
  }
}

const handleClientChange = (e) => {
  if (e) getProductList(e)
  queryParams.value.productId = ''
  queryParams.value.facilityId = ''
  productList.value = []
  facilityList.value = []
}

const handleProductChange = (e) => {
  if (e) {
    getFacilityList(e)
    // getModelPropsList()
  }
  queryParams.value.facilityId = ''
  facilityList.value = []
}

const handleDateChange = (e) => {
  console.log(e)
}

/** 导出按钮操作 */
function handleExport() {
  queryRef.value.validate(valid => {
    if (valid) {
      getModelPropsList()
      setTimeout(() => {
        proxy.download("/hg-business/facility-info/export", {
          ...queryParams.value,
          heads: historyHeaderList.value.map(v => JSON.stringify(v))
        }, `历史数据_${new Date().getTime()}.xlsx`)
      }, 1000)
    }
  })
}

// 获取产品下拉列表
const getProductList = async (clientId) => {
  const { data } = await getProductSelectByClientIdApi({ clientId })
  if (data) {
    productList.value = data
  }
}

// 获取设备下拉列表
const getFacilityList = async (productId) => {
  const { data } = await getFacilitySelectListApi({ clientId: queryParams.value.clientId, productId })
  if (data) {
    facilityList.value = data
  }
}

const getModelPropsList = async () => {
  const { data } = await getModelPropsListApi({ productId: queryParams.value.productId })
  if (data) {
    historyHeaderList.value = [
      { modelName: '设备名称', modelIdentify: 'facilityName', modelUnits: '' },
      { modelName: '设备编码', modelIdentify: 'facilityNumber', modelUnits: '' },
      ...data,
      { modelName: '推送时间', modelIdentify: 'createTime', modelUnits: '' }
    ]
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
  const params = { ...queryParams.value }
  if (dateRange.value) {
    Object.assign(params, { beginTime: dateRange.value[0], endTime: dateRange.value[1] })
  }
  const { rows, total } = await getFacilityDataListApi(params)
  if (rows && rows.length > 0) {
    const arr = rows.map(v => {
      v.createTime = v.createTime ? v.createTime.substring(0, v.createTime.length - 3) : ''
      const data = JSON.parse(v.payload)
      // 将异常提示字段exceptionModels组装为对象格式用于table中判断字段的样式
      let overData = formatOverData(v.exceptionModels)
      Object.assign(data, { overData, createTime: v.createTime, facilityName: v.facilityName, facilityNumber: v.deviceId })
      return data
    })
    historyData.value = arr
    historyTotal.value = total
  } else {
    historyData.value = rows
    historyTotal.value = 0
  }
}

const handleQuery = () => {
  queryRef.value.validate(valid => {
    if (valid) {
      getModelPropsList()
      getHistoryList()
    }
  })
}

onMounted(() => {
  getClientList()
})
</script>

<style lang='scss' scoped>
:deep(.el-form-item) {
  width: 100%;
}

:deep(.el-form .el-select) {
  width: 100%;
}
</style>