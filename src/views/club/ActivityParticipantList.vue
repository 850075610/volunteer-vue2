<template>
  <a-card :bordered="false">
    <!-- 查询区域 -->
    <div class="table-page-search-wrapper">
      <a-form layout="inline" @keyup.enter.native="searchQuery">
        <a-row :gutter="24">
        </a-row>
      </a-form>
    </div>
    <!-- 查询区域-END -->

    <!-- 操作按钮区域 -->
    <div class="table-operator">
      <a-button @click="handleAdd" type="primary" icon="plus">新增</a-button>
      <a-button type="primary" icon="download" @click="handleExportXls('活动参与者')">导出</a-button>
      <a-upload name="file" :showUploadList="false" :multiple="false" :headers="tokenHeader" :action="importExcelUrl"
                @change="handleImportExcel">
        <a-button type="primary" icon="import">导入</a-button>
      </a-upload>
      <!-- 高级查询区域 -->
<!--      <j-super-query :fieldList="superFieldList" ref="superQueryModal"-->
<!--                     @handleSuperQuery="handleSuperQuery"></j-super-query>-->
      <a-dropdown v-if="selectedRowKeys.length > 0">
        <a-menu slot="overlay">
          <a-menu-item key="1" @click="batchDel">
            <a-icon type="delete"/>
            删除
          </a-menu-item>
        </a-menu>
        <a-button style="margin-left: 8px"> 批量操作
          <a-icon type="down"/>
        </a-button>
      </a-dropdown>
    </div>

    <!-- table区域-begin -->
    <div>
      <div class="ant-alert ant-alert-info" style="margin-bottom: 16px;">
        <i class="anticon anticon-info-circle ant-alert-icon"></i> 已选择 <a
        style="font-weight: 600">{{ selectedRowKeys.length }}</a>项
        <a style="margin-left: 24px" @click="onClearSelected">清空</a>
      </div>

      <a-table
        ref="table"
        size="middle"
        :scroll="{x:true}"
        bordered
        rowKey="id"
        :columns="columns"
        :dataSource="dataSource"
        :pagination="ipagination"
        :loading="loading"
        :rowSelection="{selectedRowKeys: selectedRowKeys, onChange: onSelectChange}"
        class="j-table-force-nowrap"
        @change="handleTableChange">

        <template slot="htmlSlot" slot-scope="text">
          <div v-html="text"></div>
        </template>
        <template slot="imgSlot" slot-scope="text,record">
          <span v-if="!text" style="font-size: 12px;font-style: italic;">无图片</span>
          <img v-else :src="getImgView(text)" :preview="record.id" height="25px" alt=""
               style="max-width:80px;font-size: 12px;font-style: italic;"/>
        </template>
        <template slot="fileSlot" slot-scope="text">
          <span v-if="!text" style="font-size: 12px;font-style: italic;">无文件</span>
          <a-button
            v-else
            :ghost="true"
            type="primary"
            icon="download"
            size="small"
            @click="downloadFile(text)">
            下载
          </a-button>
        </template>

        <span slot="action" slot-scope="text, record">
           <a-button type="link" :disabled="record.status !== '4'" @click="handleAccept(record)">同意</a-button>
          <a-divider type="vertical"/>
          <a-button type="link" :disabled="record.status !== '4'" @click="handleRefuse(record)">拒绝</a-button>
          <a-divider type="vertical"/>
          <a @click="handleEdit(record)">编辑</a>
          <a-divider type="vertical"/>
          <a-dropdown>
            <a class="ant-dropdown-link">更多 <a-icon type="down"/></a>
            <a-menu slot="overlay">
              <a-menu-item>
                <a @click="handleDetail(record)">详情</a>
              </a-menu-item>
              <a-menu-item>
                <a-popconfirm title="确定删除吗?" @confirm="() => handleDelete(record.id)">
                  <a>删除</a>
                </a-popconfirm>
              </a-menu-item>
            </a-menu>
          </a-dropdown>
        </span>

      </a-table>
    </div>

    <activity-participant-modal ref="modalForm" @ok="modalFormOk"></activity-participant-modal>
  </a-card>
</template>

<script>

import '@/assets/less/TableExpand.less'
import {mixinDevice} from '@/utils/mixin'
import {JeecgListMixin} from '@/mixins/JeecgListMixin'
import ActivityParticipantModal from './modules/ActivityParticipantModal'
import {postAction} from "@api/manage";

