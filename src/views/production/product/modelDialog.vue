<template>
  <el-dialog :title="title" v-model="visible" width="1000px" append-to-body :show-close="false">
    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['system:role:add']">新增</el-button>
      </el-col>
    </el-row>
    <el-table v-loading="loading" :data="tableList">
      <!-- <el-table-column label="序号" type="index" width="50" /> -->
      <el-table-column label="属性名称" prop="modelName" :show-overflow-tooltip="true" />
      <el-table-column label="属性标识" prop="modelIdentify" :show-overflow-tooltip="true" />
      <el-table-column label="单位" prop="modelUnits" :show-overflow-tooltip="true" />
      <el-table-column label="操作" align="center" fixed="right" width="120" class-name="small-padding fixed-width">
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
    <ModelPropDialog ref="modelPropDialogRef" @get-list="getList" />
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel">取 消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { listModel, delModel } from '@/api/production/model'
import ModelPropDialog from './modelPropDialog'

const { proxy } = getCurrentInstance()
const visible = ref(false)
const title = ref('物模型')
const tableList = ref([])
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  productId: '',
})
const total = ref(0)
const loading = ref(true)

const modelPropDialogRef = ref(null)

const handleAdd = () => {
  modelPropDialogRef?.value?.open(queryParams.value.productId)
}

const handleUpdate = row => {
  modelPropDialogRef?.value?.open(queryParams.value.productId, row.id)
}

const handleDelete = row => {
  proxy.$modal.confirm('是否确认删除属性名为"' + row.modelName + '"的数据项?').then(async () => {
    await delModel(row.id)
  }).then(() => {
    proxy.$modal.msgSuccess("删除成功")
    getList()
  }).catch(() => { })
}

const getList = async () => {
  loading.value = true
  const res = await listModel(queryParams.value)
  loading.value = false
  tableList.value = res.rows
  total.value = res.total
}

// 打开弹窗
const open = (productId) => {
  queryParams.value.productId = productId
  visible.value = true
  getList()
}
// 关闭弹窗
const close = () => {
  visible.value = false
}

/** 取消按钮 */
const cancel = () => {
  close()
}

onMounted(() => { })

defineExpose({
  open,
  close
})
</script>

<style lang='scss' scoped>
.el-form--inline .el-form-item {
  width: 100%;
}

.avatar-uploader .avatar {
  width: 178px;
  height: 178px;
  display: block;
}
</style>
<style>
.avatar-uploader .el-upload {
  border: 1px dashed var(--el-border-color);
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: var(--el-transition-duration-fast);
}

.avatar-uploader .el-upload:hover {
  border-color: var(--el-color-primary);
}

.el-icon.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 178px;
  height: 178px;
  text-align: center;
}
</style>