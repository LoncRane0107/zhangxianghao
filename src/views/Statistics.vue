<template>
  <div class="statistics-container">
    <Header />

    <div class="container main-content">
      <div class="layout">
        <div class="sidebar-wrapper">
          <Sidebar />
        </div>

        <div class="content-wrapper">
          <div class="card">
            <div class="card-header">
              <h2 class="page-title">数据统计</h2>

              <el-select
                v-model="selectedCompetition"
                placeholder="选择赛事"
                style="width: 200px"
              >
                <el-option
                  v-for="comp in competitions"
                  :key="comp.id"
                  :label="comp.name"
                  :value="comp.id"
                ></el-option>
              </el-select>
            </div>

            <!-- 统计数据概览 -->
            <div class="stats-overview">
              <div class="overview-item">
                <div
                  class="overview-icon"
                  style="
                    background: linear-gradient(
                      135deg,
                      #667eea 0%,
                      #764ba2 100%
                    );
                  "
                >
                  <i class="el-icon-soccer"></i>
                </div>
                <div class="overview-content">
                  <div class="overview-value">{{ totalGoals }}</div>
                  <div class="overview-label">总进球数</div>
                </div>
              </div>

              <div class="overview-item">
                <div
                  class="overview-icon"
                  style="
                    background: linear-gradient(
                      135deg,
                      #f093fb 0%,
                      #f5576c 100%
                    );
                  "
                >
                  <i class="el-icon-star"></i>
                </div>
                <div class="overview-content">
                  <div class="overview-value">
                    {{ avgGoalsPerMatch.toFixed(2) }}
                  </div>
                  <div class="overview-label">场均进球</div>
                </div>
              </div>

              <div class="overview-item">
                <div
                  class="overview-icon"
                  style="
                    background: linear-gradient(
                      135deg,
                      #4facfe 0%,
                      #00f2fe 100%
                    );
                  "
                >
                  <i class="el-icon-trophy"></i>
                </div>
                <div class="overview-content">
                  <div class="overview-value">{{ homeWinsPercentage }}%</div>
                  <div class="overview-label">主场胜率</div>
                </div>
              </div>

              <div class="overview-item">
                <div
                  class="overview-icon"
                  style="
                    background: linear-gradient(
                      135deg,
                      #43e97b 0%,
                      #38f9d7 100%
                    );
                  "
                >
                  <i class="el-icon-medal"></i>
                </div>
                <div class="overview-content">
                  <div class="overview-value">{{ topScorerGoals }}</div>
                  <div class="overview-label">最佳射手进球</div>
                </div>
              </div>
            </div>

            <!-- 选项卡 -->
            <el-tabs v-model="activeTab" class="statistics-tabs">
              <el-tab-pane label="射手榜" name="scorers">
                <div class="tab-content">
                  <div class="top-scorers">
                    <div
                      v-for="(player, index) in topScorers"
                      :key="player.name"
                      class="scorer-card"
                      :class="getScorerRankClass(index)"
                    >
                      <div class="scorer-rank">{{ index + 1 }}</div>
                      <div class="scorer-info">
                        <div class="scorer-name">{{ player.name }}</div>
                        <div class="scorer-team">{{ player.team }}</div>
                      </div>
                      <div class="scorer-stats">
                        <div class="goals-count">
                          <span class="number">{{ player.goals }}</span>
                          <span class="label">进球</span>
                        </div>
                        <div class="assists-count" v-if="player.assists">
                          <span class="number">{{ player.assists }}</span>
                          <span class="label">助攻</span>
                        </div>
                      </div>
                      <div class="scorer-chart">
                        <div class="goals-bar">
                          <div
                            class="bar-fill"
                            :style="{
                              width: (player.goals / maxGoals) * 100 + '%',
                            }"
                          ></div>
                        </div>
                        <div class="goals-text">{{ player.goals }}球</div>
                      </div>
                    </div>
                  </div>

                  <!-- 射手榜表格 -->
                  <el-table
                    :data="scorersList"
                    style="width: 100%; margin-top: 20px"
                  >
                    <el-table-column
                      type="index"
                      label="排名"
                      width="80"
                    ></el-table-column>
                    <el-table-column label="球员" width="200">
                      <template slot-scope="scope">
                        <div class="player-cell">
                          <div class="player-name">{{ scope.row.name }}</div>
                          <div class="player-team">{{ scope.row.team }}</div>
                        </div>
                      </template>
                    </el-table-column>
                    <el-table-column
                      prop="goals"
                      label="进球"
                      width="100"
                      sortable
                    >
                      <template slot-scope="scope">
                        <span class="goals-badge">{{ scope.row.goals }}</span>
                      </template>
                    </el-table-column>
                    <el-table-column
                      prop="assists"
                      label="助攻"
                      width="100"
                    ></el-table-column>
                    <el-table-column
                      prop="matches"
                      label="出场"
                      width="100"
                    ></el-table-column>
                    <el-table-column label="场均进球" width="120">
                      <template slot-scope="scope">
                        {{ (scope.row.goals / scope.row.matches).toFixed(2) }}
                      </template>
                    </el-table-column>
                    <el-table-column label="进球效率">
                      <template slot-scope="scope">
                        <div class="efficiency-bar">
                          <div
                            class="efficiency-fill"
                            :style="{
                              width:
                                (scope.row.goals / scope.row.matches / 2) *
                                  100 +
                                '%',
                            }"
                          ></div>
                        </div>
                      </template>
                    </el-table-column>
                  </el-table>
                </div>
              </el-tab-pane>

              <el-tab-pane label="助攻榜" name="assists">
                <div class="tab-content">
                  <div class="assists-list">
                    <div
                      v-for="(player, index) in topAssists"
                      :key="player.name"
                      class="assist-item"
                    >
                      <div class="assist-rank">{{ index + 1 }}</div>
                      <div class="assist-player">
                        <div class="player-name">{{ player.name }}</div>
                        <div class="player-team">{{ player.team }}</div>
                      </div>
                      <div class="assist-stats">
                        <div class="assists-count">
                          <span class="number">{{ player.assists }}</span>
                          <span class="label">助攻</span>
                        </div>
                        <div class="goals-count">
                          <span class="number">{{ player.goals }}</span>
                          <span class="label">进球</span>
                        </div>
                      </div>
                      <div class="assist-chart">
                        <div class="assists-bar">
                          <div
                            class="bar-fill"
                            :style="{
                              width: (player.assists / maxAssists) * 100 + '%',
                            }"
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </el-tab-pane>

              <el-tab-pane label="球队统计" name="teamStats">
                <div class="tab-content">
                  <div class="team-stats-grid">
                    <div class="stat-card">
                      <div class="stat-card-header">
                        <h4>进攻统计</h4>
                      </div>
                      <div class="stat-card-body">
                        <div
                          class="stat-item"
                          v-for="team in offensiveTeams"
                          :key="team.id"
                        >
                          <div class="team-info">
                            <img :src="team.logo" class="team-logo" />
                            <span>{{ team.name }}</span>
                          </div>
                          <div class="stat-numbers">
                            <span class="value">{{
                              team.goalsPerMatch.toFixed(2)
                            }}</span>
                            <span class="label">场均进球</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div class="stat-card">
                      <div class="stat-card-header">
                        <h4>防守统计</h4>
                      </div>
                      <div class="stat-card-body">
                        <div
                          class="stat-item"
                          v-for="team in defensiveTeams"
                          :key="team.id"
                        >
                          <div class="team-info">
                            <img :src="team.logo" class="team-logo" />
                            <span>{{ team.name }}</span>
                          </div>
                          <div class="stat-numbers">
                            <span class="value">{{
                              team.goalsConcededPerMatch.toFixed(2)
                            }}</span>
                            <span class="label">场均失球</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div class="stat-card">
                      <div class="stat-card-header">
                        <h4>控球率</h4>
                      </div>
                      <div class="stat-card-body">
                        <div
                          class="stat-item"
                          v-for="team in possessionTeams"
                          :key="team.id"
                        >
                          <div class="team-info">
                            <img :src="team.logo" class="team-logo" />
                            <span>{{ team.name }}</span>
                          </div>
                          <div class="stat-numbers">
                            <span class="value">{{ team.possession }}%</span>
                            <div class="possession-bar">
                              <div
                                class="possession-fill"
                                :style="{ width: team.possession + '%' }"
                              ></div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </el-tab-pane>

              <el-tab-pane label="比赛统计" name="matchStats">
                <div class="tab-content">
                  <div class="match-stats">
                    <div class="stats-row">
                      <div class="stat-box">
                        <div class="stat-title">总比赛场次</div>
                        <div class="stat-value">{{ totalMatches }}</div>
                      </div>
                      <div class="stat-box">
                        <div class="stat-title">平均观众数</div>
                        <div class="stat-value">35,421</div>
                      </div>
                      <div class="stat-box">
                        <div class="stat-title">最多观众</div>
                        <div class="stat-value">76,098</div>
                      </div>
                    </div>

                    <div class="result-distribution">
                      <h4>比赛结果分布</h4>
                      <div class="distribution-chart">
                        <div class="chart-container">
                          <div class="pie-chart">
                            <div
                              class="pie-segment home-win"
                              :style="{
                                transform: `rotate(${homeWinAngle}deg)`,
                              }"
                            ></div>
                            <div
                              class="pie-segment away-win"
                              :style="{
                                transform: `rotate(${awayWinAngle}deg)`,
                              }"
                            ></div>
                            <div
                              class="pie-segment draw"
                              :style="{ transform: `rotate(${drawAngle}deg)` }"
                            ></div>
                            <div class="pie-center"></div>
                          </div>
                          <div class="chart-legend">
                            <div class="legend-item">
                              <span class="legend-color home-win"></span>
                              <span class="legend-label"
                                >主队胜 {{ homeWinsPercentage }}%</span
                              >
                            </div>
                            <div class="legend-item">
                              <span class="legend-color away-win"></span>
                              <span class="legend-label"
                                >客队胜 {{ awayWinsPercentage }}%</span
                              >
                            </div>
                            <div class="legend-item">
                              <span class="legend-color draw"></span>
                              <span class="legend-label"
                                >平局 {{ drawsPercentage }}%</span
                              >
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div class="goals-timeline">
                      <h4>进球时间分布</h4>
                      <div class="timeline-chart">
                        <div
                          v-for="(count, period) in goalsByPeriod"
                          :key="period"
                          class="time-slot"
                        >
                          <div class="time-label">{{ period }}'</div>
                          <div class="time-bar">
                            <div
                              class="bar"
                              :style="{
                                height: (count / maxGoalsInPeriod) * 100 + '%',
                              }"
                            ></div>
                          </div>
                          <div class="time-count">{{ count }}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </el-tab-pane>
            </el-tabs>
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
  name: "Statistics",
  components: {
    Header,
    Sidebar,
  },
  data() {
    return {
      selectedCompetition: 1,
      activeTab: "scorers",

      // 模拟球员数据
      playersData: [
        { name: "哈兰德", team: "曼城", goals: 25, assists: 5, matches: 20 },
        { name: "拉什福德", team: "曼联", goals: 18, assists: 8, matches: 22 },
        { name: "萨拉赫", team: "利物浦", goals: 16, assists: 10, matches: 21 },
        { name: "凯恩", team: "热刺", goals: 15, assists: 12, matches: 20 },
        { name: "孙兴慜", team: "热刺", goals: 14, assists: 6, matches: 19 },
        { name: "德布劳内", team: "曼城", goals: 8, assists: 18, matches: 21 },
        { name: "B费", team: "曼联", goals: 12, assists: 15, matches: 22 },
        { name: "萨卡", team: "阿森纳", goals: 13, assists: 9, matches: 20 },
        {
          name: "马丁内利",
          team: "阿森纳",
          goals: 11,
          assists: 7,
          matches: 19,
        },
        { name: "福登", team: "曼城", goals: 10, assists: 8, matches: 18 },
      ],

      // 模拟球队统计数据
      teamsStats: [
        {
          id: 1,
          name: "曼城",
          logo: "https://img1.baidu.com/it/u=3038710289,3179205952&fm=253&fmt=auto&app=120&f=PNG?w=800&h=800",
          goalsPerMatch: 2.5,
          goalsConcededPerMatch: 0.8,
          possession: 68,
        },
        {
          id: 2,
          name: "阿森纳",
          logo: "https://img1.baidu.com/it/u=2984806493,3419975822&fm=253&fmt=auto&app=138&f=JPEG?w=475&h=475",
          goalsPerMatch: 2.1,
          goalsConcededPerMatch: 1.0,
          possession: 62,
        },
        {
          id: 3,
          name: "曼联",
          logo: "https://img0.baidu.com/it/u=2113577145,3499645209&fm=253&fmt=auto&app=138&f=PNG?w=500&h=500",
          goalsPerMatch: 1.8,
          goalsConcededPerMatch: 1.2,
          possession: 58,
        },
        {
          id: 4,
          name: "利物浦",
          logo: "https://img0.baidu.com/it/u=3233179065,1383541859&fm=253&fmt=auto&app=138&f=JPEG?w=500&h=500",
          goalsPerMatch: 2.2,
          goalsConcededPerMatch: 1.1,
          possession: 65,
        },
        {
          id: 5,
          name: "热刺",
          logo: "https://img2.baidu.com/it/u=2142411828,1243869942&fm=253&fmt=auto&app=138&f=JPEG?w=515&h=500",
          goalsPerMatch: 1.9,
          goalsConcededPerMatch: 1.3,
          possession: 55,
        },
      ],
    };
  },
  computed: {
    competitions() {
      return this.$store.state.competitions || [];
    },
    matches() {
      return this.$store.state.matches || [];
    },

    // 射手榜数据
    scorersList() {
      return [...this.playersData].sort((a, b) => b.goals - a.goals);
    },

    topScorers() {
      return this.scorersList.slice(0, 5);
    },

    topAssists() {
      return [...this.playersData]
        .sort((a, b) => b.assists - a.assists)
        .slice(0, 5);
    },

    maxGoals() {
      return Math.max(...this.playersData.map((p) => p.goals));
    },

    maxAssists() {
      return Math.max(...this.playersData.map((p) => p.assists));
    },

    // 球队统计数据
    offensiveTeams() {
      return [...this.teamsStats]
        .sort((a, b) => b.goalsPerMatch - a.goalsPerMatch)
        .slice(0, 5);
    },

    defensiveTeams() {
      return [...this.teamsStats]
        .sort((a, b) => a.goalsConcededPerMatch - b.goalsConcededPerMatch)
        .slice(0, 5);
    },

    possessionTeams() {
      return [...this.teamsStats]
        .sort((a, b) => b.possession - a.possession)
        .slice(0, 5);
    },

    // 比赛统计数据
    totalMatches() {
      return this.matches.length;
    },

    totalGoals() {
      return this.matches.reduce(
        (sum, match) => sum + match.homeScore + match.awayScore,
        0
      );
    },

    avgGoalsPerMatch() {
      return this.totalMatches > 0 ? this.totalGoals / this.totalMatches : 0;
    },

    homeWinsCount() {
      return this.matches.filter((match) => match.homeScore > match.awayScore)
        .length;
    },

    awayWinsCount() {
      return this.matches.filter((match) => match.homeScore < match.awayScore)
        .length;
    },

    drawsCount() {
      return this.matches.filter((match) => match.homeScore === match.awayScore)
        .length;
    },

    homeWinsPercentage() {
      return this.totalMatches > 0
        ? Math.round((this.homeWinsCount / this.totalMatches) * 100)
        : 0;
    },

    awayWinsPercentage() {
      return this.totalMatches > 0
        ? Math.round((this.awayWinsCount / this.totalMatches) * 100)
        : 0;
    },

    drawsPercentage() {
      return this.totalMatches > 0
        ? Math.round((this.drawsCount / this.totalMatches) * 100)
        : 0;
    },

    topScorerGoals() {
      return this.topScorers.length > 0 ? this.topScorers[0].goals : 0;
    },

    // 饼图角度
    homeWinAngle() {
      return 0;
    },

    awayWinAngle() {
      return (this.homeWinsPercentage / 100) * 360;
    },

    drawAngle() {
      return ((this.homeWinsPercentage + this.awayWinsPercentage) / 100) * 360;
    },

    // 进球时间分布
    goalsByPeriod() {
      // 模拟数据
      return {
        "0-15": 12,
        "16-30": 18,
        "31-45": 15,
        "46-60": 20,
        "61-75": 22,
        "76-90": 25,
        "90+": 8,
      };
    },

    maxGoalsInPeriod() {
      return Math.max(...Object.values(this.goalsByPeriod));
    },
  },
  methods: {
    getScorerRankClass(index) {
      if (index === 0) return "gold";
      if (index === 1) return "silver";
      if (index === 2) return "bronze";
      return "";
    },
  },
};
</script>

