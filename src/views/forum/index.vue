<template>
  <div class="forum-container">
    <div class="forum-header">
      <h2>志愿者论坛</h2>
      <a-button type="primary" @click="showCreatePostModal">
        <a-icon type="edit" />发布帖子
      </a-button>
    </div>

    <div class="forum-content">
      <a-list
        :loading="loading"
        :data-source="posts"
        item-layout="vertical"
      >
        <a-list-item slot="renderItem" slot-scope="item">
          <template slot="extra">
            <div class="post-meta">
              <p><a-icon type="user" /> {{ item.authorName }}</p>
              <p><a-icon type="clock-circle" /> {{ item.createTime }}</p>
              <p><a-icon type="message" /> {{ item.commentCount }}条评论</p>
            </div>
          </template>
          <a-list-item-meta
            :title="item.title"
            :description="item.content"
          >
            <a-avatar slot="avatar" :src="item.authorAvatar" />
          </a-list-item-meta>
          <div class="post-actions">
            <a-button type="link" @click="viewPost(item)">
              查看详情
            </a-button>
          </div>
        </a-list-item>
      </a-list>
    </div>

    <!-- 发帖模态框 -->
    <a-modal
      v-model="postModal.visible"
      title="发布帖子"
      @ok="handleCreatePost"
    >
      <a-form-model :model="postForm">
        <a-form-model-item label="标题">
          <a-input v-model="postForm.title" />
        </a-form-model-item>
        <a-form-model-item label="内容">
          <a-textarea v-model="postForm.content" :rows="4" />
        </a-form-model-item>
      </a-form-model>
    </a-modal>

    <!-- 帖子详情模态框 -->
    <a-modal
      v-model="detailModal.visible"
      title="帖子详情"
      width="800px"
      :footer="null"
    >
      <div v-if="currentPost" class="post-detail">
        <h2>{{ currentPost.title }}</h2>
        <div class="post-info">
          <span><a-icon type="user" /> {{ currentPost.authorName }}</span>
          <span><a-icon type="clock-circle" /> {{ currentPost.createTime }}</span>
        </div>
        <div class="post-content">{{ currentPost.content }}</div>

        <div class="comment-section">
          <h3>评论</h3>
          <div class="comment-input">
            <a-textarea v-model="commentForm.content" :rows="2" placeholder="写下你的评论..." />
            <a-button type="primary" @click="handleAddComment">发表评论</a-button>
          </div>

          <a-list
            :data-source="comments"
            class="comment-list"
          >
            <a-list-item slot="renderItem" slot-scope="item">
              <a-list-item-meta>
                <template slot="avatar">
                  <a-avatar :src="item.authorAvatar" />
                </template>
                <template slot="title">
                  {{ item.authorName }}
                </template>
                <template slot="description">
                  <div>{{ item.content }}</div>
                  <div class="comment-time">{{ item.createTime }}</div>
                </template>
              </a-list-item-meta>
            </a-list-item>
          </a-list>
        </div>
      </div>
    </a-modal>
  </div>
</template>

<script>
import { getPostList, createPost, getPostDetail, addComment, getComments } from '@/api/forum'

export default {
  name: 'Forum',
  data() {
    return {
      loading: false,
      posts: [],
      comments: [],
      currentPost: null,
      postModal: {
        visible: false
      },
      detailModal: {
        visible: false
      },
      postForm: {
        title: '',
        content: ''
      },
      commentForm: {
        content: ''
      }
    }
  },
  methods: {
    async loadPosts() {
      this.loading = true
      try {
        const res = await getPostList()
        if (res.code === 200) {
          this.posts = res.data
        }
      } catch (error) {
        this.$message.error('加载帖子失败')
      }
      this.loading = false
    },
    showCreatePostModal() {
      this.postModal.visible = true
    },
    async handleCreatePost() {
      try {
        const res = await createPost(this.postForm)
        if (res.code === 200) {
          this.$message.success('发布成功')
          this.postModal.visible = false
          this.loadPosts()
        }
      } catch (error) {
        this.$message.error('发布失败')
      }
    },
    async viewPost(post) {
      this.currentPost = post
      this.detailModal.visible = true
      this.loadComments(post.id)
    },
    async loadComments(postId) {
      try {
        const res = await getComments(postId)
        if (res.code === 200) {
          this.comments = res.data
        }
      } catch (error) {
        this.$message.error('加载评论失败')
      }
    },
    async handleAddComment() {
      if (!this.commentForm.content) {
        this.$message.warning('请输入评论内容')
        return
      }
      try {
        const res = await addComment({
          postId: this.currentPost.id,
          content: this.commentForm.content
        })
        if (res.code === 200) {
          this.$message.success('评论成功')
          this.commentForm.content = ''
          this.loadComments(this.currentPost.id)
        }
      } catch (error) {
        this.$message.error('评论失败')
      }
    }
  },
  mounted() {
    this.loadPosts()
  }
}
</script>

<style lang="less" scoped>
.forum-container {
  padding: 24px;
  background: #fff;

  .forum-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24px;

    h2 {
      margin: 0;
    }
  }

  .post-meta {
    text-align: right;
    color: #999;

    p {
      margin-bottom: 8px;
    }
  }

  .post-detail {
    .post-info {
      color: #999;
      margin: 16px 0;

      span {
        margin-right: 16px;
      }
    }

    .post-content {
      margin: 24px 0;
      line-height: 1.8;
    }

    .comment-section {
      margin-top: 32px;
      border-top: 1px solid #eee;
      padding-top: 24px;

      .comment-input {
        margin-bottom: 24px;

        .ant-btn {
          margin-top: 16px;
        }
      }

      .comment-list {
        .comment-time {
          color: #999;
          font-size: 12px;
          margin-top: 8px;
        }
      }
    }
  }
}
</style>
