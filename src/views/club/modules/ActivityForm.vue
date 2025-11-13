<template>
  <a-spin :spinning="confirmLoading">
    <j-form-container :disabled="formDisabled">
      <a-form-model ref="form" :model="model" :rules="validatorRules" slot="detail">
        <a-row>
          <a-col :span="24">
            <a-form-model-item label="活动名称" :labelCol="labelCol" :wrapperCol="wrapperCol" prop="title">
              <a-input v-model="model.title" placeholder="请输入活动名称"></a-input>
            </a-form-model-item>
          </a-col>
          <a-col :span="24">
            <a-form-model-item label="描述" :labelCol="labelCol" :wrapperCol="wrapperCol" prop="description">
              <a-textarea v-model="model.description" rows="4" placeholder="请输入描述"/>
            </a-form-model-item>
          </a-col>
          <a-col :span="24">
            <a-form-model-item label="协会" :labelCol="labelCol" :wrapperCol="wrapperCol" prop="organizationId">
              <a-select
                placeholder="请选择协会"
                v-model="model.organizationId"
                :disabled="isHrRole && userOrgIds.length === 1"
                @change="handleSearchSelectAsyncChange"
              >
                <a-select-option v-for="org in organizationOptions" :key="org.value" :value="org.value">
                  {{ org.text }}
                </a-select-option>
              </a-select>
            </a-form-model-item>
          </a-col>
          <a-col :span="24">
            <a-form-model-item label="类型" :labelCol="labelCol" :wrapperCol="wrapperCol" prop="type">
              <j-dict-select-tag type="list" v-model="model.type" dictCode="activity_type" placeholder="请选择类型"/>
            </a-form-model-item>
          </a-col>
          <a-col :span="24">
            <a-form-model-item label="开始时间" :labelCol="labelCol" :wrapperCol="wrapperCol" prop="startTime">
              <j-date placeholder="请选择开始时间" v-model="model.startTime" style="width: 100%"/>
            </a-form-model-item>
          </a-col>
          <a-col :span="24">
            <a-form-model-item label="结束时间" :labelCol="labelCol" :wrapperCol="wrapperCol" prop="endTime">
              <j-date placeholder="请选择结束时间" v-model="model.endTime" style="width: 100%"/>
            </a-form-model-item>
          </a-col>
          <a-col :span="24">
            <a-form-model-item label="地点" :labelCol="labelCol" :wrapperCol="wrapperCol" prop="location">
              <a-input v-model="model.location" placeholder="请输入地点"></a-input>
            </a-form-model-item>
          </a-col>
          <a-col :span="24">
            <a-form-model-item label="最大参与人数" :labelCol="labelCol" :wrapperCol="wrapperCol"
                               prop="maxParticipants">
              <a-input-number v-model="model.maxParticipants" placeholder="请输入最大参与人数" style="width: 100%"/>
            </a-form-model-item>
          </a-col>
          <a-col :span="24">
            <a-form-model-item label="现有参与人数" :labelCol="labelCol" :wrapperCol="wrapperCol"
                               prop="currentParticipants">
              <a-input-number v-model="model.currentParticipants" placeholder="请输入现有参与人数" style="width: 100%"/>
            </a-form-model-item>
          </a-col>
          <a-col :span="24">
            <a-form-model-item label="积分" :labelCol="labelCol" :wrapperCol="wrapperCol" prop="points">
              <a-input-number v-model="model.points" placeholder="请输入积分" style="width: 100%"/>
            </a-form-model-item>
          </a-col>
          <a-col :span="24">
            <a-form-model-item label="图片" :labelCol="labelCol" :wrapperCol="wrapperCol" prop="pic">
              <!--              <j-image-upload v-model="model.pic" :disabled="formDisabled" text="图片"></j-image-upload>-->
              <a-input v-model="model.pic" placeholder="请输入图片的有效网络地址"></a-input>
            </a-form-model-item>
          </a-col>
          <!--          <a-col :span="24">-->
          <!--            <a-form-model-item class="custom-form-item" label="状态：0-待审核，1-已通过，2-已拒绝，3-已结束"-->
          <!--                               :labelCol="labelCol"-->
          <!--                               :wrapperCol="wrapperCol" prop="status">-->
          <!--              <a-input-number v-model="model.status" placeholder="请输入状态：0-待审核，1-已通过，2-已拒绝，3-已结束"-->
          <!--                              style="width: 100%"/>-->
          <!--            </a-form-model-item>-->
          <!--          </a-col>-->
        </a-row>
      </a-form-model>
    </j-form-container>
  </a-spin>
</template>

<script>

import {httpAction, getAction} from '@/api/manage'
import {validateDuplicateValue} from '@/utils/util'

