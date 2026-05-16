<template>
  <div class="home-container">
    <Header />

    <div class="container main-content">
      <div class="layout">
        <div class="sidebar-wrapper">
          <Sidebar />
        </div>

        <div class="content-wrapper">
          <div class="card">
            <h2 class="page-title">赛事概览</h2>

            <!-- 统计卡片 -->
            <div class="stats-grid">
              <div
                class="stat-card"
                style="
                  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                "
              >
                <div class="stat-icon">
                  <i class="el-icon-trophy"></i>
                </div>
                <div class="stat-info">
                  <div class="stat-value">{{ competitions.length }}</div>
                  <div class="stat-label">进行中赛事</div>
                </div>
              </div>

              <div
                class="stat-card"
                style="
                  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
                "
              >
                <div class="stat-icon">
                  <i class="el-icon-user-solid"></i>
                </div>
                <div class="stat-info">
                  <div class="stat-value">{{ teams.length }}</div>
                  <div class="stat-label">参赛球队</div>
                </div>
              </div>

              <div
                class="stat-card"
                style="
                  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
                "
              >
                <div class="stat-icon">
                  <i class="el-icon-date"></i>
                </div>
                <div class="stat-info">
                  <div class="stat-value">{{ schedules.length }}</div>
                  <div class="stat-label">已安排比赛</div>
                </div>
              </div>

              <div
                class="stat-card"
                style="
                  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
                "
              >
                <div class="stat-icon">
                  <i class="el-icon-football"></i>
                </div>
                <div class="stat-info">
                  <div class="stat-value">{{ matches.length }}</div>
                  <div class="stat-label">已完成比赛</div>
                </div>
              </div>
            </div>
          </div>

          <!-- 近期比赛 -->
          <div class="card">
            <div class="card-header">
              <h3>近期比赛</h3>
              <el-button type="text" @click="$router.push('/schedule')"
                >查看更多</el-button
              >
            </div>

            <el-table :data="recentMatches" style="width: 100%">
              <el-table-column prop="date" label="日期" width="120">
                <template slot-scope="scope">
                  {{ scope.row.date }}<br />
                  <small>{{ scope.row.time }}</small>
                </template>
              </el-table-column>
              <el-table-column label="对阵">
                <template slot-scope="scope">
                  <div class="match-info">
                    <div class="team">
                      <img
                        :src="getTeamLogo(scope.row.homeTeamId)"
                        class="team-logo"
                      />
                      <span>{{ getTeamName(scope.row.homeTeamId) }}</span>
                    </div>
                    <div class="score" v-if="scope.row.status === '已结束'">
                      {{ getMatchScore(scope.row.id) }}
                    </div>
                    <div class="vs" v-else>VS</div>
                    <div class="team">
                      <img
                        :src="getTeamLogo(scope.row.awayTeamId)"
                        class="team-logo"
                      />
                      <span>{{ getTeamName(scope.row.awayTeamId) }}</span>
                    </div>
                  </div>
                </template>
              </el-table-column>
              <el-table-column
                prop="venue"
                label="场地"
                width="150"
              ></el-table-column>
              <el-table-column prop="status" label="状态" width="100">
                <template slot-scope="scope">
                  <el-tag
                    :type="
                      scope.row.status === '已结束' ? 'success' : 'warning'
                    "
                    size="small"
                  >
                    {{ scope.row.status }}
                  </el-tag>
                </template>
              </el-table-column>
            </el-table>
          </div>

          <!-- 积分榜预览 -->
          <div class="card">
            <div class="card-header">
              <h3>积分榜（英超联赛）</h3>
              <el-button type="text" @click="$router.push('/ranking')"
                >查看完整排名</el-button
              >
            </div>

            <el-table :data="rankingPreview" style="width: 100%">
              <el-table-column
                type="index"
                label="排名"
                width="60"
              ></el-table-column>
              <el-table-column label="球队" width="180">
                <template slot-scope="scope">
                  <div class="team-info">
                    <img :src="scope.row.logo" class="team-logo-small" />
                    <span>{{ scope.row.name }}</span>
                  </div>
                </template>
              </el-table-column>
              <el-table-column
                prop="matches"
                label="赛"
                width="60"
              ></el-table-column>
              <el-table-column
                prop="wins"
                label="胜"
                width="60"
              ></el-table-column>
              <el-table-column
                prop="draws"
                label="平"
                width="60"
              ></el-table-column>
              <el-table-column
                prop="losses"
                label="负"
                width="60"
              ></el-table-column>
              <el-table-column
                prop="goals"
                label="进球"
                width="80"
              ></el-table-column>
              <el-table-column prop="points" label="积分" width="80">
                <template slot-scope="scope">
                  <strong>{{ scope.row.points }}</strong>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import Header from "@/components/common/Header.vue";
