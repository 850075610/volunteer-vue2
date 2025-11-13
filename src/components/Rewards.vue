<template>
  <div class="rewards">
    <a-row :gutter="16">
      <a-col :span="24">
        <a-card class="content-section">
          <div slot="title">
            <a-icon type="star" />
            我的积分
          </div>

          <div class="points-overview">
            <div class="points-display">
              <span class="points-value">{{ totalPoints }}</span>
              <div class="points-info">
                <h4>当前积分</h4>
                <p>继续参与志愿活动获取更多积分</p>
              </div>
            </div>
          </div>

          <div class="level-info">
            <h4>积分等级</h4>
            <div class="level-progress">
              <div class="level-text">
                <span>当前等级：{{ getLevelText(totalPoints) }}</span>
                <span>{{ totalPoints }}/200</span>
              </div>
              <a-progress :percent="progressPercent" status="active" />
              <div class="level-hint" v-if="pointsToNextLevel > 0">
                再获得{{ pointsToNextLevel }}积分升级为{{ getNextLevelText(totalPoints) }}
              </div>
              <div class="level-hint" v-else>
                您已达到最高等级
              </div>
            </div>
          </div>
        </a-card>
      </a-col>

      <!--      <a-col :span="12">-->
      <!--        <a-card class="content-section">-->
      <!--          <div slot="title">-->
      <!--            <a-icon type="gift" /> 可兑换奖励-->
      <!--          </div>-->
      <!--          -->
      <!--          <a-list itemLayout="horizontal" :dataSource="rewards">-->
      <!--            <a-list-item slot="renderItem" slot-scope="item">-->
      <!--              <a-list-item-meta-->
      <!--                :title="item.name"-->
      <!--                :description="item.description"-->
      <!--              >-->
      <!--                <template slot="description">-->
      <!--                  <div>{{ item.description }}</div>-->
      <!--                  <small class="text-muted">{{ item.validity }}</small>-->
      <!--                </template>-->
      <!--              </a-list-item-meta>-->
      <!--              <div class="reward-action">-->
      <!--                <a-tag color="blue">{{ item.points }}积分</a-tag>-->
      <!--                <a-button size="small" type="primary" @click="exchangeReward(item)">-->
      <!--                  立即兑换-->
      <!--                </a-button>-->
      <!--              </div>-->
      <!--            </a-list-item>-->
      <!--          </a-list>-->
      <!--        </a-card>-->
      <!--      </a-col>-->
    </a-row>

    <a-card class="content-section">
      <div slot="title">
        <a-icon type="history" />
        积分获取记录
      </div>

      <a-table
        :columns="columns"
        :dataSource="pointsRecords"
        :pagination="pagination"
        :loading="loading"
        rowKey="id"
        @change="handleTableChange"
      >
        <template slot="type" slot-scope="text">
          <a-tag :color="getTypeColor(text)">{{ getTypeText(text) }}</a-tag>
        </template>
        <template slot="action" slot-scope="text, record">
          <a @click="viewActivityDetails(record)">查看活动</a>
        </template>
      </a-table>
    </a-card>
  </div>
</template>

<script>
import { getAction } from '@/api/manage'

