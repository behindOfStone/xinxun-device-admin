<template>
  <div id="dataView" ref="dataViewRef" class="app-container home" style="padding: 0;">
    <Transition name="fade">
      <div v-if="show" class="view-top">
        <div class="title">云监控大屏</div>
        <div class="full-screen-btn" @click="handleFullScreen">
          <el-icon color="#fff" size="20px">
            <FullScreen />
          </el-icon>
        </div>
        <div class="show-close-btn" @click="showOrCloseCard">{{ showCard ? '收起卡片' : '显示卡片' }}</div>
        <div class="date">
          <DateTime />
        </div>
      </div>
    </Transition>
    <Transition name="left">
      <div v-if="showCard" class="view-left">
        <Card title="设备统计" style="height: 230px">
          <div class="card1-main-box">
            <div class="card1-main-left">
              <Chart :options="pieOptions1" />
            </div>
            <div class="card1-main-right">
              <div v-for="(item, index) in cardItems1" :key="index" class="list-item">
                <img src="@/assets/images/data-monitor/icon-1.png" alt="">
                <div class="item-right">
                  <span class="name">{{ item.name }}</span>
                  <span class="value">{{ item.value }}</span>
                </div>
              </div>
            </div>
          </div>
        </Card>
        <Card title="设备列表" style="height: calc(100% - 230px);">
          <template #operate="scope">
            <div class="more-btn" @click="handleFacilityList"><span>查看更多</span>
              <el-icon>
                <DArrowRight />
              </el-icon>
            </div>
          </template>
          <div class="card2-main-box">
            <div class="search-box">
              <el-input v-model.trim="listQueryParams.factoryNumberOrName" style="max-width: 600px"
                placeholder="请输入设备名称/出厂编号" class="input-with-select">
                <template #append>
                  <div style="color: #5FE3FF; cursor: pointer; padding: 0 20px;" @click="getDeviceList">查询</div>
                </template>
              </el-input>
              <el-radio-group v-model="listQueryParams.onlineStatus" @change="handleStatusChange">
                <el-radio label="全部" value="" />
                <el-radio label="在线" value="0" />
                <el-radio label="离线" value="1" />
              </el-radio-group>
            </div>
            <div v-if="deviceList.length > 0" class="list-box">
              <div v-for="(item, index) in deviceList" :key="index" class="item-box">
                <div class="item-top">
                  <span class="name">{{ item.facilityName || '-' }}</span>
                  <div class="tag" :class="[item.onlineStatus === '0' ? 'online' : 'offline']">{{ item.onlineStatus ===
                    '0' ? '在线' : '离线' }}</div>
                </div>
                <div class="row-item">
                  <span class="label">出厂编号：</span>
                  <span class="value">{{ item.factoryNumber || '-' }}</span>
                </div>
                <div class="row-item">
                  <span class="label">所属客户：</span>
                  <span class="value">{{ item.clientName || '-' }}</span>
                </div>
                <div class="row-item">
                  <span class="label">安装地址：</span>
                  <span class="value">{{ item.address || '-' }}</span>
                </div>
              </div>
            </div>
            <div v-else class="empty-box">
              <el-icon size="100" color="#187575">
                <FolderOpened />
              </el-icon>
              <span>暂无数据~</span>
            </div>
          </div>
        </Card>
      </div>
    </Transition>
    <Transition name="right">
      <div v-if="showCard" class="view-right">
        <Card title="报警统计" style="height: 230px">
          <div class="card3-main-box">
            <div class="card3-main-left">
              <Chart :options="pieOptions2" />
            </div>
            <div class="card3-main-right">
              <!-- <div class="card3-item">
                <span class="name">报警总数</span>
                <div class="value color2">
                  <CountTo :startVal="0" :endVal="warningTotal" :duration="3000" separator=""></CountTo>
                </div>
              </div> -->
              <div class="card3-item">
                <span class="name">今日报警</span>
                <div class="value color1">
                  <CountTo :startVal="0" :endVal="todayWarningTotal" :duration="3000" separator=""></CountTo>
                </div>
              </div>
            </div>
          </div>
        </Card>
        <Card title="近期报警" style="height: calc(100% - 230px);">
          <template #operate="scope">
            <div class="more-btn" @click="handleWarningList"><span>查看更多</span>
              <el-icon>
                <DArrowRight />
              </el-icon>
            </div>
          </template>
          <div class="card4-main-box">
            <div v-if="alarmList.length > 0" class="list-box">
              <TransitionGroup name="flip-list">
                <div v-for="(item, i) in alarmList" :key="item.id" class="item-box">
                  <div class="item-top">
                    <div class="tag offline">报警</div>
                    <span class="name">{{ item.facilityName || '-' }}</span>
                  </div>
                  <div class="row-item">
                    <span class="label">报警时间：</span>
                    <span class="value">{{ item.createTime || '-' }}</span>
                  </div>
                  <div class="row-item">
                    <span class="label">出厂编号：</span>
                    <span class="value">{{ item.factoryNumber || '-' }}</span>
                  </div>
                  <div class="row-item">
                    <span class="label">产品名称：</span>
                    <span class="value">{{ item.productName || '-' }}</span>
                  </div>
                  <div class="row-item">
                    <span class="label">安装地址：</span>
                    <span class="value">{{ item.address || '-' }}</span>
                  </div>
                </div>
              </TransitionGroup>
            </div>
            <div v-else class="empty-box">
              <el-icon size="100" color="#187575">
                <FolderOpened />
              </el-icon>
              <span>暂无数据~</span>
            </div>
          </div>
        </Card>
      </div>
    </Transition>
    <Transition name="fade">
      <div v-if="show" class="view-bottom"></div>
    </Transition>

    <div style="width: 100%; height: 100%;">
      <MapContainer v-if="showMap" theme="blue" ref="mapRef" :isMoveByArea="true" @mapInit="mapInit" />
    </div>
  </div>
