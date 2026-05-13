<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" :rules="rules" label-width="80px">
      <el-row>
        <el-col :lg="3" :xl="4">
          <el-form-item label="客户名称" prop="clientId">
            <el-select v-model.trim="queryParams.clientId" filterable reserve-keyword placeholder="请选择客户"
              :loading="loading" clearable @change="handleClientChange">
              <el-option v-for="item in clientList" :key="item.id" :label="item.clientName" :value="item.id" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :lg="3" :xl="4">
          <el-form-item label="产品名称" prop="productId">
            <el-select v-model="queryParams.productId" placeholder="请选择产品" clearable @change="handleProductChange">
              <el-option v-for="item in productList" :key="item.id" :label="item.productName" :value="item.id" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :lg="3" :xl="4">
          <el-form-item label="设备名称" prop="facilityId">
            <el-select v-model="queryParams.facilityId" placeholder="请选择设备" clearable>
              <el-option v-for="item in facilityList" :key="item.id" :label="item.facilityName" :value="item.id" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :lg="6" :xl="5">
          <el-form-item label="日期范围" prop="dateRange">
            <el-date-picker v-model="dateRange" type="daterange" value-format="YYYY-MM-DD" range-separator="-"
              start-placeholder="开始日期" end-placeholder="结束日期" style="margin-right: 10px;" @change="handleDateChange" />
          </el-form-item>
        </el-col>
        <el-col :lg="9" :xl="7">
          <el-form-item>
            <el-tag size="large" style="margin-right: 10px;">合计：{{ warningTotal }}条数据</el-tag>
            <el-button v-hasPermi="['bus-business:facility-alarm:list']" type="primary" icon="Search"
              @click="handleQuery">搜索</el-button>
            <el-button v-hasPermi="['bus-business:facility-alarm:list']" icon="Refresh" @click="resetQuery">重置</el-button>
            <el-button v-hasPermi="['hg-business:facility:alarm:export']" type="warning" icon="Download"
              @click="handleExport">导出</el-button>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <el-table :data="warningData">
      <el-table-column label="序号" width="55" type="index" />
      <el-table-column label="设备名称" prop="facilityName" :show-overflow-tooltip="true" />
      <el-table-column label="设备编号" prop="facilityNumber" :show-overflow-tooltip="true" />
      <el-table-column label="属性名称" prop="modelPropertyName" :show-overflow-tooltip="true" />
      <el-table-column label="属性标识" prop="modelProperty" :show-overflow-tooltip="true" />
      <el-table-column label="报警值" prop="alarmNum" :show-overflow-tooltip="true">
        <template #default="scope">
          <span>{{ Number(Number(scope.row.alarmNum).toFixed(3)) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="报警时间" prop="alarmTime" :show-overflow-tooltip="true" sortable>
        <template #default="scope">
          <span>{{ scope.row.alarmTime.substring(0, scope.row.alarmTime.length - 3) }}</span>
        </template>
      </el-table-column>
    </el-table>
    <pagination v-if="warningData.length > 0" :total="warningTotal" v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" @pagination="getWarningList" />
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { getFacilityAlarmListApi, getFacilitySelectListApi } from '@/api/production/device'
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
  alarmStatus: '1',
  pageNum: 1,
  pageSize: 10,
})
const warningData = ref([])
const loading = ref(false)
const clientList = ref([])
const productList = ref([])
const facilityList = ref([])
const queryRef = ref(null)
const warningTotal = ref(0)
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

/** 导出按钮操作 */
function handleExport() {
  queryRef.value.validate(valid => {
    if (valid) {
      proxy.download("/bus-business/facility-alarm/export", {
        ...queryParams.value,
      }, `报警数据_${new Date().getTime()}.xlsx`)
    }
  })
}

const handleClientChange = (e) => {
  console.log(e)
  if (e) getProductList(e)
  queryParams.value.productId = ''
  queryParams.value.facilityId = ''
  productList.value = []
  facilityList.value = []
}

const handleProductChange = (e) => {
  if (e) getFacilityList(e)
  queryParams.value.facilityId = ''
  facilityList.value = []
}

const handleDateChange = (e) => {
  console.log(e)
}

// 获取产品下拉列表
const getProductList = async (clientId) => {
  const { data } = await getProductSelectByClientIdApi({ clientId })
  productList.value = data || []
}

// 获取设备下拉列表
const getFacilityList = async (productId) => {
  const { data } = await getFacilitySelectListApi({ clientId: queryParams.value.clientId, productId })
  facilityList.value = data || []
}

const getWarningList = async () => {
  const params = { ...queryParams.value }
  if (dateRange.value) {
    Object.assign(params, { beginTime: dateRange.value[0], endTime: dateRange.value[1] })
  }
  const { rows, total } = await getFacilityAlarmListApi(params)
  warningData.value = rows || []
  warningTotal.value = total || 0
}

const handleQuery = () => {
  queryRef.value.validate(valid => {
    if (valid) {
      getWarningList()
    }
  })
}


/** 重置按钮操作 */
function resetQuery() {
  proxy.resetForm("queryRef")
  dateRange.value = []
  handleQuery()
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