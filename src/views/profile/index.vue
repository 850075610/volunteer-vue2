<template>
  <div class="profile-container">
    <a-row :gutter="24">
      <!-- 左侧个人信息卡片 -->
      <a-col :span="8">
        <a-card class="profile-card">
          <div class="avatar-wrapper">
            <a-avatar :size="120" :src="userInfo.avatar" />
            <div class="upload-btn">
              <a-upload
                name="avatar"
                :show-upload-list="false"
                :before-upload="beforeAvatarUpload"
                @change="handleAvatarChange"
              >
                <a-button type="link">
                  <a-icon type="camera" />更换头像
                </a-button>
              </a-upload>
            </div>
          </div>

          <div class="user-info">
            <h2>{{ userInfo.name }}</h2>
            <p class="role">{{ getRoleText(userInfo.role) }}</p>
            <div class="stats">
              <div class="stat-item">
                <p class="number">{{ userInfo.activityCount }}</p>
                <p class="label">参与活动</p>
              </div>
              <div class="stat-item">
                <p class="number">{{ userInfo.totalHours }}</p>
                <p class="label">服务时长/小时</p>
              </div>
              <div class="stat-item">
                <p class="number">{{ userInfo.points }}</p>
                <p class="label">积分</p>
              </div>
            </div>
          </div>
        </a-card>

        <!-- 账号安全卡片 -->
        <a-card title="账号安全" class="security-card">
          <a-list>
            <a-list-item>
              <a-list-item-meta title="修改密码">
                <template slot="description">
                  定期修改密码有助于保护账号安全
                </template>
              </a-list-item-meta>
              <a-button type="link" @click="showPasswordModal">修改</a-button>
            </a-list-item>
            <a-list-item>
              <a-list-item-meta title="绑定手机">
                <template slot="description">
                  {{ userInfo.phone ? `已绑定：${userInfo.phone}` : '未绑定手机号' }}
                </template>
              </a-list-item-meta>
              <a-button type="link" @click="showPhoneModal">
                {{ userInfo.phone ? '修改' : '绑定' }}
              </a-button>
            </a-list-item>
            <a-list-item>
              <a-list-item-meta title="绑定邮箱">
                <template slot="description">
                  {{ userInfo.email ? `已绑定：${userInfo.email}` : '未绑定邮箱' }}
                </template>
              </a-list-item-meta>
              <a-button type="link" @click="showEmailModal">
                {{ userInfo.email ? '修改' : '绑定' }}
              </a-button>
            </a-list-item>
          </a-list>
        </a-card>
      </a-col>

      <!-- 右侧基本信息和认证信息 -->
      <a-col :span="16">
        <a-card title="基本信息" class="info-card">
          <a-form-model
            ref="baseForm"
            :model="baseForm"
            :rules="baseRules"
            :label-col="{ span: 4 }"
            :wrapper-col="{ span: 16 }"
          >
            <a-form-model-item label="姓名" prop="name">
              <a-input v-model="baseForm.name" />
            </a-form-model-item>
            <a-form-model-item label="性别" prop="gender">
              <a-radio-group v-model="baseForm.gender">
                <a-radio :value="1">男</a-radio>
                <a-radio :value="2">女</a-radio>
              </a-radio-group>
            </a-form-model-item>
            <a-form-model-item label="生日" prop="birthday">
              <a-date-picker v-model="baseForm.birthday" style="width: 100%" />
            </a-form-model-item>
            <a-form-model-item label="学院" prop="college">
              <a-input v-model="baseForm.college" />
            </a-form-model-item>
            <a-form-model-item label="专业" prop="major">
              <a-input v-model="baseForm.major" />
            </a-form-model-item>
            <a-form-model-item label="年级" prop="grade">
              <a-input v-model="baseForm.grade" />
            </a-form-model-item>
            <a-form-model-item label="个人简介" prop="bio">
              <a-textarea v-model="baseForm.bio" :rows="4" />
            </a-form-model-item>
            <a-form-model-item :wrapper-col="{ span: 16, offset: 4 }">
              <a-button type="primary" @click="handleBaseInfoSubmit">保存修改</a-button>
            </a-form-model-item>
          </a-form-model>
        </a-card>

        <a-card title="认证信息" class="cert-card">
          <a-descriptions :column="2">
            <a-descriptions-item label="认证状态">
              <a-tag :color="getCertStatusColor(userInfo.certStatus)">
                {{ getCertStatusText(userInfo.certStatus) }}
              </a-tag>
            </a-descriptions-item>
            <a-descriptions-item label="认证时间">
              {{ userInfo.certTime || '未认证' }}
            </a-descriptions-item>
            <a-descriptions-item label="学生证号">
              {{ userInfo.studentId || '未填写' }}
            </a-descriptions-item>
            <a-descriptions-item label="证件照片">
              <a-upload
                :file-list="certFiles"
                :before-upload="beforeCertUpload"
                @change="handleCertChange"
              >
                <a-button>
                  <a-icon type="upload" />上传证件照片
                </a-button>
              </a-upload>
            </a-descriptions-item>
          </a-descriptions>
        </a-card>
      </a-col>
    </a-row>

    <!-- 修改密码模态框 -->
    <a-modal
      v-model="passwordModal.visible"
      title="修改密码"
      @ok="handlePasswordSubmit"
    >
      <a-form-model
        ref="passwordForm"
        :model="passwordForm"
        :rules="passwordRules"
      >
        <a-form-model-item label="原密码" prop="oldPassword">
          <a-input-password v-model="passwordForm.oldPassword" />
        </a-form-model-item>
        <a-form-model-item label="新密码" prop="newPassword">
          <a-input-password v-model="passwordForm.newPassword" />
        </a-form-model-item>
        <a-form-model-item label="确认密码" prop="confirmPassword">
          <a-input-password v-model="passwordForm.confirmPassword" />
        </a-form-model-item>
      </a-form-model>
    </a-modal>

    <!-- 绑定手机模态框 -->
    <a-modal
      v-model="phoneModal.visible"
      title="绑定手机"
      @ok="handlePhoneSubmit"
    >
      <a-form-model
        ref="phoneForm"
        :model="phoneForm"
        :rules="phoneRules"
      >
        <a-form-model-item label="手机号" prop="phone">
          <a-input v-model="phoneForm.phone">
            <template slot="addonAfter">
              <a-button
                type="link"
                size="small"
                :disabled="!!phoneForm.countdown"
                @click="sendPhoneCode"
              >
                {{ phoneForm.countdown ? `${phoneForm.countdown}s` : '获取验证码' }}
              </a-button>
            </template>
          </a-input>
        </a-form-model-item>
        <a-form-model-item label="验证码" prop="code">
          <a-input v-model="phoneForm.code" />
        </a-form-model-item>
      </a-form-model>
    </a-modal>

    <!-- 绑定邮箱模态框 -->
    <a-modal
      v-model="emailModal.visible"
      title="绑定邮箱"
      @ok="handleEmailSubmit"
    >
      <a-form-model
        ref="emailForm"
        :model="emailForm"
        :rules="emailRules"
      >
        <a-form-model-item label="邮箱" prop="email">
          <a-input v-model="emailForm.email">
            <template slot="addonAfter">
              <a-button
                type="link"
                size="small"
                :disabled="!!emailForm.countdown"
                @click="sendEmailCode"
              >
                {{ emailForm.countdown ? `${emailForm.countdown}s` : '获取验证码' }}
              </a-button>
            </template>
          </a-input>
        </a-form-model-item>
        <a-form-model-item label="验证码" prop="code">
          <a-input v-model="emailForm.code" />
        </a-form-model-item>
      </a-form-model>
    </a-modal>
  </div>
