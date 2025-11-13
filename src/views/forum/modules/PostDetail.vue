<template>
  <j-modal
    :title="title"
    :width="1200"
    :visible="visible"
    :maskClosable="false"
    :keyboard="false"
    :destroyOnClose="true"
    @ok="handleOk"
    @cancel="handleCancel">

    <!-- 帖子内容 -->
    <a-card :bordered="false" class="post-content">
      <a-row>
        <a-col :span="24">
          <h1>{{ post.title }}</h1>
        </a-col>
      </a-row>
      <a-row class="post-info">
        <a-col :span="12">
          <a-avatar :src="post.userAvatar"/>
          <span class="author">{{ post.userName }}</span>
          <span class="time">{{ post.createTime }}</span>
        </a-col>
        <a-col :span="12" class="text-right">
          <a-space>
            <span><a-icon type="eye"/> {{ post.views }}</span>
            <span><a-icon type="like"/> {{ post.likes }}</span>
            <span><a-icon type="message"/> {{ post.comments }}</span>
          </a-space>
        </a-col>
      </a-row>
      <a-divider/>
      <div class="post-body" v-html="post.content"></div>
    </a-card>

    <!-- 评论列表 -->
    <a-card :bordered="false" class="comment-section">
      <div class="comment-editor">
        <a-form-item>
          <a-textarea
            v-model="commentContent"
            :rows="4"
            :placeholder="replyToComment ? `回复 ${replyToComment.userName}` : '写下你的评论...'"
          />
        </a-form-item>
        <div class="text-right">
          <a-button v-if="replyToComment" @click="cancelReply" style="margin-right: 8px">取消回复</a-button>
          <a-button type="primary" @click="submitComment">发表评论</a-button>
        </div>
      </div>

      <a-divider>全部评论 ({{ totalComments }})</a-divider>

      <a-list
        class="comment-list"
        :dataSource="commentList"
        :loading="commentLoading"
        itemLayout="horizontal">
        <template slot="renderItem" slot-scope="item">
          <a-list-item>
            <a-comment
              :author="item.userName"
              :avatar="item.userAvatar"
              :content="item.content"
              :datetime="item.createTime">
              <template slot="actions">
                <span @click="replyTo(item)">回复</span>
                <span v-if="canDelete(item)" @click="deleteComment(item.id)">删除</span>
              </template>
              
              <!-- 回复列表 -->
              <a-list
                v-if="item.replies && item.replies.length > 0"
                class="reply-list"
                :dataSource="item.replies"
                itemLayout="horizontal">
                <a-list-item slot="renderItem" slot-scope="reply">
                  <a-comment
                    :author="reply.userName"
                    :avatar="reply.userAvatar"
                    :content="reply.content"
                    :datetime="reply.createTime">
                    <template slot="actions">
                      <span @click="replyTo(item)">回复</span>
                      <span v-if="canDelete(reply)" @click="deleteComment(reply.id)">删除</span>
                    </template>
                  </a-comment>
                </a-list-item>
              </a-list>
            </a-comment>
          </a-list-item>
        </template>
        <template slot="empty">
          <div class="empty-comments">
            <a-empty description="暂无评论" />
          </div>
        </template>
      </a-list>
    </a-card>
  </j-modal>
</template>

<script>
import {getAction, postAction, deleteAction} from '@/api/manage'
import {JeecgListMixin} from '@/mixins/JeecgListMixin'

