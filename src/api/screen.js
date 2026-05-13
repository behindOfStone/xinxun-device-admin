import request from '@/utils/request'

// 查询设备统计
export function getDeviceStatisticApi() {
  return request({
    url: '/large/screen/largeScreenCountBusFacility',
    method: 'get'
  })
}

// 查询设备管理列表
export function getDeviceListApi(params) {
  return request({
    url: '/large/screen/facility/list',
    method: 'get',
    params
  })
}

// 查询报警统计
export function getWarningStatisticApi() {
  return request({
    url: '/large/screen/facility/alarm/statistics',
    method: 'get'
  })
}

// 查询报警列表
export function getWarningListApi(params) {
  return request({
    url: '/large/screen/facility/alarm/list',
    method: 'get',
    params
  })
}

// 查询设备撒点列表
export function getDeviceMarkerListApi() {
  return request({
    url: '/large/screen/facility/query',
    method: 'get'
  })
}