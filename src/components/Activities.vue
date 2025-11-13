<template>
  <div class="activities">
    <a-card class="content-section">
      <div slot="title">
        <a-icon type="calendar" />
        志愿活动
      </div>

      <div class="filter-row">
        <a-input-search
          placeholder="搜索活动..."
          style="width: 300px"
          @search="onSearch"
        />
        <a-radio-group v-model="activityType" buttonStyle="solid">
          <a-radio-button value="all">全部</a-radio-button>
          <a-radio-button value="campus">校内活动</a-radio-button>
          <a-radio-button value="outside">校外活动</a-radio-button>
        </a-radio-group>
      </div>

      <a-row :gutter="16">
        <a-col :span="8" v-for="(activity, index) in filteredActivities" :key="index">
          <a-card hoverable class="activity-card" @click="showActivityDetail(activity)">
            <!--            todo: 现在问题是 当 src 是电脑本地的图片时如何正确渲染，比如 C:\volunteer\upFiles\temp\Manus_1741761060430.png-->
            <img
              slot="cover"
              :alt="activity.title"
              :src="activity.pic"
              class="card-img"
            />
            <a-tag :color="activity.type === 'campus' ? 'green' : 'orange'">
              {{ activity.type === 'campus' ? '校内活动' : '校外活动' }}
            </a-tag>
            <a-card-meta :title="activity.title">
              <template slot="description">
                <p>{{ activity.description }}</p>
                <div class="activity-info">
                  <div>
                    <a-icon type="calendar" />
                    {{ activity.start_time }}
                  </div>
                  <div>
                    <a-icon type="team" />
                    已报名: {{ activity.currentParticipants }}/{{ activity.maxParticipants }}
                  </div>
                </div>
                <div class="activity-footer">
                  <span class="points">
                    <a-icon type="star" /> 积分: {{ activity.points }}
                  </span>
                  <a-button
                    type="primary"
                    size="small"
                    @click.stop="enrollActivity(activity)"
                    :disabled="activity.isEnrolled"
                  >
                    <a-icon :type="activity.isEnrolled ? 'check' : 'user-add'" />
                    {{ activity.isEnrolled ? '已报名' : '立即报名' }}
                  </a-button>
                </div>
              </template>
            </a-card-meta>
          </a-card>
        </a-col>
      </a-row>

      <!--      <div class="pagination">-->
      <!--        <a-pagination-->
      <!--          :current="current"-->
      <!--          :total="total"-->
      <!--          :pageSize="pageSize"-->
      <!--          @change="onChange"-->
      <!--        />-->
      <!--      </div>-->
    </a-card>

    <!-- 活动详情弹窗 -->
    <a-modal
      v-model="detailModalVisible"
      :title="currentActivity.title"
      width="800px"
      :footer="null"
      @cancel="handleDetailModalClose"
    >
      <div class="activity-detail">
        <div class="detail-header">
          <img :src="currentActivity.pic" :alt="currentActivity.title" class="detail-image" />
        </div>
        <div class="detail-content">
          <div class="detail-tags">
            <a-tag :color="currentActivity.type === 'campus' ? 'green' : 'orange'">
              {{ currentActivity.type === 'campus' ? '校内活动' : '校外活动' }}
            </a-tag>
            <a-tag color="blue">
              <a-icon type="star" />
              {{ currentActivity.points }} 积分
            </a-tag>
          </div>

          <div class="detail-info">
            <h3>活动详情</h3>
            <p>{{ currentActivity.description }}</p>

            <h3>活动信息</h3>
            <p>
              <a-icon type="calendar" />
              开始时间：{{ currentActivity.start_time }}
            </p>
            <p>
              <a-icon type="environment" />
              活动地点：{{ currentActivity.location }}
            </p>
            <p>
              <a-icon type="clock-circle" />
              活动时间：{{ currentActivity.time }}
            </p>
            <p>
              <a-icon type="team" />
              报名人数：{{ currentActivity.currentParticipants }}/{{ currentActivity.maxParticipants }}
            </p>

            <div class="detail-actions">
              <a-button
                type="primary"
                @click="enrollActivity(currentActivity)"
                :disabled="currentActivity.isEnrolled"
              >
                <a-icon :type="currentActivity.isEnrolled ? 'check' : 'user-add'" />
                {{ currentActivity.isEnrolled ? '已报名' : '立即报名' }}
              </a-button>
            </div>
          </div>
        </div>
      </div>
    </a-modal>
  </div>
</template>

<script>
import { JeecgListMixin } from '@/mixins/JeecgListMixin'
import { getAction, postAction } from '@api/manage'

