<template>
  <el-dialog :title="title" v-model="visible" width="800px" append-to-body :close-on-click-modal="false"
    :show-close="false">
    <el-form ref="addOrUpdateFormRef" :model="form" :rules="rules" label-width="100px" inline>
      <el-row>
        <el-col :span="12">
          <el-form-item label="客户名称" prop="clientName">
            <el-input v-model.trim="form.clientName" placeholder="请输入客户名称" style="width: 100%" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="客户简称" prop="clientAbbr">
            <el-input v-model.trim="form.clientAbbr" placeholder="请输入客户简称" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="客户分类" prop="classId">
            <el-select v-model="form.classId" placeholder="请选择客户分类" style="width: 100%">
              <el-option v-for="item in typeList" :key="item.id" :label="item.className" :value="item.id" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="联系人" prop="clientPersonnel">
            <el-input v-model.trim="form.clientPersonnel" placeholder="请输入联系人" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="联系方式" prop="clientPhone">
            <el-input v-model.trim="form.clientPhone" placeholder="请输入联系方式" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="详细地址" prop="clientAddress">
            <el-input v-model.trim="form.clientAddress" type="textarea" placeholder="请输入详细地址" />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" @click="submitForm">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { getClient, addClient, updateClient } from '@/api/client'
import { getClassificationOptions } from '@/api/classification'

const emit = defineEmits(['getList'])
const { proxy } = getCurrentInstance()
const visible = ref(false)
const title = ref('新增')
const form = ref({
  clientName: '',
  clientAbbr: '',
  classId: '',
  clientPersonnel: '',
  clientPhone: '',
  clientAddress: '',
})
const rules = ref({
  clientName: [
    { required: true, message: '请输入客户名称', trigger: 'blur', },
  ],
  clientAbbr: [
    { required: true, message: '请输入客户简称', trigger: 'blur', },
  ],
  classId: [
    { required: true, message: '请选择分类', trigger: 'change', },
  ],
})
const addOrUpdateFormRef = ref(null)
const typeList = ref([])

// 获取客户类型下拉列表
const getTypeList = async () => {
  const { data } = await getClassificationOptions({ type: 'client' })
  if (data) {
    typeList.value = data
  }
}
// 获取详情
const getDetail = async (id) => {
  const { data } = await getClient(id)
  if (data) {
    form.value = data
  }
}
// 重置相关信息
const reset = () => {
  addOrUpdateFormRef.value.resetFields()
  form.value = {
    clientName: '',
    clientAbbr: '',
    classId: '',
    clientPersonnel: '',
    clientPhone: '',
    clientAddress: '',
  }
}
// 打开弹窗
const open = (id = '') => {
  visible.value = true
  getTypeList()
  if (id) {
    title.value = '编辑'
    getDetail(id)
  } else {
    title.value = '新增'
  }
}
// 关闭弹窗
const close = () => {
  reset()
  visible.value = false
}

/** 提交按钮 */
const submitForm = () => {
  proxy.$refs["addOrUpdateFormRef"].validate(valid => {
    if (valid) {
      if (form.value.id) {
        updateClient(form.value).then(response => {
          proxy.$modal.msgSuccess("修改成功")
          emit('getList')
          close()
        })
      } else {
        addClient(form.value).then(response => {
          proxy.$modal.msgSuccess("新增成功")
          emit('getList')
          close()
        })
      }
    }
  })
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