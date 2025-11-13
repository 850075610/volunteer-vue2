<template>
  <div class="points-container">
    <!-- 积分规则管理 -->
    <a-card v-if="isAdmin" title="积分规则管理" class="points-card">
      <a-button slot="extra" type="primary" @click="showAddRuleModal">
        <a-icon type="plus" />添加规则
      </a-button>
      <a-table :columns="ruleColumns" :data-source="pointsRules" :loading="loading">
        <template slot="action" slot-scope="text, record">
          <a-space>
            <a-button type="primary" size="small" @click="editRule(record)">编辑</a-button>
            <a-button type="danger" size="small" @click="deleteRule(record)">删除</a-button>
          </a-space>
        </template>
      </a-table>
    </a-card>

    <!-- 积分排行榜 -->
    <a-card title="积分排行榜" class="points-card">
      <a-list :loading="loading">
        <a-list-item v-for="(item, index) in rankings" :key="index">
          <a-list-item-meta>
            <template slot="avatar">
              <div class="rank-number" :class="{ 'top-three': index < 3 }">
                {{ index + 1 }}
              </div>
            </template>
            <template slot="title">
              {{ item.name }}
            </template>
            <template slot="description">
              <div class="rank-info">
                <span>总积分：{{ item.totalPoints }}</span>
                <span>服务时长：{{ item.totalHours }}小时</span>
                <span>活动次数：{{ item.activityCount }}次</span>
              </div>
            </template>
          </a-list-item-meta>
          <div class="points-number">{{ item.totalPoints }}分</div>
        </a-list-item>
      </a-list>
    </a-card>

    <!-- 我的积分 -->
    <a-card title="我的积分记录" class="points-card">
      <div class="points-summary">
        <div class="summary-item">
          <p class="number">{{ userPoints.totalPoints }}</p>
          <p class="label">总积分</p>
        </div>
        <div class="summary-item">
          <p class="number">{{ userPoints.monthPoints }}</p>
          <p class="label">本月获得</p>
        </div>
        <div class="summary-item">
          <p class="number">{{ userPoints.ranking }}</p>
          <p class="label">当前排名</p>
        </div>
      </div>

      <a-timeline class="points-timeline">
        <a-timeline-item v-for="item in pointsHistory" :key="item.id">
          <div class="timeline-content">
            <p class="time">{{ item.createTime }}</p>
            <p class="event">{{ item.description }}</p>
            <p class="points" :class="{ 'points-add': item.points > 0 }">
              {{ item.points > 0 ? '+' : '' }}{{ item.points }}
            </p>
          </div>
        </a-timeline-item>
      </a-timeline>
    </a-card>

    <!-- 积分规则模态框 -->
    <a-modal
      v-model="ruleModal.visible"
      :title="ruleModal.isEdit ? '编辑规则' : '添加规则'"
      @ok="handleRuleSubmit"
    >
      <a-form-model :model="ruleForm" :label-col="{ span: 6 }" :wrapper-col="{ span: 14 }">
        <a-form-model-item label="规则类型">
          <a-select v-model="ruleForm.ruleType">
            <a-select-option value="activity">活动参与</a-select-option>
            <a-select-option value="checkin">签到打卡</a-select-option>
            <a-select-option value="forum">论坛互动</a-select-option>
          </a-select>
        </a-form-model-item>
        <a-form-model-item label="规则名称">
          <a-input v-model="ruleForm.ruleName" />
        </a-form-model-item>
        <a-form-model-item label="积分值">
          <a-input-number v-model="ruleForm.points" :min="0" />
        </a-form-model-item>
        <a-form-model-item label="规则说明">
          <a-textarea v-model="ruleForm.description" :rows="3" />
        </a-form-model-item>
      </a-form-model>
    </a-modal>
  </div>
</template>

<script>
import { getPointsRules, setPointsRule, getPointsHistory, getPointsRanking } from '@/api/points'

