<template>
  <el-dialog :title="title" v-model="visible" width="400px" append-to-body :close-on-click-modal="false"
    :show-close="false">
    <el-form ref="modelPropsAddOrUpdateRef" :model="form" :rules="rules" label-width="100px" inline>
      <el-row>
        <el-col :span="24">
          <el-form-item label="属性名称" prop="modelName">
            <el-input v-model.trim="form.modelName" placeholder="请输入属性名称" style="width: 100%" />
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="属性标识" prop="modelIdentify">
            <el-input v-model.trim="form.modelIdentify" placeholder="请输入属性标识" style="width: 100%" />
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="单位" prop="modelUnits">
            <el-input v-model.trim="form.modelUnits" placeholder="请输入单位" style="width: 100%" />
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="标准范围值" prop="modelScopeMini">
            <el-input v-model.trim="form.modelScopeMini" placeholder="请输入最低值" style="width: 40%;margin-right: 10px;" />
            <b>-</b>
            <el-input v-model.trim="form.modelScopeMax" placeholder="请输入最高值" style="width: 40%;margin-left: 10px;" />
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
import { onMounted, ref } from 'vue'
import { getModel, addModel, updateModel } from '@/api/production/model'

const emit = defineEmits(['getList'])
const { proxy } = getCurrentInstance()
const visible = ref(false)
const title = ref('新增属性')
const form = ref({
  productId: '',
  modelName: '',
  modelIdentify: '',
  modelUnits: '',
  modelScopeMini: '',
  modelScopeMax: ''
})

const validateValueRange = (rule, value, callback) => {
  if (!form.value.modelScopeMini) {
    callback(new Error('请输入最小值'))
    return
  } else if (!form.value.modelScopeMax) {
    callback(new Error('请输入最大值'))
    return
  } else {
    callback()
  }
}
const rules = ref({
  modelName: [
    { required: true, message: '请输入属性名称', trigger: 'blur', },
  ],
  modelIdentify: [
    { required: true, message: '请输入属性标识', trigger: 'blur', },
  ],
  modelUnits: [
    { required: true, message: '请输入属性单位', trigger: 'blur', },
  ],
  modelScopeMini: [
    { required: true, trigger: 'blur', validator: validateValueRange },
  ],
  // modelScopeMini: [
  //   { required: true, message: '请输入最大值', trigger: 'blur' },
  // ],
  // modelScopeMax: [
  //   { required: true, message: '请输入最小值', trigger: 'blur' },
  // ],
})
const modelPropsAddOrUpdateRef = ref(null)

// 获取详情
const getDetail = async (id) => {
  const { data } = await getModel(id)
  if (data) {
    console.log(data)
    form.value = data
  }
}
// 重置相关信息
const reset = () => {
  modelPropsAddOrUpdateRef.value.resetFields()
  form.value = {
    productId: '',
    modelName: '',
    modelIdentify: '',
    modelUnits: '',
    modelScopeMini: '',
    modelScopeMax: ''
  }
}
// 打开弹窗
const open = (productId, id = '') => {
  form.value.productId = productId
  visible.value = true
  if (id) {
    title.value = '编辑属性'
    getDetail(id)
  } else {
    title.value = '新增属性'
  }
}
// 关闭弹窗
const close = () => {
  reset()
  visible.value = false
}

/** 提交按钮 */
const submitForm = () => {
  proxy.$refs["modelPropsAddOrUpdateRef"].validate(valid => {
    if (valid) {
      if (Number(form.value.modelScopeMini) > Number(form.value.modelScopeMax)) {
        const min = form.value.modelScopeMini
        form.value.modelScopeMini = form.value.modelScopeMax
        form.value.modelScopeMax = min
      }
      if (form.value.id) {
        updateModel(form.value).then(response => {
          proxy.$modal.msgSuccess("修改成功")
          emit('getList')
          close()
        })
      } else {
        addModel(form.value).then(response => {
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