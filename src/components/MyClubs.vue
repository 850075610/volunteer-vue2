<template>
  <div class="my-clubs">
    <a-card class="content-section">
      <div slot="title">
        <a-icon type="user" />
        我的社团
      </div>

      <a-tabs defaultActiveKey="1">
        <a-tab-pane key="1" tab="已加入社团">
          <a-empty v-if="joinedClubs.length === 0" description="您还没有加入任何社团" />

          <div v-else>
            <a-card v-for="(club, index) in joinedClubs" :key="index" class="club-card">
              <a-row>
                <a-col :span="18">
                  <div class="club-header">
                    <h3 class="club-title">{{ club.name }}</h3>
                    <a-tag :color="getTagColor(club.type)">{{ getClubType(club.type) }}</a-tag>
                  </div>
                  <h4 class="club-subtitle">
                    <span>加入时间：{{ club.joinDate }}</span>
                    <span class="ml-3">身份：{{ club.role }}</span>
                  </h4>
                  <p class="club-description">{{ club.description }}</p>
                </a-col>
                <a-col :span="6" class="club-actions">
                  <div class="text-center mb-3">
                    <a-progress type="circle" :percent="club.activityRate" :width="80" />
                    <div class="mt-2">活动参与率</div>
                  </div>
                  <a-button type="danger" @click="quitClub(club)">
                    <a-icon type="logout" />
                    退出社团
                  </a-button>
                </a-col>
              </a-row>
            </a-card>
          </div>
        </a-tab-pane>

        <a-tab-pane key="2" tab="申请中社团">
          <a-empty v-if="pendingClubs.length === 0" description="您没有正在申请的社团" />

          <div v-else>
            <a-list
              itemLayout="horizontal"
              :dataSource="pendingClubs"
            >
              <a-list-item slot="renderItem" slot-scope="item">
                <a-list-item-meta
                  :title="item.name"
                  :description="`申请时间：${item.applyDate} | 状态：${item.status}`"
                />
                <a-button type="danger" size="small" @click="cancelApply(item)">
                  <a-icon type="close" />
                  取消申请
                </a-button>
              </a-list-item>
            </a-list>
          </div>
        </a-tab-pane>
      </a-tabs>
    </a-card>
  </div>
</template>

<script>
import { getAction, postAction } from '@/api/manage'

export default {
  name: 'MyClubs',
  data() {
    return {
      loading: false,
      joinedClubs: [],
      pendingClubs: [],
      url: {
        list: '/orgMember/organizationMember/list',
        quit: '/orgMember/organizationMember/quit',
        cancel: '/orgMember/organizationMember/cancel'
      }
    }
  },
  methods: {
    // 加载我的社团数据
    loadMyClubs() {
      this.loading = true
      const params = {
        userId: this.$store.getters.userInfo.id,
        pageNo: 1,
        pageSize: 100
      }

      getAction(this.url.list, params).then(res => {
        if (res.success) {
          // 分离已加入和待审核的社团
          const allClubs = res.result.records || []
          this.joinedClubs = allClubs.filter(club => club.status === 1).map(club => ({
            id: club.organizationId,
            name: club.organization,
            type: club.organizationType,
            joinDate: club.joinTime,
            role: club.role_dictText,
            description: club.organizationDescription,
            activityRate: club.activityRate || 0
          }))

          this.pendingClubs = allClubs.filter(club => club.status === 0).map(club => ({
            id: club.organizationId,
            name: club.organization,
            applyDate: club.createTime,
            status: '审核中'
          }))
        } else {
          this.$message.error(res.message || '获取社团数据失败')
        }
      }).catch(err => {
        console.error('获取社团数据失败:', err)
        this.$message.error('获取社团数据失败')
      }).finally(() => {
        this.loading = false
      })
    },

    getClubType(type) {
      const typeMap = {
        public: '公益类',
        art: '文艺类',
        academic: '学术类'
      }
      return typeMap[type] || '其他'
    },

    getTagColor(type) {
      const colorMap = {
        public: 'green',
        art: 'purple',
        academic: 'blue'
      }
      return colorMap[type] || 'default'
    },

    // 退出社团
    quitClub(club) {
      this.$confirm({
        title: '确定要退出该社团吗？',
        content: `您确定要退出"${club.name}"吗？退出后需要重新申请才能加入。`,
        okText: '确定退出',
        okType: 'danger',
        cancelText: '取消',
        onOk: () => {
          let param = new FormData()
          param.append('organizationId', club.id)
          postAction(this.url.quit, param).then(res => {
            if (res.success) {
              this.$message.success(`您已成功退出"${club.name}"`)
              this.loadMyClubs() // 重新加载数据
              this.sendNotification({
                type: 'club_quit',
                title: '社团退出成功',
                content: `您已成功退出"${club.name}"社团`,
                clubId: club.id,
                status: 'success'
              })
            } else {
              this.$message.error(res.message || '退出失败')
              this.sendNotification({
                type: 'club_quit',
                title: '社团退出失败',
                content: res.message || '退出失败',
                clubId: club.id,
                status: 'error'
              })
            }
          })
        }
      })
    },

    // 取消申请
    cancelApply(club) {
      let param = new FormData()
      param.append('organizationId', club.id)
      postAction(this.url.cancel, param).then(res => {
        if (res.success) {
          this.$message.success(`您已取消申请"${club.name}"`)
          this.loadMyClubs() // 重新加载数据
          this.sendNotification({
            type: 'club_apply_cancel',
            title: '取消申请成功',
            content: `您已成功取消申请"${club.name}"社团`,
            clubId: club.id,
            status: 'success'
          })
        } else {
          this.$message.error(res.message || '取消申请失败')
          this.sendNotification({
            type: 'club_apply_cancel',
            title: '取消申请失败',
            content: res.message || '取消申请失败',
            clubId: club.id,
            status: 'error'
          })
        }
      })
    },
    
    // 发送通知
    sendNotification(notification) {
      postAction('/sys/annountCement/send', {
        title: notification.title,
        msgContent: notification.content,
        msgCategory: 'club',
        msgType: notification.type,
        priority: 'M',
        msgAbstract: notification.content,
        sendStatus: '1',
        sendTime: new Date().getTime(),
        clubId: notification.clubId,
        status: notification.status,
        userId: this.$store.getters.userInfo.id
      }).then(res => {
        if (res.success) {
          console.log('通知发送成功')
        }
      })
    }
  },
  created() {
    this.loadMyClubs()
  }
}
</script>

<style scoped>
.content-section {
  margin-bottom: 24px;
}

.club-card {
  margin-bottom: 16px;
}

.club-header {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
}

.club-title {
  margin: 0;
  font-size: 18px;
  margin-right: 12px;
}

.club-subtitle {
  color: rgba(0, 0, 0, 0.45);
  font-size: 14px;
  margin-bottom: 12px;
}

.club-description {
  margin-bottom: 0;
}

.club-actions {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.ml-3 {
  margin-left: 16px;
}

.mb-3 {
  margin-bottom: 16px;
}

.mt-2 {
  margin-top: 8px;
}

.text-center {
  text-align: center;
}

.events {
  list-style: none;
  margin: 0;
  padding: 0;
}

.events .ant-badge-status {
  width: 100%;
  overflow: hidden;
  font-size: 12px;
  white-space: nowrap;
  text-overflow: ellipsis;
}
</style>