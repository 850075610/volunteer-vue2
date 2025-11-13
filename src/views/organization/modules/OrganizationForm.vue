<template>
  <a-spin :spinning="confirmLoading">
    <j-form-container :disabled="formDisabled">
      <a-form-model ref="form" :model="model" :rules="validatorRules" slot="detail">
        <a-row>
          <a-col :span="24">
            <a-form-model-item label="社团名称" :labelCol="labelCol" :wrapperCol="wrapperCol" prop="name">
              <a-input v-model="model.name" placeholder="请输入社团名称"></a-input>
            </a-form-model-item>
          </a-col>
          <a-col :span="24">
            <a-form-model-item label="描述" :labelCol="labelCol" :wrapperCol="wrapperCol" prop="description">
              <a-textarea v-model="model.description" rows="4" placeholder="请输入描述" />
            </a-form-model-item>
          </a-col>
          <a-col :span="24" v-if="!this.isHrRole">
            <a-form-model-item label="协会会长" :labelCol="labelCol" :wrapperCol="wrapperCol" prop="leaderId">
              <!--              <a-input-number v-model="model.leaderId" placeholder="请输入leaderId" style="width: 100%" />-->
              <!--              <j-select-user-by-dep v-decorator="['leaderId', validatorRules.leaderId]"/>-->
              <j-search-select-tag
                placeholder="请选择协会会长"
                v-model="model.leaderId"
                :dict="sysUserTable"
                @change="(v) => handleSearchSelectAsyncChange(v)"
              >{{ model.leaderId }}
              </j-search-select-tag>
            </a-form-model-item>
          </a-col>
          <a-col :span="24">
            <a-form-model-item label="类型" :labelCol="labelCol" :wrapperCol="wrapperCol" prop="type">
              <j-dict-select-tag type="list" v-model="model.type" dictCode="org_type" placeholder="请选择类型" />
            </a-form-model-item>
          </a-col>
          <a-col :span="24">
            <a-form-model-item label="状态" :labelCol="labelCol" :wrapperCol="wrapperCol" prop="status">
              <j-dict-select-tag type="list" v-model="model.status" dictCode="org_status" placeholder="请选择状态" />
            </a-form-model-item>
          </a-col>
          <!--          <a-col :span="24">-->
          <!--            <a-form-model-item label="logo" :labelCol="labelCol" :wrapperCol="wrapperCol" prop="logo">-->
          <!--              <a-input v-model="model.logo" placeholder="请输入logo"></a-input>-->
          <!--            </a-form-model-item>-->
          <!--          </a-col>-->
        </a-row>
      </a-form-model>
    </j-form-container>
  </a-spin>
</template>

<script>

import { httpAction, getAction } from '@/api/manage'
import { validateDuplicateValue } from '@/utils/util'

