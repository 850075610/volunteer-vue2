<template>
  
  <div class="main-layout">
    <a-layout>
      <div class="header-combo">
        <!-- 城市图片 -->
        <div class="city-banner">
          <img src="@/assets/city-view.png" alt="城市天际线" class="banner-image">
          <!-- 左侧Logo和系统名称 -->
          <div class="logo-group">
            <img src="@/assets/logo.png" alt="LOGO" class="system-logo">
            <div class="system-info">
              <span class="main-title">校园志愿服务系统</span>
            </div>
          </div>
        </div>
      <!-- 顶部导航栏 -->
      <a-layout-header class="main-header" 
      
>  <div class="nav-wrapper">
          <!-- 导航菜单 -->
          <div class="nav-container">
          <a-menu
        mode="horizontal"
        :selected-keys="[currentTab]"
        @select="handleMenuSelect"
        class="red-nav-menu"
        style="display: flex; justify-content: space-between; width: 100%"
      >
      <a-menu-item key="dashboard">
              <a-icon type="home"/>
              首页
            </a-menu-item>
            
            <a-menu-item key="activities" class="active-item">
              <a-icon type="calendar"/>
              志愿活动
            </a-menu-item>
            
            <a-menu-item key="clubs">
              <a-icon type="team"/>
              社团信息
            </a-menu-item>
            
            <a-menu-item key="forum">
              <a-icon type="message"/>
              论坛交流
            </a-menu-item>
            
            <a-menu-item key="my-clubs">
              <a-icon type="user"/>
              我的社团
            </a-menu-item>
            
            <a-menu-item key="my-activities">
              <a-icon type="check-square"/>
              我的活动
            </a-menu-item>
            
            <a-menu-item key="rewards">
              <a-icon type="gift"/>
              积分奖励
            </a-menu-item>
            <a-menu-item key="my-notice">
              <a-icon type="notification"/>
              消息通知
            </a-menu-item>

      </a-menu>
          
        </div>
        <div class="user-panel-container">
      <a-avatar 
        :src="avatar || '/avatar2.jpg'" 
        :icon="avatar ? null : 'user'"
        class="user-avatar"
      />
      <a-dropdown>
        <a class="user-link">
          <span class="nickname">小美</span>
          <a-icon type="down" class="dropdown-icon"/>
        </a>
        <a-menu slot="overlay">
          <a-menu-item @click="handleProfile">个人资料</a-menu-item>
          <a-menu-item @click="handleSettings">设置</a-menu-item>
          <a-menu-divider/>
          <a-menu-item @click="handleLogout">退出登录</a-menu-item>
        </a-menu>
      </a-dropdown>
    </div>
  </div>

        
      </a-layout-header>
    </div>
      <!-- 内容区域 -->
      

      <div class="container">
          <div class="main-banner-container"> 
          <!-- 公告栏 -->
          <div class="announcement-bar" v-if="announcements.length > 0">
            <a-carousel autoplay>
              <div v-for="(item, index) in announcements" :key="index" @click="showAnnouncementDetail(item)">
                <!-- msgContent -->
                <a-alert 
                  :message="item.title" 
                  :description="item.titile" 
                  type="info" 
                  banner
                  class="clickable-alert"
                />
              </div>
            </a-carousel>
          </div>
          </div>

          <!-- 公告详情弹窗 -->
          <a-modal
            v-model="announcementModalVisible"
            :title="currentAnnouncement.title"
            @ok="handleAnnouncementModalOk"
            @cancel="handleAnnouncementModalCancel"
            :footer="null"
            width="600px"
          >
            <div class="announcement-detail">
              <h3>{{ currentAnnouncement.title }}</h3>
              <div class="announcement-meta">
                <span>发布时间：{{ currentAnnouncement.createTime }}</span>
                <span v-if="currentAnnouncement.sender">发布人：{{ currentAnnouncement.sender }}</span>
              </div>
              <div class="announcement-content" v-html="currentAnnouncement.msgContent"></div>
            </div>
          </a-modal>

          <!-- 轮播图 -->
          <div class="carousel-container">
            <a-carousel autoplay>
              <div slot="prevArrow">
                <a-icon type="left-circle"/>
              </div>
              <div slot="nextArrow">
                <a-icon type="right-circle"/>
              </div>
              <div class="carousel-slide">
                <img src="@/assets/banner1.png" alt="志愿服务宣传图1">
              </div>
              <div class="carousel-slide">
                <img src="@/assets/banner2.png" alt="志愿服务宣传图2">
              </div>
              <div class="carousel-slide">
                <img src="@/assets/banner3.png" alt="志愿服务宣传图3">
              </div>
              <!-- 其他轮播项保持结构一致 -->
            </a-carousel>
          </div>

          <!-- 主内容区 -->
          <div class="main-content">
            <component :is="currentComponent"></component>
          </div>

          <!-- 页脚 -->
          <page-footer class="footer"/>
        </div>
      </a-layout-content>
    </a-layout>
  </div>
