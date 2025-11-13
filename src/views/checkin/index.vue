<template>
  <div class="checkin-container">
    <!-- 活动签到卡片 -->
    <a-card class="checkin-card">
      <div class="location-info">
        <a-icon type="environment" />
        <span>{{ currentLocation }}</span>
        <a-button type="link" @click="refreshLocation">刷新位置</a-button>
      </div>

      <div class="time-display">
        <div class="time">{{ currentTime }}</div>
        <div class="date">{{ currentDate }}</div>
      </div>

      <div class="checkin-buttons">
        <a-button
          type="primary"
          size="large"
          :loading="loading"
          :disabled="!canCheckIn"
          @click="handleCheckIn"
        >
          签到
        </a-button>
        <a-button
          type="primary"
          size="large"
          :loading="loading"
          :disabled="!canCheckOut"
          @click="handleCheckOut"
        >
          签退
        </a-button>
      </div>
    </a-card>

    <!-- 签到记录 -->
    <a-card title="签到记录" class="record-card">
      <a-table
        :columns="columns"
        :data-source="records"
        :loading="loading"
      >
        <template slot="type" slot-scope="text">
          <a-tag :color="text === 0 ? 'green' : 'blue'">
            {{ text === 0 ? '签到' : '签退' }}
          </a-tag>
        </template>
        <template slot="status" slot-scope="text">
          <a-tag :color="getStatusColor(text)">
            {{ getStatusText(text) }}
          </a-tag>
        </template>
      </a-table>
    </a-card>

    <!-- 签到确认模态框 -->
    <a-modal
      v-model="checkModal.visible"
      :title="checkModal.type === 0 ? '签到确认' : '签退确认'"
      @ok="confirmCheck"
    >
      <div class="check-info">
        <p><strong>活动：</strong>{{ currentActivity.name }}</p>
        <p><strong>时间：</strong>{{ currentTime }}</p>
        <p><strong>地点：</strong>{{ currentLocation }}</p>
      </div>
      <a-form-model :model="checkForm">
        <a-form-model-item label="备注">
          <a-textarea v-model="checkForm.remark" :rows="3" placeholder="请输入备注信息（选填）" />
        </a-form-model-item>
      </a-form-model>
    </a-modal>
  </div>
</template>

<script>
export default {
  name: 'CheckIn',
  data() {
    return {
      loading: false,
      currentLocation: '正在获取位置...',
      currentTime: '',
      currentDate: '',
      currentActivity: null,
      canCheckIn: false,
      canCheckOut: false,
      records: [],
      columns: [
        { title: '活动名称', dataIndex: 'activityName' },
        { title: '打卡类型', dataIndex: 'type', scopedSlots: { customRender: 'type' } },
        { title: '打卡时间', dataIndex: 'checkTime' },
        { title: '打卡地点', dataIndex: 'location' },
        { title: '状态', dataIndex: 'status', scopedSlots: { customRender: 'status' } }
      ],
      checkModal: {
        visible: false,
        type: 0 // 0-签到 1-签退
      },
      checkForm: {
        remark: ''
      }
    }
  },
  methods: {
    updateDateTime() {
      const now = new Date()
      this.currentTime = now.toLocaleTimeString()
      this.currentDate = now.toLocaleDateString()
    },
    async refreshLocation() {
      if (navigator.geolocation) {
        try {
          const position = await new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject)
          })
          this.currentLocation = `${position.coords.latitude}, ${position.coords.longitude}`
          // TODO: 调用地理编码服务获取具体地址
        } catch (error) {
          this.$message.error('获取位置失败')
        }
      } else {
        this.$message.error('您的浏览器不支持地理定位')
      }
    },
    handleCheckIn() {
      this.checkModal.type = 0
      this.checkModal.visible = true
    },
    handleCheckOut() {
      this.checkModal.type = 1
      this.checkModal.visible = true
    },
    async confirmCheck() {
      this.loading = true
      try {
        // TODO: 实现签到/签退逻辑
        this.$message.success(this.checkModal.type === 0 ? '签到成功' : '签退成功')
        this.checkModal.visible = false
        this.loadRecords()
      } catch (error) {
        this.$message.error('操作失败')
      }
      this.loading = false
    },
    async loadRecords() {
      this.loading = true
      try {
        // TODO: 加载签到记录
      } catch (error) {
        this.$message.error('加载记录失败')
      }
      this.loading = false
    },
    getStatusColor(status) {
      const colors = {
        0: 'green',
        1: 'red',
        2: 'orange'
      }
      return colors[status] || 'blue'
    },
    getStatusText(status) {
      const texts = {
        0: '正常',
        1: '异常',
        2: '待确认'
      }
      return texts[status] || '未知'
    }
  },
  mounted() {
    this.updateDateTime()
    this.refreshLocation()
    this.loadRecords()
    // 更新时间
    setInterval(this.updateDateTime, 1000)
  }
}
</script>

<style lang="less" scoped>
.checkin-container {
  padding: 24px;

  .checkin-card {
    margin-bottom: 24px;
    text-align: center;

    .location-info {
      margin-bottom: 24px;
      color: #666;

      .anticon {
        margin-right: 8px;
        color: #1890ff;
      }
    }

    .time-display {
      margin-bottom: 32px;

      .time {
        font-size: 48px;
        color: #1890ff;
        font-weight: bold;
      }

      .date {
        font-size: 18px;
        color: #666;
        margin-top: 8px;
      }
    }

    .checkin-buttons {
      display: flex;
      justify-content: center;
      gap: 24px;

      .ant-btn {
        min-width: 120px;
      }
    }
  }

  .record-card {
    .ant-table {
      margin-top: 16px;
    }
  }

  .check-info {
    margin-bottom: 24px;
    padding: 16px;
    background: #f5f5f5;
    border-radius: 4px;

    p {
      margin-bottom: 8px;

      &:last-child {
        margin-bottom: 0;
      }
    }
  }
}
</style>