</template>

<script setup name="Index">
import { onMounted, onUnmounted, ref, watch } from 'vue';
import MapContainer from '@/components/MapContainer/index'
import DateTime from '@/components/DateTime/index'
import Card from '@/components/DataScreenCard/index'
import Chart from '@/components/Chart/index'
import { CountTo } from 'vue3-count-to'
import { basePieOption } from '@/utils/chart/options'
import { cloneDeep } from 'lodash-es'
import { getDeviceStatisticApi, getDeviceListApi, getWarningStatisticApi, getWarningListApi, getDeviceMarkerListApi } from '@/api/screen'
import useCommonStore from '@/store/modules/common'

const commonStore = useCommonStore()
const router = useRouter()
const show = ref(false)
const showCard = ref(false)
const showMap = ref(false)
const mapRef = ref(null)
const dataViewRef = ref(null)
const isFullScreen = ref(false)
const pieOptions1 = ref({})
const pieOptions2 = ref({})
const cardItems1 = ref([])

const handleFullScreen = () => {
  !isFullScreen.value ? dataViewRef.value.requestFullscreen() : document.exitFullscreen()
  isFullScreen.value = !isFullScreen.value
}

const handleFacilityList = () => {
  router.push({ path: '/production/device' })
}

const handleWarningList = () => {
  router.push({ path: '/dataCenter/warningData' })
}

const showOrCloseCard = () => {
  showCard.value = !showCard.value
}

// 设备统计
const getDeviceStatistic = async () => {
  const { data } = await getDeviceStatisticApi()
  if (data) {
    const opt = cloneDeep(basePieOption)
    opt.dataset.source = [['在线', data.onLine], ['离线', data.offLine]]
    const percent = data.total ? ((data.onLine / data.total) * 100).toFixed(1) : 0
    opt.series[0].label.formatter = () => {
      return `{name|在线率}\n{value|${percent}}{value|%}`
    }
    pieOptions1.value = opt

    cardItems1.value = [{
      name: '设备总数',
      value: data.total
    }, {
      name: '在线设备',
      value: data.onLine
    }, {
      name: '离线设备',
      value: data.offLine
    }]
  }
}

const listQueryParams = ref({
  onlineStatus: '',
  factoryNumberOrName: ''
})
const deviceList = ref([])
const handleStatusChange = e => {
  console.log(e)
  getDeviceList()
}
const getDeviceList = async () => {
  const { rows } = await getDeviceListApi(listQueryParams.value)
  if (rows) {
    deviceList.value = rows
  }
}

