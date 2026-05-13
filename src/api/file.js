import request from '@/utils/request'

/**
 * 文件上传
 * @param url
 * @param params
 */
export const uploadFileApi = (data) => {
  return request({
    url: '/common/upload',
    method: 'post',
    headers: { 'Content-Type': 'multipart/form-data' },
    data: data
  })
}