<template>
  <div class="notice-container">
    <a-card class="notice-card">
      <div slot="title">
        <a-icon type="notification" />
        消息通知
      </div>

      <a-tabs defaultActiveKey="1">
        <a-tab-pane key="1" tab="全部消息">
          <a-list
            :dataSource="notifications"
            :loading="loading"
            itemLayout="horizontal"
          >
            <a-list-item slot="renderItem" slot-scope="item" v-if="item">
              <a-list-item-meta>
                <a-avatar
                  slot="avatar"
                  :style="{ backgroundColor: getNotificationColor(item && item.msgType) }"
                >
                  <a-icon :type="getNotificationIcon(item && item.msgType)" />
                </a-avatar>
                <template slot="title">
                  <span>{{ item && item.title }}</span>
                  <a-tag
                    v-if="item && item.msgType && shouldShowStatus(item.msgType)"
                    :color="item.status === 'success' ? 'green' : 'red'"
                    style="margin-left: 8px"
                  >
                    {{ item.status === 'success' ? '成功' : '失败' }}
                  </a-tag>
                </template>
                <template slot="description">
                  <div class="notice-content">
                    <p>{{ item && item.msgContent }}</p>
                    <span class="notice-time">{{ item && formatTimestamp(item.renderTime) }}</span>
                  </div>
                </template>
              </a-list-item-meta>
            </a-list-item>
          </a-list>
        </a-tab-pane>

<!--        <a-tab-pane key="2" tab="活动通知">-->
<!--          <a-list-->
<!--            :dataSource="activityNotifications"-->
<!--            :loading="loading"-->
<!--            itemLayout="horizontal"-->
<!--          >-->
<!--            <template v-slot:renderItem="{ item }">-->
<!--              <a-list-item v-if="item">-->
<!--                <a-card class="notice-item" :bordered="false">-->
<!--                  <template slot="title">-->
<!--                    <a-icon :type="getActivityIcon(item && item.msgType)" />-->
<!--                    {{ getActivityTitle(item && item.msgType) }}-->
<!--                    <a-tag-->
<!--                      v-if="item && item.msgType && shouldShowStatus(item.msgType)"-->
<!--                      :color="item.status === 'success' ? 'green' : 'red'"-->
<!--                      style="margin-left: 8px"-->
<!--                    >-->
<!--                      {{ item.status === 'success' ? '成功' : '失败' }}-->
<!--                    </a-tag>-->
<!--                  </template>-->
<!--                  <div class="notice-detail">-->
<!--                    <p>{{ item && item.msgContent }}</p>-->
<!--                    <div class="notice-meta">-->
<!--                      <span class="notice-time">{{ item && item.sendTime }}</span>-->
<!--                    </div>-->
<!--                  </div>-->
<!--                </a-card>-->
<!--              </a-list-item>-->
<!--            </template>-->
<!--          </a-list>-->
<!--        </a-tab-pane>-->

<!--        <a-tab-pane key="3" tab="社团通知">-->
<!--          <a-list-->
<!--            :dataSource="clubNotifications"-->
<!--            :loading="loading"-->
<!--            itemLayout="horizontal"-->
<!--          >-->
<!--            <template v-slot:renderItem="{ item }">-->
<!--              <a-list-item v-if="item">-->
<!--                <a-card class="notice-item" :bordered="false">-->
<!--                  <template slot="title">-->
<!--                    <a-icon type="team" />-->
<!--                    社团通知-->
<!--                    <a-tag-->
<!--                      v-if="item && item.msgType && shouldShowStatus(item.msgType)"-->
<!--                      :color="item.status === 'success' ? 'green' : 'red'"-->
<!--                      style="margin-left: 8px"-->
<!--                    >-->
<!--                      {{ item.status === 'success' ? '成功' : '失败' }}-->
<!--                    </a-tag>-->
<!--                  </template>-->
<!--                  <div class="notice-detail">-->
<!--                    <p>{{ item && item.msgContent }}</p>-->
<!--                    <div class="notice-meta">-->
<!--                      <span class="notice-time">{{ item && item.sendTime }}</span>-->
<!--                    </div>-->
<!--                  </div>-->
<!--                </a-card>-->
<!--              </a-list-item>-->
<!--            </template>-->
<!--          </a-list>-->
<!--        </a-tab-pane>-->
      </a-tabs>
    </a-card>
  </div>
</template>

<script>
import { getAction } from '@/api/manage'

