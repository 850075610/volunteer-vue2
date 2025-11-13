import request from '@/utils/request'

export function getPostList(params) {
  return request({
    url: '/api/forum/posts',
    method: 'get',
    params
  })
}

export function createPost(data) {
  return request({
    url: '/api/forum/posts',
    method: 'post',
    data
  })
}

export function getPostDetail(id) {
  return request({
    url: `/api/forum/posts/${id}`,
    method: 'get'
  })
}

export function addComment(data) {
  return request({
    url: '/api/forum/comments',
    method: 'post',
    data
  })
}

export function getComments(postId) {
  return request({
    url: `/api/forum/comments/${postId}`,
    method: 'get'
  })
}
