<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" v-show="showSearch" :inline="true" label-width="68px">
      <el-row>
        <el-col :span="5">
          <el-form-item label="产品编号" prop="productNumber">
            <el-input v-model.trim="queryParams.productNumber" placeholder="请输入产品编号" clearable
              @keyup.enter="handleQuery" />
          </el-form-item></el-col>
        <el-col :span="5">
          <el-form-item label="产品名称" prop="productName">
            <el-input v-model.trim="queryParams.productName" placeholder="请输入产品名称" clearable @keyup.enter="handleQuery" />
          </el-form-item></el-col>
        <el-col :span="5">
          <el-form-item label="产品型号" prop="productVersion">
            <el-input v-model.trim="queryParams.productVersion" placeholder="请输入产品型号" clearable
              @keyup.enter="handleQuery" />
          </el-form-item></el-col>
        <el-col :span="4">
          <el-form-item>
            <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
            <el-button icon="Refresh" @click="resetQuery">重置</el-button>
          </el-form-item></el-col>
      </el-row>
    </el-form>
    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['system:role:add']">新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete"
          v-hasPermi="['system:role:remove']">删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="warning" plain @click="handleProductType" v-hasPermi="['system:role:export']">产品类型</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>
    <!-- 表格数据 -->
    <el-table v-loading="loading" :data="productList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="产品ID" prop="id" width="70" />
      <el-table-column label="产品编号" prop="productNumber" />
      <el-table-column label="产品图标" align="center">
        <template #default="scope">
          <el-image style="width: 60px; height: 60px" :src="scope.row.productLogo" fit="fill" />
        </template>
      </el-table-column>
      <el-table-column label="产品名称" prop="productName" :show-overflow-tooltip="true" />
      <el-table-column label="产品型号" prop="productVersion" :show-overflow-tooltip="true" width="150" />
      <el-table-column label="产品类型" prop="className" />
      <el-table-column label="设备数量" prop="facilityNum" />
      <el-table-column label="状态" align="center" width="100">
        <template #default="scope">
          <el-switch v-model="scope.row.productStatus" active-value="1" inactive-value="0"
            @change="handleStatusChange(scope.row)"></el-switch>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" width="220">
        <template #default="scope">
          <span>{{ parseTime(scope.row.createTime) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" fixed="right" width="120" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-tooltip content="修改" placement="top">
            <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)"
              v-hasPermi="['system:role:edit']"></el-button>
          </el-tooltip>
          <el-tooltip content="产品属性" placement="top">
            <el-button link type="primary" icon="Odometer" @click="handleModel(scope.row)"
              v-hasPermi="['system:role:edit']"></el-button>
          </el-tooltip>
          <el-tooltip content="删除" placement="top">
            <el-button v-if="scope.row.productStatus === '0'" link type="primary" icon="Delete"
              @click="handleDelete(scope.row)" v-hasPermi="['system:role:remove']"></el-button>
          </el-tooltip>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize"
      @pagination="getList" />

    <AddOrUpdateDialog ref="addOrUpdateRef" @get-list="getList" />
    <TypeDialog ref="typeDialogRef" />
    <ModelDialog ref="modelDialogRef" />
  </div>
</template>

<script setup name="product">
import { onMounted, reactive, ref } from 'vue'
import { listProduct, updateProduct, delProduct } from '@/api/production/product'
import AddOrUpdateDialog from './addDialog.vue'
import TypeDialog from './typeDialog.vue'
import ModelDialog from './modelDialog.vue'

const { proxy } = getCurrentInstance()
const showSearch = ref(true)
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  productNumber: null,
  productName: null,
  productVersion: null
})
const loading = ref(true)
const total = ref(0)
const productList = ref([])
const ids = ref([])
const single = ref(true)
const multiple = ref(true)

/** 查询列表 */
function getList() {
  loading.value = true
  listProduct(queryParams.value).then(response => {
    productList.value = response.rows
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
const modelDialogRef = ref(null)
/** 编辑物模型 */
function handleModel(row) {
  modelDialogRef?.value.open(row.id)
}
/** 删除按钮操作 */
function handleDelete(row) {
  const productIds = row.id || ids.value
  proxy.$modal.confirm('是否确认删除产品ID为"' + productIds + '"的数据项?').then(async () => {
    await delProduct(productIds)
  }).then(() => {
    proxy.$modal.msgSuccess("删除成功")
    getList()
  }).catch(() => { })
}
/** 多选框选中数据 */
function handleSelectionChange(selection) {
  console.log(selection)
  const hasArr = selection.filter(v => v.productStatus === '1')
  if (hasArr.length > 0) {
    proxy.$modal.msgError("请将产品状态关闭后再勾选!")
    ids.value = []
    single.value = true
    multiple.value = true
  } else {
    ids.value = selection.map(item => item.id)
    single.value = selection.length != 1
    multiple.value = !selection.length
  }
}

/** 产品状态修改 */
function handleStatusChange(row) {
  console.log('row---', row)
  let text = row.productStatus === "1" ? "启用" : "停用"
  proxy.$modal.confirm('确认要"' + text + '""' + row.productName + '"产品吗?').then(async () => {
    await updateProduct({ id: row.id, productStatus: row.productStatus })
    getList()
  }).then(() => {
    proxy.$modal.msgSuccess(text + "成功")
  }).catch(function () {
    row.productStatus = row.productStatus === "0" ? "1" : "0"
  })
}
const typeDialogRef = ref(null)
/** 点击产品类型 */
const handleProductType = () => {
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