<template>
  <a-config-provider :locale="zhCN">
    <main-layout />
  </a-config-provider>
</template>

<script>
import MainLayout from "@/layouts/MainLayout.vue";
import zhCN from 'ant-design-vue/lib/locale-provider/zh_CN';

export default {
  name: 'App',
  components: {
    MainLayout
  },
  data() {
    return {
      zhCN
    };
  }
};
</script>

<style>
body {
  font-family: 'Nunito', 'Segoe UI', Roboto, Arial, sans-serif;
  background-color: #f8f9fc;
  color: #5a5c69;
}

/* 校园元素 */
.campus-decoration {
  position: absolute;
  opacity: 0.05;
  z-index: -1;
}

.campus-decoration.books {
  top: 10%;
  right: 5%;
  font-size: 10rem;
}

.campus-decoration.graduation-cap {
  bottom: 10%;
  left: 5%;
  font-size: 8rem;
}

.campus-decoration.school {
  top: 40%;
  left: 50%;
  transform: translateX(-50%);
  font-size: 12rem;
}
</style>