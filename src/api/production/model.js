import request from '@/utils/request'

// 查询物模型属性列表
export function listModel(query) {
  return request({
    url: '/business/model/list',
    method: 'get',
    params: query
  })
}

// 查询物模型详细
export function getModel(id) {
  return request({
    url: '/business/model/' + id,
    method: 'get'
  })
}

// 新增物模型
export function addModel(data) {
  return request({
    url: '/business/model',
    method: 'post',
    data: data
  })
}

// 修改物模型
export function updateModel(data) {
  return request({
    url: '/business/model',
    method: 'put',
    data: data
  })
}

// 删除物模型
export function delModel(id) {
  return request({
    url: '/business/model/' + id,
    method: 'delete'
  })
}

// 查询物模型属性列表-不分页
export function getModelPropsListApi(query) {
  return request({
    url: `/business/model/query`,
    method: 'get',
    params: query
  })
}