</template>

<script>
export default {
  name: 'Profile',
  data() {
    return {
      userInfo: {
        avatar: '',
        name: '',
        role: '',
        activityCount: 0,
        totalHours: 0,
        points: 0,
        phone: '',
        email: '',
        certStatus: 0,
        certTime: '',
        studentId: ''
      },
      baseForm: {
        name: '',
        gender: 1,
        birthday: null,
        college: '',
        major: '',
        grade: '',
        bio: ''
      },
      baseRules: {
        name: [
          { required: true, message: '请输入姓名', trigger: 'blur' }
        ]
      },
      certFiles: [],
      passwordModal: {
        visible: false
      },
      passwordForm: {
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
      },
      passwordRules: {
        oldPassword: [
          { required: true, message: '请输入原密码', trigger: 'blur' }
        ],
        newPassword: [
          { required: true, message: '请输入新密码', trigger: 'blur' },
          { min: 6, message: '密码长度不能小于6位', trigger: 'blur' }
        ],
        confirmPassword: [
          { required: true, message: '请确认密码', trigger: 'blur' },
          {
            validator: (rule, value, callback) => {
              if (value !== this.passwordForm.newPassword) {
                callback(new Error('两次输入的密码不一致'))
              } else {
                callback()
              }
            },
            trigger: 'blur'
          }
        ]
      },
      phoneModal: {
        visible: false
      },
      phoneForm: {
        phone: '',
        code: '',
        countdown: 0
      },
      phoneRules: {
        phone: [
          { required: true, message: '请输入手机号', trigger: 'blur' },
          { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
        ],
        code: [
          { required: true, message: '请输入验证码', trigger: 'blur' }
        ]
      },
      emailModal: {
        visible: false
      },
      emailForm: {
        email: '',
        code: '',
        countdown: 0
      },
      emailRules: {
        email: [
          { required: true, message: '请输入邮箱', trigger: 'blur' },
          { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
        ],
        code: [
          { required: true, message: '请输入验证码', trigger: 'blur' }
        ]
      }
    }
  },
  methods: {
    getRoleText(role) {
      const texts = {
        admin: '管理员',
        organization: '社团负责人',
        volunteer: '志愿者'
      }
      return texts[role] || '未知'
    },
    getCertStatusColor(status) {
      const colors = {
        0: 'orange',
        1: 'green',
        2: 'red'
      }
      return colors[status] || 'blue'
    },
    getCertStatusText(status) {
      const texts = {
        0: '待审核',
        1: '已认证',
        2: '未通过'
      }
      return texts[status] || '未知'
    },
    beforeAvatarUpload(file) {
      // TODO: 实现头像上传前的验证
      return true
    },
    handleAvatarChange(info) {
      // TODO: 实现头像上传逻辑
    },
    beforeCertUpload(file) {
      // TODO: 实现证件照片上传前的验证
      return true
    },
    handleCertChange(info) {
      // TODO: 实现证件照片上传逻辑
    },
    async handleBaseInfoSubmit() {
      try {
        await this.$refs.baseForm.validate()
        // TODO: 实现基本信息保存逻辑
        this.$message.success('保存成功')
      } catch (error) {
        // 表单验证失败
      }
    },
    showPasswordModal() {
      this.passwordModal.visible = true
      this.passwordForm = {
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
      }
    },
    async handlePasswordSubmit() {
      try {
        await this.$refs.passwordForm.validate()
        // TODO: 实现修改密码逻辑
        this.$message.success('密码修改成功')
        this.passwordModal.visible = false
      } catch (error) {
        // 表单验证失败
      }
    },
    showPhoneModal() {
      this.phoneModal.visible = true
      this.phoneForm = {
        phone: this.userInfo.phone,
        code: '',
        countdown: 0
      }
    },
    async sendPhoneCode() {
      // TODO: 实现发送手机验证码逻辑
      this.startPhoneCountdown()
    },
    startPhoneCountdown() {
      this.phoneForm.countdown = 60
      const timer = setInterval(() => {
        if (this.phoneForm.countdown > 0) {
          this.phoneForm.countdown--
        } else {
          clearInterval(timer)
        }
      }, 1000)
    },
    async handlePhoneSubmit() {
      try {
        await this.$refs.phoneForm.validate()
        // TODO: 实现绑定手机逻辑
        this.$message.success('手机绑定成功')
        this.phoneModal.visible = false
        this.loadUserInfo()
      } catch (error) {
        // 表单验证失败
      }
    },
    showEmailModal() {
      this.emailModal.visible = true
      this.emailForm = {
        email: this.userInfo.email,
        code: '',
        countdown: 0
      }
    },
    async sendEmailCode() {
      // TODO: 实现发送邮箱验证码逻辑
      this.startEmailCountdown()
    },
    startEmailCountdown() {
      this.emailForm.countdown = 60
      const timer = setInterval(() => {
        if (this.emailForm.countdown > 0) {
          this.emailForm.countdown--
        } else {
          clearInterval(timer)
        }
      }, 1000)
    },
    async handleEmailSubmit() {
      try {
        await this.$refs.emailForm.validate()
        // TODO: 实现绑定邮箱逻辑
        this.$message.success('邮箱绑定成功')
        this.emailModal.visible = false
        this.loadUserInfo()
      } catch (error) {
        // 表单验证失败
      }
    },
    async loadUserInfo() {
      try {
        // TODO: 实现加载用户信息逻辑
      } catch (error) {
        this.$message.error('加载用户信息失败')
      }
    }
  },
  mounted() {
    this.loadUserInfo()
  }
}
</script>

<style lang="less" scoped>
.profile-container {
  padding: 24px;

  .profile-card {
    text-align: center;
    margin-bottom: 24px;

    .avatar-wrapper {
      position: relative;
      display: inline-block;
      margin: 24px 0;

      .upload-btn {
        margin-top: 16px;
      }
    }

    .user-info {
      h2 {
        margin: 16px 0 8px;
      }

      .role {
        color: #666;
        margin-bottom: 24px;
      }

      .stats {
        display: flex;
        justify-content: space-around;
        border-top: 1px solid #f0f0f0;
        padding-top: 24px;

        .stat-item {
          .number {
            font-size: 24px;
            color: #1890ff;
            margin-bottom: 8px;
          }

          .label {
            color: #666;
          }
        }
      }
    }
  }

  .security-card {
    margin-bottom: 24px;
  }

  .info-card {
    margin-bottom: 24px;
  }

  .cert-card {
    .ant-upload-list {
      margin-top: 8px;
    }
  }
}
</style>
