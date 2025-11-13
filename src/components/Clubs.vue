<template>
  <div class="clubs">
    <a-card class="content-section">
      <div slot="title">
        <a-icon type="team" />
        社团信息
      </div>

      <div class="filter-row">
        <a-input-search
          placeholder="搜索社团..."
          style="width: 300px"
          @search="onSearch"
        />
        <a-radio-group v-model="clubType" buttonStyle="solid">
          <a-radio-button value="all">全部社团</a-radio-button>
          <a-radio-button value="public">公益类</a-radio-button>
          <a-radio-button value="art">文艺类</a-radio-button>
          <a-radio-button value="academic">学术类</a-radio-button>
        </a-radio-group>
      </div>

      <a-row :gutter="16">
        <a-col :span="12" v-for="(club, index) in filteredClubs" :key="index">
          <a-card class="club-card">
            <div class="club-header">
              <h3 class="club-title">{{ club.name }}</h3>
              <a-tag :color="getTagColor(club.type)">{{ getClubType(club.type) }}</a-tag>
            </div>
            <h4 class="club-subtitle">协会会长：{{ club.leader }} | 成立时间：{{ club.createTime }}</h4>
            <p class="club-description">{{ club.description }}</p>
            <div class="club-footer">
              <div>
                <a-icon type="team" />
                成员数: {{ club.members }}人
              </div>
              <a-button
                type="primary"
                @click="applyClub(club)"
                :disabled="isApplyButtonDisabled(club)"
              >
                <a-icon type="user-add" />
                {{ getApplyButtonText(club) }}
              </a-button>
            </div>
          </a-card>
        </a-col>
      </a-row>

      <div class="pagination">
        <a-pagination
          :current="current"
          :total="total"
          :pageSize="pageSize"
          @change="onChange"
        />
      </div>
    </a-card>
  </div>
</template>

<script>
import { postAction, getAction } from '@api/manage'

export default {
  name: 'Clubs',
  data() {
    return {
      clubType: 'all',
      searchValue: '',
      current: 1,
      pageSize: 4,
      total: 0,
      clubs: [],
      clubApplicationStatus: {},
      url: {
        list: '/organization/organization/list',
        apply: '/orgMember/organizationMember/applyEnter',
        status: '/orgMember/organizationMember/getApplicationStatus'
      },
      loading: false
    }
  },
  computed: {
    filteredClubs() {
      let result = this.clubs

      if (this.clubType !== 'all') {
        result = result.filter(club => club.type === this.clubType)
      }

      if (this.searchValue) {
        const searchLower = this.searchValue.toLowerCase()
        result = result.filter(club =>
          club.name.toLowerCase().includes(searchLower) ||
          club.description.toLowerCase().includes(searchLower)
        )
      }

      return result
    }
  },
  methods: {
    loadData() {
      this.loading = true;
      const params = {
        pageNo: this.current,
        pageSize: this.pageSize
      };

      if (this.searchValue) {
        params.name = this.searchValue;
      }

      if (this.clubType !== 'all') {
        params.type = this.clubType;
      }

      getAction(this.url.list, params)
        .then(res => {
          if (res.success) {
            this.clubs = res.result.records || [];
            this.total = res.result.total || 0;
          } else {
            this.$message.error(res.message || '获取社团列表失败');
          }
        })
        .catch(err => {
          console.error('获取社团列表失败:', err);
          this.$message.error('获取社团列表失败');
        })
        .finally(() => {
          this.loading = false;
        });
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
    onSearch(value) {
      this.searchValue = value;
      this.current = 1;
      this.loadData();
    },
    onChange(page) {
      this.current = page;
      this.loadData();
    },
    async getClubApplicationStatus() {
      try {
        const res = await getAction(this.url.status)
        if (res.success) {
          this.clubApplicationStatus = res.result || {}
        }
      } catch (error) {
        console.error('获取社团申请状态失败:', error)
      }
    },
    getApplyButtonText(club) {
      const status = this.clubApplicationStatus[club.id]
      if (status === 'member') return '已加入'
      if (status === 'pending') return '已申请'
      return '申请加入'
    },
    isApplyButtonDisabled(club) {
      const status = this.clubApplicationStatus[club.id]
      return status === 'member' || status === 'pending'
    },
    async applyClub(club) {
      try {
        const res = await postAction(this.url.apply, club)
        if (res.success) {
          this.$message.success(`您已成功申请加入"${club.name}"，请等待协会会长审核`)
          this.clubApplicationStatus[club.id] = 'pending'

          this.sendNotification({
            type: 'club_apply',
            title: '社团申请成功',
            content: `您已成功申请加入"${club.name}"社团，请等待管理员审核`,
            clubId: club.id,
            status: 'success'
          })
        } else {
          this.$message.error(res.message || '申请失败')
          this.sendNotification({
            type: 'club_apply',
            title: '社团申请失败',
            content: `申请加入"${club.name}"社团失败：${res.message || '未知错误'}`,
            clubId: club.id,
            status: 'error'
          })
        }
      } catch (error) {
        console.error('申请加入社团失败:', error)
        this.$message.error('申请失败，请稍后重试')
      }
    },
    sendNotification(notification) {
      postAction('/sys/annountCement/send', {
        title: notification.title,
        msgContent: notification.content,
        msgCategory: 'club',
        msgType: notification.type,
        priority: 'M',
        msgAbstract: notification.content,
        sendStatus: '1',
        sendTime: new Date(),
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
    this.loadData();
    this.getClubApplicationStatus();
  }
}
</script>

<style scoped>
.content-section {
  margin-bottom: 24px;
}

.filter-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 24px;
}

.club-card {
  margin-bottom: 16px;
  height: 100%;
}

.club-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.club-title {
  margin: 0;
  font-size: 18px;
}

.club-subtitle {
  color: rgba(0, 0, 0, 0.45);
  font-size: 14px;
  margin-bottom: 12px;
}

.club-description {
  margin-bottom: 16px;
}

.club-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.pagination {
  text-align: center;
  margin-top: 24px;
}
</style>