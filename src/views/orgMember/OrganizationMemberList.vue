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
      <a-button type="primary" icon="download" @click="handleExportXls('社团成员表')">导出</a-button>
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
           <a-button type="link" :disabled="record.status !== 0" @click="handleAccept(record)">同意</a-button>
          <a-divider type="vertical"/>
          <a-button type="link" :disabled="record.status !== 0" @click="handleRefuse(record)">拒绝</a-button>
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

    <organization-member-modal ref="modalForm" @ok="modalFormOk"></organization-member-modal>
  </a-card>
</template>

<script>

import '@/assets/less/TableExpand.less'
import {mixinDevice} from '@/utils/mixin'
import {JeecgListMixin} from '@/mixins/JeecgListMixin'
import OrganizationMemberModal from './modules/OrganizationMemberModal'
import {postAction} from "@api/manage";

export default {
  name: 'OrganizationMemberList',
  mixins: [JeecgListMixin, mixinDevice],
  components: {
    OrganizationMemberModal
  },
  data() {
    return {
      description: '社团成员表管理页面',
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
          title: '社团',
          align: "center",
          dataIndex: 'organization'
        },
        {
          title: '用户',
          align: "center",
          dataIndex: 'user'
        },
        {
          title: '加入时间',
          align: "center",
          dataIndex: 'joinTime',
          customRender: function (text) {
            return !text ? "" : (text.length > 10 ? text.substr(0, 10) : text)
          }
        },
        {
          title: '状态',
          align: "center",
          dataIndex: 'status_dictText'
        },
        {
          title: '角色',
          align: "center",
          dataIndex: 'role_dictText'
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
        list: "/orgMember/organizationMember/list",
        delete: "/orgMember/organizationMember/delete",
        deleteBatch: "/orgMember/organizationMember/deleteBatch",
        exportXlsUrl: "/orgMember/organizationMember/exportXls",
        importExcelUrl: "orgMember/organizationMember/importExcel",
        edit: "/orgMember/organizationMember/edit",
        notification: "/sys/annountCement/send"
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
      fieldList.push({type: 'string', value: 'organizationId', text: '社团Id', dictCode: ''})
      fieldList.push({type: 'string', value: 'userId', text: '用户Id', dictCode: ''})
      fieldList.push({type: 'date', value: 'joinTime', text: '加入时间'})
      fieldList.push({type: 'int', value: 'status', text: '状态', dictCode: 'member_status'})
      fieldList.push({type: 'string', value: 'role', text: '角色', dictCode: 'member_role'})
      this.superFieldList = fieldList
    },
    // 发送系统通知
    sendNotification(notification) {
      postAction(this.url.notification, {
        title: notification.title,
        msgContent: notification.content,
        msgCategory: 'club',  // 消息类别：社团相关
        msgType: notification.type,  // 消息类型：社团申请
        priority: 'M',  // 优先级：中
        msgAbstract: notification.content,
        sendStatus: '1',  // 发送状态：已发送
        sendTime: new Date().getTime(),
        clubId: notification.clubId,
        status: notification.status,
        userId: notification.userId  // 接收通知的用户ID
      }).then(res => {
        if (res.success) {
          console.log('通知发送成功')
        }
      })
    },
    // 同意申请
    handleAccept(record) {
      let params = record;
      // 设置为已通过
      params.status = 1;
      postAction(this.url.edit, params).then(res => {
        if (res.success) {
          this.$message.success(`您已同意该志愿者加入"${record.organization}"协会`);

          // 发送系统通知
          this.sendNotification({
            type: 'club_apply',
            title: '社团申请审核通过',
            content: `恭喜您！您申请加入"${record.organization}"社团的申请已通过审核，欢迎加入！`,
            clubId: record.organizationId,
            status: 'success',
            userId: record.userId
          });

          this.loadData();
        } else {
          this.$message.error(res.message || '同意失败')
        }
      })
    },
    // 拒绝申请
    handleRefuse(record) {
      let params = record;
      // 设置为已拒绝
      params.status = 2;
      postAction(this.url.edit, params).then(res => {
        if (res.success) {
          this.$message.success(`您已拒绝该志愿者加入"${record.organization}"协会`);

          // 发送系统通知
          this.sendNotification({
            type: 'club_apply',
            title: '社团申请审核未通过',
            content: `很抱歉，您申请加入"${record.organization}"社团的申请未通过审核。如有疑问，请联系社团负责人。`,
            clubId: record.organizationId,
            status: 'error',
            userId: record.userId
          });

          this.loadData();
        } else {
          this.$message.error(res.message || '拒绝失败')
        }
      })
    }
  }
}
</script>
<style scoped>
@import '~@assets/less/common.less';
</style>