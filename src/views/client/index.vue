<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" v-show="showSearch" :inline="true" label-width="68px">
      <el-row>
        <el-col :span="5">
          <el-form-item label="客户名称" prop="clientName">
            <el-input v-model.trim="queryParams.clientName" placeholder="请输入客户名称" clearable @keyup.enter="handleQuery" />
          </el-form-item>
        </el-col>
        <el-col :span="5">
          <el-form-item label="联系方式" prop="clientPhone">
            <el-input v-model.trim="queryParams.clientPhone" placeholder="请输入联系方式" clearable @keyup.enter="handleQuery" />
          </el-form-item>
        </el-col>
        <el-col :span="5">
          <el-form-item label="客户简称" prop="clientAbbr">
            <el-input v-model.trim="queryParams.clientAbbr" placeholder="请输入客户简称" clearable @keyup.enter="handleQuery" />
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item>
            <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
            <el-button icon="Refresh" @click="resetQuery">重置</el-button>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['system:role:add']">新增</el-button>
      </el-col>
      <!-- <el-col :span="1.5">
        <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete"
          v-hasPermi="['system:role:remove']">删除</el-button>
      </el-col> -->
      <el-col :span="1.5">
        <el-button type="warning" plain @click="handleClientType" v-hasPermi="['system:role:export']">管理分类</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>
    <!-- 表格数据 -->
    <el-table v-loading="loading" :data="clientList">
      <el-table-column label="客户ID" prop="id" width="70" />
      <el-table-column label="客户名称" prop="clientName" :show-overflow-tooltip="true" />
      <el-table-column label="分类" prop="className" :show-overflow-tooltip="true" />
      <el-table-column label="客户简称" prop="clientAbbr" show-overflow-tooltip />
      <el-table-column label="联系人" prop="clientPersonnel" />
      <el-table-column label="联系方式" prop="clientPhone" />
      <el-table-column label="详细地址" prop="clientAddress" show-overflow-tooltip />
      <el-table-column label="操作" align="center" fixed="right" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-tooltip content="修改" placement="top">
            <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)"
              v-hasPermi="['system:role:edit']"></el-button>
          </el-tooltip>
          <el-tooltip content="删除" placement="top">
            <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)"
              v-hasPermi="['system:role:remove']"></el-button>
          </el-tooltip>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize"
      @pagination="getList" />

    <AddOrUpdateDialog ref="addOrUpdateRef" @get-list="getList" />
    <TypeDialog ref="typeDialogRef" />
  </div>
</template>

<script setup name="client">
import { onMounted, reactive, ref } from 'vue'
import { listClient, updateClient, delClient } from '@/api/client'
import AddOrUpdateDialog from './addDialog.vue'
import TypeDialog from './typeDialog.vue'

const { proxy } = getCurrentInstance()
const showSearch = ref(true)
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  clientName: null,
  clientPhone: null,
  clientAbbr: null
})
const loading = ref(true)
const total = ref(0)
const clientList = ref([])
const ids = ref([])
const single = ref(true)
const multiple = ref(true)

/** 查询列表 */
function getList() {
  loading.value = true
  listClient(queryParams.value).then(response => {
    clientList.value = response.rows
    total.value = response.total
    loading.value = false
  })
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
/** 添加产品 */
function handleAdd() {
  addOrUpdateRef?.value.open()
}
/** 修改产品 */
function handleUpdate(row) {
  addOrUpdateRef?.value.open(row.id)
}
/** 删除按钮操作 */
function handleDelete(row) {
  proxy.$modal.confirm('是否确认删除客户名称为"' + row.clientName + '"的数据项?').then(async () => {
    await delClient(row.id)
  }).then(() => {
    proxy.$modal.msgSuccess("删除成功")
    getList()
  }).catch(() => { })
}
/** 多选框选中数据 */
function handleSelectionChange(selection) {
  ids.value = selection.map(item => item.id)
  single.value = selection.length != 1
  multiple.value = !selection.length
}
const typeDialogRef = ref(null)
/** 点击产品类型 */
const handleClientType = () => {
  typeDialogRef?.value.open()
}

onMounted(() => {
  getList()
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
</style>