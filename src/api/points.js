import request from '@/utils/request'

export function getPointsRules() {
  return request({
    url: '/api/points/rules',
    method: 'get'
  })
}

export function setPointsRule(data) {
  return request({
    url: '/api/points/rules',
    method: 'post',
    data
  })
}

export function getPointsHistory(userId) {
  return request({
    url: `/api/points/history/${userId}`,
    method: 'get'
  })
}

export function getPointsRanking() {
  return request({
    url: '/api/points/ranking',
    method: 'get'
  })
}
