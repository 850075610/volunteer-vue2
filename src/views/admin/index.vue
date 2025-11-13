<template>
  <div class="admin-container">
    <a-tabs default-active-key="1">
      <a-tab-pane key="1" tab="志愿者审核">
        <a-table :columns="volunteerColumns" :data-source="volunteers" :loading="loading">
          <template slot="action" slot-scope="text, record">
            <a-space>
              <a-button type="primary" size="small" @click="handleReview(record, 1)">通过</a-button>
              <a-button type="danger" size="small" @click="handleReview(record, 2)">拒绝</a-button>
            </a-space>
          </template>
        </a-table>
      </a-tab-pane>

      <a-tab-pane key="2" tab="活动审核">
        <a-table :columns="activityColumns" :data-source="activities" :loading="loading">
          <template slot="action" slot-scope="text, record">
            <a-space>
              <a-button type="primary" size="small" @click="handleActivityReview(record, 1)">通过</a-button>
              <a-button type="danger" size="small" @click="handleActivityReview(record, 2)">拒绝</a-button>
            </a-space>
          </template>
        </a-table>
      </a-tab-pane>

      <a-tab-pane key="3" tab="社团管理">
        <a-table :columns="orgColumns" :data-source="organizations" :loading="loading">
          <template slot="action" slot-scope="text, record">
            <a-space>
              <a-button type="primary" size="small" @click="handleOrgManage(record, 1)">启用</a-button>
              <a-button type="danger" size="small" @click="handleOrgManage(record, 0)">禁用</a-button>
            </a-space>
          </template>
        </a-table>
      </a-tab-pane>

      <a-tab-pane key="4" tab="积分规则">
        <a-form-model :model="pointsRule" :label-col="{ span: 4 }" :wrapper-col="{ span: 14 }">
          <a-form-model-item label="签到积分">
            <a-input-number v-model="pointsRule.checkIn" :min="0" />
          </a-form-model-item>
          <a-form-model-item label="活动完成积分">
            <a-input-number v-model="pointsRule.completion" :min="0" />
          </a-form-model-item>
          <a-form-model-item label="额外奖励积分">
            <a-input-number v-model="pointsRule.bonus" :min="0" />
          </a-form-model-item>
          <a-form-model-item :wrapper-col="{ span: 14, offset: 4 }">
            <a-button type="primary" @click="savePointsRule">保存规则</a-button>
          </a-form-model-item>
        </a-form-model>
      </a-tab-pane>
    </a-tabs>
  </div>
</template>

<script>
export default {
  name: 'AdminPanel',
  data() {
    return {
      loading: false,
      volunteers: [],
      activities: [],
      organizations: [],
      pointsRule: {
        checkIn: 5,
        completion: 10,
        bonus: 3
      },
      volunteerColumns: [
        { title: '姓名', dataIndex: 'name' },
        { title: '学号', dataIndex: 'studentId' },
        { title: '联系方式', dataIndex: 'phone' },
        { title: '申请时间', dataIndex: 'applyTime' },
        { title: '操作', scopedSlots: { customRender: 'action' } }
      ],
      activityColumns: [
        { title: '活动名称', dataIndex: 'name' },
        { title: '发起社团', dataIndex: 'organization' },
        { title: '活动时间', dataIndex: 'time' },
        { title: '活动地点', dataIndex: 'location' },
        { title: '操作', scopedSlots: { customRender: 'action' } }
      ],
      orgColumns: [
        { title: '社团名称', dataIndex: 'name' },
        { title: '负责人', dataIndex: 'leader' },
        { title: '成立时间', dataIndex: 'createTime' },
        { title: '状态', dataIndex: 'status' },
        { title: '操作', scopedSlots: { customRender: 'action' } }
      ]
    }
  },
  methods: {
    handleReview(record, status) {
      // 处理志愿者审核
      this.$message.success(`已${status === 1 ? '通过' : '拒绝'}志愿者 ${record.name} 的申请`)
    },
    handleActivityReview(record, status) {
      // 处理活动审核
      this.$message.success(`已${status === 1 ? '通过' : '拒绝'}活动 ${record.name}`)
    },
    handleOrgManage(record, status) {
      // 处理社团管理
      this.$message.success(`已${status === 1 ? '启用' : '禁用'}社团 ${record.name}`)
    },
    savePointsRule() {
      // 保存积分规则
      this.$message.success('积分规则保存成功')
    }
  },
  mounted() {
    // 模拟加载数据
    this.loading = true
    setTimeout(() => {
      this.volunteers = [
        { name: '张三', studentId: '2021001', phone: '13800138000', applyTime: '2023-12-01' }
      ]
      this.activities = [
        { name: '校园清洁日', organization: '环保协会', time: '2025-3-15', location: '校园广场' }
      ]
      this.organizations = [
        { name: '环保协会', leader: '李四', createTime: '2023-01-01', status: '正常' }
      ]
      this.loading = false
    }, 1000)
  }
}
</script>

<style lang="less" scoped>
.admin-container {
  padding: 24px;
  background: #fff;
  min-height: 100%;

  .ant-tabs-bar {
    margin-bottom: 24px;
  }
}
</style>