export default {
  name: 'Mynotice',
  data() {
    return {
      loading: false,
      notifications: [],
      url: {
        list: '/sys/sysAnnouncementSend/getMyAnnouncementSend'
      }
    }
  },
  computed: {
    // 活动相关通知
    activityNotifications() {
      return this.notifications.filter(notice =>
        notice &&
        notice.userId === this.$store.getters.userInfo.id &&
        notice.msgCategory === 'activity'
      )
    },
    // 社团相关通知
    clubNotifications() {
      return this.notifications.filter(notice =>
        notice &&
        notice.userId === this.$store.getters.userInfo.id &&
        notice.msgCategory === 'club'
      )
    }
  },
  methods: {
    loadData() {
      this.loading = true
      // 添加用户ID作为参数，确保只获取当前用户的通知
      const params = {
        userId: this.$store.getters.userInfo.id,
        pageNo: 1,
        pageSize: 100
      }
      getAction(this.url.list, params).then(res => {
        if (res.success) {
          const records = res.result.records || []

          // 处理可能没有正确设置msgCategory的通知
          this.notifications = records.map(notification => {
            if (notification) {
              // 如果没有设置msgCategory，尝试从msgType推断
              if (!notification.msgCategory && notification.msgType) {
                if (notification.msgType.includes('activity')) {
                  notification.msgCategory = 'activity'
                } else if (notification.msgType.includes('club')) {
                  notification.msgCategory = 'club'
                }
              }
            }
            return notification
          })

          console.log('Processed notifications:', this.notifications)
          console.log('Activity notifications count:', this.activityNotifications.length)
          console.log('Club notifications count:', this.clubNotifications.length)
        }
        this.loading = false
      })
    },

    // 格式化时间戳为年月日时分秒
    formatTimestamp(timestamp) {
      if (!timestamp) return '';
      
      // 将字符串转换为数字（如果是字符串的话）
      const ts = typeof timestamp === 'string' ? parseInt(timestamp) : timestamp;
      
      if (isNaN(ts)) return timestamp; // 如果转换失败，返回原始值
      
      const date = new Date(ts);
      
      // 检查日期是否有效
      if (isNaN(date.getTime())) return timestamp;
      
      // 格式化为 YYYY-MM-DD HH:MM:SS
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      const seconds = String(date.getSeconds()).padStart(2, '0');
      
      return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    },

    // 获取通知图标
    getNotificationIcon(type) {
      if (!type) return 'notification'; // Default if type is undefined

      const iconMap = {
        activity_enroll: 'form',
        activity_checkin: 'check-circle',
        activity_points: 'star',
        club_join: 'team',
        club_apply: 'team',
        club_quit: 'logout',
        club_apply_cancel: 'close-circle',
        default: 'notification'
      }
      return iconMap[type] || iconMap.default
    },

    // 获取通知颜色
    getNotificationColor(type) {
      if (!type) return '#d9d9d9'; // Default if type is undefined

      const colorMap = {
        activity_enroll: '#1890ff',
        activity_checkin: '#52c41a',
        activity_points: '#faad14',
        club_join: '#722ed1',
        club_apply: '#722ed1',
        club_quit: '#f5222d',
        club_apply_cancel: '#fa8c16',
        default: '#d9d9d9'
      }
      return colorMap[type] || colorMap.default
    },

    // 获取活动通知标题
    getActivityTitle(type) {
      if (!type) return '活动通知'; // Default if type is undefined

      const titleMap = {
        activity_enroll: '活动报名',
        activity_checkin: '活动签到',
        activity_points: '积分获取',
        default: '活动通知'
      }
      return titleMap[type] || titleMap.default
    },

    // 获取活动图标
    getActivityIcon(type) {
      if (!type) return 'notification'; // Default if type is undefined

      const iconMap = {
        activity_enroll: 'form',
        activity_checkin: 'check-circle',
        activity_points: 'star',
        default: 'notification'
      }
      return iconMap[type] || iconMap.default
    },

    // 判断是否显示状态标签
    shouldShowStatus(msgType) {
      if (!msgType) return false; // Don't show status if msgType is undefined
      return ['activity_enroll', 'club_join', 'club_apply', 'club_quit', 'club_apply_cancel'].includes(msgType)
    }
  },
  created() {
    this.loadData()
  }
}
</script>

<style scoped>
.notice-container {
  padding: 24px;
}

.notice-card {
  background: #fff;
  border-radius: 4px;
}

.notice-item {
  width: 100%;
  margin-bottom: 16px;
}

.notice-content {
  display: flex;
  flex-direction: column;
}

.notice-time {
  color: rgba(0, 0, 0, 0.45);
  font-size: 12px;
  margin-top: 8px;
}

.notice-detail {
  padding: 0 16px;
}

.notice-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 8px;
}

:deep(.ant-list-item) {
  padding: 16px;
}

:deep(.ant-card-head-title) {
  display: flex;
  align-items: center;
}

:deep(.ant-card-head-title .anticon) {
  margin-right: 8px;
}
</style>