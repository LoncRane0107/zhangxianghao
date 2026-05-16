<template>
  <div class="ranking-container">
    <Header />

    <div class="container main-content">
      <div class="layout">
        <div class="sidebar-wrapper">
          <Sidebar />
        </div>

        <div class="content-wrapper">
          <div class="card">
            <div class="card-header">
              <h2 class="page-title">积分榜</h2>

              <div class="ranking-controls">
                <el-select
                  v-model="selectedCompetition"
                  placeholder="选择赛事"
                  style="width: 200px; margin-right: 10px"
                >
                  <el-option
                    v-for="comp in competitions"
                    :key="comp.id"
                    :label="comp.name"
                    :value="comp.id"
                  ></el-option>
                </el-select>

                <el-button
                  type="text"
                  icon="el-icon-refresh"
                  @click="calculateRankings"
                >
                  重新计算
                </el-button>
              </div>
            </div>

            <!-- 积分规则 -->
            <div class="rules-card">
              <div class="rules-title">
                <i class="el-icon-info"></i>
                <span>积分规则</span>
              </div>
              <div class="rules-content">
                <div class="rule-item">
                  <span class="rule-point">胜</span>
                  <span class="rule-desc">得3分</span>
                </div>
                <div class="rule-item">
                  <span class="rule-point">平</span>
                  <span class="rule-desc">得1分</span>
                </div>
                <div class="rule-item">
                  <span class="rule-point">负</span>
                  <span class="rule-desc">得0分</span>
                </div>
                <div class="rule-tip">
                  * 积分相同情况下，依次比较：净胜球 → 总进球 → 相互战绩
                </div>
              </div>
            </div>

            <!-- 积分榜表格 -->
            <div class="ranking-table">
              <div class="table-wrapper">
                <table class="ranking-table-main">
                  <thead>
                    <tr>
                      <th width="60">排名</th>
                      <th>球队</th>
                      <th width="70">赛</th>
                      <th width="70">胜</th>
                      <th width="70">平</th>
                      <th width="70">负</th>
                      <th width="80">进球</th>
                      <th width="80">失球</th>
                      <th width="80">净胜球</th>
                      <th width="80">积分</th>
                      <th width="120">近期战绩</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr
                      v-for="(team, index) in currentRankings"
                      :key="team.id"
                      :class="getRowClass(index)"
                    >
                      <td class="rank-cell">
                        <div class="rank-number" :class="getRankClass(index)">
                          {{ index + 1 }}
                        </div>
                      </td>
                      <td class="team-cell">
                        <div class="team-info">
                          <img :src="team.logo" class="team-logo" />
                          <div class="team-details">
                            <div class="team-name">{{ team.name }}</div>
                            <div class="team-coach">
                              主教练: {{ team.coach }}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>{{ team.matches }}</td>
                      <td>{{ team.wins }}</td>
                      <td>{{ team.draws }}</td>
                      <td>{{ team.losses }}</td>
                      <td>{{ team.goalsFor }}</td>
                      <td>{{ team.goalsAgainst }}</td>
                      <td
                        :class="
                          getGoalDiffClass(team.goalsFor - team.goalsAgainst)
                        "
                      >
                        {{ team.goalsFor - team.goalsAgainst }}
                      </td>
                      <td class="points-cell">
                        <span class="points">{{ team.points }}</span>
                      </td>
                      <td class="recent-form">
                        <div class="form-icons">
                          <span
                            v-for="(form, idx) in team.recentForm"
                            :key="idx"
                            :class="getFormClass(form)"
                            class="form-icon"
                          >
                            {{ form }}
                          </span>
                          <span
                            v-if="team.recentForm.length === 0"
                            class="no-data"
                            >-</span
                          >
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <!-- 分区说明 -->
            <div class="zone-explanation">
              <div class="zone-item">
                <div class="zone-color champions"></div>
                <div class="zone-text">冠军联赛区</div>
              </div>
              <div class="zone-item">
                <div class="zone-color europa"></div>
                <div class="zone-text">欧罗巴联赛区</div>
              </div>
              <div class="zone-item">
                <div class="zone-color relegation"></div>
                <div class="zone-text">降级区</div>
              </div>
            </div>
          </div>

          <!-- 详细统计 -->
          <div class="card">
            <h3>详细统计</h3>

            <div class="detailed-stats">
              <div class="stat-card">
                <div class="stat-header">
                  <div class="stat-title">攻击力最强</div>
                  <div class="stat-subtitle">场均进球最多</div>
                </div>
                <div class="stat-content">
                  <div
                    v-for="team in topAttackingTeams"
                    :key="team.id"
                    class="stat-item"
                  >
                    <div class="stat-team">
                      <img :src="team.logo" class="team-logo-small" />
                      <span>{{ team.name }}</span>
                    </div>
                    <div class="stat-value">
                      <span class="value">{{
                        team.goalsPerMatch.toFixed(2)
                      }}</span>
                      <div class="stat-bar">
                        <div
                          class="bar-fill"
                          :style="{
                            width:
                              (team.goalsPerMatch / maxGoalsPerMatch) * 100 +
                              '%',
                          }"
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div class="stat-card">
                <div class="stat-header">
                  <div class="stat-title">防守最佳</div>
                  <div class="stat-subtitle">场均失球最少</div>
                </div>
                <div class="stat-content">
                  <div
                    v-for="team in topDefensiveTeams"
                    :key="team.id"
                    class="stat-item"
                  >
                    <div class="stat-team">
                      <img :src="team.logo" class="team-logo-small" />
                      <span>{{ team.name }}</span>
                    </div>
                    <div class="stat-value">
                      <span class="value">{{
                        team.goalsConcededPerMatch.toFixed(2)
                      }}</span>
                      <div class="stat-bar">
                        <div
                          class="bar-fill defensive"
                          :style="{
                            width:
                              (team.goalsConcededPerMatch /
                                maxGoalsConcededPerMatch) *
                                100 +
                              '%',
                          }"
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div class="stat-card">
                <div class="stat-header">
                  <div class="stat-title">主场优势</div>
                  <div class="stat-subtitle">主场胜率最高</div>
                </div>
                <div class="stat-content">
                  <div
                    v-for="team in topHomeTeams"
                    :key="team.id"
                    class="stat-item"
                  >
                    <div class="stat-team">
                      <img :src="team.logo" class="team-logo-small" />
                      <span>{{ team.name }}</span>
                    </div>
                    <div class="stat-value">
                      <span class="value">{{ team.homeWinRate }}%</span>
                      <div class="stat-bar">
                        <div
                          class="bar-fill home"
                          :style="{ width: team.homeWinRate + '%' }"
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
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
  name: "Ranking",
  components: {
    Header,
    Sidebar,
  },
  data() {
    return {
      selectedCompetition: 1,
      rankings: [],
    };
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

    currentRankings() {
      return this.rankings.filter(
        (team) =>
          !this.selectedCompetition ||
          team.competitionId === this.selectedCompetition
      );
    },

    topAttackingTeams() {
      return [...this.currentRankings]
        .filter((team) => team.matches > 0)
        .map((team) => ({
          ...team,
          goalsPerMatch: team.goalsFor / team.matches,
        }))
        .sort((a, b) => b.goalsPerMatch - a.goalsPerMatch)
        .slice(0, 5);
    },

    topDefensiveTeams() {
      return [...this.currentRankings]
        .filter((team) => team.matches > 0)
        .map((team) => ({
          ...team,
          goalsConcededPerMatch: team.goalsAgainst / team.matches,
        }))
        .sort((a, b) => a.goalsConcededPerMatch - b.goalsConcededPerMatch)
        .slice(0, 5);
    },

    topHomeTeams() {
      return [...this.currentRankings]
        .filter((team) => team.homeMatches > 0)
        .map((team) => ({
          ...team,
          homeWinRate: Math.round((team.homeWins / team.homeMatches) * 100),
        }))
        .sort((a, b) => b.homeWinRate - a.homeWinRate)
        .slice(0, 5);
    },

    maxGoalsPerMatch() {
      if (this.topAttackingTeams.length === 0) return 1;
      return Math.max(...this.topAttackingTeams.map((t) => t.goalsPerMatch));
    },

    maxGoalsConcededPerMatch() {
      if (this.topDefensiveTeams.length === 0) return 1;
      return Math.max(
        ...this.topDefensiveTeams.map((t) => t.goalsConcededPerMatch)
      );
    },
  },
  methods: {
    // 计算积分榜
    calculateRankings() {
      const rankings = [];

      // 为每个球队初始化统计
      this.teams.forEach((team) => {
        const teamStats = {
          id: team.id,
          name: team.name,
          logo: team.logo,
          coach: team.coach,
          competitionId: 1, // 简化处理，假设都属于第一个赛事
          matches: 0,
          wins: 0,
          draws: 0,
          losses: 0,
          goalsFor: 0,
          goalsAgainst: 0,
          points: 0,
          homeMatches: 0,
          homeWins: 0,
          recentForm: [], // 最近5场战绩
        };
        rankings.push(teamStats);
      });

      // 处理比赛记录
      this.matches.forEach((match) => {
        const schedule = this.schedules.find((s) => s.id === match.scheduleId);
        if (!schedule) return;

        const homeTeam = rankings.find((t) => t.id === schedule.homeTeamId);
        const awayTeam = rankings.find((t) => t.id === schedule.awayTeamId);

        if (!homeTeam || !awayTeam) return;

        // 更新比赛场次
        homeTeam.matches++;
        awayTeam.matches++;
        homeTeam.homeMatches++;

        // 更新进球数
        homeTeam.goalsFor += match.homeScore;
        homeTeam.goalsAgainst += match.awayScore;
        awayTeam.goalsFor += match.awayScore;
        awayTeam.goalsAgainst += match.homeScore;

        // 判断胜负
        if (match.homeScore > match.awayScore) {
          // 主队胜
          homeTeam.wins++;
          homeTeam.points += 3;
          homeTeam.homeWins++;
          awayTeam.losses++;

          homeTeam.recentForm.push("W");
          awayTeam.recentForm.push("L");
        } else if (match.homeScore < match.awayScore) {
          // 客队胜
          awayTeam.wins++;
          awayTeam.points += 3;
          homeTeam.losses++;

          homeTeam.recentForm.push("L");
          awayTeam.recentForm.push("W");
        } else {
          // 平局
          homeTeam.draws++;
          awayTeam.draws++;
          homeTeam.points += 1;
          awayTeam.points += 1;

          homeTeam.recentForm.push("D");
          awayTeam.recentForm.push("D");
        }

        // 保持最近5场战绩
        if (homeTeam.recentForm.length > 5) homeTeam.recentForm.shift();
        if (awayTeam.recentForm.length > 5) awayTeam.recentForm.shift();
      });

      // 按积分排序
      rankings.sort((a, b) => {
        if (b.points !== a.points) return b.points - a.points;
        const aDiff = a.goalsFor - a.goalsAgainst;
        const bDiff = b.goalsFor - b.goalsAgainst;
        if (bDiff !== aDiff) return bDiff - aDiff;
        return b.goalsFor - a.goalsFor;
      });

      this.rankings = rankings;
    },

    // 获取行样式
    getRowClass(index) {
      if (index < 2) return "champions-league";
      if (index < 5) return "europa-league";
      if (index >= this.currentRankings.length - 2) return "relegation";
      return "";
    },

    // 获取排名样式
    getRankClass(index) {
      if (index === 0) return "rank-1";
      if (index === 1) return "rank-2";
      if (index === 2) return "rank-3";
      return "";
    },

    // 获取净胜球样式
    getGoalDiffClass(diff) {
      if (diff > 0) return "positive";
      if (diff < 0) return "negative";
      return "";
    },

    // 获取战绩样式
    getFormClass(form) {
      if (form === "W") return "win";
      if (form === "D") return "draw";
      if (form === "L") return "loss";
      return "";
    },
  },
  mounted() {
    this.calculateRankings();
  },
};
</script>

