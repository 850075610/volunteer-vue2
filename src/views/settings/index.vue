<template>
  <div class="settings-container">
    <a-card title="系统设置">
      <a-tabs default-active-key="1">
        <!-- 基本设置 -->
        <a-tab-pane key="1" tab="基本设置">
          <a-form-model
            ref="basicForm"
            :model="basicForm"
            :label-col="{ span: 4 }"
            :wrapper-col="{ span: 16 }"
          >
            <a-form-model-item label="系统名称">
              <a-input v-model="basicForm.systemName" />
            </a-form-model-item>
            <a-form-model-item label="系统Logo">
              <a-upload
                name="logo"
                :show-upload-list="false"
                :before-upload="beforeLogoUpload"
                @change="handleLogoChange"
              >
                <img v-if="basicForm.logo" :src="basicForm.logo" class="logo-img" />
                <div v-else class="logo-uploader">
                  <a-icon type="plus" />
                  <div class="upload-text">上传Logo</div>
                </div>
              </a-upload>
            </a-form-model-item>
            <a-form-model-item label="系统描述">
              <a-textarea v-model="basicForm.description" :rows="4" />
            </a-form-model-item>
            <a-form-model-item label="联系方式">
              <a-input v-model="basicForm.contact" />
            </a-form-model-item>
            <a-form-model-item :wrapper-col="{ span: 16, offset: 4 }">
              <a-button type="primary" @click="saveBasicSettings">保存设置</a-button>
            </a-form-model-item>
          </a-form-model>
        </a-tab-pane>

        <!-- 活动设置 -->
        <a-tab-pane key="2" tab="活动设置">
          <a-form-model
            ref="activityForm"
            :model="activityForm"
            :label-col="{ span: 4 }"
            :wrapper-col="{ span: 16 }"
          >
            <a-form-model-item label="活动审核">
              <a-switch v-model="activityForm.requireReview" />
              <span class="setting-tip">开启后，新创建的活动需要管理员审核</span>
            </a-form-model-item>
            <a-form-model-item label="自动签退">
              <a-switch v-model="activityForm.autoCheckout" />
              <span class="setting-tip">开启后，活动结束时自动为志愿者签退</span>
            </a-form-model-item>
            <a-form-model-item label="签到范围">
              <a-input-number
                v-model="activityForm.checkInRange"
                :min="100"
                :max="1000"
                :step="100"
              />
              <span class="setting-tip">米，允许签到的最大距离范围</span>
            </a-form-model-item>
            <a-form-model-item label="提前签到">
              <a-input-number
                v-model="activityForm.earlyCheckIn"
                :min="0"
                :max="60"
              />
              <span class="setting-tip">分钟，允许提前签到的时间</span>
            </a-form-model-item>
            <a-form-model-item :wrapper-col="{ span: 16, offset: 4 }">
              <a-button type="primary" @click="saveActivitySettings">保存设置</a-button>
            </a-form-model-item>
          </a-form-model>
        </a-tab-pane>

        <!-- 积分设置 -->
        <a-tab-pane key="3" tab="积分设置">
          <a-form-model
            ref="pointsForm"
            :model="pointsForm"
            :label-col="{ span: 4 }"
            :wrapper-col="{ span: 16 }"
          >
            <a-form-model-item label="积分规则">
              <a-table
                :columns="pointsColumns"
                :data-source="pointsForm.rules"
                :pagination="false"
                size="small"
              >
                <template slot="points" slot-scope="text, record">
                  <a-input-number
                    v-model="record.points"
                    :min="0"
                    :max="100"
                  />
                </template>
                <template slot="action" slot-scope="text, record, index">
                  <a-button
                    type="link"
                    @click="removePointsRule(index)"
                    :disabled="!record.canDelete"
                  >
                    删除
                  </a-button>
                </template>
              </a-table>
              <a-button
                type="dashed"
                block
                @click="addPointsRule"
                style="margin-top: 16px"
              >
                <a-icon type="plus" />添加规则
              </a-button>
            </a-form-model-item>
            <a-form-model-item :wrapper-col="{ span: 16, offset: 4 }">
              <a-button type="primary" @click="savePointsSettings">保存设置</a-button>
            </a-form-model-item>
          </a-form-model>
        </a-tab-pane>

        <!-- 通知设置 -->
        <a-tab-pane key="4" tab="通知设置">
          <a-form-model
            ref="notificationForm"
            :model="notificationForm"
            :label-col="{ span: 4 }"
            :wrapper-col="{ span: 16 }"
          >
            <a-form-model-item label="邮件通知">
              <a-switch v-model="notificationForm.emailEnabled" />
              <span class="setting-tip">开启后，重要消息将通过邮件发送</span>
            </a-form-model-item>
            <a-form-model-item label="短信通知">
              <a-switch v-model="notificationForm.smsEnabled" />
              <span class="setting-tip">开启后，重要消息将通过短信发送</span>
            </a-form-model-item>
            <a-form-model-item label="SMTP服务器" v-if="notificationForm.emailEnabled">
              <a-input v-model="notificationForm.smtpServer" />
            </a-form-model-item>
            <a-form-model-item label="SMTP端口" v-if="notificationForm.emailEnabled">
              <a-input-number v-model="notificationForm.smtpPort" :min="1" :max="65535" />
            </a-form-model-item>
            <a-form-model-item label="发件邮箱" v-if="notificationForm.emailEnabled">
              <a-input v-model="notificationForm.emailAccount" />
            </a-form-model-item>
            <a-form-model-item label="邮箱密码" v-if="notificationForm.emailEnabled">
              <a-input-password v-model="notificationForm.emailPassword" />
            </a-form-model-item>
            <a-form-model-item :wrapper-col="{ span: 16, offset: 4 }">
              <a-button type="primary" @click="saveNotificationSettings">保存设置</a-button>
              <a-button style="margin-left: 16px" @click="testEmailSettings">
                测试邮件发送
              </a-button>
            </a-form-model-item>
          </a-form-model>
        </a-tab-pane>
      </a-tabs>
    </a-card>
  </div>
