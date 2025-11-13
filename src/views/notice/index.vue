<template>
  <div class="notice-container">
    <!-- 发送通知区域 -->
    <a-card v-if="canSendNotice" class="notice-card">
      <a-button slot="extra" type="primary" @click="showSendModal">
        <a-icon type="notification" />发送通知
      </a-button>
      <a-tabs v-model="activeTab">
        <a-tab-pane key="sent" tab="已发送通知">
          <a-list
            :loading="loading"
            :data-source="sentNotices"
          >
            <a-list-item slot="renderItem" slot-scope="item">
              <a-list-item-meta>
                <template slot="title">
                  <span>{{ item.title }}</span>
                  <a-tag :color="getTypeColor(item.type)" class="notice-type">
                    {{ getTypeText(item.type) }}
                  </a-tag>
                </template>
                <template slot="description">
                  <div class="notice-content">{{ item.content }}</div>
                  <div class="notice-info">
                    <span>发送时间：{{ item.createTime }}</span>
                    <span>已读人数：{{ item.readCount }}/{{ item.totalCount }}</span>
                  </div>
                </template>
              </a-list-item-meta>
              <template slot="actions">
                <a-button type="link" @click="deleteNotice(item)">删除</a-button>
              </template>
            </a-list-item>
          </a-list>
        </a-tab-pane>
      </a-tabs>
    </a-card>

    <!-- 我的通知区域 -->
    <a-card title="我的通知" class="notice-card">
      <a-tabs>
        <a-tab-pane key="unread" tab="未读通知">
          <a-list
            :loading="loading"
            :data-source="unreadNotices"
          >
            <a-list-item slot="renderItem" slot-scope="item">
              <a-list-item-meta>
                <template slot="title">
                  <span>{{ item.title }}</span>
                  <a-tag :color="getTypeColor(item.type)" class="notice-type">
                    {{ getTypeText(item.type) }}
                  </a-tag>
                </template>
                <template slot="description">
                  <div class="notice-content">{{ item.content }}</div>
                  <div class="notice-info">
                    <span>发送时间：{{ item.createTime }}</span>
                    <span>发送人：{{ item.senderName }}</span>
                  </div>
                </template>
              </a-list-item-meta>
              <template slot="actions">
                <a-button type="link" @click="markAsRead(item)">标记已读</a-button>
              </template>
            </a-list-item>
          </a-list>
        </a-tab-pane>

        <a-tab-pane key="read" tab="已读通知">
          <a-list
            :loading="loading"
            :data-source="readNotices"
          >
            <a-list-item slot="renderItem" slot-scope="item">
              <a-list-item-meta>
                <template slot="title">
                  <span>{{ item.title }}</span>
                  <a-tag :color="getTypeColor(item.type)" class="notice-type">
                    {{ getTypeText(item.type) }}
                  </a-tag>
                </template>
                <template slot="description">
                  <div class="notice-content">{{ item.content }}</div>
                  <div class="notice-info">
                    <span>发送时间：{{ item.createTime }}</span>
                    <span>发送人：{{ item.senderName }}</span>
                    <span>阅读时间：{{ item.readTime }}</span>
                  </div>
                </template>
              </a-list-item-meta>
            </a-list-item>
          </a-list>
        </a-tab-pane>
      </a-tabs>
    </a-card>

    <!-- 发送通知模态框 -->
    <a-modal
      v-model="sendModal.visible"
      title="发送通知"
      @ok="handleSendNotice"
    >
      <a-form-model :model="noticeForm" :label-col="{ span: 4 }" :wrapper-col="{ span: 18 }">
        <a-form-model-item label="通知类型">
          <a-select v-model="noticeForm.type">
            <a-select-option :value="0">系统通知</a-select-option>
            <a-select-option :value="1">活动通知</a-select-option>
            <a-select-option :value="2">社团通知</a-select-option>
          </a-select>
        </a-form-model-item>
        <a-form-model-item label="通知标题">
          <a-input v-model="noticeForm.title" />
        </a-form-model-item>
        <a-form-model-item label="通知内容">
          <a-textarea v-model="noticeForm.content" :rows="4" />
        </a-form-model-item>
        <a-form-model-item label="接收对象" v-if="noticeForm.type === 2">
          <a-select v-model="noticeForm.organizationId">
            <a-select-option v-for="org in organizations" :key="org.id" :value="org.id">
              {{ org.name }}
            </a-select-option>
          </a-select>
        </a-form-model-item>
      </a-form-model>
    </a-modal>
  </div>
</template>

<script>
export default {
  name: 'NoticeManagement',
  data() {
    return {
      loading: false,
      activeTab: 'sent',
      canSendNotice: true, // 根据用户权限设置
      sentNotices: [],
      unreadNotices: [],
      readNotices: [],
      organizations: [],
      sendModal: {
        visible: false
      },
      noticeForm: {
        type: 0,
        title: '',
        content: '',
        organizationId: undefined
      }
    }
  },
  methods: {
    getTypeColor(type) {
      const colors = {
        0: 'blue',
        1: 'green',
        2: 'orange'
      }
      return colors[type] || 'blue'
    },
    getTypeText(type) {
      const texts = {
        0: '系统通知',
        1: '活动通知',
        2: '社团通知'
      }
      return texts[type] || '其他通知'
    },
    showSendModal() {
      this.sendModal.visible = true
    },
    async handleSendNotice() {
      // TODO: 实现发送通知逻辑
      this.$message.success('通知发送成功')
      this.sendModal.visible = false
    },
    async deleteNotice(notice) {
      // TODO: 实现删除通知逻辑
      this.$message.success('通知删除成功')
    },
    async markAsRead(notice) {
      // TODO: 实现标记已读逻辑
      this.$message.success('已标记为已读')
    }
  },
  mounted() {
    // TODO: 加载通知数据
  }
}
</script>

<style lang="less" scoped>
.notice-container {
  padding: 24px;

  .notice-card {
    margin-bottom: 24px;
  }

  .notice-type {
    margin-left: 8px;
  }

  .notice-content {
    margin: 8px 0;
  }

  .notice-info {
    color: #999;

    span {
      margin-right: 16px;
    }
  }
}
</style>