// const deviceMarkerList = ref([])
// 获取设备撒点列表
const getDeviceMarkerList = async () => {
  const { data } = await getDeviceMarkerListApi()
  if (data) {
    mapRef.value.addSomeMarkers(data)
  }
}

const mapInit = () => {
  getDeviceMarkerList()
}

const warningTotal = ref(0)
const todayWarningTotal = ref(0)
const getWarningStatistic = async () => {
  const { data } = await getWarningStatisticApi()
  if (data) {
    const opt = cloneDeep(basePieOption)
    opt.dataset.source = [['昨日', data.yesterdayCount], ['今日', data.todayAlarmCount]]
    pieOptions2.value = opt
    warningTotal.value = data.count
    todayWarningTotal.value = data.todayAlarmCount
  }
}

const alarmAllList = ref([])
const alarmList = ref([])
const getWarningList = async () => {
  const { rows } = await getWarningListApi({ alarmStatus: 1, pageSize: 11 })
  if (rows && rows.length > 0) {
    alarmAllList.value = rows
    if (rows.length > 3) {
      startAnimation()
    } else {
      alarmList.value = rows
    }
  }
}

const animationHandler = ref(null)
const startAnimation = () => {
  const list = alarmAllList.value
  alarmList.value = list.filter((_v, _i) => _i < 10)

  const delayTime = 1000 * 3
  const loop = delay => {
    animationHandler.value = setTimeout(() => {
      const list = alarmAllList.value
      const firstElement = list.shift()
      list.push(firstElement)
      alarmAllList.value = list
      alarmList.value = list.filter((_v, _i) => _i < 10)
      loop(delayTime)
    }, delay)
  }
  loop(delayTime)
}

const stopAnimation = () => {
  if (animationHandler.value) {
    clearTimeout(animationHandler.value)
  }
}

watch(
  () => commonStore.deviceChange,
  val => {
    if (val) {
      getDeviceStatistic()
      getDeviceList()
      getDeviceMarkerList()
      commonStore.clearChange()
    }
  },
  { immediate: true }
)

onMounted(() => {
  show.value = true
  showCard.value = true
  showMap.value = true
  // getDeviceMarkerList()
  getDeviceStatistic()
  getDeviceList()
  getWarningStatistic()
  getWarningList()
})

onUnmounted(() => {
  stopAnimation()
})
</script>

<style scoped lang="scss">
:deep(.el-input-group__prepend div.el-select .el-select__wrapper) {
  background-color: rgba(0, 0, 0, 0) !important;
}

:deep(.el-select__placeholder) {
  color: #5FE3FF !important;
}

:deep(.el-input) {
  --el-input-border-color: #5FE3FF !important;
}

:deep(.el-input__inner) {
  color: #5FE3FF !important;
}

:deep(.el-input__wrapper) {
  background-color: rgba(0, 0, 0, 0) !important;
}

:deep(.el-input-group__append) {
  background-color: rgba(95, 227, 255, 0.2) !important;
}

:deep(.el-input-group__prepend) {
  background-color: rgba(95, 227, 255, 0.2) !important;
}

:deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 1px #5FE3FF inset !important;
}

:deep(.el-input__wrapper:hover) {
  box-shadow: 0 0 0 1px #5FE3FF inset !important;
}

:deep(.el-select__caret) {
  color: #5FE3FF !important;
}

:deep(.el-radio__input.is-checked+.el-radio__label) {
  color: #5FE3FF !important;
}

:deep(.el-radio__input.is-checked .el-radio__inner) {
  background: #5FE3FF !important;
  border-color: #5FE3FF !important;
}

:deep(.el-radio) {
  --el-radio-text-color: #187575 !important;
}

:deep(.el-input-group__append) {
  padding: 0;
}

:deep(a, a:focus, a:hover) {
  color: #fff;
}

.more-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(255, 255, 255, .5);
  font-size: 12px;
  cursor: pointer;
}