</template>

<script>
export default {
  name: 'SystemSettings',
  data() {
    return {
      basicForm: {
        systemName: '',
        logo: '',
        description: '',
        contact: ''
      },
      activityForm: {
        requireReview: true,
        autoCheckout: false,
        checkInRange: 200,
        earlyCheckIn: 30
      },
      pointsForm: {
        rules: []
      },
      pointsColumns: [
        { title: '规则名称', dataIndex: 'name' },
        { title: '积分值', dataIndex: 'points', scopedSlots: { customRender: 'points' } },
        { title: '操作', scopedSlots: { customRender: 'action' } }
      ],
      notificationForm: {
        emailEnabled: false,
        smsEnabled: false,
        smtpServer: '',
        smtpPort: 465,
        emailAccount: '',
        emailPassword: ''
      }
    }
  },
  methods: {
    beforeLogoUpload(file) {
      const isImage = file.type.startsWith('image/')
      if (!isImage) {
        this.$message.error('只能上传图片文件！')
      }
      const isLt2M = file.size / 1024 / 1024 < 2
      if (!isLt2M) {
        this.$message.error('图片大小不能超过 2MB！')
      }
      return isImage && isLt2M
    },
    handleLogoChange(info) {
      if (info.file.status === 'done') {
        this.basicForm.logo = info.file.response.url
        this.$message.success('Logo上传成功')
      }
    },
    async saveBasicSettings() {
      try {
        // TODO: 实现保存基本设置逻辑
        this.$message.success('基本设置保存成功')
      } catch (error) {
        this.$message.error('保存失败')
      }
    },
    async saveActivitySettings() {
      try {
        // TODO: 实现保存活动设置逻辑
        this.$message.success('活动设置保存成功')
      } catch (error) {
        this.$message.error('保存失败')
      }
    },
    addPointsRule() {
      this.pointsForm.rules.push({
        name: '',
        points: 0,
        canDelete: true
      })
    },
    removePointsRule(index) {
      this.pointsForm.rules.splice(index, 1)
    },
    async savePointsSettings() {
      try {
        // TODO: 实现保存积分设置逻辑
        this.$message.success('积分设置保存成功')
      } catch (error) {
        this.$message.error('保存失败')
      }
    },
    async saveNotificationSettings() {
      try {
        // TODO: 实现保存通知设置逻辑
        this.$message.success('通知设置保存成功')
      } catch (error) {
        this.$message.error('保存失败')
      }
    },
    async testEmailSettings() {
      try {
        // TODO: 实现测试邮件发送逻辑
        this.$message.success('测试邮件发送成功')
      } catch (error) {
        this.$message.error('发送失败')
      }
    },
    async loadSettings() {
      try {
        // TODO: 实现加载设置逻辑
      } catch (error) {
        this.$message.error('加载设置失败')
      }
    }
  },
  mounted() {
    this.loadSettings()
  }
}
</script>

<style lang="less" scoped>
.settings-container {
  padding: 24px;

  .logo-img {
    width: 200px;
    height: auto;
  }

  .logo-uploader {
    width: 200px;
    height: 200px;
    border: 1px dashed #d9d9d9;
    border-radius: 4px;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;

    &:hover {
      border-color: #1890ff;
    }

    .anticon {
      font-size: 32px;
      color: #999;
    }

    .upload-text {
      margin-top: 8px;
      color: #666;
    }
  }

  .setting-tip {
    margin-left: 8px;
    color: #999;
  }
}
</style>
