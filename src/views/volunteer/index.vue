<template>
  <div class="volunteer-container">
    <a-tabs default-active-key="1">
      <!-- 活动浏览与报名 -->
      <a-tab-pane key="1" tab="活动广场">
        <div class="activity-filters">
          <a-row :gutter="16">
            <a-col :span="6">
              <a-input-search
                v-model="searchKey"
                placeholder="搜索活动"
                @search="handleSearch"
              />
            </a-col>
            <a-col :span="6">
              <a-select
                v-model="filterType"
                placeholder="活动类型"
                style="width: 100%"
              >
                <a-select-option value="">全部类型</a-select-option>
                <a-select-option value="环保">环保活动</a-select-option>
                <a-select-option value="教育">教育支持</a-select-option>
                <a-select-option value="社区">社区服务</a-select-option>
              </a-select>
            </a-col>
          </a-row>
        </div>

        <div class="activity-list">
          <a-row :gutter="16">
            <a-col :span="8" v-for="activity in activities" :key="activity.id">
              <a-card class="activity-card" hoverable>
                <img
                  slot="cover"
                  :alt="activity.name"
                  :src="activity.image"
                />
                <a-card-meta :title="activity.name">
                  <template slot="description">
                    <p>
                      <a-icon type="calendar"/>
                      {{ activity.time }}
                    </p>
                    <p>
                      <a-icon type="environment"/>
                      {{ activity.location }}
                    </p>
                    <p>
                      <a-icon type="team"/>
                      已报名: {{ activity.participants }}/{{ activity.maxParticipants }}
                    </p>
                  </template>
                </a-card-meta>
                <template slot="actions">
                  <a-button type="primary" @click="handleSignUp(activity)" :disabled="activity.isFull">
                    {{ activity.isFull ? '已满' : '报名' }}
                  </a-button>
                </template>
              </a-card>
            </a-col>
          </a-row>
        </div>
      </a-tab-pane>

      <!-- 我的活动 -->
      <a-tab-pane key="2" tab="我的活动">
        <a-tabs default-active-key="upcoming">
          <a-tab-pane key="upcoming" tab="即将开始">
            <a-list
              :data-source="myUpcomingActivities"
              :loading="loading"
            >
              <a-list-item slot="renderItem" slot-scope="item">
                <a-card style="width: 100%">
                  <a-row>
                    <a-col :span="16">
                      <h3>{{ item.name }}</h3>
                      <p>
                        <a-icon type="calendar"/>
                        {{ item.time }}
                      </p>
                      <p>
                        <a-icon type="environment"/>
                        {{ item.location }}
                      </p>
                    </a-col>
                    <a-col :span="8" style="text-align: right">
                      <a-button type="primary" @click="handleCheckIn(item)" v-if="item.canCheckIn">
                        签到
                      </a-button>
                      <a-tag v-else color="orange">待开始</a-tag>
                    </a-col>
                  </a-row>
                </a-card>
              </a-list-item>
            </a-list>
          </a-tab-pane>

          <a-tab-pane key="completed" tab="已完成">
            <a-list
              :data-source="myCompletedActivities"
              :loading="loading"
            >
              <a-list-item slot="renderItem" slot-scope="item">
                <a-card style="width: 100%">
                  <a-row>
                    <a-col :span="16">
                      <h3>{{ item.name }}</h3>
                      <p>
                        <a-icon type="calendar"/>
                        {{ item.time }}
                      </p>
                      <p>
                        <a-icon type="clock-circle"/>
                        服务时长：{{ item.duration }}小时
                      </p>
                    </a-col>
                    <a-col :span="8" style="text-align: right">
                      <a-tag color="green">已完成</a-tag>
                      <p>获得积分：{{ item.points }}</p>
                    </a-col>
                  </a-row>
                </a-card>
              </a-list-item>
            </a-list>
          </a-tab-pane>
        </a-tabs>
      </a-tab-pane>

      <!-- 个人中心 -->
      <a-tab-pane key="3" tab="个人中心">
        <a-row :gutter="24">
          <a-col :span="8">
            <a-card>
              <div class="user-info">
                <a-avatar :size="64" icon="user"/>
                <h2>{{ userInfo.name }}</h2>
                <p>{{ userInfo.studentId }}</p>
                <div class="statistics">
                  <div class="stat-item">
                    <p class="number">{{ userInfo.totalHours }}</p>
                    <p class="label">服务时长/小时</p>
                  </div>
                  <div class="stat-item">
                    <p class="number">{{ userInfo.totalPoints }}</p>
                    <p class="label">累计积分</p>
                  </div>
                  <div class="stat-item">
                    <p class="number">{{ userInfo.activityCount }}</p>
                    <p class="label">参与活动</p>
                  </div>
                </div>
              </div>
            </a-card>
          </a-col>

          <a-col :span="16">
            <a-card title="我的社团">
              <a-list
                :data-source="myOrganizations"
                :loading="loading"
              >
                <a-list-item slot="renderItem" slot-scope="item">
                  <a-list-item-meta
                    :title="item.name"
                    :description="item.description"
                  >
                    <a-avatar slot="avatar" :src="item.logo"/>
                  </a-list-item-meta>
                  <div>
                    <a-tag :color="item.status === '正常' ? 'green' : 'orange'">
                      {{ item.status }}
                    </a-tag>
                  </div>
                </a-list-item>
              </a-list>

              <a-button type="dashed" block @click="showJoinOrgModal">
                <a-icon type="plus"/>
                加入新社团
              </a-button>
            </a-card>
          </a-col>
        </a-row>
      </a-tab-pane>
    </a-tabs>

    <!-- 加入社团模态框 -->
    <a-modal
      v-model="joinOrgModal.visible"
      title="加入社团"
      @ok="handleJoinOrg"
    >
      <a-form-model :model="joinOrgForm">
        <a-form-model-item label="选择社团">
          <a-select v-model="joinOrgForm.orgId">
            <a-select-option v-for="org in availableOrgs" :key="org.id" :value="org.id">
              {{ org.name }}
            </a-select-option>
          </a-select>
        </a-form-model-item>
        <a-form-model-item label="申请理由">
          <a-textarea v-model="joinOrgForm.reason" :rows="4"/>
        </a-form-model-item>
      </a-form-model>
    </a-modal>
  </div>
