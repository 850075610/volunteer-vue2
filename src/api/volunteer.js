import request from '@/utils/request'

export function getVolunteerInfo(id) {
  return request({
    url: `/api/volunteer/${id}`,
    method: 'get'
  })
}

export function updateVolunteerInfo(data) {
  return request({
    url: '/api/volunteer/update',
    method: 'put',
    data
  })
}

export function getVolunteerList(params) {
  return request({
    url: '/api/volunteer/list',
    method: 'get',
    params
  })
}

export function getVolunteerStatistics(id) {
  return request({
    url: `/api/volunteer/statistics/${id}`,
    method: 'get'
  })
}