export default {
  name: 'ActivityForm',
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
      organizationOptions: [],

      validatorRules: {
        title: [
          {required: true, message: '请输入活动名称!'},
        ],
        organizationId: [
          {required: true, message: '请选择协会!'},
        ],
      },
      url: {
        add: "/activity/activity/add",
        edit: "/activity/activity/edit",
        queryById: "/activity/activity/queryById",
        getUserOrgs: "/organization/organization/list",
        getAllOrgs: "/organization/organization/list"
      },
      isHrRole: false,
      userOrgIds: []
    }
  },
  computed: {
    formDisabled() {
      return this.disabled
    },
  },
  created() {
    this.modelDefault = JSON.parse(JSON.stringify(this.model));
    this.checkUserRole();
  },
  methods: {
    handleSearchSelectAsyncChange(value) {
      if (this.isHrRole && this.userOrgIds.length > 0 && value) {
        if (!this.userOrgIds.includes(value)) {
          this.$message.warning('您只能选择自己管理的协会');
          this.model.organizationId = null;
        }
      }
    },
    add() {
      this.edit(this.modelDefault);
    },
    edit(record) {
      this.model = Object.assign({}, record);

      if (this.isHrRole && record.id && this.userOrgIds.length > 0) {
        if (record.organizationId && !this.userOrgIds.includes(record.organizationId)) {
          this.$message.warning('您只能编辑自己管理的协会活动');
        }
      }

      this.visible = true;
    },
    submitForm() {
      const that = this;
      this.$refs.form.validate(valid => {
        if (valid) {
          if (this.isHrRole && this.userOrgIds.length > 0) {
            if (!this.userOrgIds.includes(this.model.organizationId)) {
              this.$message.warning('您只能发布自己管理的协会活动');
              return;
            }
          }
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
    checkUserRole() {
      const userInfo = this.$store.getters.userInfo || {};
      const roles = userInfo.roles || [];
      console.log("userInfo: ", userInfo);
      console.log("roles: ", roles);

      this.isHrRole = Array.isArray(roles) && roles.some(role => role.roleCode === 'hr');

      if (!this.isHrRole) {
        const permissionList = this.$store.getters.permissionList || [];
        console.log("permissionList: ", permissionList);

        const hasOrgManagePermission = this.checkPermissionForHrRole(permissionList);
        if (hasOrgManagePermission) {
          this.isHrRole = true;
          console.log("通过权限判断为协会会长");
        } else {
          this.fetchUserRolesFromAPI();
          return;
        }
      }

      if (this.isHrRole) {
        console.log("是协会会长")
        this.getUserOrganizations();
      } else {
        console.log("不是协会会长")
        this.loadAllOrganizations();
      }
    },

    checkPermissionForHrRole(permissionList) {
      if (!Array.isArray(permissionList)) {
        return false;
      }

      const checkPermissions = (list) => {
        for (const item of list) {
          if (item.perms && (
            item.perms.includes('organization:manage') ||
            item.perms.includes('hr:') ||
            item.perms.includes('club:leader')
          )) {
            return true;
          }

          if (item.children && item.children.length > 0) {
            if (checkPermissions(item.children)) {
              return true;
            }
          }
        }
        return false;
      };

      return checkPermissions(permissionList);
    },
    loadAllOrganizations() {
      const params = {
        status: 1,
        pageSize: 100
      };

      getAction(this.url.getAllOrgs, params).then(res => {
        if (res.success && res.result && res.result.records) {
          this.organizationOptions = res.result.records.map(org => ({
            value: org.id,
            text: org.name
          }));
        } else {
          console.error('获取协会列表失败:', res.message || '未知错误');
          this.$message.error('获取协会列表失败，请联系管理员');
        }
      }).catch(err => {
        console.error('获取协会列表出错:', err);
        this.$message.error('获取协会列表失败，请联系管理员');
      });
    },

    getUserOrganizations() {
      const userId = this.$store.getters.userInfo.id;

      const params = {
        leaderId: userId,
        status: 1,
        pageSize: 100
      };

      getAction(this.url.getUserOrgs, params).then(res => {
        if (res.success && res.result && res.result.records) {
          this.userOrgIds = res.result.records.map(org => org.id);
          console.log("this.userOrgIds: ", this.userOrgIds)
          if (this.userOrgIds.length === 1) {
            this.model.organizationId = this.userOrgIds[0];
          }

          if (this.userOrgIds.length > 0) {
            this.organizationOptions = res.result.records.map(org => ({
              value: org.id,
              text: org.name
            }));
            console.log("this.organizationOptions: ", this.organizationOptions)
          } else {
            this.$message.warning('您没有管理的协会，无法创建活动');
          }
        } else {
          console.error('获取用户管理的协会失败:', res.message || '未知错误');
          this.$message.error('获取用户管理的协会失败，请联系管理员');
        }
      }).catch(err => {
        console.error('获取用户管理的协会出错:', err);
        this.$message.error('获取用户管理的协会失败，请联系管理员');
      });
    },
    fetchUserRolesFromAPI() {
      const username = this.$store.getters.userInfo.username;
      if (!username) {
        console.error('无法获取用户名，无法获取角色信息');
        return;
      }

      getAction('/sys/user/queryUserRoles', {username: username}).then(res => {
        if (res.success && res.result) {
          console.log("API获取的角色: ", res.result);
          this.isHrRole = Array.isArray(res.result) && res.result.some(role => role.roleCode === 'hr');

          if (this.isHrRole) {
            console.log("通过API判断为协会会长");
            this.getUserOrganizations();
          } else {
            console.log("通过API判断不是协会会长");
            this.loadAllOrganizations();
          }
        } else {
          console.error('获取用户角色失败:', res.message || '未知错误');
          this.loadAllOrganizations();
        }
      }).catch(err => {
        console.error('获取用户角色出错:', err);
        this.loadAllOrganizations();
      });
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