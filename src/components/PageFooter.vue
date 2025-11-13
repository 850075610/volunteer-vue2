<template>
  <div class="page-footer">
    <a-divider/>
    <a-row :gutter="16">
      <a-col :span="8">
        <h4>校园志愿者系统</h4>
        <p>致力于促进校园志愿服务，培养学生志愿精神</p>
      </a-col>
      <a-col :span="8">
        <h4>联系我们</h4>
        <p>
          <a-icon type="mail"/>
          volunteer@school.edu.cn<br>
          <a-icon type="phone"/>
          123-4567-8910
        </p>
      </a-col>
      <a-col :span="8">
        <h4>关注我们</h4>
        <div class="social-icons">
          <a-icon type="wechat"/>
          <a-icon type="qq"/>
          <a-icon type="weibo"/>
        </div>
      </a-col>
    </a-row>
    <!--    <div class="copyright">-->
    <!--      © 2025 校园志愿者系统 版权所有-->
    <!--    </div>-->
  </div>
</template>

<script>
export default {
  name: 'PageFooter'
};
</script>

<style scoped>
.page-footer {
  margin-top: 48px;
  color: rgba(0, 0, 0, 0.65);
}

h4 {
  font-size: 16px;
  margin-bottom: 12px;
}

p {
  font-size: 14px;
}

.social-icons {
  font-size: 24px;
}

.social-icons .anticon {
  margin-right: 16px;
  cursor: pointer;
}

.copyright {
  margin-top: 24px;
  text-align: center;
  font-size: 12px;
}
</style>