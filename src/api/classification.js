import request from '@/utils/request'

// 查询类型列表 客户类型，产品类型
export function listClassification(query) {
  return request({
    url: '/business/classification/list',
    method: 'get',
    params: query
  })
}

// 查询类型详细
export function getClassification(id) {
  return request({
    url: '/business/classification/' + id,
    method: 'get'
  })
}

// 新增类型
export function addClassification(data) {
  return request({
    url: '/business/classification',
    method: 'post',
    data: data
  })
}

// 修改类型
export function updateClassification(data) {
  return request({
    url: '/business/classification',
    method: 'put',
    data: data
  })
}

// 删除类型
export function delClassification(id) {
  return request({
    url: '/business/classification/' + id,
    method: 'delete'
  })
}

// 查询客户类型，产品类型下拉列表
export function getClassificationOptions(query) {
  return request({
    url: '/business/classification/query',
    method: 'get',
    params: query
  })
}