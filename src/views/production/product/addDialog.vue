<template>
  <el-dialog :title="title" v-model="visible" width="1000px" append-to-body :close-on-click-modal="false"
    :show-close="false">
    <el-form ref="addOrUpdateFormRef" :model="form" :rules="rules" label-width="100px" inline>
      <el-row>
        <el-col :span="12">
          <el-form-item label="产品名称" prop="productName">
            <el-input v-model.trim="form.productName" placeholder="请输入产品名称" style="width: 100%" />
          </el-form-item>
        </el-col>
        <!-- <el-col :span="12">
          <el-form-item label="产品编号" prop="productNumber">
            <el-input v-model.trim="form.productNumber" placeholder="请输入产品编号" />
          </el-form-item>
        </el-col> -->
        <el-col :span="12">
          <el-form-item label="产品型号" prop="productVersion">
            <el-input v-model.trim="form.productVersion" placeholder="请输入产品型号" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="产品类型" prop="classId">
            <el-select v-model="form.classId" placeholder="请选择产品类型" style="width: 100%">
              <el-option v-for="item in typeList" :key="item.id" :label="item.className" :value="item.id" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
        </el-col>
        <el-col :span="12">
          <el-form-item label="产品图标" prop="productLogo">
            <ImageUpload v-model="form.productLogo" :limit="1" :fileSize="2" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="产品主图" prop="productPicture">
            <ImageUpload v-model="form.productPicture" :limit="1" :fileSize="2" />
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
import { getProduct, addProduct, updateProduct } from '@/api/production/product'
import { getClassificationOptions } from '@/api/classification'

const emit = defineEmits(['getList'])
const { proxy } = getCurrentInstance()
const visible = ref(false)
const title = ref('新增')
const form = ref({
  productName: '',
  // productNumber: '',
  productVersion: '',
  classId: '',
  productPicture: '',
  productLogo: ''
})
const rules = ref({
  productName: [
    { required: true, message: '请输入产品名称', trigger: 'blur', },
  ],
  // productNumber: [
  //   { required: true, message: '请输入产品编号', trigger: 'blur', },
  // ],
  productVersion: [
    { required: true, message: '请输入产品型号', trigger: 'blur', },
  ],
  productLogo: [
    { required: true, message: '请上传产品图标', trigger: 'blur', },
  ],
  productPicture: [
    { required: true, message: '请上传产品主图', trigger: 'blur', },
  ],
})
const addOrUpdateFormRef = ref(null)
const typeList = ref([])

// 获取产品类型下拉列表
const getTypeList = async () => {
  const { data } = await getClassificationOptions({ type: 'product' })
  if (data) {
    typeList.value = data
  }
}
// 获取详情
const getDetail = async (id) => {
  const { data } = await getProduct(id)
  if (data) {
    form.value = data
  }
}
// 重置相关信息
const reset = () => {
  addOrUpdateFormRef.value.resetFields()
  form.value = {
    productName: '',
    // productNumber: '',
    productVersion: '',
    classId: '',
    productPicture: '',
    productLogo: ''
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
        updateProduct(form.value).then(response => {
          proxy.$modal.msgSuccess("修改成功")
          emit('getList')
          close()
        })
      } else {
        addProduct(form.value).then(response => {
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