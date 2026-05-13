import request from '@/utils/request'

// 查询设备列表
export function listFacility(query) {
  return request({
    url: '/business/facility/list',
    method: 'get',
    params: query
  })
}

// 查询设备详细
export function getFacility(id) {
  return request({
    url: '/business/facility/' + id,
    method: 'get'
  })
}

// 新增设备
export function addFacility(data) {
  return request({
    url: '/business/facility',
    method: 'post',
    data: data
  })
}

// 修改设备
export function updateFacility(data) {
  return request({
    url: '/business/facility',
    method: 'put',
    data: data
  })
}

// 删除设备
export function delFacility(id) {
  return request({
    url: '/business/facility/' + id,
    method: 'delete'
  })
}

// 查询设备推送信息详情
export function getFacilityDataInfoApi(id) {
  return request({
    url: `/hg-business/facility-info/${id}`,
    method: 'get'
  })
}

// 查询设备推送信息列表
export function getFacilityDataListApi(query) {
  return request({
    url: `/hg-business/facility-info/list`,
    method: 'get',
    params: query
  })
}

// 查询设备数据统计分析
export function getFacilityStatisticApi(query) {
  return request({
    url: `/bus-business/facility-alarm/statistic`,
    method: 'get',
    params: query
  })
}

// 查询昨日未上线设备数量
export function getYesterdayOfflineCountApi() {
  return request({
    url: `/business/facility/countBusFacility`,
    method: 'get'
  })
}

// 查询下拉选择设备列表
export function getFacilitySelectListApi(query) {
  return request({
    url: `/business/facility/query`,
    method: 'get',
    params: query
  })
}

// 查询设备报警信息 - 数据中心-报警记录
export function getFacilityAlarmListApi(query) {
  return request({
    url: `/bus-business/facility-alarm/list`,
    method: 'get',
    params: query
  })
}

// 删除报警/历史记录
export function delAlarm(id) {
  return request({
    url: '/hg-business/facility-info/' + id,
    method: 'delete'
  })
}