export default {
  name: 'OrganizationForm',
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
      isHrRole: false,
      labelCol: {
        xs: { span: 24 },
        sm: { span: 5 }
      },
      wrapperCol: {
        xs: { span: 24 },
        sm: { span: 16 }
      },
      confirmLoading: false,
      validatorRules: {
        name: [
          { required: true, message: '请输入社团名称!' }
        ],
        leaderId: {
          rules: [{
            required: true, message: '请选择协会会长'
          }]
        }
      },
      sysUserTable: 'sys_user, REALNAME, ID',
      url: {
        add: '/organization/organization/add',
        edit: '/organization/organization/edit',
        queryById: '/organization/organization/queryById'
      }
    }
  },
  computed: {
    formDisabled() {
      return this.disabled
    }
    // 检查当前用户是否为HR角色
    // isHrRole() {
    //   const userInfo = this.$store.getters.userInfo
    //   console.log('角色信息：', userInfo)
    //   if (userInfo && userInfo.roles) {
    //     // 检查用户角色列表中是否包含code为'hr'的角色
    //     return userInfo.roles.some(role => role.roleCode === 'hr')
    //   }
    //   return false
    // }
  },
  created() {
    //备份model原始值
    this.modelDefault = JSON.parse(JSON.stringify(this.model))

    this.checkUserRole()

    // 如果是HR角色，自动设置leaderId为当前用户ID
    if (this.isHrRole) {
      this.model.leaderId = this.$store.getters.userInfo.id
    }
  },
  methods: {
    checkPermissionForHrRole(permissionList) {
      if (!Array.isArray(permissionList)) {
        return false
      }

      const checkPermissions = (list) => {
        for (const item of list) {
          if (item.perms && (
            item.perms.includes('organization:manage') ||
            item.perms.includes('hr:') ||
            item.perms.includes('club:leader')
          )) {
            return true
          }

          if (item.children && item.children.length > 0) {
            if (checkPermissions(item.children)) {
              return true
            }
          }
        }
        return false
      }

      return checkPermissions(permissionList)
    },
    fetchUserRolesFromAPI() {
      const username = this.$store.getters.userInfo.username
      if (!username) {
        console.error('无法获取用户名，无法获取角色信息')
        return
      }

      getAction('/sys/user/queryUserRoles', { username: username }).then(res => {
        if (res.success && res.result) {
          console.log('API获取的角色: ', res.result)
          this.isHrRole = Array.isArray(res.result) && res.result.some(role => role.roleCode === 'hr')

          // if (this.isHrRole) {
          //   console.log('通过API判断为协会会长')
          //   // this.getUserOrganizations()
          // } else {
          //   console.log('通过API判断不是协会会长')
          //   // this.loadAllOrganizations()
          // }
        }
        // else {
        //   console.error('获取用户角色失败:', res.message || '未知错误')
        //   // this.loadAllOrganizations()
        // }
      }).catch(err => {
        console.error('获取用户角色出错:', err)
        // this.loadAllOrganizations()
      })
    },
    checkUserRole() {
      const userInfo = this.$store.getters.userInfo || {}
      const roles = userInfo.roles || []
      console.log('userInfo: ', userInfo)
      console.log('roles in OrgForm: ', roles)

      this.isHrRole = Array.isArray(roles) && roles.some(role => role.roleCode === 'hr')

      if (!this.isHrRole) {
        const permissionList = this.$store.getters.permissionList || []
        console.log('permissionList: ', permissionList)

        const hasOrgManagePermission = this.checkPermissionForHrRole(permissionList)
        if (hasOrgManagePermission) {
          this.isHrRole = true
          console.log('通过权限判断为协会会长')
        } else {
          this.fetchUserRolesFromAPI()
          return
        }
      }

      if (this.isHrRole) {
        console.log('是协会会长')
        this.getUserOrganizations()
      } else {
        console.log('不是协会会长')
        this.loadAllOrganizations()
      }
    },
    handleSearchSelectAsyncChange(value) {
      // switch (value) {
      //   case '部门能力提升':
      //     this.addActProjName = false;
      //     this.addCapacityBuildingProjName = true;
      //     break;
      //   case '其他项目':
      //     this.addCapacityBuildingProjName = false;
      //     // 显示对应的文本框允许添加实际的项目名
      //     this.addActProjName = true;
      //     break;
      //   default:
      //     this.addActProjName = false;
      //     this.addCapacityBuildingProjName = false;
      // }
    },
    add() {
      this.edit(this.modelDefault)
    },
    edit(record) {
      this.model = Object.assign({}, record)

      // 如果是HR角色且是新增操作，自动设置leaderId为当前用户ID
      if (this.isHrRole && !record.id) {
        this.model.leaderId = this.$store.getters.userInfo.id
      }

      this.visible = true
    },
    submitForm() {
      const that = this
      // 触发表单验证
      this.$refs.form.validate(valid => {
        if (valid) {
          that.confirmLoading = true
          let httpurl = ''
          let method = ''
          if (!this.model.id) {
            httpurl += this.url.add
            method = 'post'
          } else {
            httpurl += this.url.edit
            method = 'put'
          }
          httpAction(httpurl, this.model, method).then((res) => {
            if (res.success) {
              that.$message.success(res.message)
              that.$emit('ok')
            } else {
              that.$message.warning(res.message)
            }
          }).finally(() => {
            that.confirmLoading = false
          })
        }

      })
    }
  }
}
</script>