</template>


<script>
import AnnouncementBar from '../components/AnnouncementBar.vue';
import Dashboard from '../components/Dashboard.vue';
import Activities from '../components/Activities.vue';
import Clubs from '../components/Clubs.vue';
import MyClubs from '../components/MyClubs.vue';
import MyActivities from '../components/MyActivities.vue';
import Rewards from '../components/Rewards.vue';
import Mynotice from '../components/Mynotice.vue';
import PageFooter from '../components/PageFooter.vue';
import {mapGetters, mapActions} from "vuex";
import {ACCESS_TOKEN, USER_NAME, USER_INFO} from "@/store/mutation-types";
import {Modal} from 'ant-design-vue';
import {getAction} from "@api/manage";
import ForumPostList from '@/views/forum/ForumPostList.vue'

export default {
  name: 'MainLayout',
  components: {
    AnnouncementBar,
    Dashboard,
    Activities,
    Clubs,
    MyClubs,
    MyActivities,
    Rewards,
    Mynotice,
    ForumPostList,
    PageFooter
  },
  data() {
    return {
      currentTab: 'dashboard',
      announcements: [],
      announcementModalVisible: false,
      currentAnnouncement: {}
    };
  }
  ,
  computed: {
    ...
      mapGetters(['nickname', 'avatar']),
    currentComponent() {
      const componentMap = {
        dashboard: 'Dashboard',
        activities: 'Activities',
        clubs: 'Clubs',
        forum: 'ForumPostList',
        'my-clubs': 'MyClubs',
        'my-activities': 'MyActivities',
        rewards: 'Rewards',
        'my-notice':'Mynotice'
      };
      return componentMap[this.currentTab];
    }
  }
  ,
  created() {
    this.loadAnnouncements()
  }
  ,
  methods: {
    ...
      mapActions(['Logout']),
    loadAnnouncements() {
      getAction('/sys/annountCement/list').then(res => {
        if (res.success) {
          this.announcements = res.result.records || []
        }
      })
    }
    ,
    handleMenuSelect(e) {
      this.currentTab = e.key;
    }
    ,

    // 个人资料点击处理
    handleProfile() {
      // this.$router.push('/account/settings');
      // 生成目标路由的完整 URL
      const route = this.$router.resolve({
        name: 'Profile',
        // params: { id: 123 },
        // query: { tab: 'settings' }
      });
      // 新窗口打开
      window.open(route.href, '_blank');
    }
    ,

    // 设置点击处理
    handleSettings() {
      // this.$router.push('/account/settings?tab=security');
      // 生成目标路由的完整 URL
      const route = this.$router.resolve({
        name: 'Setting',
        // params: { id: 123 },
        // query: { tab: 'settings' }
      });
      // 新窗口打开
      window.open(route.href, '_blank');
    }
    ,

    // 退出登录点击处理
    handleLogout() {
      Modal.confirm({
        title: '提示',
        content: '确定要退出登录吗？',
        okText: '确认',
        cancelText: '取消',
        onOk: () => {
          this.Logout().then(() => {
            this.$router.push({path: '/user/login'});
            this.$message.success('退出登录成功');
          }).catch(err => {
            this.$message.error('退出登录失败: ' + err.message);
          });
        }
      });
    }
    ,

    // 显示公告详情
    showAnnouncementDetail(announcement) {
      this.currentAnnouncement = announcement;
      this.announcementModalVisible = true;
    },

    // 处理弹窗确认
    handleAnnouncementModalOk() {
      this.announcementModalVisible = false;
    },

    // 处理弹窗取消
    handleAnnouncementModalCancel() {
      this.announcementModalVisible = false;
    }
  }
}
;
</script>