export default {
  name: 'PostDetail',
  mixins: [JeecgListMixin],
  data() {
    return {
      title: '帖子详情',
      visible: false,
      disableMixinCreated: true,
      confirmLoading: false,
      commentLoading: false,
      post: {},
      commentList: [],
      commentContent: '',
      replyToComment: null
    }
  },
  computed: {
    totalComments() {
      let total = this.commentList.length;
      // 加上所有回复的数量
      this.commentList.forEach(comment => {
        if (comment.replies && Array.isArray(comment.replies)) {
          total += comment.replies.length;
        }
      });
      return total;
    }
  },
  methods: {
    show(postId) {
      this.visible = true
      this.post = {}
      this.commentList = []
      this.commentContent = ''
      this.replyToComment = null
      this.$nextTick(() => {
        this.loadPost(postId)
        this.loadComments(postId)
      })
    },
    loadPost(postId) {
      getAction(`/forum/forumPost/queryById`, {id: postId}).then(res => {
        if (res.success) {
          this.post = res.result
        }
      })
    },
    loadComments(postId) {
      this.commentLoading = true
      getAction(`/forum/forumComment/comments/${postId}`).then(res => {
        if (res.success) {
          // 确保每个评论都有 replies 字段
          this.commentList = res.result.map(comment => {
            return {
              ...comment,
              replies: comment.replies || []
            }
          })
        } else {
          this.commentList = []
        }
        this.commentLoading = false
      }).catch(() => {
        this.commentList = []
        this.commentLoading = false
      })
    },
    submitComment() {
      if (!this.commentContent.trim()) {
        this.$message.warning('请输入评论内容')
        return
      }

      const params = {
        postId: this.post.id,
        content: this.commentContent,
        parentId: this.replyToComment ? this.replyToComment.id : null
      }

      postAction('/forum/forumComment/add', params).then(res => {
        if (res.success) {
          this.$message.success('评论成功')
          this.commentContent = ''
          this.replyToComment = null
          this.loadComments(this.post.id)
          // 更新帖子评论数
          this.loadPost(this.post.id)
        }
      })
    },
    replyTo(comment) {
      this.replyToComment = comment
      this.commentContent = ''
      this.$nextTick(() => {
        const textarea = document.querySelector('.comment-editor textarea')
        if (textarea) {
          textarea.focus()
        }
      })
    },
    cancelReply() {
      this.replyToComment = null
      this.commentContent = ''
    },
    canDelete(comment) {
      const currentUsername = this.$store.getters.userInfo.username
      return currentUsername === comment.userName || this.hasAdminRole()
    },
    hasAdminRole() {
      const roles = this.$store.getters.roles || []
      return Array.isArray(roles) && roles.some(role => role.roleCode === 'admin')
    },
    deleteComment(commentId) {
      this.$confirm({
        title: '确认删除',
        content: '确定要删除这条评论吗？',
        onOk: () => {
          deleteAction(`/forum/forumComment/delete`, {id: commentId}).then(res => {
            if (res.success) {
              this.$message.success('删除成功')
              this.loadComments(this.post.id)
              // 更新帖子评论数
              this.loadPost(this.post.id)
            }
          })
        }
      })
    },
    handleOk() {
      this.visible = false
    },
    handleCancel() {
      this.visible = false
      this.post = {}
      this.commentList = []
      this.commentContent = ''
      this.replyToComment = null
    }
  }
}
</script>

<style lang="less" scoped>
.post-content {
  margin-bottom: 24px;

  h1 {
    font-size: 24px;
    font-weight: 500;
    margin-bottom: 16px;
  }

  .post-info {
    color: rgba(0, 0, 0, 0.45);

    .author {
      margin: 0 8px;
    }

    .time {
      margin-left: 8px;
    }

    .text-right {
      text-align: right;
    }
  }

  .post-body {
    font-size: 16px;
    line-height: 1.8;
  }
}

.comment-section {
  .comment-editor {
    margin-bottom: 24px;
  }

  .comment-list {
    background: #fff;
  }

  .reply-list {
    margin-left: 44px;
    background: #f9f9f9;
    padding: 8px;
    border-radius: 4px;
  }

  .text-right {
    text-align: right;
  }
  
  .empty-comments {
    padding: 24px 0;
    text-align: center;
  }
}

.ant-modal-wrap {
  position: fixed;
  inset: 0;
}

.ant-modal-wrap:focus {
  outline: none;
}

.ant-modal-content:focus {
  outline: none;
}
</style>