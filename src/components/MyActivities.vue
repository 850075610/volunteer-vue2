<template>
  <div class="my-activities">
    <a-card class="content-section">
      <div slot="title">
        <a-icon type="check-square" />
        我的活动
      </div>

      <a-tabs defaultActiveKey="1">
        <a-tab-pane key="1" tab="已报名活动">
          <a-table
            :columns="columns"
            :dataSource="enrolledActivities"
            :pagination="{ pageSize: 5 }"
            rowKey="id"
          >
            <template slot="status" slot-scope="text">
              <a-badge :status="getStatusBadgeType(text)" :text="text" />
            </template>

            <template slot="action" slot-scope="text, record">
              <div class="action-buttons">
                <a-button
                  v-if="record.status === '待参加'"
                  type="danger"
                  size="small"
                  @click="cancelActivity(record)"
                >
                  取消报名
                </a-button>
                <a-button
                  v-if="record.status === '已完成' && !record.evaluated"
                  type="primary"
                  size="small"
                  @click="evaluateActivity(record)"
                >
                  评价活动
                </a-button>
                <a-button
                  v-if="record.status === '待参加' && !record.evaluated && !isActivityInProgress(record)"
                  type="dashed"
                  size="small"
                  disabled
                >
                  活动签到
                </a-button>
                <a-button
                  v-if="(record.status === '进行中' || isActivityInProgress(record)) && !record.checkedIn"
                  type="primary"
                  size="small"
                  @click="checkInActivity(record)"
                >
                  活动签到
                </a-button>
              </div>
            </template>
          </a-table>
        </a-tab-pane>

        <a-tab-pane key="2" tab="活动历史">
          <div class="filter-row">
            <a-range-picker
              :placeholder="['开始日期', '结束日期']"
              @change="onDateChange"
            />
            <a-select
              placeholder="活动状态"
              style="width: 120px"
              v-model="statusFilter"
              allowClear
            >
              <a-select-option value="已完成">已完成</a-select-option>
              <a-select-option value="已取消">已取消</a-select-option>
              <a-select-option value="未参加">未参加</a-select-option>
            </a-select>
          </div>

          <a-timeline>
            <a-timeline-item
              v-for="(activity, index) in filteredHistoryActivities"
              :key="index"
              :color="getTimelineColor(activity.status)"
            >
              <div class="timeline-content">
                <div class="timeline-header">
                  <h4>{{ activity.activity }}</h4>
                  <a-badge :status="getStatusBadgeType(activity.status)" :text="activity.status" />
                </div>
                <p class="timeline-date">活动开始时间：{{ activity.startTime }} | 签到时间： {{ activity.signUpTime }} |
                  活动结束时间： {{ activity.endTime
                  }} </p>
                <p>{{ activity.description }}</p>
                <div class="timeline-footer">
                    <span>
                      <a-icon type="environment" /> {{ activity.location }}
                    </span>
                  <span>
                      <a-icon type="star" /> 获得积分: {{ activity.points }}
                    </span>
                </div>
              </div>
            </a-timeline-item>
          </a-timeline>
        </a-tab-pane>
      </a-tabs>
    </a-card>

    <!--      <a-card class="content-section">-->
    <!--        <div slot="title">-->
    <!--          <a-icon type="bar-chart" /> 活动统计-->
    <!--        </div>-->

    <!--        <a-row :gutter="16">-->
    <!--          <a-col :span="8">-->
    <!--            <h4>活动类型分布</h4>-->
    <!--            <div style="height: 300px;">-->
    <!--              &lt;!&ndash; 这里可以放饼图组件 &ndash;&gt;-->
    <!--              <div class="chart-placeholder">饼图：活动类型分布</div>-->
    <!--            </div>-->
    <!--          </a-col>-->
    <!--          <a-col :span="8">-->
    <!--            <h4>月度活动参与</h4>-->
    <!--            <div style="height: 300px;">-->
    <!--              &lt;!&ndash; 这里可以放柱状图组件 &ndash;&gt;-->
    <!--              <div class="chart-placeholder">柱状图：月度活动参与</div>-->
    <!--            </div>-->
    <!--          </a-col>-->
    <!--          <a-col :span="8">-->
    <!--            <h4>积分获取趋势</h4>-->
    <!--            <div style="height: 300px;">-->
    <!--              &lt;!&ndash; 这里可以放折线图组件 &ndash;&gt;-->
    <!--              <div class="chart-placeholder">折线图：积分获取趋势</div>-->
    <!--            </div>-->
    <!--          </a-col>-->
    <!--        </a-row>-->
    <!--      </a-card>-->

    <!-- 评价活动对话框 -->
    <a-modal
      v-model="evaluateModalVisible"
      title="活动评价"
      okText="提交评价"
      cancelText="取消"
      @ok="submitEvaluation"
    >
      <div>
        <h4>{{ currentActivity.title }}</h4>
        <p>{{ currentActivity.date }} {{ currentActivity.time }}</p>

        <div class="mb-3">
          <div class="mb-1">活动满意度</div>
          <a-rate v-model="evaluationForm.rating" />
        </div>

        <div class="mb-3">
          <div class="mb-1">评价内容</div>
          <a-textarea
            v-model="evaluationForm.comment"
            placeholder="请分享您对本次活动的感受和建议..."
            :rows="4"
          />
        </div>
      </div>
    </a-modal>
  </div>
