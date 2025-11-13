<template>
  <div class="club-activity-list">
    <a-card :bordered="false">
      <div class="table-page-search-wrapper">
        <a-form layout="inline">
          <a-row :gutter="24">
            <a-col :md="6" :sm="8">
              <a-form-item label="活动名称">
                <a-input placeholder="请输入活动名称" v-model="queryParam.title"></a-input>
              </a-form-item>
            </a-col>
            <a-col :md="6" :sm="8">
              <span style="float: left;overflow: hidden;" class="table-page-search-submitButtons">
                <a-button type="primary" @click="searchQuery" icon="search">查询</a-button>
                <a-button type="primary" @click="searchReset" icon="reload" style="margin-left: 8px">重置</a-button>
              </span>
            </a-col>
          </a-row>
        </a-form>
      </div>
      <!--发布活动-->
      <!-- 操作按钮区域 -->
      <div class="table-operator">
        <a-button v-has="'activity:publish'" @click="handleAdd" type="primary" icon="plus">发布活动</a-button>
        <a-button type="primary" icon="download" @click="handleExportXls('活动表')">导出</a-button>
        <a-upload name="file" :showUploadList="false" :multiple="false" :headers="tokenHeader" :action="importExcelUrl"
                  @change="handleImportExcel">
          <a-button type="primary" icon="import">导入</a-button>
        </a-upload>
        <!-- 高级查询区域 -->
<!--        <j-super-query :fieldList="superFieldList" ref="superQueryModal"-->
<!--                       @handleSuperQuery="handleSuperQuery"></j-supo'rer-query>-->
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
        @change="handleTableChange">
        <template slot="picslot" slot-scope="text, record, index">
          <div class="anty-img-wrap">
            <a-avatar :src="getAvatarViewPro(record.pic)" icon="qrcode" shape="square"/>
          </div>

        </template>
        <span slot="action" slot-scope="text, record">
          <a-button v-has="'joinActivity'" @click="handleJoin(record)" type="primary">参加活动</a-button>
          <a-button v-has="'editActivity'" @click="handleEdit(record)" type="primary">编辑</a-button>

          <a-divider type="vertical"/>
          <a-dropdown>
            <a class="ant-dropdown-link">更多 <a-icon type="down"/></a>
            <a-menu slot="overlay">
              <a-menu-item>
                <a-button @click="handleDetail(record)">详情</a-button>
              </a-menu-item>
              <a-menu-item>
                <a-popconfirm title="确定删除吗?" @confirm="() => handleDelete(record.id)">
                  <a-button v-has="'deleteActivity'">删除</a-button>
                </a-popconfirm>
              </a-menu-item>
            </a-menu>
          </a-dropdown>
        </span>
      </a-table>
      <activity-modal ref="modalForm" @ok="modalFormOk"></activity-modal>
    </a-card>
  </div>
</template>

<script>
import {getFileAccessHttpUrl, postAction} from '@/api/manage'
import {JeecgListMixin} from '@/mixins/JeecgListMixin'
import ActivityModal from "@views/club/modules/ActivityModal.vue";

export default {
  name: "ClubActivityList",
  components: {ActivityModal},
  mixins: [JeecgListMixin],
  data() {
    return {
      description: '社团活动列表',
      columns: [
        {
          title: '活动名称',
          align: "center",
          dataIndex: 'title'
        },
        {
          title: '类型',
          align: "center",
          dataIndex: 'type_dictText'
        },
        {
          title: '社团名称',
          align: "center",
          dataIndex: 'organization'
        },
        {
          title: '活动时间',
          align: "center",
          dataIndex: 'startTime'
        },
        {
          title: '活动地点',
          align: "center",
          dataIndex: 'location'
        },
        {
          title: '活动积分',
          align: "center",
          dataIndex: 'points'
        },
        {
          title: '图片',
          align: "center",
          dataIndex: 'pic',
          scopedSlots: {customRender: 'picslot'}
        },
        {
          title: '操作',
          dataIndex: 'action',
          align: "center",
          scopedSlots: {customRender: 'action'}
        }
      ],
      url: {
        list: "/activity/activity/list",
        join: "/activity/activity/join",
        delete: "/activity/activity/delete",
        deleteBatch: "/activity/activity/deleteBatch",
        exportXlsUrl: "/activity/activity/exportXls",
        importExcelUrl: "activity/activity/importExcel",
      },
      dictOptions: {},
      superFieldList: [],
    }
  },
  computed: {
    importExcelUrl: function () {
      return `${window._CONFIG['domianURL']}/${this.url.importExcelUrl}`;
    },
  },
  methods: {
    // 显示图片
    getAvatarViewPro: function (image) {
      var res = ''
      if (image && image.indexOf(',') !== -1) {
        var str1 = image.substring(0, image.indexOf(','))
        res = getFileAccessHttpUrl(str1)
      } else {
        res = getFileAccessHttpUrl(image)
      }
      return res
    },
    handleJoin(record) {
      const that = this
      this.$confirm({
        title: '确认报名',
        content: `确定要报名【${record.title}】活动吗？`,
        onOk() {
          that.joinActivity(record.id)
        }
      })
    },
    joinActivity(activityId) {
      let param = new FormData();
      param.append('activityId', activityId);
      postAction(this.url.join, param).then(res => {
        if (res.success) {
          this.$message.success('报名成功！')
        } else {
          this.$message.error(res.message || '报名失败')
        }
      })
    },
    initDictConfig() {
    },
    getSuperFieldList() {
      let fieldList = [];
      fieldList.push({type: 'string', value: 'title', text: '活动名称', dictCode: ''})
      fieldList.push({type: 'Text', value: 'description', text: '描述', dictCode: ''})
      fieldList.push({type: 'int', value: 'organizationId', text: '俱乐部Id', dictCode: ''})
      fieldList.push({type: 'date', value: 'startTime', text: '开始时间'})
      fieldList.push({type: 'date', value: 'endTime', text: '结束时间'})
      fieldList.push({type: 'string', value: 'location', text: '地点', dictCode: ''})
      fieldList.push({type: 'int', value: 'maxParticipants', text: '最大参与人数', dictCode: ''})
      fieldList.push({type: 'int', value: 'currentParticipants', text: '现有参与人数', dictCode: ''})
      fieldList.push({type: 'int', value: 'status', text: '状态：0-待审核，1-已通过，2-已拒绝，3-已结束', dictCode: ''})
      this.superFieldList = fieldList
    }
  }
}
</script>