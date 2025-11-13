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
      <a-button type="primary" icon="download" @click="handleExportXls('organization')">导出</a-button>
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
            <a-icon type="delete" />
            删除
          </a-menu-item>
        </a-menu>
        <a-button style="margin-left: 8px"> 批量操作
          <a-icon type="down" />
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
               style="max-width:80px;font-size: 12px;font-style: italic;" />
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
          <a @click="handleEdit(record)">编辑</a>

          <a-divider type="vertical" />
          <!-- 绑定权限编码 -->
           <a-button @click="applyEnter(record)" v-has="'organization:apply'">申请加入</a-button>
           <a-divider type="vertical" />
          <a-dropdown>
            <a class="ant-dropdown-link">更多 <a-icon type="down" /></a>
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

    <organization-modal ref="modalForm" @ok="modalFormOk"></organization-modal>
  </a-card>
</template>

<script>

import '@/assets/less/TableExpand.less'
import { mixinDevice } from '@/utils/mixin'
import { JeecgListMixin } from '@/mixins/JeecgListMixin'
import OrganizationModal from './modules/OrganizationModal'
import { postAction } from '@api/manage'
import axios from 'axios'

export default {
  name: 'OrganizationList',
  mixins: [JeecgListMixin, mixinDevice],
  components: {
    OrganizationModal
  },
  data() {
    return {
      description: '社团管理页面',
      // 表头
      columns: [
        {
          title: '#',
          dataIndex: '',
          key: 'rowIndex',
          width: 60,
          align: 'center',
          customRender: function(t, r, index) {
            return parseInt(index) + 1
          }
        },
        {
          title: '社团名称',
          align: 'center',
          dataIndex: 'name'
        },
        {
          title: '描述',
          align: 'center',
          dataIndex: 'description'
        },
        {
          title: '协会会长',
          align: 'center',
          dataIndex: 'leader'
        },
        {
          title: '类型',
          align: 'center',
          dataIndex: 'type_dictText'
        },
        {
          title: '状态',
          align: 'center',
          dataIndex: 'status_dictText'
        },
        // {
        //   title:'logo',
        //   align:"center",
        //   dataIndex: 'logo'
        // },
        {
          title: '操作',
          dataIndex: 'action',
          align: 'center',
          fixed: 'right',
          width: 147,
          scopedSlots: { customRender: 'action' }
        }
      ],
      url: {
        list: '/organization/organization/list',
        delete: '/organization/organization/delete',
        deleteBatch: '/organization/organization/deleteBatch',
        exportXlsUrl: '/organization/organization/exportXls',
        importExcelUrl: 'organization/organization/importExcel',
        applyEnter: '/orgMember/organizationMember/applyEnter'
      },
      dictOptions: {},
      superFieldList: []
    }
  },
  created() {
    this.getSuperFieldList()
  },
  computed: {
    importExcelUrl: function() {
      return `${window._CONFIG['domianURL']}/${this.url.importExcelUrl}`
    }
  },
  methods: {
    initDictConfig() {
    },
    getSuperFieldList() {
      let fieldList = []
      fieldList.push({ type: 'string', value: 'name', text: '社团名称' })
      fieldList.push({ type: 'string', value: 'description', text: '描述' })
      // fieldList.push({type:'int',value:'leaderId',text:'leaderId'})
      fieldList.push({ type: 'int', value: 'status', text: '状态', dictCode: 'org_status' })
      fieldList.push({ type: 'string', value: 'logo', text: 'logo' })
      this.superFieldList = fieldList
    },
    // 往社团成员表（organization_member）里添加一条记录，设置状态为待审核，只有对应社团的会长以及超级管理员才能审核通过
    applyEnter(record) {
      // console.log("record: ", record)
      let that = this
      that.confirmLoading = true
      let httpurl = ''
      httpurl += that.url.applyEnter
      postAction(httpurl, record).then((res) => {
        if (res.success) {
          if (res.message !== '') {
            this.$notification['warning']({
              message: '社团加入申请已经提交',
              description: res.message
            })
          }
        } else {
          // that.$message.warning("获取项目填报情况失败");
          this.$notification['warning']({
            message: '提示信息：',
            description: '社团加入申请失败，请稍后再试'
          })
        }
      }).finally(() => {
        that.confirmLoading = false
      })
    }
  }
}
</script>
<style scoped>
@import '~@assets/less/common.less';
</style>