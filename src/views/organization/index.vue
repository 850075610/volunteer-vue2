<template>
  <div class="org-container">
    <a-tabs default-active-key="1">
      <a-tab-pane key="1" tab="活动管理">
        <div class="action-bar">
          <a-button type="primary" @click="showActivityModal">
            <a-icon type="plus" />发布活动
          </a-button>
        </div>

        <a-table :columns="activityColumns" :data-source="activities" :loading="loading">
          <template slot="status" slot-scope="text">
            <a-tag :color="getStatusColor(text)">{{ text }}</a-tag>
          </template>
          <template slot="action" slot-scope="text, record">
            <a-space>
              <a-button size="small" @click="viewParticipants(record)">查看报名</a-button>
              <a-button size="small" type="primary" @click="startSignIn(record)">开始签到</a-button>
              <a-button size="small" type="danger" @click="endActivity(record)">结束活动</a-button>
            </a-space>
          </template>
        </a-table>
      </a-tab-pane>

      <a-tab-pane key="2" tab="成员管理">
        <a-table :columns="memberColumns" :data-source="members" :loading="loading">
          <template slot="action" slot-scope="text, record">
            <a-space>
              <a-button size="small" type="primary" @click="handleMember(record, 1)">通过</a-button>
              <a-button size="small" type="danger" @click="handleMember(record, 2)">拒绝</a-button>
            </a-space>
          </template>
        </a-table>
      </a-tab-pane>

      <a-tab-pane key="3" tab="通知管理">
        <div class="action-bar">
          <a-button type="primary" @click="showNoticeModal">
            <a-icon type="notification" />发送通知
          </a-button>
        </div>

        <a-list
          :loading="loading"
          :data-source="notices"
          class="notice-list"
        >
          <a-list-item slot="renderItem" slot-scope="item">
            <a-list-item-meta
              :title="item.title"
              :description="item.time"
            >
              <template slot="avatar">
                <a-icon type="notification" />
              </template>
            </a-list-item-meta>
            <div>{{ item.content }}</div>
          </a-list-item>
        </a-list>
      </a-tab-pane>
    </a-tabs>

    <!-- 活动发布模态框 -->
    <a-modal
      v-model="activityModal.visible"
      title="发布活动"
      @ok="handleActivitySubmit"
    >
      <a-form-model :model="activityForm" :label-col="{ span: 6 }" :wrapper-col="{ span: 14 }">
        <a-form-model-item label="活动名称">
          <a-input v-model="activityForm.name" />
        </a-form-model-item>
        <a-form-model-item label="活动时间">
          <a-range-picker v-model="activityForm.time" show-time />
        </a-form-model-item>
        <a-form-model-item label="活动地点">
          <a-input v-model="activityForm.location" />
        </a-form-model-item>
        <a-form-model-item label="活动描述">
          <a-textarea v-model="activityForm.description" :rows="4" />
        </a-form-model-item>
      </a-form-model>
    </a-modal>

    <!-- 通知发送模态框 -->
    <a-modal
      v-model="noticeModal.visible"
      title="发送通知"
      @ok="handleNoticeSubmit"
    >
      <a-form-model :model="noticeForm" :label-col="{ span: 6 }" :wrapper-col="{ span: 14 }">
        <a-form-model-item label="通知标题">
          <a-input v-model="noticeForm.title" />
        </a-form-model-item>
        <a-form-model-item label="通知内容">
          <a-textarea v-model="noticeForm.content" :rows="4" />
        </a-form-model-item>
      </a-form-model>
    </a-modal>
  </div>
</template>

<script>
export default {
  name: 'OrganizationPanel',
  data() {
    return {
      loading: false,
      activities: [],
      members: [],
      notices: [],
      activityModal: {
        visible: false
      },
      noticeModal: {
        visible: false
      },
      activityForm: {
        name: '',
        time: [],
        location: '',
        description: ''
      },
      noticeForm: {
        title: '',
        content: ''
      },
      activityColumns: [
        { title: '活动名称', dataIndex: 'name' },
        { title: '活动时间', dataIndex: 'time' },
        { title: '活动地点', dataIndex: 'location' },
        { title: '状态', dataIndex: 'status', scopedSlots: { customRender: 'status' } },
        { title: '操作', scopedSlots: { customRender: 'action' } }
      ],
      memberColumns: [
        { title: '姓名', dataIndex: 'name' },
        { title: '学号', dataIndex: 'studentId' },
        { title: '申请时间', dataIndex: 'applyTime' },
        { title: '状态', dataIndex: 'status' },
        { title: '操作', scopedSlots: { customRender: 'action' } }
      ]
    }
  },
  methods: {
    getStatusColor(status) {
      const colors = {
        待审核: 'orange',
        进行中: 'green',
        已结束: 'red'
      }
      return colors[status] || 'blue'
    },
    showActivityModal() {
      this.activityModal.visible = true
    },
    showNoticeModal() {
      this.noticeModal.visible = true
    },
    handleActivitySubmit() {
      this.$message.success('活动发布成功，等待管理员审核')
      this.activityModal.visible = false
    },
    handleNoticeSubmit() {
      this.$message.success('通知发送成功')
      this.noticeModal.visible = false
    },
    viewParticipants(record) {
      this.$message.info(`查看 ${record.name} 的报名情况`)
    },
    startSignIn(record) {
      this.$message.success(`已开启 ${record.name} 的签到`)
    },
    endActivity(record) {
      this.$message.success(`已结束 ${record.name}`)
    },
    handleMember(record, status) {
      this.$message.success(`已${status === 1 ? '通过' : '拒绝'}成员 ${record.name} 的申请`)
    }
  },
  mounted() {
    // 模拟加载数据
    this.loading = true
    setTimeout(() => {
      this.activities = [
        {
          name: '校园清洁日',
          time: '2023-12-15 14:00',
          location: '校园广场',
          status: '待审核'
        }
      ]
      this.members = [
        {
          name: '张三',
          studentId: '2021001',
          applyTime: '2023-12-01',
          status: '待审核'
        }
      ]
      this.notices = [
        {
          title: '活动提醒',
          content: '请各位准时参加本周六的志愿活动',
          time: '2023-12-10 10:00'
        }
      ]
      this.loading = false
    }, 1000)
  }
}
</script>

<style lang="less" scoped>
.org-container {
  padding: 24px;
  background: #fff;
  min-height: 100%;

  .action-bar {
    margin-bottom: 16px;
  }

  .notice-list {
    .ant-list-item {
      padding: 16px;
      background: #fafafa;
      border-radius: 4px;
      margin-bottom: 8px;

      .ant-list-item-meta {
        align-items: center;

        .anticon {
          font-size: 20px;
          color: #1890ff;
        }

        &-title {
          color: #1890ff;
          font-weight: 500;
        }

        &-description {
          color: #999;
        }
      }
    }
  }

  .ant-table {
    margin-top: 16px;
  }

  .ant-tag {
    min-width: 60px;
    text-align: center;
  }
}

.activity-form {
  .ant-calendar-picker {
    width: 100%;
  }
}
</style>