<style scoped>
.statistics-container {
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

/* 统计数据概览 */
.stats-overview {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.overview-item {
  background: white;
  border-radius: 10px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 15px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s;
}

.overview-item:hover {
  transform: translateY(-5px);
}

.overview-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 24px;
}

.overview-content {
  flex: 1;
}

.overview-value {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin-bottom: 5px;
}

.overview-label {
  font-size: 14px;
  color: #666;
}

/* 选项卡 */
.statistics-tabs {
  margin-top: 20px;
}

::v-deep .el-tabs__nav-wrap::after {
  display: none;
}

::v-deep .el-tabs__item {
  font-weight: 500;
}

::v-deep .el-tabs__active-bar {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  height: 3px;
}

.tab-content {
  padding: 20px 0;
}

/* 射手榜 */
.top-scorers {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.scorer-card {
  background: white;
  border-radius: 10px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 15px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  position: relative;
  overflow: hidden;
}

.scorer-card.gold {
  border-top: 3px solid #ffd700;
}

.scorer-card.silver {
  border-top: 3px solid #c0c0c0;
}

.scorer-card.bronze {
  border-top: 3px solid #cd7f32;
}

.scorer-rank {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  width: 40px;
}

.scorer-info {
  flex: 1;
}

.scorer-name {
  font-size: 18px;
  font-weight: bold;
  color: #333;
  margin-bottom: 5px;
}

.scorer-team {
  font-size: 12px;
  color: #666;
}

.scorer-stats {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.goals-count,
.assists-count {
  display: flex;
  align-items: center;
  gap: 5px;
}

.goals-count .number,
.assists-count .number {
  font-size: 18px;
  font-weight: bold;
  color: #333;
}

.goals-count .label,
.assists-count .label {
  font-size: 12px;
  color: #666;
}

.scorer-chart {
  width: 100px;
}

.goals-bar {
  width: 100%;
  height: 6px;
  background: #f0f0f0;
  border-radius: 3px;
  overflow: hidden;
  margin-bottom: 5px;
}

.goals-bar .bar-fill {
  height: 100%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 3px;
  transition: width 0.5s ease;
}

.goals-text {
  font-size: 12px;
  color: #666;
  text-align: right;
}

/* 射手榜表格 */
.player-cell {
  display: flex;
  flex-direction: column;
}

.player-name {
  font-weight: 500;
  color: #333;
}

.player-team {
  font-size: 12px;
  color: #666;
}

.goals-badge {
  display: inline-block;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 2px 8px;
  border-radius: 10px;
  font-weight: bold;
}

.efficiency-bar {
  width: 100%;
  height: 6px;
  background: #f0f0f0;
  border-radius: 3px;
  overflow: hidden;
}

.efficiency-fill {
  height: 100%;
  background: linear-gradient(135deg, #4caf50 0%, #2e7d32 100%);
  border-radius: 3px;
}

/* 助攻榜 */
.assists-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.assist-item {
  background: white;
  border-radius: 10px;
  padding: 15px;
  display: flex;
  align-items: center;
  gap: 15px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.assist-rank {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 18px;
}

.assist-player {
  flex: 1;
}

.assist-player .player-name {
  font-weight: bold;
  color: #333;
  margin-bottom: 3px;
}

.assist-player .player-team {
  font-size: 12px;
  color: #666;
}

.assist-stats {
  display: flex;
  gap: 20px;
}

.assists-count .number,
.goals-count .number {
  font-size: 20px;
  font-weight: bold;
  color: #333;
}

.assists-count .label,
.goals-count .label {
  font-size: 12px;
  color: #666;
  display: block;
}

.assist-chart {
  width: 100px;
}

.assists-bar {
  width: 100%;
  height: 8px;
  background: #f0f0f0;
  border-radius: 4px;
  overflow: hidden;
}

.assists-bar .bar-fill {
  height: 100%;
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  border-radius: 4px;
}

/* 球队统计 */
.team-stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
}

.stat-card {
  background: white;
  border-radius: 10px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.stat-card-header {
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 2px solid #f0f0f0;
}

.stat-card-header h4 {
  margin: 0;
  color: #333;
}

.stat-card-body {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.stat-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid #f0f0f0;
}

.stat-item:last-child {
  border-bottom: none;
}

.stat-item .team-info {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;
}

.stat-item .team-logo {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  object-fit: cover;
}

.stat-numbers {
  display: flex;
  align-items: center;
  gap: 10px;
}

.stat-numbers .value {
  font-weight: bold;
  color: #333;
  min-width: 40px;
  text-align: right;
}

.stat-numbers .label {
  font-size: 12px;
  color: #666;
}

.possession-bar {
  width: 80px;
  height: 6px;
  background: #f0f0f0;
  border-radius: 3px;
  overflow: hidden;
}

.possession-fill {
  height: 100%;
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
  border-radius: 3px;
}

/* 比赛统计 */
.match-stats {
  padding: 20px 0;
}

.stats-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.stat-box {
  background: white;
  border-radius: 10px;
  padding: 20px;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.stat-title {
  font-size: 14px;
  color: #666;
  margin-bottom: 10px;
}

.stat-value {
  font-size: 32px;
  font-weight: bold;
  color: #333;
}

.result-distribution {
  background: white;
  border-radius: 10px;
  padding: 20px;
  margin-bottom: 30px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.result-distribution h4 {
  margin: 0 0 20px 0;
  color: #333;
}

.distribution-chart {
  display: flex;
  justify-content: center;
  padding: 20px 0;
}

.chart-container {
  display: flex;
  align-items: center;
  gap: 50px;
}

.pie-chart {
  width: 200px;
  height: 200px;
  border-radius: 50%;
  position: relative;
  background: conic-gradient(#667eea 0% 40%, #f5576c 40% 70%, #4caf50 70% 100%);
}

.pie-center {
  position: absolute;
  width: 100px;
  height: 100px;
  background: white;
  border-radius: 50%;
  top: 50px;
  left: 50px;
}

.chart-legend {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.legend-color {
  width: 15px;
  height: 15px;
  border-radius: 3px;
}

.legend-color.home-win {
  background: #667eea;
}

.legend-color.away-win {
  background: #f5576c;
}

.legend-color.draw {
  background: #4caf50;
}

.legend-label {
  color: #333;
  font-size: 14px;
}

/* 进球时间分布 */
.goals-timeline {
  background: white;
  border-radius: 10px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.goals-timeline h4 {
  margin: 0 0 20px 0;
  color: #333;
}

.timeline-chart {
  display: flex;
  align-items: flex-end;
  justify-content: space-around;
  height: 200px;
  padding: 0 20px;
}

.time-slot {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  width: 40px;
}

.time-label {
  font-size: 12px;
  color: #666;
}

.time-bar {
  width: 100%;
  height: 150px;
  display: flex;
  align-items: flex-end;
}

.time-bar .bar {
  width: 30px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 4px 4px 0 0;
  transition: height 0.5s ease;
}

.time-count {
  font-size: 12px;
  color: #333;
  font-weight: bold;
}
</style>
