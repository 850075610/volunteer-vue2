<template>
  <a-spin :spinning="confirmLoading">
    <j-form-container :disabled="formDisabled">
      <a-form-model ref="form" :model="model" :rules="validatorRules" slot="detail">
        <a-row>
          <a-col :span="24">
            <a-form-model-item label="活动" :labelCol="labelCol" :wrapperCol="wrapperCol" prop="activityId">
              <j-search-select-tag
                placeholder="请选择活动"
                v-model="model.activityId"
                :dict="actId"
              >{{ model.activityId }}
              </j-search-select-tag>
            </a-form-model-item>
          </a-col>
          <a-col :span="24">
            <a-form-model-item label="活动组织者" :labelCol="labelCol" :wrapperCol="wrapperCol" prop="userId">
              <j-dict-select-tag v-model="model.userId" placeholder="请选择活动组织者" dictCode="sys_user,realname,id"/>
            </a-form-model-item>
          </a-col>
                    <a-col :span="24">
                      <a-form-model-item label="报名时间" :labelCol="labelCol" :wrapperCol="wrapperCol" prop="signUpTime">
                        <j-date placeholder="请选择报名时间" v-model="model.signUpTime" style="width: 100%"/>
                      </a-form-model-item>
                    </a-col>
          <a-col :span="24">
            <a-form-model-item label="签到时间" :labelCol="labelCol" :wrapperCol="wrapperCol" prop="checkInTime">
              <j-date :showTime="true" dateFormat="YYYY-MM-DD HH:mm:ss" placeholder="请选择签到时间"
                      v-model="model.checkInTime" style="width: 100%"/>
            </a-form-model-item>
          </a-col>
          <a-col :span="24">
            <a-form-model-item label="签离时间" :labelCol="labelCol" :wrapperCol="wrapperCol" prop="checkOutTime">
              <j-date :showTime="true" dateFormat="YYYY-MM-DD HH:mm:ss" placeholder="请选择签离时间"
                      v-model="model.checkOutTime" style="width: 100%"/>
            </a-form-model-item>
          </a-col>
          <a-col :span="24">
            <a-form-model-item label="服务时长/小时" :labelCol="labelCol" :wrapperCol="wrapperCol" prop="serviceHours">
              <a-input-number v-model="model.serviceHours" placeholder="请输入服务时长/小时" style="width: 100%"/>
            </a-form-model-item>
          </a-col>
          <a-col :span="24">
            <a-form-model-item label="积分" :labelCol="labelCol" :wrapperCol="wrapperCol" prop="points">
              <a-input-number v-model="model.points" placeholder="请输入积分" style="width: 100%"/>
            </a-form-model-item>
          </a-col>
          <a-col :span="24">
            <a-form-model-item class="custom-form-item" label="状态"
                               :labelCol="labelCol"
                               :wrapperCol="wrapperCol" prop="status">
              <j-dict-select-tag type="list" v-model="model.status" dictCode="participant_status"
                                 placeholder="请选择状态"/>
            </a-form-model-item>
          </a-col>
          <a-col :span="24">
            <a-form-model-item label="志愿者" :labelCol="labelCol" :wrapperCol="wrapperCol" prop="volunteerId">
              <j-dict-select-tag v-model="model.volunteerId" placeholder="请选择志愿者" dictCode="volunteer,name,id"/>
            </a-form-model-item>
          </a-col>
        </a-row>
      </a-form-model>
    </j-form-container>
  </a-spin>
</template>

<script>

import {httpAction, getAction} from '@/api/manage'
import {validateDuplicateValue} from '@/utils/util'

export default {
  name: 'ActivityParticipantForm',
  components: {},
  props: {
    //表单禁用
    disabled: {
      type: Boolean,
      default: false,
      required: false
    }
  },
  data() {
    return {
      model: {},
      labelCol: {
        xs: {span: 24},
        sm: {span: 6},
      },
      wrapperCol: {
        xs: {span: 24},
        sm: {span: 16},
      },
      confirmLoading: false,
      validatorRules: {},
      actId: "activity, title, id",
      url: {
        add: "/activity/activityParticipant/add",
        edit: "/activity/activityParticipant/edit",
        queryById: "/activity/activityParticipant/queryById"
      }
    }
  },
  computed: {
    formDisabled() {
      return this.disabled
    },
  },
  created() {
    //备份model原始值
    this.modelDefault = JSON.parse(JSON.stringify(this.model));
  },
  methods: {
    openSelect() {
      // disabled 不弹窗
      if (this.componentDisabled) {
        return
      }
      this.$refs.selectModal.showModal()
    },
    add() {
      this.edit(this.modelDefault);
    },
    edit(record) {
      this.model = Object.assign({}, record);
      this.visible = true;
    },
    submitForm() {
      const that = this;
      // 触发表单验证
      this.$refs.form.validate(valid => {
        if (valid) {
          that.confirmLoading = true;
          let httpurl = '';
          let method = '';
          if (!this.model.id) {
            httpurl += this.url.add;
            method = 'post';
          } else {
            httpurl += this.url.edit;
            method = 'put';
          }
          httpAction(httpurl, this.model, method).then((res) => {
            if (res.success) {
              that.$message.success(res.message);
              that.$emit('ok');
            } else {
              that.$message.warning(res.message);
            }
          }).finally(() => {
            that.confirmLoading = false;
          })
        }

      })
    },
  }
}
</script>
<style>
.custom-form-item {
  display: flex;
  align-items: center;
}

.custom-form-item .ant-form-item-label > label {
  white-space: pre-line;
}
</style>