export default {
  name: 'ActivityParticipantList',
  mixins: [JeecgListMixin, mixinDevice],
  components: {
    ActivityParticipantModal
  },
  data() {
    return {
      description: '活动参与者管理页面',
      // 表头
      columns: [
        {
          title: '#',
          dataIndex: '',
          key: 'rowIndex',
          width: 60,
          align: "center",
          customRender: function (t, r, index) {
            return parseInt(index) + 1;
          }
        },
        {
          title: '活动',
          align: "center",
          dataIndex: 'activity'
        },
        {
          title: '活动组织者',
          align: "center",
          dataIndex: 'user'
        },
        {
          title: '报名时间',
          align: "center",
          dataIndex: 'signUpTime',
          customRender: function (text) {
            return !text ? "" : (text.length > 10 ? text.substr(0, 10) : text)
          }
        },
        {
          title: '签到时间',
          align: "center",
          dataIndex: 'checkInTime',
          customRender: function (text) {
            return !text ? "" : (text.length > 10 ? text.substr(0, 20) : text)
          }
        },
        {
          title: '签离时间',
          align: "center",
          dataIndex: 'checkOutTime',
          customRender: function (text) {
            return !text ? "" : (text.length > 10 ? text.substr(0, 10) : text)
          }
        },
        {
          title: '服务时长/小时',
          align: "center",
          dataIndex: 'serviceHours'
        },
        {
          title: '积分',
          align: "center",
          dataIndex: 'points'
        },
        {
          title: '状态',
          align: "center",
          dataIndex: 'status_dictText'
        },
        {
          title: '志愿者',
          align: "center",
          dataIndex: 'volunteer'
        },
        {
          title: '操作',
          dataIndex: 'action',
          align: "center",
          fixed: "right",
          width: 147,
          scopedSlots: {customRender: 'action'}
        }
      ],
      url: {
        list: "/activity/activityParticipant/list",
        delete: "/activity/activityParticipant/delete",
        deleteBatch: "/activity/activityParticipant/deleteBatch",
        exportXlsUrl: "/activity/activityParticipant/exportXls",
        importExcelUrl: "activity/activityParticipant/importExcel",
        edit: "/activity/activityParticipant/edit",
      },
      dictOptions: {},
      superFieldList: [],
    }
  },
  created() {
    this.getSuperFieldList();
  },
  computed: {
    importExcelUrl: function () {
      return `${window._CONFIG['domianURL']}/${this.url.importExcelUrl}`;
    },
  },
  methods: {
    initDictConfig() {
    },
    getSuperFieldList() {
      let fieldList = [];
      fieldList.push({type: 'int', value: 'activityId', text: '活动Id', dictCode: ''})
      // fieldList.push({type: 'int', value: 'userId', text: '用户Id', dictCode: ''})
      // fieldList.push({type: 'date', value: 'signUpTime', text: '报名时间'})
      fieldList.push({type: 'date', value: 'checkInTime', text: '签到时间'})
      fieldList.push({type: 'date', value: 'checkOutTime', text: '签离时间'})
      fieldList.push({type: 'BigDecimal', value: 'serviceHours', text: '服务时长/小时', dictCode: ''})
      fieldList.push({type: 'int', value: 'points', text: '积分', dictCode: ''})
      fieldList.push({type: 'int', value: 'status', text: '状态：0-已报名，1-已签到，2-已完成，3-已取消', dictCode: ''})
      // fieldList.push({type: 'int', value: 'volunteerId', text: '志愿者Id', dictCode: ''})
      this.superFieldList = fieldList
    },
    // 直接往后端发 post 请求
    handleAccept(record) {
      let params = record;
      // 设置为已报名
      params.status = 0;
      postAction(this.url.edit, params).then(res => {
        if (res.success) {
          this.$message.success(`您已同意该志愿者参加"${record.activity}"活动`);
          this.loadData()
        } else {
          this.$message.error(res.message || '同意失败')
        }
      })
    },
    handleRefuse(record) {
      let params = record;
      // 设置为已拒绝
      params.status = 5;
      postAction(this.url.edit, params).then(res => {
        if (res.success) {
          this.$message.success(`您已拒绝该志愿者参加"${record.activity}"活动`);
          this.loadData()
        } else {
          this.$message.error(res.message || '拒绝失败')
        }
      })
    },
  }
}
</script>
<style scoped>
@import '~@assets/less/common.less';
</style>