<template>
  <div class="dashboard">
    <a-card class="content-section">
      <div slot="title">
        <a-icon type="dashboard"/>
        志愿者数据概览
      </div>

      <a-spin :spinning="loading">
        <a-row :gutter="16">
          <a-col :span="6">
            <a-card class="stat-card primary">
              <a-row type="flex" align="middle">
                <a-col :span="16">
                  <p class="stat-title">已参加活动</p>
                  <p class="stat-value">{{ stats.completedActivities || 0 }} 次</p>
                </a-col>
                <a-col :span="8" class="text-right">
                  <a-icon type="calendar" class="stat-icon"/>
                </a-col>
              </a-row>
            </a-card>
          </a-col>

          <a-col :span="6">
            <a-card class="stat-card success">
              <a-row type="flex" align="middle">
                <a-col :span="16">
                  <p class="stat-title">志愿服务时长</p>
                  <p class="stat-value">{{ stats.totalHours || 0 }} 小时</p>
                </a-col>
                <a-col :span="8" class="text-right">
                  <a-icon type="clock-circle" class="stat-icon"/>
                </a-col>
              </a-row>
            </a-card>
          </a-col>

          <a-col :span="6">
            <a-card class="stat-card info">
              <a-row type="flex" align="middle">
                <a-col :span="16">
                  <p class="stat-title">已加入社团</p>
                  <p class="stat-value">{{ stats.joinedClubs || 0 }} 个</p>
                </a-col>
                <a-col :span="8" class="text-right">
                  <a-icon type="team" class="stat-icon"/>
                </a-col>
              </a-row>
            </a-card>
          </a-col>

          <a-col :span="6">
            <a-card class="stat-card warning">
              <a-row type="flex" align="middle">
                <a-col :span="16">
                  <p class="stat-title">积分总数</p>
                  <p class="stat-value">{{ stats.totalPoints || 0 }} 分</p>
                </a-col>
                <a-col :span="8" class="text-right">
                  <a-icon type="star" class="stat-icon"/>
                </a-col>
              </a-row>
            </a-card>
          </a-col>
        </a-row>

        <a-row :gutter="16" style="margin-top: 24px;">
          <a-col :span="12">
            <a-card title="近期活动">
              <a-list itemLayout="horizontal" :dataSource="recentActivities">
                <a-list-item slot="renderItem" slot-scope="item">
                  <a-list-item-meta
                    :title="item.activityName"
                    :description="item.description"
                  >
                    <template slot="description">
                      <div>{{ item.description }}</div>
                      <small>{{ item.location }} | {{ item.startTime }} - {{ item.endTime }}</small>
                    </template>
                  </a-list-item-meta>
                  <div>{{ getDaysLeft(item.startTime) }}</div>
                </a-list-item>
              </a-list>
            </a-card>
          </a-col>

          <a-col :span="12">
            <a-card title="志愿服务进度">
              <div>
                <h4>本学期志愿服务目标：{{ stats.targetHours || 50 }}小时</h4>
                <div style="display: flex; justify-content: space-between;">
                  <span>已完成时长：{{ stats.totalHours || 0 }}小时</span>
                  <span>{{ hoursProgress }}%</span>
                </div>
                <a-progress :percent="hoursProgress" status="active"/>

                <h4 style="margin-top: 16px;">本学期积分目标：{{ stats.targetPoints || 200 }}分</h4>
                <div style="display: flex; justify-content: space-between;">
                  <span>已获得积分：{{ stats.totalPoints || 0 }}分</span>
                  <span>{{ pointsProgress }}%</span>
                </div>
                <a-progress :percent="pointsProgress" status="active"/>
              </div>
            </a-card>
          </a-col>
        </a-row>
      </a-spin>
    </a-card>
  </div>
</template>

<script>
import { getAction } from '@/api/manage'
import moment from 'moment'

export default {
  data() {
    return {
      loading: false,
      stats: {},
      recentActivities: [],
      url: {
        stats: '/volunteer/volunteer/stats',
        recentActivities: '/activity/activity/recent'
      }
    }
  },
  computed: {
    hoursProgress() {
      if (!this.stats.targetHours) return 0
      return Math.round((this.stats.totalHours || 0) / this.stats.targetHours * 100)
    },
    pointsProgress() {
      if (!this.stats.targetPoints) return 0
      return Math.round((this.stats.totalPoints || 0) / this.stats.targetPoints * 100)
    }
  },
  methods: {
    loadDashboardData() {
      this.loading = true
      Promise.all([
        this.loadStats(),
        this.loadRecentActivities()
      ]).finally(() => {
        this.loading = false
      })
    },
    async loadStats() {
      try {
        const res = await getAction(this.url.stats)
        if (res.success) {
          this.stats = res.result
        }
      } catch (error) {
        this.$message.error('获取统计数据失败')
      }
    },
    async loadRecentActivities() {
      try {
        const res = await getAction(this.url.recentActivities)
        if (res.success) {
          this.recentActivities = res.result || []
        }
      } catch (error) {
        this.$message.error('获取近期活动失败')
      }
    },
    getDaysLeft(startTime) {
      const days = moment(startTime).diff(moment(), 'days')
      if (days < 0) return '已开始'
      if (days === 0) return '今天'
      if (days === 1) return '明天'
      if (days <= 7) return `${days}天后`
      return `${Math.floor(days / 7)}周后`
    },
    goToActivities() {
      this.$router.push('/activities')
    }
  },
  created() {
    this.loadDashboardData()
  }
}
</script>

<style scoped>
.content-section {
  margin-bottom: 24px;
}

.stat-card {
  border-radius: 4px;
  overflow: hidden;
  height: 100%;
}

.stat-card.primary {
  border-left: 4px solid #4e73df;
}

.stat-card.success {
  border-left: 4px solid #1cc88a;
}

.stat-card.info {
  border-left: 4px solid #36b9cc;
}

.stat-card.warning {
  border-left: 4px solid #f6c23e;
}

.stat-title {
  font-size: 12px;
  font-weight: bold;
  text-transform: uppercase;
  margin-bottom: 4px;
  color: #5a5c69;
}

.stat-value {
  font-size: 20px;
  font-weight: bold;
  margin: 0;
  color: #5a5c69;
}

.stat-icon {
  font-size: 32px;
  color: #dddfeb;
}

.text-right {
  text-align: right;
}
</style>