export default {
  name: 'Activities',
  mixins: [JeecgListMixin],
  data() {
    return {
      activityType: 'all',
      searchValue: '',
      current: 1,
      pageSize: 6,
      total: 12,
      detailModalVisible: false,
      currentActivity: {},
      activities: [],
      url: {
        list: '/activity/activity/list',
        delete: '/activity/activity/delete',
        deleteBatch: '/activity/activity/deleteBatch',
        exportXlsUrl: '/activity/activity/exportXls',
        importExcelUrl: 'activity/activity/importExcel',
        join: '/activity/activity/join',
        getEnrollmentStatus: '/activity/activityParticipant/getEnrollmentStatus'
      }
    }
  },
  computed: {
    filteredActivities() {
      let result = this.dataSource
      if (this.activityType !== 'all') {
        result = result.filter(activity => activity.type === this.activityType)
      }

      if (this.searchValue) {
        const searchLower = this.searchValue.toLowerCase()
        result = result.filter(activity =>
          activity.title.toLowerCase().includes(searchLower) ||
          activity.description.toLowerCase().includes(searchLower)
        )
      }

      return result
    }
  },
  methods: {
    onSearch(value) {
      this.searchValue = value
    },
    loadData(arg) {
      if (!this.url.list) {
        this.$message.error('请设置url.list属性!')
        return
      }
      //加载数据 若传入参数1则加载第一页的内容
      if (arg === 1) {
        this.ipagination.current = 1
      }
      var params = this.searchValue//查询条件
      this.loading = true
      getAction(this.url.list, params).then((res) => {
        if (res.success) {
          //update-begin---author:zhangyafei    Date:20201118  for：适配不分页的数据列表------------
          this.dataSource = res.result.records || res.result
          if (res.result.total) {
            this.ipagination.total = res.result.total
          } else {
            this.ipagination.total = 0
          }
          // 获取每个活动的报名状态
          this.checkEnrollmentStatus()
          //update-end---author:zhangyafei    Date:20201118  for：适配不分页的数据列表------------
        } else {
          this.$message.warning(res.message)
        }
      }).finally(() => {
        this.loading = false
      })
    },
    onChange(page) {
      this.current = page
    },
    async enrollActivity(activity) {
      try {
        let param = new FormData();
        param.append('activityId', activity.id);
        const res = await postAction(this.url.join, param)
        if (res.success) {
          this.$message.success(`您已成功报名"${activity.title}"`)
          activity.isEnrolled = true

          // 发送系统通知
          this.sendNotification({
            type: 'activity_enroll',
            title: '活动报名成功',
            content: `您已成功申请参加"${activity.title}"活动，请等待审核`,
            activityId: activity.id,
            status: 'success'
          })
        } else {
          this.$message.error(res.message || '报名失败')
          // 发送失败通知
          this.sendNotification({
            type: 'activity_enroll',
            title: '活动报名失败',
            content: `报名参加"${activity.title}"活动失败：${res.message || '未知错误'}`,
            activityId: activity.id,
            status: 'error'
          })
        }
      } catch (error) {
        console.error('活动报名失败:', error)
        this.$message.error('报名失败，请稍后重试')
      }
    },
    // 检查活动报名状态
    checkEnrollmentStatus() {
      if (!this.dataSource || this.dataSource.length === 0) return

      const activityIds = this.dataSource.map(activity => activity.id)
      getAction(this.url.getEnrollmentStatus, { activityIds: activityIds.join(',') })
        .then(res => {
          if (res.success) {
            const enrollmentStatus = res.result || {}
            this.dataSource = this.dataSource.map(activity => ({
              ...activity,
              isEnrolled: enrollmentStatus[activity.id] === 1 // status === 1 表示已报名
            }))
          }
        })
    },
    // 显示活动详情
    showActivityDetail(activity) {
      this.currentActivity = activity
      this.detailModalVisible = true
    },

    // 关闭详情弹窗
    handleDetailModalClose() {
      this.detailModalVisible = false
    },

    // 发送系统通知
    sendNotification(notification) {
      postAction('/sys/annountCement/send', {
        title: notification.title,
        msgContent: notification.content,
        msgCategory: 'activity', // 消息类别：活动相关
        msgType: notification.type, // 消息类型：活动报名
        priority: 'M', // 优先级：中
        msgAbstract: notification.content,
        sendStatus: '1', // 发送状态：已发送
        sendTime: new Date(),
        activityId: notification.activityId,
        status: notification.status,
        userId: this.$store.getters.userInfo.id // 添加用户ID
      }).then(res => {
        if (res.success) {
          console.log('通知发送成功')
        }
      })
    }
  }
}
</script>

<style scoped>
.content-section {
  margin-bottom: 24px;
}

.filter-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 24px;
}

.activity-card {
  margin-bottom: 16px;
  height: 100%;
}

.card-img {
  height: 180px;
  object-fit: cover;
}

.activity-info {
  display: flex;
  justify-content: space-between;
  margin: 12px 0;
  color: rgba(0, 0, 0, 0.45);
}

.activity-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 12px;
}

.points {
  color: #4e73df;
  font-weight: bold;
}

.pagination {
  text-align: center;
  margin-top: 24px;
}

.activity-detail {
  padding: 20px;
}

.detail-header {
  margin-bottom: 24px;
}

.detail-image {
  width: 100%;
  max-height: 400px;
  object-fit: cover;
  border-radius: 8px;
}

.detail-content {
  padding: 0 16px;
}

.detail-tags {
  margin-bottom: 16px;
}

.detail-info {
  color: #333;
}

.detail-info h3 {
  margin: 16px 0;
  color: #1890ff;
  font-size: 18px;
}

.detail-info p {
  margin: 8px 0;
  line-height: 1.6;
}

.detail-info .anticon {
  margin-right: 8px;
}

.detail-actions {
  margin-top: 24px;
  text-align: center;
}

.activity-card {
  cursor: pointer;
  transition: all 0.3s;
}

.activity-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}
</style>