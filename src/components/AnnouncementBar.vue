<template>
  <div class="announcement-bar">
    <a-icon type="notification" class="announcement-icon" />
    <div class="announcement-content">
      <a-carousel autoplay :dots="false">
        <div v-for="(announcement, index) in announcements" :key="index">
          <span>{{ announcement }}</span>
        </div>
      </a-carousel>
    </div>
  </div>
</template>

<script>
export default {
  name: 'AnnouncementBar',
  data() {
    return {
      announcements: [
        '公告：本周末将举办校园环保志愿活动，欢迎大家积极报名参加！',
        '新学期社团招新活动即将开始，敬请期待！',
        '恭喜环保社团在上月志愿服务评比中获得第一名！'
      ]
    };
  }
};
</script>

<style scoped>
.announcement-bar {
  background-color: #f6c23e;
  color: #fff;
  padding: 12px 16px;
  border-radius: 4px;
  margin-bottom: 24px;
  position: relative;
  height: 48px;
  display: flex;
  align-items: center;
}

.announcement-icon {
  font-size: 20px;
  margin-right: 16px;
}

.announcement-content {
  flex: 1;
  overflow: hidden;
}

.ant-carousel {
  color: #fff;
  line-height: 24px;
}
</style> 