</template>

<script>
import { getAction, postAction } from '@/api/manage'

export default {
  name: 'MyActivities',
  data() {
    return {
      loading: false,
      enrolledActivities: [],
      completedActivities: [],
      url: {
        list: '/activity/activityParticipant/getMyActivities',
        checkin: '/activity/activityParticipant/checkin'
      },
      columns: [
        {
          title: '活动名称',
          dataIndex: 'activity',
          key: 'activity'
        },
        {
          title: '活动时间',
          dataIndex: 'signUpTime',
          key: 'signUpTime',
          render: (text, record) => `${record.date} ${record.time}`
        },
        {
          title: '活动地点',
          dataIndex: 'location',
          key: 'location'
        },
        {
          title: '状态',
          dataIndex: 'status',
          key: 'status',
          scopedSlots: { customRender: 'status' }
        },
        {
          title: '积分',
          dataIndex: 'points',
          key: 'points'
        },
        {
          title: '操作',
          key: 'action',
          scopedSlots: { customRender: 'action' }
        }
      ],
      statusFilter: '',
      dateRange: null,
      evaluateModalVisible: false,
      currentActivity: {},
      evaluationForm: {
        rating: 5,
        comment: ''
      }
    }
  },
  computed: {
    filteredHistoryActivities() {
      let result = this.completedActivities
      // console.log('已完成的活动：', result)
      if (this.statusFilter) {
        result = result.filter(activity => activity.status === this.statusFilter)
      }

      if (this.dateRange && this.dateRange.length === 2) {
        const startDate = this.dateRange[0].format('YYYY-MM-DD')
        const endDate = this.dateRange[1].format('YYYY-MM-DD')

        result = result.filter(activity => {
          return activity.startTime >= startDate && activity.endTime <= endDate
        })
      }

      return result
    }
  },
  methods: {
    // 检查活动是否在进行中（当前时间介于开始时间和结束时间之间）
    isActivityInProgress(record) {
      if (!record.startTime || !record.endTime) return false

      const currentTime = new Date().getTime()
      const startTime = new Date(record.startTime).getTime()
      const endTime = new Date(record.endTime).getTime()

      return currentTime >= startTime && currentTime <= endTime
    },

    // 加载我的活动数据
    loadMyActivities() {
      this.loading = true
      const params = {
        userId: this.$store.getters.userInfo.id
      }

      getAction(this.url.list, params).then(res => {
        if (res.success) {
          const allActivities = res.result || []
          // console.log('allActivities: ', allActivities)
          // 分离已报名和已完成的活动
          this.enrolledActivities = allActivities.filter(activity => activity.status !== '已完成')
          this.completedActivities = allActivities.filter(activity => activity.status === '已完成')
        } else {
          this.$message.error(res.message || '获取活动数据失败')
        }
      }).catch(err => {
        console.error('获取活动数据失败:', err)
        this.$message.error('获取活动数据失败')
      }).finally(() => {
        this.loading = false
      })
    },

    // 签到
    handleCheckin(activity) {
      let param = new FormData()
      param.append('activityId', activity.id)
      param.append('userId', this.$store.getters.userInfo.id)

      postAction(this.url.checkin, param).then(res => {
        if (res.success) {
          this.$message.success('签到成功！活动已经完成，归档进入活动历史')
          this.loadMyActivities() // 重新加载数据
        } else {
          this.$message.error(res.message || '签到失败')
        }
      })
    },
    getStatusColor(status) {
      // 已报名/待参加，1-已签到，2-已完成，3-已取消，4-已申请, 5-进行中
      const colorMap = {
        '待参加': 'warning',
        '已申请': 'blue',
        '进行中': 'processing',
        '已签到': 'success',
        '已完成': 'success',
        '已取消': 'default',
        '未参加': 'warning'
      }
      return colorMap[status] || 'default'
    },
    getStatusBadgeType(status) {
      // 状态徽章的类型：success, processing, default, error, warning
      const typeMap = {
        '待参加': 'warning',
        '已申请': 'processing',
        '进行中': 'processing',
        '已签到': 'success',
        '已完成': 'success',
        '已取消': 'default',
        '未参加': 'error'
      }
      return typeMap[status] || 'default'
    },
    getTimelineColor(status) {
      const colorMap = {
        '已完成': 'green',
        '已取消': 'red',
        '未参加': 'orange'
      }
      return colorMap[status] || 'blue'
    },
    cancelActivity(record) {
      this.$confirm({
        title: '确定要取消报名吗？',
        content: `您确定要取消"${record.title}"的报名吗？`,
        okText: '确定取消',
        okType: 'danger',
        cancelText: '返回',
        onOk: () => {
          this.enrolledActivities = this.enrolledActivities.filter(activity => activity.id !== record.id)
          this.completedActivities.push({
            ...record,
            status: '已取消',
            points: 0
          })
          this.$message.success('已成功取消报名')
        }
      })
    },
    evaluateActivity(record) {
      this.currentActivity = record
      this.evaluationForm = {
        rating: 5,
        comment: ''
      }
      this.evaluateModalVisible = true
    },
    submitEvaluation() {
      const index = this.enrolledActivities.findIndex(activity => activity.id === this.currentActivity.id)
      if (index !== -1) {
        this.enrolledActivities[index].evaluated = true
      }

      this.evaluateModalVisible = false
      this.$message.success('评价提交成功，感谢您的反馈！')
    },
    checkInActivity(record) {
      this.handleCheckin(record)
    },
    onDateChange(dates) {
      this.dateRange = dates
    }
  },
  created() {
    this.loadMyActivities()
  }
}
</script>

<style scoped>
.content-section {
  margin-bottom: 24px;
}

.filter-row {
  display: flex;
  justify-content: flex-start;
  gap: 16px;
  margin-bottom: 24px;
}

.action-buttons {
  display: flex;
  gap: 8px;
}

.timeline-content {
  background-color: #f9f9f9;
  padding: 12px;
  border-radius: 4px;
}

.timeline-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.timeline-date {
  color: rgba(0, 0, 0, 0.45);
  margin-bottom: 8px;
}

.timeline-footer {
  display: flex;
  justify-content: space-between;
  margin-top: 8px;
  color: rgba(0, 0, 0, 0.65);
}

.chart-placeholder {
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f0f2f5;
  border-radius: 4px;
  color: rgba(0, 0, 0, 0.45);
}

.rate-container {
  margin-bottom: 16px;
  display: flex;
  align-items: center;
}

.rate-label {
  margin-right: 8px;
}

.comment-container {
  margin-top: 16px;
}
</style>