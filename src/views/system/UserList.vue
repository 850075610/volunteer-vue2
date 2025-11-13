<template>
  <a-card :bordered="false">

    <!-- 查询区域 -->
    <div class="table-page-search-wrapper">
      <a-form layout="inline" @keyup.enter.native="searchQuery">
        <a-row :gutter="24">

          <a-col :md="6" :sm="12">
            <a-form-item label="账号">
              <!--<a-input placeholder="请输入账号查询" v-model="queryParam.username"></a-input>-->
              <j-input placeholder="输入账号模糊查询" v-model="queryParam.username"></j-input>
            </a-form-item>
          </a-col>

          <a-col :md="6" :sm="8">
            <a-form-item label="性别">
              <a-select v-model="queryParam.sex" placeholder="请选择性别">
                <a-select-option value="">请选择</a-select-option>
                <a-select-option value="1">男</a-select-option>
                <a-select-option value="2">女</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>


          <template v-if="toggleSearchStatus">
            <a-col :md="6" :sm="8">
              <a-form-item label="真实名字">
                <a-input placeholder="请输入真实名字" v-model="queryParam.realname"></a-input>
              </a-form-item>
            </a-col>

            <a-col :md="6" :sm="8">
              <a-form-item label="手机号码">
                <a-input placeholder="请输入手机号码查询" v-model="queryParam.phone"></a-input>
              </a-form-item>
            </a-col>

            <a-col :md="6" :sm="8">
              <a-form-item label="用户状态">
                <a-select v-model="queryParam.status" placeholder="请选择">
                  <a-select-option value="">请选择</a-select-option>
                  <a-select-option value="1">正常</a-select-option>
                  <a-select-option value="2">冻结</a-select-option>
                </a-select>
              </a-form-item>
            </a-col>
          </template>

          <a-col :md="6" :sm="8">
            <span style="float: left;overflow: hidden;" class="table-page-search-submitButtons">
              <a-button type="primary" @click="searchQuery" icon="search">查询</a-button>
              <a-button type="primary" @click="searchReset" icon="reload" style="margin-left: 8px">重置</a-button>
              <a @click="handleToggleSearch" style="margin-left: 8px">
                {{ toggleSearchStatus ? '收起' : '展开' }}
                <a-icon :type="toggleSearchStatus ? 'up' : 'down'"/>
              </a>
            </span>
          </a-col>

        </a-row>
      </a-form>
    </div>

    <!-- 操作按钮区域 -->
    <div class="table-operator" style="border-top: 5px">
      <a-button @click="handleAdd" type="primary" icon="plus">添加用户</a-button>
      <a-button type="primary" icon="download" @click="handleExportXls('用户信息')">导出</a-button>
      <a-upload name="file" :showUploadList="false" :multiple="false" :headers="tokenHeader" :action="importExcelUrl"
                @change="handleImportExcel">
        <a-button type="primary" icon="import">导入</a-button>
      </a-upload>
      <j-third-app-button biz-type="user" :selected-row-keys="selectedRowKeys" syncToApp syncToLocal
                          @sync-finally="onSyncFinally"/>
      <!--      <a-button type="primary" icon="hdd" @click="recycleBinVisible=true">回收站</a-button>-->
      <a-dropdown v-if="selectedRowKeys.length > 0">
        <a-menu slot="overlay" @click="handleMenuClick">
          <a-menu-item key="1">
            <a-icon type="delete" @click="batchDel"/>
            删除
          </a-menu-item>
          <a-menu-item key="2">
            <a-icon type="lock" @click="batchFrozen('2')"/>
            冻结
          </a-menu-item>
          <a-menu-item key="3">
            <a-icon type="unlock" @click="batchFrozen('1')"/>
            解冻
          </a-menu-item>
        </a-menu>
        <a-button style="margin-left: 8px">
          批量操作
          <a-icon type="down"/>
        </a-button>
      </a-dropdown>
      <!--      <j-super-query :fieldList="superQueryFieldList" @handleSuperQuery="handleSuperQuery"/>-->
    </div>

    <!-- table区域-begin -->
    <div>
      <div class="ant-alert ant-alert-info" style="margin-bottom: 16px;">
        <i class="anticon anticon-info-circle ant-alert-icon"></i>已选择&nbsp;<a
        style="font-weight: 600">{{ selectedRowKeys.length }}</a>项&nbsp;&nbsp;
        <a style="margin-left: 24px" @click="onClearSelected">清空</a>
      </div>

      <a-table
        ref="table"
        bordered
        size="middle"
        rowKey="id"
        :columns="columns"
        :dataSource="dataSource"
        :pagination="ipagination"
        :loading="loading"
        :rowSelection="{selectedRowKeys: selectedRowKeys, onChange: onSelectChange}"
        @change="handleTableChange">

        <template slot="avatarslot" slot-scope="text, record, index">
          <div class="anty-img-wrap">
            <a-avatar shape="square" :src="getAvatarView(record.avatar)" icon="user"/>
          </div>
        </template>

        <span slot="action" slot-scope="text, record">
          <a @click="handleEdit(record)">编辑</a>

          <a-divider type="vertical"/>

          <a-dropdown>
            <a class="ant-dropdown-link">
              更多 <a-icon type="down"/>
            </a>
            <a-menu slot="overlay">
              <a-menu-item>
                <a href="javascript:;" @click="handleDetail(record)">详情</a>
              </a-menu-item>

              <a-menu-item>
                <a href="javascript:;" @click="handleChangePassword(record.username)">密码</a>
              </a-menu-item>

              <a-menu-item>
                <a-popconfirm title="确定删除吗?" @confirm="() => handleDelete(record.id)">
                  <a>删除</a>
                </a-popconfirm>
              </a-menu-item>

              <a-menu-item v-if="record.status==1">
                <a-popconfirm title="确定冻结吗?" @confirm="() => handleFrozen(record.id,2,record.username)">
                  <a>冻结</a>
                </a-popconfirm>
              </a-menu-item>

              <a-menu-item v-if="record.status==2">
                <a-popconfirm title="确定解冻吗?" @confirm="() => handleFrozen(record.id,1,record.username)">
                  <a>解冻</a>
                </a-popconfirm>
              </a-menu-item>

            </a-menu>
          </a-dropdown>
        </span>


      </a-table>
    </div>
    <!-- table区域-end -->

    <user-modal ref="modalForm" @ok="modalFormOk"></user-modal>

    <password-modal ref="passwordmodal" @ok="passwordModalOk"></password-modal>

    <sys-user-agent-modal ref="sysUserAgentModal"></sys-user-agent-modal>

    <!-- 用户回收站 -->
    <user-recycle-bin-modal :visible.sync="recycleBinVisible" @ok="modalFormOk"/>

  </a-card>