<style scoped>
body{background-image: linear-gradient(120deg, #a6c0fe 0%, #f68084 100%);}

.header-combo {
  position: relative;
  width: 100%;
}
.main-banner-container {
  margin-top: 80px; /* 根据导航栏实际高度调整 */
  position: relative;
  z-index: 99;
}
.top-banner {
  position: relative;
  height: 240px; /* 图片高度根据实际调整 */
  overflow: hidden;
}
.city-banner {
  width: 100%;
  height: 240px; /* 根据实际需要调整高度 */
  overflow: hidden;
  margin-bottom: 0;
  display: block; 
}
.baner-imagen {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 70%;
}
/* .announcement-bar{
  transform: translateY(-50px); 
} */
 /* 公告栏样式 */
/* .announcement-bar {
  margin: 0 auto;
  padding: 10px 0;
  max-width: 1200px;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  
}

.main-banner-container {
  margin-top: 0;
  position: relative;
  z-index: 99;

}

.carousel-container {
  margin: 0 auto;
  max-width: 1200px;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
}

.content {
  margin-top: 0 !important;
  
} */
.main-header {
  position: relative;
  margin-top: 0 !important; /* 移除160px的错误间距 */
  top: -1px; /* 补偿可能的边框重叠 */
}
.announcement-bar {
  position: relative;
  z-index: 100;
  margin: 0 auto;
  padding: 15px;
  max-width: 1200px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  margin-top: -1px !important;
  border-top-left-radius: 0 !important;
  border-top-right-radius: 0 !important;
  background: linear-gradient(to right, 
    rgba(255, 100, 100, 0.15), 
    rgba(255, 150, 150, 0.1),
    rgba(255, 100, 100, 0.15)) !important;}

  /* 轮播样式调整 */
  :deep(.ant-carousel) {
    .slick-slide {
      padding: 0 10px;
    }
  }
  
  /* 文字样式增强 */
  :deep(.ant-alert) {
    background: transparent !important;
    border: none !important;
    padding: 8px 15px !important;
  }
  :deep(.ant-alert-message) {
    font-size: 16px;
    font-weight: bold;
    color: #d00 !important;
  }
  :deep(.ant-alert-description) {
    font-size: 14px;
    color: #666 !important;
  }

.header-combo,
.main-banner-container {
  margin: 0 !important;
  padding: 0 !important;
}
.banner-image {
  vertical-align: bottom; /* 消除图片底部3px幽灵间隙 */
  display: block;
}


/* 增强文字可见性 */
.announcement-bar :deep(.ant-alert) {
  background: transparent !important;
  border: none !important;
}


.announcement-bar :deep(.ant-alert-message) {
  font-size: 16px;
  font-weight: bold;
  color: #1890ff !important;
}

.announcement-bar :deep(.ant-alert-description) {
  font-size: 14px;
  color: #666 !important;
}
/* 导航栏容器 */
.nav-wrapper {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  height: 100%;
  background: #d30505; /* 红色背景 */
}
.nav-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 1200px;
  margin-right: 20px;
  height: 100%;
}
/* 红色导航菜单 */
.red-nav-menu {
  max-width: 1200px;
  margin: 0 auto;
  background: transparent !important;
  border-bottom: none !important;
  line-height: 56px !important; /* 调整导航高度 */
}

.red-nav-menu :deep(.ant-menu-item) {
  color: #fff !important;
  font-size: 16px !important;
  padding: 0 25px !important;
  transition: all 0.3s;
}

/* 选中状态效果 */
.red-nav-menu :deep(.ant-menu-item-selected) {
  color: #ffd700 !important;
  border-bottom: 3px solid #ffd700 !important;
}

/* 鼠标悬停效果 */
.red-nav-menu :deep(.ant-menu-item:hover) {
  background: rgba(46, 153, 13, 0.1) !important;
}

.main-header .header-container {
  background: rgba(255,255,255,0.9); /* 半透明导航背景 */
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}
.logo-group {
  position: absolute; /* 绝对定位覆盖 */
  left: 5%; /* 左侧间距 */
  top: 20%; /* 垂直居中调整 */
  display: flex;
  align-items: center;
  z-index: 10; /* 确保在图片上方 */
  transform: translateY(-50%); /* 微调垂直位置 */
}

.system-logo {
  height: 50px;
  margin-right: 15px;
}

.system-info {
  margin-left: 20px;
  text-align: left;
}



.main-title {
  background: linear-gradient(145deg, #e63946, #ff5a5f);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  padding: 0 8px;
  font-size: 35px;
  font-family: "Microsoft YaHei Bold";
}

.main-layout {
  min-height: 100vh;
  background-color: linear-gradient(120deg, #a6c0fe 0%, #f68084 100%);

  /* background-color: #f5f5f5; */
 
}

/* 顶部状态栏 */
.header {
  padding: 0;
  height: auto;
  box-shadow: none;
  background: transparent;
}
.header-container {
  max-width: none !important;
  width: 100% !important;
}
.top-bar {
  background-color: #f8f8f8;
  padding: 8px 0;
  font-size: 12px;
  color: #666;
  border-bottom: 1px solid #e8e8e8;
}

.top-bar .container {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.welcome-text {
  margin-right: 20px;
}

.top-right {
  display: flex;
  align-items: center;
}

.help-link {
  margin-left: 15px;
  color: #666;
}

.help-link:hover {
  color: #e74c3c;
}

/* 主要导航区域 */
.main-header {
  background:rgb(219, 22, 22)!important;
  padding: 0 !important;
  height: 56px !important;
  line-height: 56px !important;
  margin-top: 0 !important; 
  box-shadow: 0 2px 8px rgba(0,0,0,0.2);/* 确保没有上边距 */}

.container {
  width: 1200px;
  margin: 0 auto;
  padding: 0 15px;
}

.main-header .container {
  display: flex;
  align-items: center;
  height: 80px;
}

.logo {
  display: flex;
  align-items: center;
  margin-right: 30px;
}

.logo-img {
  height: 50px;
  margin-right: 10px;
}

.logo-text {
  font-family: "微软雅黑", Microsoft YaHei, sans-serif; /* 新增字体 */
  color: #333;
  font-size: 18px;
  font-weight: bold;
}


.main-menu {
  flex: 1;
  justify-content: center !important;
}

.main-menu :deep(.ant-menu-item) {
  color: #333 !important;  /* 深色文字 */
  font-weight: 500;
}

.main-menu :deep(.ant-menu-item-selected) {
  color: #ffd700 !important; /* 选中项金色 */
  border-bottom: 2px solid #ffd700 !important;
}

.main-menu :deep(.ant-menu-item:hover) {
  background: rgba(255,255,255,0.2) !important;
}
:deep(.red-nav-menu.ant-menu-horizontal) {
  background: #d30505 !important;
  border-bottom: none !important;
}

/* 普通菜单项 */
:deep(.red-nav-menu.ant-menu-horizontal > .ant-menu-item) {
  color: white !important;
  font-size: 16px !important;
}

/* 选中状态 (确保特异性足够) */
:deep(.red-nav-menu.ant-menu-horizontal > .ant-menu-item-selected) {
  color: #ffd700 !important;
  border-bottom: 3px solid #ffd700 !important;
}

/* 悬停状态 */
:deep(.red-nav-menu.ant-menu-horizontal > .ant-menu-item:hover) {
  color: #ffeb3b !important;
  background: rgba(255,255,255,0.1) !important;
}
.ant-menu-horizontal.red-nav-menu > .ant-menu-item {
  color: white !important;
}
.ant-menu-horizontal.red-nav-menu > .ant-menu-item-selected {
  color: #ffd700 !important;
}

.header-right .ant-avatar {
  width: 32px;
  height: 32px;
  line-height: 32px;
  background-color: #f0f0f0;
  border: 1px solid #e8e8e8;
}

/* 用户名样式 */
.user-panel-container {
  display: flex;
  align-items: center;
  margin-left: auto; /* 确保靠右 */
  padding-left: 20px;
}
.user-panel .nickname {
  color: #fff;
  font-size: 14px;
  font-weight: normal;
}
.user-avatar {
  margin-right: 12px;
}
/* 下拉箭头样式 */
.user-panel .anticon-down {
  color: rgba(255,255,255,0.8);
  transition: all 0.3s;
}

/* 悬停效果 */
.user-panel:hover .nickname {
  color: #ffeb3b;
}
.user-panel:hover .anticon-down {
  color: #ffeb3b;
}

.user-panel {
  margin-left: 20px;
}

.user-link {
  color: #333;
  cursor: pointer;
  display: flex;
  align-items: center;
}

.nickname {
  margin-right: 8px;
  color: white;
}

.user-link:hover {
  color: #e74c3c;
}

/* 内容区域 */
.content {
  margin-top: 0 !important;
  height: 200px;
}

.ant-carousel{
  height: ;dth: 100px;
}

/* 轮播图 */
.carousel-container {
  margin: 0 auto 40px;
  max-width: 1200px;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
}

.carousel-slide {
  position: relative;
  height: 560px;
  background-color: #fff;
}

.carousel-slide img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.carousel-content {
  position: absolute;
  left: 0;
  bottom: 0;
  right: 0;
  padding: 20px;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0));
  color: #fff;
}

.carousel-content h2 {
  font-size: 24px;
  margin: 0 0 5px 0;
  color: #fff;
}

.carousel-content p {
  font-size: 16px;
  margin: 0;
  opacity: 0.9;
}

:deep(.ant-carousel .slick-dots) {
  bottom: 12px;
}

:deep(.ant-carousel .slick-dots li button) {
  background: rgba(255, 255, 255, 0.7);
  opacity: 0.4;
}

:deep(.ant-carousel .slick-dots li.slick-active button) {
  background: #fff;
  opacity: 1;
}

.main-content {
  background-color: #fff;
  border-radius: 4px;
  padding: 20px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.05);
  min-height: 600px;
}

.footer {
  margin-top: 20px;
  background-color: #fff;
  border-radius: 4px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.05);
  padding: 20px;
}

.clickable-alert {
  cursor: pointer;
  transition: all 0.3s;
}

.clickable-alert:hover {
  transform: translateY(-2px);
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.announcement-detail {
  padding: 20px;
}

.announcement-detail h3 {
  margin-bottom: 16px;
  color: #333;
  font-size: 18px;
}

.announcement-meta {
  margin-bottom: 20px;
  color: #666;
  font-size: 14px;
}

.announcement-meta span {
  margin-right: 20px;
}

.announcement-content {
  line-height: 1.6;
  color: #333;
}
</style>