<template>
  <div class="volunteer-home">
    <!--    <a-row :gutter="24">-->
    <!--      &lt;!&ndash; 数据统计卡片 &ndash;&gt;-->
    <!--      <a-col :sm="24" :md="8">-->
    <!--        <a-card class="stat-card">-->
    <!--          <a-statistic title="累计志愿时长" :value="totalHours" suffix="小时">-->
    <!--            <template #prefix>-->
    <!--              <a-icon type="clock-circle"/>-->
    <!--            </template>-->
    <!--          </a-statistic>-->
    <!--        </a-card>-->
    <!--      </a-col>-->
    <!--      <a-col :sm="24" :md="8">-->
    <!--        <a-card class="stat-card">-->
    <!--          <a-statistic title="参与活动次数" :value="activityCount">-->
    <!--            <template #prefix>-->
    <!--              <a-icon type="team"/>-->
    <!--            </template>-->
    <!--          </a-statistic>-->
    <!--        </a-card>-->
    <!--      </a-col>-->
    <!--      <a-col :sm="24" :md="8">-->
    <!--        <a-card class="stat-card">-->
    <!--          <a-statistic title="志愿者总数" :value="volunteerCount">-->
    <!--            <template #prefix>-->
    <!--              <a-icon type="user"/>-->
    <!--            </template>-->
    <!--          </a-statistic>-->
    <!--        </a-card>-->
    <!--      </a-col>-->

    <!--      &lt;!&ndash; 近期活动 &ndash;&gt;-->
    <!--      <a-col :span="24" style="margin-top: 24px">-->
    <!--        <a-card title="近期活动" :bordered="false">-->
    <!--          <a-list :dataSource="recentActivities" :loading="loading">-->
    <!--            <a-list-item slot="renderItem" slot-scope="item">-->
    <!--              <a-list-item-meta>-->
    <!--                <a slot="title" @click="viewActivity(item)">{{ item.title }}</a>-->
    <!--                <a-avatar slot="avatar" :src="item.avatar"/>-->
    <!--                <div slot="description">-->
    <!--                  <a-icon type="calendar"/>-->
    <!--                  {{ item.startTime }}-->
    <!--                  <a-divider type="vertical"/>-->
    <!--                  <a-icon type="environment"/>-->
    <!--                  {{ item.location }}-->
    <!--                  <a-divider type="vertical"/>-->
    <!--                  <a-icon type="team"/>-->
    <!--                  {{ item.currentParticipants }}/{{ item.maxParticipants }}-->
    <!--                </div>-->
    <!--              </a-list-item-meta>-->
    <!--              <div class="list-content">-->
    <!--                <div class="list-content-item">-->
    <!--                  <a-tag :color="getStatusColor(item.status)">{{ item.status_dictText }}</a-tag>-->
    <!--                </div>-->
    <!--                <div class="list-content-item">-->
    <!--                  &lt;!&ndash;    状态：0-待审核，1-已通过，2-已拒绝，3-已结束，4-报名中，5-进行中    &ndash;&gt;-->
    <!--                  <a-button type="primary" size="small" @click="joinActivity(item)"-->
    <!--                            :disabled="item.status !== 4">-->
    <!--                    立即报名-->
    <!--                  </a-button>-->
    <!--                </div>-->
    <!--              </div>-->
    <!--            </a-list-item>-->
    <!--          </a-list>-->
    <!--        </a-card>-->
    <!--      </a-col>-->

    <!--      &lt;!&ndash; 志愿者风采 &ndash;&gt;-->
    <!--      <a-col :span="24" style="margin-top: 24px">-->
    <!--        <a-card title="志愿者风采" :bordered="false">-->
    <!--          <a-row :gutter="24">-->
    <!--            <a-col :span="8" v-for="volunteer in topVolunteers" :key="volunteer.id">-->
    <!--              <a-card :bordered="false">-->
    <!--                <a-card-meta>-->
    <!--                  <template slot="avatar">-->
    <!--                    <a-avatar :src="volunteer.avatar" size="large"/>-->
    <!--                  </template>-->
    <!--                  <template slot="title">{{ volunteer.name }}</template>-->
    <!--                  <template slot="description">-->
    <!--                    <p>志愿时长：{{ volunteer.hours }}小时</p>-->
    <!--                    <p>活动次数：{{ volunteer.activityCount }}次</p>-->
    <!--                  </template>-->
    <!--                </a-card-meta>-->
    <!--              </a-card>-->
    <!--            </a-col>-->
    <!--          </a-row>-->
    <!--        </a-card>-->
    <!--      </a-col>-->
    <!--    </a-row>-->
    <!--      如果是志愿者则显示进入志愿者门户；如果是管理员则隐藏      -->

    <div class="volunteer-portal-btn" v-if="isVolunteer">
      <a-button type="primary" size="large" icon="login" @click="enterVolunteerPortal">
        进入志愿者门户
      </a-button>
    </div>

    <club-activity-list/>
  </div>