export default {
  name: 'Rewards',
  computed: {
    totalPoints() {
      return this.totalPointsValue
    },
    progressPercent() {
      return Math.min(Math.floor((this.totalPoints / 200) * 100), 100)
    },
    pointsToNextLevel() {
      return Math.max(0, 200 - this.totalPoints)
    }
  },
  data() {
    return {
      loading: false,
      allPointsRecords: [], // Store all points records for calculation
      totalPointsValue: 0, // Total points value from API
      rewards: [
        {
          id: 1,
          name: '校园书店代金券',
          points: 50,
          description: '可在校园书店使用，购买图书、文具等商品。',
          validity: '有效期：兑换后3个月内有效'
        },
        {
          id: 2,
          name: '校园餐厅优惠券',
          points: 30,
          description: '可在校园各餐厅使用，享受餐饮折扣。',
          validity: '有效期：兑换后1个月内有效'
        },
        {
          id: 3,
          name: '志愿者纪念T恤',
          points: 100,
          description: '限量版志愿者纪念T恤，展示你的志愿者身份。',
          validity: '兑换后7个工作日内发放'
        },
        {
          id: 4,
          name: '优秀志愿者证书',
          points: 200,
          description: '学校颁发的优秀志愿者证书，可作为评优评先的重要依据。',
          validity: '每学期限兑换一次'
        }
      ],
      columns: [
        {
          title: '活动时间',
          dataIndex: 'signUpTime',
          key: 'signUpTime'
        },
        {
          title: '活动名称',
          dataIndex: 'activity',
          key: 'activity'
        },
        {
          title: '服务时长/小时',
          dataIndex: 'serviceHours',
          key: 'serviceHours'

        },
        {
          title: '状态',
          dataIndex: 'status',
          key: 'status',
          customRender: (text) => text === '2' ? '已完成' : text
        },
        {
          title: '获得积分',
          dataIndex: 'points',
          key: 'points',
          render: text => `+${text || 0}`
        }
        // {
        //   title: '操作',
        //   key: 'action',
        //   scopedSlots: { customRender: 'action' }
        // }
      ],
      pointsRecords: [],
      pagination: {
        current: 1,
        pageSize: 10,
        total: 0
      },
      url: {
        pointsList: '/points/pointsRecord/getActivityPointsRecords',
        totalPoints: '/points/pointsRecord/getTotalPoints'
      }
    }
  },
  methods: {
    // Load points records from backend
    loadPointsRecords() {
      this.loading = true
      const params = {
        pageNo: this.pagination.current,
        pageSize: this.pagination.pageSize
      }

      getAction(this.url.pointsList, params).then(res => {
        if (res.success) {
          // Process records to ensure proper formatting
          const records = res.result.records || []
          this.pointsRecords = records.map(record => ({
            ...record,
            points: Number(record.points || 0), // Ensure points is a number
            signUpTime: record.signUpTime ? this.formatDate(record.signUpTime) : '',
            activity: record.activity || '未知活动'
          }))
          this.pagination.total = res.result.total
        } else {
          this.$message.error(res.message || '获取积分记录失败')
        }
        this.loading = false
      }).catch(err => {
        console.error('获取积分记录失败:', err)
        this.$message.error('获取积分记录失败，请稍后重试')
        this.loading = false
      })
    },

    // Load total points
    loadTotalPoints() {
      getAction(this.url.totalPoints).then(res => {
        if (res.success) {
          this.totalPointsValue = res.result || 0
        } else {
          console.error('获取总积分失败:', res.message)
        }
      }).catch(err => {
        console.error('获取总积分失败:', err)
      })
    },

    // Handle table pagination change
    handleTableChange(pagination) {
      this.pagination.current = pagination.current
      this.loadPointsRecords()
    },

    viewActivityDetails(record) {
      // 查看活动详情
      this.$message.info(`查看活动: ${record.activity}`)
    },

    // Format date string to YYYY-MM-DD
    formatDate(dateString) {
      if (!dateString) return ''

      // If already in the right format, return as is
      if (dateString.match(/^\d{4}-\d{2}-\d{2}$/)) {
        return dateString
      }

      try {
        const date = new Date(dateString)
        const year = date.getFullYear()
        const month = (date.getMonth() + 1).toString().padStart(2, '0')
        const day = date.getDate().toString().padStart(2, '0')
        return `${year}-${month}-${day}`
      } catch (e) {
        return dateString
      }
    },

    getTypeColor(type) {
      const colorMap = {
        'activity': 'green',
        'honor': 'orange',
        'training': 'blue',
        'organization': 'purple'
      }
      return colorMap[type] || 'default'
    },

    getTypeText(type) {
      const typeMap = {
        'activity': '活动参与',
        'honor': '荣誉奖励',
        'training': '培训学习',
        'organization': '组织贡献'
      }
      return typeMap[type] || type
    },

    exchangeReward(reward) {
      this.$confirm({
        title: '确认兑换',
        content: `您确定要使用${reward.points}积分兑换"${reward.name}"吗？`,
        okText: '确认兑换',
        cancelText: '取消',
        onOk: () => {
          this.$message.success(`您已成功兑换"${reward.name}"，消耗${reward.points}积分`)
        }
      })
    },

    getLevelText(points) {
      if (points >= 200) return '五星志愿者'
      if (points >= 150) return '四星志愿者'
      if (points >= 100) return '三星志愿者'
      if (points >= 50) return '二星志愿者'
      return '一星志愿者'
    },

    getNextLevelText(points) {
      if (points < 50) return '二星志愿者'
      if (points < 100) return '三星志愿者'
      if (points < 150) return '四星志愿者'
      return '五星志愿者'
    }
  },
  created() {
    this.loadPointsRecords()
    this.loadTotalPoints()
  }
}
</script>

<style scoped>
.content-section {
  margin-bottom: 24px;
}

.points-overview {
  margin-bottom: 24px;
}

.points-display {
  display: flex;
  align-items: center;
}

.points-value {
  font-size: 48px;
  font-weight: bold;
  color: #4e73df;
  margin-right: 16px;
}

.points-info h4 {
  margin: 0;
  font-size: 18px;
}

.points-info p {
  margin: 4px 0 0;
  color: rgba(0, 0, 0, 0.45);
}

.level-info {
  margin-bottom: 24px;
}

.level-progress {
  margin-top: 12px;
}

.level-text {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.level-hint {
  margin-top: 8px;
  color: rgba(0, 0, 0, 0.45);
  font-size: 12px;
}

.reward-action {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
}

.text-center {
  text-align: center;
}

.mt-4 {
  margin-top: 24px;
}

.text-muted {
  color: rgba(0, 0, 0, 0.45);
}
</style>