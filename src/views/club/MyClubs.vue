<template>
  <div class="my-clubs">
    <a-card :bordered="false">
      <a-tabs defaultActiveKey="1">
        <a-tab-pane key="1" tab="我的社团">
          <a-table :columns="joinedColumns" :dataSource="joinedClubs"/>
        </a-tab-pane>
        <a-tab-pane key="2" tab="申请记录">
          <a-table :columns="applyColumns" :dataSource="applyRecords"/>
        </a-tab-pane>
      </a-tabs>

      <a-modal
        title="申请加入社团"
        :visible="visible"
        @ok="handleApply"
        @cancel="handleCancel">
        <a-form :form="form">
          <a-form-item label="申请理由">
            <a-textarea v-decorator="['reason', { rules: [{ required: true, message: '请输入申请理由' }] }]"/>
          </a-form-item>
        </a-form>
      </a-modal>
    </a-card>
  </div>
</template>

<script>
import {getAction, postAction} from '@/api/manage'
import '@/assets/less/TableExpand.less'
import {mixinDevice} from '@/utils/mixin'
import {JeecgListMixin} from '@/mixins/JeecgListMixin'

export default {
  name: "MyClubs",
  mixins: [JeecgListMixin, mixinDevice],
  data() {
    return {
      joinedColumns: [
        {title: '社团名称', dataIndex: 'organization'},
        {title: '加入时间', dataIndex: 'joinTime'},
        {title: '身份', dataIndex: 'role'}
      ],
      applyColumns: [
        {title: '社团名称', dataIndex: 'clubName'},
        {title: '申请时间', dataIndex: 'applyTime'},
        {title: '状态', dataIndex: 'status'}
      ],
      joinedClubs: [],
      applyRecords: [],
      visible: false,
      form: this.$form.createForm(this),
      currentClub: null
    }
  },
  methods: {
    loadData() {
      getAction('/club/my/joined').then(res => {
        if (res.success) {
          this.joinedClubs = res.result
        }
      })
      getAction('/club/my/applies').then(res => {
        if (res.success) {
          this.applyRecords = res.result
        }
      })
    },
    handleApply() {
      this.form.validateFields((err, values) => {
        if (!err) {
          postAction('/club/apply/join', {
            clubId: this.currentClub.id,
            reason: values.reason
          }).then(res => {
            if (res.success) {
              this.$message.success('申请提交成功')
              this.visible = false
              this.loadData()
            }
          })
        }
      })
    },
    handleCancel() {
      this.visible = false
    }
  },
  mounted() {
    this.loadData()
  }
}
</script>