</template>

<script>
import UserModal from './modules/UserModal'
import PasswordModal from './modules/PasswordModal'
import {putAction, getAction, getFileAccessHttpUrl} from '@/api/manage';
import {frozenBatch} from '@/api/api'
import {JeecgListMixin} from '@/mixins/JeecgListMixin'
import SysUserAgentModal from "./modules/SysUserAgentModal";
import JInput from '@/components/jeecg/JInput'
import UserRecycleBinModal from './modules/UserRecycleBinModal'
import JSuperQuery from '@/components/jeecg/JSuperQuery'
import JThirdAppButton from '@/components/jeecgbiz/thirdApp/JThirdAppButton'

export default {
  name: "UserList",
  mixins: [JeecgListMixin],
  components: {
    JThirdAppButton,
    SysUserAgentModal,
    UserModal,
    PasswordModal,
    JInput,
    UserRecycleBinModal,
    JSuperQuery
  },
  data() {
    return {
      description: '这是用户管理页面',
      queryParam: {},
      recycleBinVisible: false,
      isHrRole: false, // 是否为协会会长
      managedOrgIds: [], // 管理的协会ID列表
      orgMemberUserIds: [], // 协会成员用户ID列表
      columns: [
        /*{
          title: '#',
          dataIndex: '',
          key:'rowIndex',
          width:60,
          align:"center",
          customRender:function (t,r,index) {
            return parseInt(index)+1;
          }
        },*/
        {
          title: '用户账号',
          align: "center",
          dataIndex: 'username',
          width: 120,
          sorter: true
        },
        {
          title: '用户姓名',
          align: "center",
          width: 100,
          dataIndex: 'realname',
        },
        {
          title: '头像',
          align: "center",
          width: 120,
          dataIndex: 'avatar',
          scopedSlots: {customRender: "avatarslot"}
        },

        {
          title: '性别',
          align: "center",
          width: 80,
          dataIndex: 'sex_dictText',
          sorter: true
        },
        {
          title: '生日',
          align: "center",
          width: 100,
          dataIndex: 'birthday'
        },
        {
          title: '手机号码',
          align: "center",
          width: 100,
          dataIndex: 'phone'
        },
        {
          title: '协会',
          align: "center",
          width: 180,
          dataIndex: 'orgCodeTxt'
        },
        {
          title: '负责协会',
          align: "center",
          width: 180,
          dataIndex: 'departIds_dictText'
        },
        {
          title: '状态',
          align: "center",
          width: 80,
          dataIndex: 'status_dictText'
        },
        {
          title: '操作',
          dataIndex: 'action',
          scopedSlots: {customRender: 'action'},
          align: "center",
          width: 170
        }

      ],
      superQueryFieldList: [
        {type: 'input', value: 'username', text: '用户账号',},
        {type: 'input', value: 'realname', text: '用户姓名',},
        {type: 'select', value: 'sex', dbType: 'int', text: '性别', dictCode: 'sex'},
      ],
      url: {
        syncUser: "/act/process/extActProcess/doSyncUser",
        list: "/sys/user/list",
        delete: "/sys/user/delete",
        deleteBatch: "/sys/user/deleteBatch",
        exportXlsUrl: "/sys/user/exportXls",
        importExcelUrl: "sys/user/importExcel",
        getUserOrgs: "/organization/organization/list", // 获取用户管理的协会
        getOrgMembers: "/orgMember/organizationMember/list", // 获取协会成员
      },
    }
  },
  computed: {
    importExcelUrl: function () {
      return `${window._CONFIG['domianURL']}/${this.url.importExcelUrl}`;
    }
  },
  created() {
    this.checkUserRole();
  },
  methods: {
    // 检查用户角色
    checkUserRole() {
      const userInfo = this.$store.getters.userInfo || {};
      const roles = userInfo.roles || [];
      console.log("userInfo: ", userInfo);
      console.log("roles: ", roles);

      // 检查是否为协会会长
      this.isHrRole = Array.isArray(roles) && roles.some(role => role.roleCode === 'hr');

      // 如果roles为空或没有找到hr角色，尝试从permissionList中检查
      if (!this.isHrRole) {
        const permissionList = this.$store.getters.permissionList || [];
        console.log("permissionList: ", permissionList);

        const hasOrgManagePermission = this.checkPermissionForHrRole(permissionList);
        if (hasOrgManagePermission) {
          this.isHrRole = true;
          console.log("通过权限判断为协会会长");
        } else {
          // 如果仍然无法确定，直接从API获取用户角色
          this.fetchUserRolesFromAPI();
          return; // 提前返回，等待API响应
        }
      }

      if (this.isHrRole) {
        console.log("是协会会长，获取管理的协会");
        this.getUserOrganizations();
      } else {
        console.log("不是协会会长，加载所有用户");
        this.loadData();
      }
    },

    // 检查用户是否有协会管理相关的权限
    checkPermissionForHrRole(permissionList) {
      if (!Array.isArray(permissionList)) {
        return false;
      }

      // 递归检查权限列表
      const checkPermissions = (list) => {
        for (const item of list) {
          // 检查权限编码是否包含协会管理相关的关键字
          if (item.perms && (
            item.perms.includes('organization:manage') ||
            item.perms.includes('hr:') ||
            item.perms.includes('club:leader')
          )) {
            return true;
          }

          // 递归检查子权限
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

    // 从API直接获取用户角色
    fetchUserRolesFromAPI() {
      const username = this.$store.getters.userInfo.username;
      if (!username) {
        console.error('无法获取用户名，无法获取角色信息');
        return;
      }

      // 调用获取用户角色的API
      getAction('/sys/user/queryUserRoles', {username: username}).then(res => {
        if (res.success && res.result) {
          console.log("API获取的角色: ", res.result);
          // 检查是否有hr角色
          this.isHrRole = Array.isArray(res.result) && res.result.some(role => role.roleCode === 'hr');

          if (this.isHrRole) {
            console.log("通过API判断为协会会长");
            this.getUserOrganizations();
          } else {
            console.log("通过API判断不是协会会长");
            // 不是协会会长，加载所有用户
            this.loadData();
          }
        } else {
          console.error('获取用户角色失败:', res.message || '未知错误');
          // 默认加载所有用户
          this.loadData();
        }
      }).catch(err => {
        console.error('获取用户角色出错:', err);
        // 出错时默认加载所有用户
        this.loadData();
      });
    },

    // 获取用户管理的协会
    getUserOrganizations() {
      const userId = this.$store.getters.userInfo.id;

      const params = {
        leaderId: userId,
        status: 1,
        pageSize: 100 // 设置一个较大的值，以获取所有用户管理的协会
      };

      getAction(this.url.getUserOrgs, params).then(res => {
        if (res.success && res.result && res.result.records) {
          // 保存用户管理的协会ID列表
          this.managedOrgIds = res.result.records.map(org => org.id);
          console.log("管理的协会IDs: ", this.managedOrgIds);

          if (this.managedOrgIds.length > 0) {
            // 获取这些协会的所有成员
            this.getOrganizationMembers();
          } else {
            // 如果没有管理的协会，则加载所有用户
            this.loadData();
          }
        } else {
          console.error('获取用户管理的协会失败:', res.message || '未知错误');
          this.$message.error('获取用户管理的协会失败，请联系管理员');
          // 加载所有用户数据
          this.loadData();
        }
      }).catch(err => {
        console.error('获取用户管理的协会出错:', err);
        this.$message.error('获取用户管理的协会失败，请联系管理员');
        // 加载所有用户数据
        this.loadData();
      });
    },

    // 获取协会成员
    getOrganizationMembers() {
      // 构建查询参数，查询所有状态为已通过的成员
      const params = {
        status: 1, // 已通过的成员
        pageSize: 500, // 设置一个较大的值，以获取所有成员
      };

      // 查询所有协会成员
      getAction(this.url.getOrgMembers, params).then(res => {
        if (res.success && res.result && res.result.records) {
          // 过滤出当前用户管理的协会的成员
          const members = res.result.records.filter(member =>
            this.managedOrgIds.includes(member.organizationId)
          );

          // 提取成员的用户ID
          this.orgMemberUserIds = members.map(member => member.userId);
          console.log("协会成员用户IDs: ", this.orgMemberUserIds);

          // 加载用户数据
          this.loadData();
        } else {
          console.error('获取协会成员失败:', res.message || '未知错误');
          this.$message.error('获取协会成员失败，请联系管理员');
          // 加载所有用户数据
          this.loadData();
        }
      }).catch(err => {
        console.error('获取协会成员出错:', err);
        this.$message.error('获取协会成员失败，请联系管理员');
        // 加载所有用户数据
        this.loadData();
      });
    },

    // 重写loadData方法，添加协会会长过滤逻辑
    loadData(arg) {
      if (!this.url.list) {
        this.$message.error('请设置url.list属性!')
        return
      }
      // 加载数据 若传入参数1则加载第一页的内容
      if (arg === 1) {
        this.ipagination.current = 1;
      }

      let params = this.getQueryParams(); // 查询条件

      // 如果是协会会长，添加过滤条件
      if (this.isHrRole && this.orgMemberUserIds && this.orgMemberUserIds.length > 0) {
        // 添加查询参数，只查询属于自己管理协会的用户
        params.code = this.orgMemberUserIds.join(',');
      }

      this.loading = true;
      getAction(this.url.list, params).then((res) => {
        if (res.success) {
          this.dataSource = res.result.records;
          this.ipagination.total = res.result.total;
        } else {
          this.$message.warning(res.message);
        }
        this.loading = false;
      })
    },

    getAvatarView: function (avatar) {
      return getFileAccessHttpUrl(avatar)
    },

    batchFrozen: function (status) {
      if (this.selectedRowKeys.length <= 0) {
        this.$message.warning('请选择一条记录！');
        return false;
      } else {
        let ids = "";
        let that = this;
        let isAdmin = false;
        that.selectionRows.forEach(function (row) {
          if (row.username == 'admin') {
            isAdmin = true;
          }
        });
        if (isAdmin) {
          that.$message.warning('管理员账号不允许此操作,请重新选择！');
          return;
        }
        that.selectedRowKeys.forEach(function (val) {
          ids += val + ",";
        });
        that.$confirm({
          title: "确认操作",
          content: "是否" + (status == 1 ? "解冻" : "冻结") + "选中账号?",
          onOk: function () {
            frozenBatch({ids: ids, status: status}).then((res) => {
              if (res.success) {
                that.$message.success(res.message);
                that.loadData();
                that.onClearSelected();
              } else {
                that.$message.warning(res.message);
              }
            });
          }
        });
      }
    },
    handleMenuClick(e) {
      if (e.key == 1) {
        this.batchDel();
      } else if (e.key == 2) {
        this.batchFrozen(2);
      } else if (e.key == 3) {
        this.batchFrozen(1);
      }
    },
    handleFrozen: function (id, status, username) {
      let that = this;
      //TODO 后台校验管理员角色
      if ('admin' == username) {
        that.$message.warning('管理员账号不允许此操作！');
        return;
      }
      frozenBatch({ids: id, status: status}).then((res) => {
        if (res.success) {
          that.$message.success(res.message);
          that.loadData();
        } else {
          that.$message.warning(res.message);
        }
      });
    },
    handleChangePassword(username) {
      this.$refs.passwordmodal.show(username);
    },
    passwordModalOk() {
      //TODO 密码修改完成 不需要刷新页面，可以把datasource中的数据更新一下
    },
    onSyncFinally({isToLocal}) {
      // 同步到本地时刷新下数据
      if (isToLocal) {
        this.loadData()
      }
    },
  }

}
</script>
<style scoped>
@import '~@assets/less/common.less'
</style>