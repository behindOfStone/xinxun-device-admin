<template>
  <el-dialog :title="title" v-model="visible" width="500px" append-to-body :close-on-click-modal="false"
    :show-close="false">
    <el-form ref="typeAddOrUpdateRef" :model="form" :rules="rules" label-width="100px" inline>
      <el-row>
        <el-col :span="24">
          <el-form-item label="类型名称" prop="className">
            <el-input v-model.trim="form.className" placeholder="请输入类型名称" style="width: 100%" />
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
import { getClassification, addClassification, updateClassification } from '@/api/classification'

const emit = defineEmits(['getList'])
const { proxy } = getCurrentInstance()
const visible = ref(false)
const title = ref('新增')
const form = ref({
  className: '',
  type: 'product'
})
const rules = ref({
  className: [
    { required: true, message: '请输入类型名称', trigger: 'blur', },
  ],
})
const typeAddOrUpdateRef = ref(null)

// 获取详情
const getDetail = async (id) => {
  const { data } = await getClassification(id)
  if (data) {
    form.value = data
  }
}
// 重置相关信息
const reset = () => {
  typeAddOrUpdateRef.value.resetFields()
  form.value = {
    className: '',
    type: 'product'
  }
}
// 打开弹窗
const open = (id = '') => {
  visible.value = true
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
  proxy.$refs["typeAddOrUpdateRef"].validate(valid => {
    if (valid) {
      if (form.value.id) {
        updateClassification(form.value).then(response => {
          proxy.$modal.msgSuccess("修改成功")
          emit('getList')
          close()
        })
      } else {
        addClassification(form.value).then(response => {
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