import Sidebar from "@/components/common/Sidebar.vue";

export default {
  name: "Home",
  components: {
    Header,
    Sidebar,
  },
  computed: {
    competitions() {
      return this.$store.state.competitions || [];
    },
    teams() {
      return this.$store.state.teams || [];
    },
    schedules() {
      return this.$store.state.schedules || [];
    },
    matches() {
      return this.$store.state.matches || [];
    },
    recentMatches() {
      // 获取最近的5场比赛
      return [...this.schedules]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5);
    },
    rankingPreview() {
      // 生成模拟积分榜数据
      return this.teams
        .map((team, index) => ({
          id: team.id,
          name: team.name,
          logo: team.logo,
          matches: 10,
          wins: 6 - index,
          draws: 2,
          losses: 2 + index,
          goals: 15 - index,
          points: (6 - index) * 3 + 2,
        }))
        .sort((a, b) => b.points - a.points);
    },
  },
  methods: {
    getTeamName(teamId) {
      const team = this.teams.find((t) => t.id === teamId);
      return team ? team.name : "未知球队";
    },
    getTeamLogo(teamId) {
      const team = this.teams.find((t) => t.id === teamId);
      return team ? team.logo : "https://via.placeholder.com/30";
    },
    getMatchScore(scheduleId) {
      const match = this.matches.find((m) => m.scheduleId === scheduleId);
      return match ? `${match.homeScore} - ${match.awayScore}` : "未开始";
    },
  },
};
</script>

<style scoped>
.home-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
}

.layout {
  display: flex;
  gap: 20px;
}

.sidebar-wrapper {
  width: 220px;
  flex-shrink: 0;
}

.content-wrapper {
  flex: 1;
  min-width: 0;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin: 20px 0;
}

.stat-card {
  display: flex;
  align-items: center;
  padding: 20px;
  border-radius: 10px;
  color: white;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
  transition: transform 0.3s;
}

.stat-card:hover {
  transform: translateY(-5px);
}

.stat-icon {
  font-size: 40px;
  margin-right: 20px;
  opacity: 0.9;
}

.stat-value {
  font-size: 32px;
  font-weight: bold;
  line-height: 1;
}

.stat-label {
  font-size: 14px;
  opacity: 0.9;
  margin-top: 5px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.card-header h3 {
  margin: 0;
  color: #333;
  font-size: 18px;
}

.match-info {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 0;
}

.team {
  display: flex;
  align-items: center;
  flex: 1;
}

.team:last-child {
  justify-content: flex-end;
}

.team-logo {
  width: 30px;
  height: 30px;
  margin-right: 10px;
}

.team-logo-small {
  width: 24px;
  height: 24px;
  margin-right: 8px;
}

.team-info {
  display: flex;
  align-items: center;
}

.score {
  font-size: 18px;
  font-weight: bold;
  margin: 0 20px;
  color: #333;
}

.vs {
  margin: 0 20px;
  color: #999;
  font-weight: bold;
}
</style>
