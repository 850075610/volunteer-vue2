<template>
  <div class="dashboard">
    <div class="welcome-section">
      <h1>欢迎使用校园志愿者管理系统</h1>
      <p>{{ greeting }}</p>
    </div>

    <a-row :gutter="24" class="module-cards">
      <!-- 管理员模块 -->
      <a-col :span="8" v-if="isAdmin">
        <a-card hoverable class="module-card">
          <template slot="cover">
            <img alt="管理员" src="@/assets/admin.jpg" />
          </template>
          <a-card-meta title="系统管理">
            <template slot="description">
              <ul class="feature-list">
                <li><a-icon type="check-circle" /> 志愿者信息审核</li>
                <li><a-icon type="bar-chart" /> 活动数据统计</li>
                <li><a-icon type="team" /> 社团管理</li>
                <li><a-icon type="setting" /> 系统设置</li>
              </ul>
              <a-button type="primary" @click="goToModule('admin')" block>
                进入管理
              </a-button>
            </template>
          </a-card-meta>
        </a-card>
      </a-col>

      <!-- 社团/协会模块 -->
      <a-col :span="8" v-if="isOrganization">
        <a-card hoverable class="module-card">
          <template slot="cover">
            <img alt="社团" src="@/assets/organization.jpg" />
          </template>
          <a-card-meta title="社团管理">
            <template slot="description">
              <ul class="feature-list">
                <li><a-icon type="calendar" /> 活动发布</li>
                <li><a-icon type="solution" /> 成员管理</li>
                <li><a-icon type="clock-circle" /> 签到管理</li>
                <li><a-icon type="notification" /> 通知发送</li>
              </ul>
              <a-button type="primary" @click="goToModule('organization')" block>
                进入社团</a-button>
            </template>
          </a-card-meta>
        </a-card>
      </a-col>

      <!-- 志愿者模块 -->
      <a-col :span="8">
        <a-card hoverable class="module-card">
          <template slot="cover">
            <img alt="志愿者" src="@/assets/volunteer.jpg" />
          </template>
          <a-card-meta title="志愿服务">
            <template slot="description">
              <ul class="feature-list">
                <li><a-icon type="heart" /> 活动报名</li>
                <li><a-icon type="trophy" /> 积分查看</li>
                <li><a-icon type="message" /> 论坛交流</li>
                <li><a-icon type="user" /> 个人中心</li>
              </ul>
              <a-button type="primary" @click="goToModule('volunteer')" block>
                开始服务</a-button>
            </template>
          </a-card-meta>
        </a-card>
      </a-col>
    </a-row>

    <a-row :gutter="24" class="statistics-section">
      <a-col :span="6">
        <a-statistic title="总志愿时长" :value="93" suffix="小时">
          <template slot="prefix">
            <a-icon type="clock-circle" />
          </template>
        </a-statistic>
      </a-col>
      <a-col :span="6">
        <a-statistic title="活动参与" :value="12" suffix="次">
          <template slot="prefix">
            <a-icon type="calendar" />
          </template>
        </a-statistic>
      </a-col>
      <a-col :span="6">
        <a-statistic title="获得积分" :value="280" suffix="分">
          <template slot="prefix">
            <a-icon type="trophy" />
          </template>
        </a-statistic>
      </a-col>
      <a-col :span="6">
        <a-statistic title="排名" :value="15" suffix="名">
          <template slot="prefix">
            <a-icon type="rise" />
          </template>
        </a-statistic>
      </a-col>
    </a-row>
  </div>
</template>

<script>
export default {
  name: 'Dashboard',
  data() {
    return {
      greeting: this.getGreeting(),
      isAdmin: true, // 根据实际登录用户角色设置
      isOrganization: true // 根据实际登录用户角色设置
    }
  },
  methods: {
    getGreeting() {
      const hour = new Date().getHours()
      if (hour < 12) return '早上好！开启美好的一天。'
      if (hour < 18) return '下午好！继续努力。'
      return '晚上好！辛苦了。'
    },
    goToModule(module) {
      this.$router.push(`/${module}`)
    }
  }
}
</script>

<style lang="less" scoped>
.dashboard {
  padding: 24px;

  .welcome-section {
    text-align: center;
    margin-bottom: 48px;

    h1 {
      font-size: 28px;
      color: #1890ff;
      margin-bottom: 16px;
    }

    p {
      font-size: 16px;
      color: #666;
    }
  }

  .module-cards {
    margin-bottom: 48px;

    .module-card {
      margin-bottom: 24px;
      transition: all 0.3s;

      &:hover {
        transform: translateY(-5px);
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      }

      img {
        height: 180px;
        object-fit: cover;
      }

      .feature-list {
        list-style: none;
        padding: 0;
        margin: 16px 0;

        li {
          margin-bottom: 8px;
          color: #666;

          .anticon {
            color: #1890ff;
            margin-right: 8px;
          }
        }
      }
    }
  }

  .statistics-section {
    background: #fafafa;
    padding: 24px;
    border-radius: 4px;

    .ant-statistic {
      text-align: center;

      .ant-statistic-title {
        color: #666;
      }

      .anticon {
        color: #1890ff;
        margin-right: 8px;
      }
    }
  }
}
</style>
