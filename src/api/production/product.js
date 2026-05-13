import request from '@/utils/request'

// 查询产品列表
export function listProduct(query) {
  return request({
    url: '/business/product/list',
    method: 'get',
    params: query
  })
}

// 查询产品详细
export function getProduct(id) {
  return request({
    url: '/business/product/' + id,
    method: 'get'
  })
}

// 新增产品
export function addProduct(data) {
  return request({
    url: '/business/product',
    method: 'post',
    data: data
  })
}

// 修改产品
export function updateProduct(data) {
  return request({
    url: '/business/product',
    method: 'put',
    data: data
  })
}

// 删除产品
export function delProduct(id) {
  return request({
    url: '/business/product/' + id,
    method: 'delete'
  })
}

// 获取下拉选择产品列表
export function getProductSelectOptions() {
  return request({
    url: '/business/product/query',
    method: 'get'
  })
}

// 根据客户id获取下拉选择产品列表
export function getProductSelectByClientIdApi(params) {
  return request({
    url: '/business/product/queryByClientId',
    method: 'get',
    params
  })
}