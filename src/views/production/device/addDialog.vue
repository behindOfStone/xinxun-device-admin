<template>
  <el-dialog :title="title" v-model="visible" width="1000px" append-to-body :close-on-click-modal="false"
    :show-close="false">
    <el-form ref="addOrUpdateFormRef" :model="form" :rules="rules" label-width="100px" inline>
      <el-row>
        <el-col :span="12">
          <el-form-item label="所属产品" prop="productId">
            <el-select v-model="form.productId" placeholder="请选择所属产品" style="width: 100%">
              <el-option v-for="item in productList" :key="item.id" :label="item.productName" :value="item.id" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="设备编号" prop="facilityNumber">
            <el-input v-model.trim="form.facilityNumber" placeholder="请输入设备编号" :disabled="!!form.id" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="设备名称" prop="facilityName">
            <el-input v-model.trim="form.facilityName" placeholder="请输入设备名称" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="出厂编号" prop="factoryNumber">
            <el-input v-model.trim="form.factoryNumber" placeholder="请输入出厂编号" style="width: 100%" />
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="地图拾点">
            <div style="width: 100%; height: 300px;">
              <MapContainer v-if="showMap" ref="mapRef" :isClickAddMarker="true" @handleMapClick="handleMapClick"
                @handlePointToAddress="handlePointToAddress" />
            </div>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="经度" prop="longitude">
            <el-input v-model.trim="form.longitude" placeholder="地图拾点获取经度" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="纬度" prop="latitude">
            <el-input v-model.trim="form.latitude" placeholder="地图拾点获取纬度" style="width: 100%" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="安装地址" prop="address">
            <el-input v-model.trim="form.address" type="textarea" placeholder="地图拾点获取地址信息" style="width: 100%" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="所属客户" prop="clientId">
            <el-select v-model="form.clientId" placeholder="请选择所属客户" style="width: 100%">
              <el-option v-for="item in clientList" :key="item.id" :label="item.clientName" :value="item.id" />
            </el-select>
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
import { getFacility, addFacility, updateFacility } from '@/api/production/device'
import { getClientSelectOptions } from '@/api/client'
import { getProductSelectOptions } from '@/api/production/product'
import MapContainer from '@/components/MapContainer/index'

const emit = defineEmits(['getList'])
const { proxy } = getCurrentInstance()
const visible = ref(false)
const title = ref('新增')
const form = ref({
  productId: '',
  facilityName: '',
  facilityNumber: '',
  factoryNumber: '',
  clientId: '',
  longitude: '',
  latitude: '',
  address: ''
})
const rules = ref({
  productId: [
    { required: true, message: '请选择所属产品', trigger: 'change', },
  ],
  facilityNumber: [
    { required: true, message: '请输入设备编号', trigger: 'blur', },
  ],
  facilityName: [
    { required: true, message: '请输入设备名称', trigger: 'blur', },
  ],
  factoryNumber: [
    { required: true, message: '请输入出厂编号', trigger: 'blur', },
  ],
  longitude: [
    { required: true, message: '请在地图拾点获取经度', trigger: 'blur', },
  ],
  latitude: [
    { required: true, message: '请在地图拾点获取纬度', trigger: 'blur', },
  ],
  clientId: [
    { required: true, message: '请选择所属客户', trigger: 'change', },
  ],
})
const addOrUpdateFormRef = ref(null)
const productList = ref([])
const clientList = ref([])
const showMap = ref(false)
const mapRef = ref(null)

// 获取详情
const getDetail = async (id) => {
  const { data } = await getFacility(id)
  if (data) {
    form.value = data
    if (data.latitude && data.longitude) {
      mapRef?.value.handleSetMarkerAndZoom([data.longitude, data.latitude])
    }
  }
}
// 获取点击的地图点位信息
const handleMapClick = e => {
  form.value.latitude = e.lnglat.lat
  form.value.longitude = e.lnglat.lng
}
// 获取打点位置的地址信息
const handlePointToAddress = address => {
  form.value.address = address
}

// 重置相关信息
const reset = () => {
  addOrUpdateFormRef.value.resetFields()
  form.value = {
    productId: '',
    facilityName: '',
    facilityNumber: '',
    factoryNumber: '',
    clientId: '',
    longitude: '',
    latitude: '',
    address: ''
  }
}
// 获取产品下拉列表
const getProductList = async () => {
  const { data } = await getProductSelectOptions()
  if (data) {
    productList.value = data
  }
}
// 获取客户下拉列表
const getClientList = async () => {
  const { data } = await getClientSelectOptions()
  if (data) {
    clientList.value = data
  }
}
// 打开弹窗
const open = (id = '') => {
  visible.value = true
  getProductList()
  getClientList()
  if (id) {
    title.value = '编辑'
    getDetail(id)
  } else {
    title.value = '新增'
  }
  showMap.value = true
}
// 关闭弹窗
const close = () => {
  reset()
  showMap.value = false
  visible.value = false
}

/** 提交按钮 */
const submitForm = () => {
  proxy.$refs["addOrUpdateFormRef"].validate(valid => {
    if (valid) {
      if (form.value.id) {
        updateFacility(form.value).then(response => {
          proxy.$modal.msgSuccess("修改成功")
          emit('getList')
          close()
        })
      } else {
        addFacility(form.value).then(response => {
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