<style scoped>
.ranking-container {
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

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.ranking-controls {
  display: flex;
  align-items: center;
}

/* 规则卡片 */
.rules-card {
  background: linear-gradient(135deg, #fdfcfb 0%, #e2d1c3 100%);
  border-radius: 10px;
  padding: 20px;
  margin-bottom: 20px;
  border-left: 4px solid #667eea;
}

.rules-title {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
}

.rules-title i {
  color: #667eea;
  margin-right: 8px;
  font-size: 18px;
}

.rules-title span {
  font-weight: bold;
  color: #333;
}

.rules-content {
  display: flex;
  align-items: center;
  gap: 20px;
  flex-wrap: wrap;
}

.rule-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.rule-point {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
}

.rule-desc {
  color: #333;
  font-weight: 500;
}

.rule-tip {
  font-size: 12px;
  color: #666;
  font-style: italic;
  margin-top: 10px;
  flex-basis: 100%;
}

/* 积分榜表格 */
.ranking-table {
  background: white;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

.table-wrapper {
  overflow-x: auto;
}

.ranking-table-main {
  width: 100%;
  border-collapse: collapse;
}

.ranking-table-main th {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 15px 10px;
  text-align: center;
  font-weight: 500;
  border-right: 1px solid rgba(255, 255, 255, 0.1);
}

.ranking-table-main th:first-child {
  border-top-left-radius: 10px;
}

.ranking-table-main th:last-child {
  border-top-right-radius: 10px;
  border-right: none;
}

.ranking-table-main td {
  padding: 12px 10px;
  text-align: center;
  border-bottom: 1px solid #f0f0f0;
  transition: background-color 0.3s;
}

.ranking-table-main tr:hover td {
  background-color: #f9f9f9;
}

/* 特殊行样式 */
.ranking-table-main tr.champions-league td {
  background-color: rgba(76, 175, 80, 0.05);
  border-left: 3px solid #4caf50;
}

.ranking-table-main tr.europa-league td {
  background-color: rgba(33, 150, 243, 0.05);
  border-left: 3px solid #2196f3;
}

.ranking-table-main tr.relegation td {
  background-color: rgba(244, 67, 54, 0.05);
  border-left: 3px solid #f44336;
}

.rank-cell {
  text-align: center;
}

.rank-number {
  display: inline-block;
  width: 30px;
  height: 30px;
  line-height: 30px;
  border-radius: 50%;
  font-weight: bold;
  color: white;
}

.rank-1 {
  background: linear-gradient(135deg, #ffd700 0%, #ffa500 100%);
}

.rank-2 {
  background: linear-gradient(135deg, #c0c0c0 0%, #a0a0a0 100%);
}

.rank-3 {
  background: linear-gradient(135deg, #cd7f32 0%, #a0522d 100%);
}

.team-cell {
  text-align: left;
  padding-left: 20px !important;
}

.team-info {
  display: flex;
  align-items: center;
  gap: 15px;
}

.team-logo {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #eee;
}

.team-details {
  display: flex;
  flex-direction: column;
}

.team-name {
  font-weight: bold;
  color: #333;
  margin-bottom: 3px;
}

.team-coach {
  font-size: 12px;
  color: #666;
}

.points-cell {
  font-weight: bold;
}

.points {
  display: inline-block;
  padding: 5px 15px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 15px;
  min-width: 40px;
}

.recent-form {
  text-align: center;
}

.form-icons {
  display: flex;
  gap: 5px;
  justify-content: center;
}

.form-icon {
  width: 24px;
  height: 24px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 12px;
}

.form-icon.win {
  background: linear-gradient(135deg, #4caf50 0%, #2e7d32 100%);
  color: white;
}

.form-icon.draw {
  background: linear-gradient(135deg, #ff9800 0%, #ef6c00 100%);
  color: white;
}

.form-icon.loss {
  background: linear-gradient(135deg, #f44336 0%, #c62828 100%);
  color: white;
}

.no-data {
  color: #999;
  font-style: italic;
}

/* 净胜球样式 */
.positive {
  color: #4caf50;
  font-weight: bold;
}

.negative {
  color: #f44336;
  font-weight: bold;
}

/* 分区说明 */
.zone-explanation {
  display: flex;
  gap: 30px;
  margin-top: 20px;
  padding: 15px;
  background: rgba(255, 255, 255, 0.8);
  border-radius: 8px;
}

.zone-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.zone-color {
  width: 20px;
  height: 20px;
  border-radius: 4px;
}

.zone-color.champions {
  background: #4caf50;
}

.zone-color.europa {
  background: #2196f3;
}

.zone-color.relegation {
  background: #f44336;
}

.zone-text {
  color: #333;
  font-size: 14px;
}

/* 详细统计 */
.detailed-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  margin-top: 20px;
}

.stat-card {
  background: white;
  border-radius: 10px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.stat-header {
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 2px solid #f0f0f0;
}

.stat-title {
  font-size: 18px;
  font-weight: bold;
  color: #333;
  margin-bottom: 5px;
}

.stat-subtitle {
  font-size: 12px;
  color: #666;
}

.stat-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 15px;
  padding: 8px 0;
}

.stat-item:last-child {
  margin-bottom: 0;
}

.stat-team {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;
}

.team-logo-small {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  object-fit: cover;
}

.stat-value {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 150px;
}

.stat-value .value {
  width: 40px;
  text-align: right;
  font-weight: bold;
  color: #333;
}

.stat-bar {
  flex: 1;
  height: 8px;
  background: #f0f0f0;
  border-radius: 4px;
  overflow: hidden;
}

.stat-bar .bar-fill {
  height: 100%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 4px;
  transition: width 0.5s ease;
}

.stat-bar .bar-fill.defensive {
  background: linear-gradient(135deg, #4caf50 0%, #2e7d32 100%);
}

.stat-bar .bar-fill.home {
  background: linear-gradient(135deg, #ff9800 0%, #ef6c00 100%);
}
</style>