.home {
  width: 100%;
  height: calc(100vh - 84px);
  position: relative;
  background: #000;

  .view-top {
    width: 100%;
    height: 96px;
    background: url('@/assets/images/data-monitor/top-bg.png') no-repeat;
    background-size: 100% 100%;
    position: absolute;
    left: 0;
    top: 0;
    z-index: 9;

    .title {
      color: #fff;
      font-size: 40px;
      font-weight: bold;
      position: absolute;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -60%);
      font-family: PangMenZhengDao;
    }

    .full-screen-btn {
      width: 20px;
      height: 20px;
      position: absolute;
      top: 10px;
      right: 10px;
      background: url('@/assets/images/data-monitor/btn-bg.png') no-repeat;
      background-size: 100% 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
    }

    .show-close-btn {
      width: 80px;
      height: 20px;
      position: absolute;
      top: 10px;
      right: 50px;
      background: url('@/assets/images/data-monitor/btn-bg.png') no-repeat;
      background-size: 100% 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      color: #fff;
      font-family: PangMenZhengDao;
      font-size: 12px;
    }

    .date-time-container {
      position: absolute;
      top: 10px;
      left: 10px;
    }
  }

  .view-left {
    width: 400px;
    height: 100%;
    padding-top: 94px;
    padding-bottom: 34px;
    position: absolute;
    left: 0;
    top: 0;
    // background: url('@/assets/images/data-monitor/left-bg.png') no-repeat;
    // background-size: 100% 100%;
    background: linear-gradient(to right, rgba(0, 0, 0, 0.8) 0%, rgba(0, 0, 0, 0.6) 50%, rgba(0, 0, 0, 0.1) 100%);
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    align-items: center;
    z-index: 8;

    .card1-main-box {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;

      .card1-main-left {
        width: 35%;
        height: 100%;
      }

      .card1-main-right {
        width: 65%;
        height: 70%;
        display: flex;
        flex-wrap: wrap;
        justify-content: flex-start;
        align-items: center;

        .list-item {
          width: 50%;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: flex-start;

          img {
            width: 40px;
            height: 40px;
            margin-right: 5px;
          }

          .item-right {
            display: flex;
            flex-direction: column;
            align-items: flex-start;
            justify-content: center;

            .name {
              font-size: 14px;
              color: #187575;
              font-weight: bold;
            }

            .value {
              font-size: 30px;
              color: #48E5E5;
              font-weight: bold;
            }
          }
        }
      }
    }

    .card2-main-box {
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      margin-top: 10px;

      .search-box {
        width: 100%;
        height: 70px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        padding: 0 10px;
      }

      // .empty-box {
      //   width: 100%;
      //   height: calc(100% - 70px);
      // }

      .list-box {
        width: 100%;
        height: calc(100% - 80px);
        overflow-y: auto;
        padding: 10px 20px;
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        justify-content: flex-start;

        .item-box {
          width: 100%;
          background: rgba(255, 255, 255, 0.05);
          padding: 10px 10px;
          margin-bottom: 10px;

          .item-top {
            display: flex;
            align-items: center;
            justify-content: space-between;
            height: 50px;

            .name {
              font-size: 16px;
              color: #fff;
              max-width: 220px;
              overflow: hidden;
              white-space: nowrap;
              text-overflow: ellipsis;
            }

            .tag {
              width: 80px;
              height: 30px;
              border-radius: 5px;
              text-align: center;
              line-height: 30px;
              font-size: 14px;
            }

            .online {
              border: 1px solid #33FF9D;
              color: #33FF9D;
            }

            .offline {
              border: 1px solid #FF6F50;
              color: #FF6F50;
            }
          }

          .row-item {
            display: flex;
            align-items: flex-start;
            justify-content: flex-start;
            min-height: 30px;

            .label {
              width: 80px;
              color: rgba(255, 255, 255, 0.8);
              font-size: 12px;
            }

            .value {
              width: calc(100% - 80px);
              color: rgba(255, 255, 255, 0.8);
              font-size: 12px;
              word-break: break-all;
            }
          }
        }
      }
    }
  }

  .empty-box {
    width: 100%;
    height: calc(100% - 70px);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-direction: column;

    span {
      // border: 1px solid #33FF9D;
      border-radius: 8px;
      padding: 10px 60px;
      color: #187575;
      font-family: PangMenZhengDao;
      font-size: 16px;
    }
  }

  .view-right {
    width: 400px;
    height: 100%;
    padding-top: 94px;
    padding-bottom: 34px;
    position: absolute;
    right: 0;
    top: 0;
    // background: url('@/assets/images/data-monitor/right-bg.png') no-repeat;
    // background-size: 100% 100%;
    background: linear-gradient(to left, rgba(0, 0, 0, 0.8) 0%, rgba(0, 0, 0, 0.6) 50%, rgba(0, 0, 0, 0.1) 100%);
    display: flex;
    flex-direction: column;
    justify-content: center;
    z-index: 8;

    .card3-main-box {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;

      .card3-main-left {
        width: 40%;
        height: 100%;
      }

      .card3-main-right {
        width: 60%;
        height: 100%;
        display: flex;
        flex-wrap: wrap;
        flex-direction: column;
        justify-content: space-around;
        align-items: flex-start;
        padding-left: 20px;
        box-sizing: border-box;

        .card3-item {
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          color: #fff;

          .name {
            font-size: 30px;
            font-family: PangMenZhengDao;
            letter-spacing: 10px;
          }

          .color1 {
            color: #48E5E5;
          }

          .color2 {
            color: #187575;
          }

          .value {
            font-size: 30px;
            margin-top: 15px;

            span {
              letter-spacing: 10px;
              font-family: PangMenZhengDao;
              font-weight: bold;
            }
          }
        }

      }
    }

    .card4-main-box {
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;

      .list-box {
        width: 100%;
        height: 100%;
        overflow-y: auto;
        padding: 10px 20px;
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        justify-content: flex-start;

        .item-box {
          width: 100%;
          background: rgba(255, 255, 255, 0.05);
          padding: 5px 10px;
          margin-bottom: 10px;

          .item-top {
            display: flex;
            align-items: center;
            justify-content: space-between;
            height: 50px;

            .name {
              font-size: 16px;
              color: #fff;
              max-width: 220px;
              overflow: hidden;
              white-space: nowrap;
              text-overflow: ellipsis;
            }

            .tag {
              width: 80px;
              height: 30px;
              border-radius: 5px;
              text-align: center;
              line-height: 30px;
              font-size: 14px;
            }

            .online {
              border: 1px solid #33FF9D;
              color: #33FF9D;
            }

            .offline {
              border: 1px solid #FF6F50;
              color: #FF6F50;
            }
          }

          .row-item {
            display: flex;
            align-items: flex-start;
            justify-content: flex-start;
            min-height: 30px;

            .label {
              width: 80px;
              color: rgba(255, 255, 255, 0.8);
              font-size: 12px;
            }

            .value {
              width: calc(100% - 80px);
              color: rgba(255, 255, 255, 0.8);
              font-size: 12px;
              word-break: break-all;
            }
          }
        }
      }
    }
  }

  .view-bottom {
    width: 100%;
    height: 34px;
    position: absolute;
    left: 0;
    bottom: 0;
    background: url('@/assets/images/data-monitor/bottom-bg.png') no-repeat;
    background-size: 100% 100%;
    z-index: 9;
  }
}

.fade-enter-active,
.fade-leave-active {
  transition: all 1s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.left-enter-active,
.left-leave-active {
  transition: all 1s ease;
}

.left-enter-from,
.left-leave-to {
  opacity: 0;
  transform: translateX(-550px);
}

.right-enter-active,
.right-leave-active {
  transition: all 1s ease;
}

.right-enter-from,
.right-leave-to {
  opacity: 0;
  transform: translateX(550px);
}



/* 对移动中的元素应用的过渡 */
.flip-list-move,
.flip-list-enter-active,
.flip-list-leave-active {
  transition: all 1s ease;
}

.flip-list-enter-from,
.flip-list-leave-to {
  opacity: 0;
  transform: translateX(330px);
}

/* 确保将离开的元素从布局流中删除
    以便能够正确地计算移动的动画。 */
.flip-list-leave-active {
  position: absolute;
}
</style>