</template>

<script>
export default {
  name: 'VolunteerPanel',
  data() {
    return {
      loading: false,
      searchKey: '',
      filterType: '',
      activities: [],
      myUpcomingActivities: [],
      myCompletedActivities: [],
      myOrganizations: [],
      availableOrgs: [],
      userInfo: {
        name: '张三',
        studentId: '2021001',
        totalHours: 48,
        totalPoints: 280,
        activityCount: 12
      },
      joinOrgModal: {
        visible: false
      },
      joinOrgForm: {
        orgId: undefined,
        reason: ''
      }
    }
  },
  methods: {
    handleSearch(value) {
      // 实现搜索功能
      this.$message.info(`搜索关键词: ${value}`)
    },
    handleSignUp(activity) {
      this.$message.success(`已成功报名活动：${activity.name}`)
    },
    handleCheckIn(activity) {
      this.$message.success(`签到成功：${activity.name}`)
    },
    showJoinOrgModal() {
      this.joinOrgModal.visible = true
    },
    handleJoinOrg() {
      this.$message.success('申请已提交，请等待审核')
      // 提交后加入社团的申请应该给社团管理员一个入口可以进行审批，审批结果有通过和不通过
      // joinOrgForm + 当前登录用户的 id ,name 作为表单参数向后端发送请求

      this.joinOrgModal.visible = false
    }
  },
  mounted() {
    // 模拟加载数据
    this.loading = true
    setTimeout(() => {
      this.activities = [
        {
          id: 1,
          name: '校园清洁日',
          time: '2025-3-15 14:00',
          location: '校园广场',
          participants: 8,
          maxParticipants: 20,
          image: require('@/assets/activity1.jpg'),
          isFull: false
        }
      ]

      this.myUpcomingActivities = [
        {
          name: '图书馆志愿服务',
          time: '2025-3-20 09:00',
          location: '图书馆',
          canCheckIn: false
        }
      ]

      this.myCompletedActivities = [
        {
          name: '校园环保行动',
          time: '2025-3-01',
          duration: 4,
          points: 20
        }
      ]

      this.myOrganizations = [
        {
          name: '环保协会',
          description: '致力于校园环境保护',
          logo: require('@/assets/org-logo.jpg'),
          status: '正常'
        }
      ]

      this.availableOrgs = [
        {id: 1, name: '红十字会'},
        {id: 2, name: '青年志愿者协会'}
      ]

      this.loading = false
    }, 1000)
  }
}
</script>

<style lang="less" scoped>
.volunteer-container {
  padding: 24px;
  background: #fff;
  min-height: 100%;

  .activity-filters {
    margin-bottom: 24px;
  }

  .activity-list {
    .activity-card {
      margin-bottom: 16px;

      img {
        height: 200px;
        object-fit: cover;
      }

      .ant-card-meta-description {
        p {
          margin-bottom: 8px;

          .anticon {
            margin-right: 8px;
          }
        }
      }
    }
  }

  .user-info {
    text-align: center;
    padding: 24px 0;

    h2 {
      margin: 16px 0 8px;
    }

    .statistics {
      display: flex;
      justify-content: space-around;
      margin-top: 24px;

      .stat-item {
        .number {
          font-size: 24px;
          color: #1890ff;
          margin-bottom: 4px;
        }

        .label {
          color: #666;
        }
      }
    }
  }
}
</style>