</template>

<script>
import {getAction} from '@/api/manage'
import ClubActivityList from "@views/club/ClubActivityList.vue";
import {USER_INFO} from '@/store/mutation-types'

export default {
  name: 'VolunteerHome',
  components: {ClubActivityList},
  data() {
    return {
      loading: false,
      totalHours: 0,
      activityCount: 0,
      volunteerCount: 0,
      recentActivities: [],
      topVolunteers: [],
      isVolunteer: false
    }
  },
  created() {
    // 获取当前用户信息
    this.getUserRoles()
  },
  methods: {
    // 获取用户角色信息
    getUserRoles() {
      // 从localStorage获取用户信息，但这种方式暂时为 null
      const userInfo = JSON.parse(localStorage.getItem(USER_INFO))
      // 获取当前用户角色信息
      getAction('/sys/user/queryUserRoles').then(res => {
        console.log("正在获取角色信息 res: ", res)
        if (res.success && res.result) {
          // 检查是否有志愿者角色
          const roles = res.result
          for (const role of roles) {
            // 志愿者角色码是 test
            if (role.roleCode === 'test') {
              this.isVolunteer = true
              break
            }
          }
        }
      })

    },

    loadData() {
      this.loading = true
      // 获取统计数据
      getAction('/volunteer/volunteer/statistics').then(res => {
        if (res.success) {
          this.totalHours = res.result.totalHours
          this.activityCount = res.result.activityCount
          this.volunteerCount = res.result.volunteerCount
        }
      })

      // 获取近期活动
      getAction('/volunteer/volunteer/activities/recent').then(res => {
        if (res.success) {
          this.recentActivities = res.result.records
        }
        this.loading = false
      })

      // 获取优秀志愿者
      getAction('/volunteer/volunteer/top').then(res => {
        if (res.success) {
          this.topVolunteers = res.result
        }
      })
    },

    // 状态：0-待审核，1-已通过，2-已拒绝，3-已结束，4-报名中，5-进行中
    getStatusColor(status) {
      console.log("status in getStatusColor: ", status)
      const statusMap = {
        4: 'green',
        5: 'blue',
        3: 'gray'
      }
      return statusMap[status] || 'blue'
    },

    viewActivity(item) {
      this.$router.push(`/volunteer/activity/${item.id}`)
    },

    joinActivity(item) {
      console.log("item in joinActivity: ", item)
      this.$confirm({
        title: '确认报名',
        content: `是否确认报名参加"${item.title}"活动？`,
        onOk: () => {
          getAction(`/volunteer/activity/join/${item.id}`).then(res => {
            if (res.success) {
              this.$message.success('报名成功！')
              this.loadData()
            }
          })
        }
      })
    },

    // 进入志愿者门户
    enterVolunteerPortal() {
      // 此处必须严格一致
      this.$router.push('/volunteer/portal')
    }
  },
  mounted() {
    this.loadData()
  }
}
</script>

<style lang="less" scoped>
.volunteer-home {
  .stat-card {
    margin-bottom: 24px;
  }

  .list-content {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 200px;

    .list-content-item {
      color: rgba(0, 0, 0, 0.45);
      display: inline-block;
      vertical-align: middle;
      font-size: 14px;
      margin-left: 40px;

      &:first-child {
        margin-left: 0;
      }
    }
  }

  .volunteer-portal-btn {
    text-align: center;
    margin: 24px 0;

    .ant-btn {
      min-width: 200px;
      height: 48px;
      font-size: 16px;
    }
  }
}
</style>