export default {
  name: 'PointsManagement',
  data() {
    return {
      loading: false,
      isAdmin: true, // 根据实际用户角色设置
      pointsRules: [],
      rankings: [],
      pointsHistory: [],
      userPoints: {
        totalPoints: 0,
        monthPoints: 0,
        ranking: 0
      },
      ruleColumns: [
        { title: '规则类型', dataIndex: 'ruleType' },
        { title: '规则名称', dataIndex: 'ruleName' },
        { title: '积分值', dataIndex: 'points' },
        { title: '说明', dataIndex: 'description' },
        { title: '操作', scopedSlots: { customRender: 'action' } }
      ],
      ruleModal: {
        visible: false,
        isEdit: false
      },
      ruleForm: {
        ruleType: '',
        ruleName: '',
        points: 0,
        description: ''
      }
    }
  },
  methods: {
    async loadPointsRules() {
      this.loading = true
      try {
        const res = await getPointsRules()
        if (res.code === 200) {
          this.pointsRules = res.data
        }
      } catch (error) {
        this.$message.error('加载积分规则失败')
      }
      this.loading = false
    },
    async loadRankings() {
      try {
        const res = await getPointsRanking()
        if (res.code === 200) {
          this.rankings = res.data
        }
      } catch (error) {
        this.$message.error('加载排行榜失败')
      }
    },
    async loadPointsHistory() {
      try {
        const res = await getPointsHistory(this.$store.state.user.id)
        if (res.code === 200) {
          this.pointsHistory = res.data
        }
      } catch (error) {
        this.$message.error('加载积分记录失败')
      }
    },
    showAddRuleModal() {
      this.ruleModal.isEdit = false
      this.ruleModal.visible = true
      this.ruleForm = {
        ruleType: '',
        ruleName: '',
        points: 0,
        description: ''
      }
    },
    editRule(rule) {
      this.ruleModal.isEdit = true
      this.ruleModal.visible = true
      this.ruleForm = { ...rule }
    },
    async handleRuleSubmit() {
      try {
        const res = await setPointsRule(this.ruleForm)
        if (res.code === 200) {
          this.$message.success(this.ruleModal.isEdit ? '规则更新成功' : '规则添加成功')
          this.ruleModal.visible = false
          this.loadPointsRules()
        }
      } catch (error) {
        this.$message.error('操作失败')
      }
    },
    deleteRule(rule) {
      this.$confirm({
        title: '确认删除',
        content: `确定要删除规则"${rule.ruleName}"吗？`,
        onOk: () => {
          // TODO: 实现删除规则的逻辑
          this.$message.success('删除成功')
          this.loadPointsRules()
        }
      })
    }
  },
  mounted() {
    this.loadPointsRules()
    this.loadRankings()
    this.loadPointsHistory()
  }
}
</script>

<style lang="less" scoped>
.points-container {
  padding: 24px;

  .points-card {
    margin-bottom: 24px;
  }

  .rank-number {
    width: 24px;
    height: 24px;
    line-height: 24px;
    text-align: center;
    border-radius: 50%;
    background: #f0f0f0;

    &.top-three {
      background: #1890ff;
      color: #fff;
    }
  }

  .rank-info {
    span {
      margin-right: 16px;
    }
  }

  .points-number {
    font-size: 20px;
    color: #1890ff;
    font-weight: bold;
  }

  .points-summary {
    display: flex;
    justify-content: space-around;
    margin-bottom: 24px;

    .summary-item {
      text-align: center;

      .number {
        font-size: 24px;
        color: #1890ff;
        margin-bottom: 8px;
      }

      .label {
        color: #666;
      }
    }
  }

  .points-timeline {
    .timeline-content {
      display: flex;
      justify-content: space-between;
      align-items: center;

      .time {
        color: #999;
        width: 150px;
      }

      .event {
        flex: 1;
        margin: 0 16px;
      }

      .points {
        width: 80px;
        text-align: right;
        color: #ff4d4f;

        &.points-add {
          color: #52c41a;
        }
      }
    }
  }
}
</style>
