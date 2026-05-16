<template>
  <aside class="sidebar">
    <el-menu
      :default-active="activeIndex"
      class="el-menu-vertical"
      background-color="transparent"
      text-color="#333"
      active-text-color="#667eea"
      router
    >
      <el-menu-item index="/">
        <i class="el-icon-s-home"></i>
        <span slot="title">首页</span>
      </el-menu-item>

      <el-menu-item index="/competition">
        <i class="el-icon-trophy"></i>
        <span slot="title">赛事管理</span>
      </el-menu-item>

      <el-menu-item index="/team">
        <i class="el-icon-user-solid"></i>
        <span slot="title">球队管理</span>
      </el-menu-item>

      <el-menu-item index="/schedule">
        <i class="el-icon-date"></i>
        <span slot="title">赛程管理</span>
      </el-menu-item>

      <el-menu-item index="/match">
        <i class="el-icon-football"></i>
        <span slot="title">比赛记录</span>
      </el-menu-item>

      <el-menu-item index="/ranking">
        <i class="el-icon-medal"></i>
        <span slot="title">积分榜</span>
      </el-menu-item>

      <el-menu-item index="/statistics">
        <i class="el-icon-data-analysis"></i>
        <span slot="title">数据统计</span>
      </el-menu-item>
    </el-menu>
  </aside>
</template>

<script>
export default {
  name: "Sidebar",
  computed: {
    activeIndex() {
      return this.$route.path;
    },
  },
};
</script>

<style scoped>
.sidebar {
  width: 220px;
  background: linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.9) 0%,
    rgba(245, 247, 250, 0.9) 100%
  );
  border-radius: 15px;
  padding: 20px 0;
  backdrop-filter: blur(10px);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
}

.el-menu-vertical {
  border: none;
}

.el-menu-item {
  margin: 5px 10px;
  border-radius: 8px;
  transition: all 0.3s;
}

.el-menu-item:hover {
  background: linear-gradient(
    135deg,
    rgba(102, 126, 234, 0.1) 0%,
    rgba(118, 75, 162, 0.1) 100%
  );
}

.el-menu-item.is-active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white !important;
}

.el-menu-item.is-active i {
  color: white !important;
}

.el-menu-item i {
  color: #667eea;
}
</style>
