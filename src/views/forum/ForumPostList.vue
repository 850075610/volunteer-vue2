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
      <!--      <a-button type="primary" icon="download" @click="handleExportXls('论坛发帖管理')">导出</a-button>-->
      <!--      <a-upload name="file" :showUploadList="false" :multiple="false" :headers="tokenHeader" :action="importExcelUrl" @change="handleImportExcel">-->
      <!--        <a-button type="primary" icon="import">导入</a-button>-->
      <!--      </a-upload>-->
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
        <a slot="link" slot-scope="text, record" @click="openPost(record, 0)">{{ text }}</a>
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
          <a-button v-has="'forumPost:edit'" @click="handleEdit(record)">编辑</a-button>

          <a-divider type="vertical"/>
          <a-button @click="handleDetail(record)">详情</a-button>
          <a-divider type="vertical"/>
          <a-popconfirm title="确定删除吗?" @confirm="() => handleDelete(record.id)">
                  <a-button v-has="'forumPost:delete'">删除</a-button>
          </a-popconfirm>
        </span>
      </a-table>
    </div>

    <forum-post-modal ref="modalForm" @ok="modalFormOk"></forum-post-modal>
    <post-detail ref="postDetail"/>
  </a-card>
</template>

<script>

import '@/assets/less/TableExpand.less'
import {mixinDevice} from '@/utils/mixin'
import {JeecgListMixin} from '@/mixins/JeecgListMixin'
import ForumPostModal from './modules/ForumPostModal'
import PostDetail from "@views/forum/modules/PostDetail.vue";

export default {
  name: 'ForumPostList',
  mixins: [JeecgListMixin, mixinDevice],
  components: {
    ForumPostModal, PostDetail
  },
  data() {
    return {
      description: '论坛发帖管理管理页面',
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
          title: '标题',
          align: "center",
          dataIndex: 'title',
          scopedSlots: {
            customRender: 'link'
          }
        },
        {
          title: '内容',
          align: "center",
          dataIndex: 'content'
        },
        {
          title: '作者',
          align: "center",
          dataIndex: 'author'
        },
        {
          title: '状态',
          align: "center",
          dataIndex: 'status_dictText'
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
        list: "/forum/forumPost/list",
        delete: "/forum/forumPost/delete",
        deleteBatch: "/forum/forumPost/deleteBatch",
        exportXlsUrl: "/forum/forumPost/exportXls",
        importExcelUrl: "forum/forumPost/importExcel",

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
      fieldList.push({type: 'string', value: 'title', text: '标题', dictCode: ''})
      fieldList.push({type: 'Text', value: 'content', text: '内容', dictCode: ''})
      // fieldList.push({type:'int',value:'authorId',text:'作者Id',dictCode:''})
      fieldList.push({type: 'int', value: 'status', text: '状态：0-已删除，1-正常', dictCode: ''})
      this.superFieldList = fieldList
    },
    // 打开当条 post 页面并可以留言
    openPost(record) {
      this.$refs.postDetail.show(record.id)
    }
  }
}
</script>
<style scoped>
@import '~@assets/less/common.less';
</style>