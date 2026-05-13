<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" v-show="showSearch" :inline="true" label-width="68px">
      <el-row>
        <el-col :span="6">
          <el-form-item label="所属产品" prop="productId">
            <el-select v-model="queryParams.productId" placeholder="请选择所属产品" clearable @keyup.enter="handleQuery">
              <el-option v-for="item in productList" :key="item.id" :label="item.productName" :value="item.id" />
            </el-select>
          </el-form-item></el-col>
        <el-col :span="6">
          <el-form-item label="设备名称" prop="facilityName">
            <el-input v-model.trim="queryParams.facilityName" placeholder="请输入设备名称" clearable
              @keyup.enter="handleQuery" />
          </el-form-item></el-col>
        <el-col :span="6">
          <el-form-item label="设备编号" prop="facilityNumber">
            <el-input v-model.trim="queryParams.facilityNumber" placeholder="请输入设备编号" clearable
              @keyup.enter="handleQuery" />
          </el-form-item></el-col>
        <el-col :span="6">
          <el-form-item label="出厂编号" prop="factoryNumber">
            <el-input v-model.trim="queryParams.factoryNumber" placeholder="请输入出厂编号" clearable
              @keyup.enter="handleQuery" />
          </el-form-item></el-col>
        <el-col :span="6">
          <el-form-item label="运行状态" prop="runningStatus">
            <el-select v-model="queryParams.runningStatus" placeholder="请选择运行状态" clearable>
              <el-option v-for="dict in facility_running_status" :key="dict.value" :label="dict.label"
                :value="dict.value" />
            </el-select>
          </el-form-item></el-col>
        <el-col :span="6">
          <el-form-item label="上线情况" prop="onlineStatus">
            <el-select v-model="queryParams.onlineStatus" placeholder="请选择上线情况" clearable>
              <el-option v-for="dict in facility_online_status" :key="dict.value" :label="dict.label"
                :value="dict.value" />
            </el-select>
          </el-form-item></el-col>
        <el-col :span="6">
          <el-form-item>
            <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
            <el-button icon="Refresh" @click="resetQuery">重置</el-button>
          </el-form-item></el-col>
      </el-row>
    </el-form>
    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="Plus" @click="handleAdd"
          v-hasPermi="['hg-business:facility:add']">新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete"
          v-hasPermi="['hg-business:facility:remove']">删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="warning" plain icon="Upload" @click="handleShowUpload"
          v-hasPermi="['hg-business:facility:import']">导入</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="refresh"></right-toolbar>
    </el-row>
    <div class="overview-box">
      <div class="overview-item bg-1">
        设备总计：{{ total || 0 }}
      </div>
      <div class="overview-item bg-2">
        正常设备数量：{{ runCount || 0 }}
      </div>
      <div class="overview-item bg-3">
        异常设备数量：{{ offlineCount || 0 }}
      </div>
    </div>
    <!-- 表格数据 -->
    <el-table v-loading="loading" :data="tableList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="所属产品" prop="productName" width="150" :show-overflow-tooltip="true" />
      <el-table-column label="设备名称" prop="facilityName" width="150" :show-overflow-tooltip="true" />
      <el-table-column label="设备编号" prop="facilityNumber" :show-overflow-tooltip="true" />
      <el-table-column label="出厂编号" prop="factoryNumber" />
      <el-table-column label="运行状态" align="center" width="100">
        <template #default="scope">
          <el-tag :type="scope.row.runningStatus === '0' ? 'primary' : 'danger'">{{ scope.row.runningStatus === '0' ? '正常'
            :
            '异常' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="上线情况" align="center" width="100">
        <template #default="scope">
          <el-tag :type="scope.row.onlineStatus === '0' ? 'primary' : 'danger'">{{ scope.row.onlineStatus === '0' ? '在线' :
            '离线' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="最后上线时间" align="center" prop="onlineTime" width="180">
        <template #default="scope">
          <span>{{ parseTime(scope.row.onlineTime) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="创建者" align="center" prop="createBy" width="100"></el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" width="220">
        <template #default="scope">
          <span>{{ parseTime(scope.row.createTime) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" fixed="right" width="120" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-tooltip content="详情" placement="top">
            <el-button link type="primary" icon="Document" @click="handleInfo(scope.row)"
              v-hasPermi="['hg-business:facility:query']"></el-button>
          </el-tooltip>
          <el-tooltip content="修改" placement="top">
            <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)"
              v-hasPermi="['hg-business:facility:edit']"></el-button>
          </el-tooltip>
          <el-tooltip content="删除" placement="top">
            <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)"
              v-hasPermi="['hg-business:facility:remove']"></el-button>
          </el-tooltip>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize"
      @pagination="getList" />

    <AddOrUpdateDialog ref="addOrUpdateRef" @get-list="refresh" />
    <InfoDialog ref="infoDialogRef" />
    <UploadDialog ref="uploadDialogRef" @uploadFinished="uploadFinished" />
  </div>
</template>

<script setup name="product">
import { onMounted, ref } from 'vue'
import { listFacility, delFacility, getYesterdayOfflineCountApi } from '@/api/production/device'
import { getProductSelectOptions } from '@/api/production/product'
import AddOrUpdateDialog from './addDialog.vue'
import InfoDialog from './infoDialog.vue'
import UploadDialog from './uploadDialog.vue'
import useCommonStore from '@/store/modules/common'

const { proxy } = getCurrentInstance()
const { facility_running_status, facility_online_status } = proxy.useDict("facility_running_status", "facility_online_status")
const showSearch = ref(true)
const commonStore = useCommonStore()
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  facilityName: null,
  productId: null,
  facilityNumber: null,
  factoryNumber: null,
  onlineStatus: null,
  runningStatus: null
})
const loading = ref(true)
const total = ref(0)
const tableList = ref([])
const ids = ref([])
const single = ref(true)
const multiple = ref(true)
const offlineCount = ref(0)
const runCount = ref(0)
const productList = ref([])

// 获取产品下拉列表
const getProductList = async () => {
  const { data } = await getProductSelectOptions()
  if (data) {
    productList.value = data
  }
}

/** 查询列表 */
function getList() {
  loading.value = true
  listFacility(queryParams.value).then(response => {
    tableList.value = response.rows
    total.value = response.total
    loading.value = false
  })
}

const refresh = () => {
  commonStore.setChange()
  getYesterdayOffLineCount()
  getList()
}

// 批量上传成功
function uploadFinished() {
  refresh()
}

/** 搜索按钮操作 */
function handleQuery() {
  queryParams.value.pageNum = 1
  getList()
}

/** 重置按钮操作 */
function resetQuery() {
  proxy.resetForm("queryRef")
  handleQuery()
}

const addOrUpdateRef = ref(null)
/** 添加设备 */
function handleAdd() {
  addOrUpdateRef?.value.open()
}
/** 修改设备 */
function handleUpdate(row) {
  addOrUpdateRef?.value.open(row.id)
}
const infoDialogRef = ref(null)
/** 详情 */
function handleInfo(row) {
  infoDialogRef?.value.open(row.id)
}
const uploadDialogRef = ref(null)
// 点击导入按钮
function handleShowUpload() {
  uploadDialogRef?.value.open()
}
/** 删除按钮操作 */
function handleDelete(row) {
  const deviceIds = row.id || ids.value
  proxy.$modal.confirm('是否确认删除设备ID为"' + deviceIds + '"的数据项?').then(async () => {
    await delFacility(deviceIds)
  }).then(() => {
    proxy.$modal.msgSuccess("删除成功")
    refresh()
  }).catch(() => { })
}
/** 多选框选中数据 */
function handleSelectionChange(selection) {
  ids.value = selection.map(item => item.id)
  single.value = selection.length != 1
  multiple.value = !selection.length
}

// 获取昨日未上线设备数量
async function getYesterdayOffLineCount() {
  const { data } = await getYesterdayOfflineCountApi()
  offlineCount.value = data.offlineCount || 0
  runCount.value = data.runCount || 0
}

onMounted(() => {
  refresh()
  getProductList()
})
</script>

<style lang='scss' scoped>
:deep(.el-form-item) {
  width: 100%;
}

:deep(.el-form .el-select) {
  width: 100%;
  padding-right: 10px;
  box-sizing: border-box;
}

:deep(.el-form .el-input) {
  width: 100%;
  padding-right: 10px;
  box-sizing: border-box;
}

.overview-box {
  display: flex;
  align-items: center;
  justify-content: space-around;
  margin-bottom: 10px;

  .overview-item {
    width: 30%;
    height: 50px;
    text-align: center;
    line-height: 50px;
    font-size: 18px;
    font-weight: bold;
    border-radius: 10px;
  }

  .bg-1 {
    border: 2px solid #409EFF;
    color: #409EFF;
  }

  .bg-2 {
    border: 2px solid #67C23A;
    color: #67C23A;
  }

  .bg-3 {
    border: 2px solid #F56C6C;
    color: #F56C6C;
  }
}
</style>