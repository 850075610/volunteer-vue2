<template>
  <div class="logs-container">
    <a-card>
      <!-- 搜索区域 -->
      <div class="search-area">
        <a-form layout="inline">
          <a-form-item label="操作类型">
            <a-select v-model="searchForm.type" style="width: 150px" allowClear>
              <a-select-option value="LOGIN">登录</a-select-option>
              <a-select-option value="LOGOUT">登出</a-select-option>
              <a-select-option value="CREATE">新增</a-select-option>
              <a-select-option value="UPDATE">修改</a-select-option>
              <a-select-option value="DELETE">删除</a-select-option>
              <a-select-option value="EXPORT">导出</a-select-option>
            </a-select>
          </a-form-item>
          <a-form-item label="操作人">
            <a-input v-model="searchForm.operator" placeholder="请输入操作人" />
          </a-form-item>
          <a-form-item label="操作时间">
            <a-range-picker v-model="searchForm.timeRange" />
          </a-form-item>
          <a-form-item>
            <a-button type="primary" @click="handleSearch">
              <a-icon type="search" />查询
            </a-button>
            <a-button style="margin-left: 8px" @click="handleReset">
              <a-icon type="reload" />重置
            </a-button>
          </a-form-item>
        </a-form>
      </div>

      <!-- 日志列表 -->
      <a-table
        :columns="columns"
        :data-source="logs"
        :loading="loading"
        :pagination="pagination"
        @change="handleTableChange"
      >
        <template slot="type" slot-scope="text">
          <a-tag :color="getTypeColor(text)">{{ getTypeText(text) }}</a-tag>
        </template>
        <template slot="status" slot-scope="text">
          <a-badge :status="getStatusType(text)" :text="getStatusText(text)" />
        </template>
        <template slot="action" slot-scope="text, record">
          <a-button type="link" @click="showDetail(record)">详情</a-button>
        </template>
      </a-table>
    </a-card>

    <!-- 日志详情模态框 -->
    <a-modal
      v-model="detailModal.visible"
      title="日志详情"
      :footer="null"
      width="800px"
    >
      <a-descriptions bordered :column="2">
        <a-descriptions-item label="操作类型">
          <a-tag :color="getTypeColor(currentLog.type)">
            {{ getTypeText(currentLog.type) }}
          </a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="操作状态">
          <a-badge :status="getStatusType(currentLog.status)" :text="getStatusText(currentLog.status)" />
        </a-descriptions-item>
        <a-descriptions-item label="操作人">
          {{ currentLog.operator }}
        </a-descriptions-item>
        <a-descriptions-item label="操作时间">
          {{ currentLog.operateTime }}
        </a-descriptions-item>
        <a-descriptions-item label="IP地址">
          {{ currentLog.ip }}
        </a-descriptions-item>
        <a-descriptions-item label="操作模块">
          {{ currentLog.module }}
        </a-descriptions-item>
        <a-descriptions-item label="请求方法" :span="2">
          {{ currentLog.method }}
        </a-descriptions-item>
        <a-descriptions-item label="请求参数" :span="2">
          <pre class="log-params">{{ formatJson(currentLog.params) }}</pre>
        </a-descriptions-item>
        <a-descriptions-item label="错误信息" :span="2" v-if="currentLog.error">
          <div class="error-message">{{ currentLog.error }}</div>
        </a-descriptions-item>
      </a-descriptions>
    </a-modal>
  </div>
</template>

<script>
export default {
  name: 'SystemLogs',
  data() {
    return {
      loading: false,
      searchForm: {
        type: undefined,
        operator: '',
        timeRange: []
      },
      logs: [],
      columns: [
        { title: '操作类型', dataIndex: 'type', scopedSlots: { customRender: 'type' } },
        { title: '操作人', dataIndex: 'operator' },
        { title: '操作模块', dataIndex: 'module' },
        { title: 'IP地址', dataIndex: 'ip' },
        { title: '操作时间', dataIndex: 'operateTime' },
        { title: '状态', dataIndex: 'status', scopedSlots: { customRender: 'status' } },
        { title: '操作', scopedSlots: { customRender: 'action' } }
      ],
      pagination: {
        current: 1,
        pageSize: 10,
        total: 0
      },
      detailModal: {
        visible: false
      },
      currentLog: {}
    }
  },
  methods: {
    getTypeColor(type) {
      const colors = {
        LOGIN: 'blue',
        LOGOUT: 'purple',
        CREATE: 'green',
        UPDATE: 'orange',
        DELETE: 'red',
        EXPORT: 'cyan'
      }
      return colors[type] || 'default'
    },
    getTypeText(type) {
      const texts = {
        LOGIN: '登录',
        LOGOUT: '登出',
        CREATE: '新增',
        UPDATE: '修改',
        DELETE: '删除',
        EXPORT: '导出'
      }
      return texts[type] || type
    },
    getStatusType(status) {
      return status === 'SUCCESS' ? 'success' : 'error'
    },
    getStatusText(status) {
      return status === 'SUCCESS' ? '成功' : '失败'
    },
    formatJson(json) {
      try {
        return JSON.stringify(JSON.parse(json), null, 2)
      } catch (e) {
        return json
      }
    },
    handleSearch() {
      this.pagination.current = 1
      this.loadLogs()
    },
    handleReset() {
      this.searchForm = {
        type: undefined,
        operator: '',
        timeRange: []
      }
      this.handleSearch()
    },
    handleTableChange(pagination) {
      this.pagination = pagination
      this.loadLogs()
    },
    showDetail(log) {
      this.currentLog = log
      this.detailModal.visible = true
    },
    async loadLogs() {
      this.loading = true
      try {
        // TODO: 实现加载日志列表逻辑
        // const res = await getLogs({
        //   ...this.searchForm,
        //   page: this.pagination.current,
        //   size: this.pagination.pageSize
        // })
        // this.logs = res.data.records
        // this.pagination.total = res.data.total
      } catch (error) {
        this.$message.error('加载日志失败')
      }
      this.loading = false
    }
  },
  mounted() {
    this.loadLogs()
  }
}
</script>

<style lang="less" scoped>
.logs-container {
  padding: 24px;

  .search-area {
    margin-bottom: 24px;
  }

  .log-params {
    margin: 0;
    padding: 8px;
    background: #f5f5f5;
    border-radius: 4px;
    max-height: 300px;
    overflow: auto;
  }

  .error-message {
    color: #ff4d4f;
    background: #fff2f0;
    padding: 8px;
    border-radius: 4px;
  }
}
</style>
