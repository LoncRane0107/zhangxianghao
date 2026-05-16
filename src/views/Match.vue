<template>
  <div class="match-container">
    <Header />

    <div class="container main-content">
      <div class="layout">
        <div class="sidebar-wrapper">
          <Sidebar />
        </div>

        <div class="content-wrapper">
          <div class="card">
            <div class="card-header">
              <h2 class="page-title">比赛记录</h2>
              <el-button
                type="primary"
                icon="el-icon-plus"
                @click="openDialog('add')"
                v-if="!selectedSchedule"
              >
                记录比赛
              </el-button>

              <el-button
                type="text"
                icon="el-icon-close"
                @click="clearSelection"
                v-else
              >
                取消选择
              </el-button>
            </div>

            <!-- 比赛选择 -->
            <div class="match-selection" v-if="!selectedSchedule">
              <div class="selection-card">
                <h3>选择要记录的比赛</h3>
                <el-select
                  v-model="tempScheduleId"
                  placeholder="搜索并选择比赛"
                  filterable
                  style="width: 100%; margin: 20px 0"
                  @change="selectSchedule"
                >
                  <el-option
                    v-for="schedule in availableSchedules"
                    :key="schedule.id"
                    :label="getScheduleLabel(schedule)"
                    :value="schedule.id"
                  >
                    <div class="schedule-option">
                      <div class="option-date">
                        {{ schedule.date }} {{ schedule.time }}
                      </div>
                      <div class="option-match">
                        {{ getTeamName(schedule.homeTeamId) }} vs
                        {{ getTeamName(schedule.awayTeamId) }}
                      </div>
                      <div class="option-venue">{{ schedule.venue }}</div>
                    </div>
                  </el-option>
                </el-select>

                <div class="recent-matches">
                  <h4>最近的比赛安排</h4>
                  <div class="recent-list">
                    <div
                      v-for="schedule in recentSchedules"
                      :key="schedule.id"
                      class="recent-item"
                      @click="selectSchedule(schedule.id)"
                    >
                      <div class="recent-date">{{ schedule.date }}</div>
                      <div class="recent-teams">
                        <img
                          :src="getTeamLogo(schedule.homeTeamId)"
                          class="team-logo"
                        />
                        <span>{{ getTeamShortName(schedule.homeTeamId) }}</span>
                        <span class="vs">VS</span>
                        <img
                          :src="getTeamLogo(schedule.awayTeamId)"
                          class="team-logo"
                        />
                        <span>{{ getTeamShortName(schedule.awayTeamId) }}</span>
                      </div>
                      <div class="recent-status">
                        <el-tag
                          size="mini"
                          :type="getStatusTag(schedule.status)"
                        >
                          {{ schedule.status }}
                        </el-tag>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- 比赛记录表单 -->
            <div class="match-form" v-else>
              <div class="match-header">
                <div class="match-info">
                  <h3>
                    {{ selectedSchedule.round }} - {{ selectedSchedule.date }}
                    {{ selectedSchedule.time }}
                  </h3>
                  <p>{{ selectedSchedule.venue }}</p>
                </div>

                <div class="teams-display">
                  <div class="team home-team">
                    <img
                      :src="getTeamLogo(selectedSchedule.homeTeamId)"
                      class="team-logo-large"
                    />
                    <div class="team-name">
                      {{ getTeamName(selectedSchedule.homeTeamId) }}
                    </div>
                    <div class="team-score">
                      <el-input-number
                        v-model="matchData.homeScore"
                        :min="0"
                        :max="20"
                        controls-position="right"
                        size="small"
                      ></el-input-number>
                    </div>
                  </div>

                  <div class="vs-large">VS</div>

                  <div class="team away-team">
                    <img
                      :src="getTeamLogo(selectedSchedule.awayTeamId)"
                      class="team-logo-large"
                    />
                    <div class="team-name">
                      {{ getTeamName(selectedSchedule.awayTeamId) }}
                    </div>
                    <div class="team-score">
                      <el-input-number
                        v-model="matchData.awayScore"
                        :min="0"
                        :max="20"
                        controls-position="right"
                        size="small"
                      ></el-input-number>
                    </div>
                  </div>
                </div>
              </div>

              <!-- 进球记录 -->
              <div class="match-section">
                <div class="section-header">
                  <h4>进球记录</h4>
                  <el-button type="text" icon="el-icon-plus" @click="addGoal">
                    添加进球
                  </el-button>
                </div>

                <div class="goals-list">
                  <div
                    v-for="(goal, index) in matchData.goals"
                    :key="index"
                    class="goal-item"
                  >
                    <div class="goal-info">
                      <div class="goal-player">
                        <el-select
                          v-model="goal.player"
                          placeholder="选择球员"
                          size="small"
                          style="width: 150px"
                          filterable
                          allow-create
                        >
                          <el-option
                            v-for="player in getAvailablePlayers(goal.team)"
                            :key="player"
                            :label="player"
                            :value="player"
                          ></el-option>
                        </el-select>
                      </div>

                      <div class="goal-team">
                        <el-radio-group v-model="goal.team" size="small">
                          <el-radio-button label="home">
                            {{ getTeamShortName(selectedSchedule.homeTeamId) }}
                          </el-radio-button>
                          <el-radio-button label="away">
                            {{ getTeamShortName(selectedSchedule.awayTeamId) }}
                          </el-radio-button>
                        </el-radio-group>
                      </div>

                      <div class="goal-minute">
                        <el-input
                          v-model="goal.minute"
                          placeholder="分钟"
                          size="small"
                          style="width: 100px"
                        >
                          <template slot="append">'</template>
                        </el-input>
                      </div>

                      <div class="goal-actions">
                        <el-button
                          type="text"
                          icon="el-icon-delete"
                          style="color: #f56c6c"
                          @click="removeGoal(index)"
                        ></el-button>
                      </div>
                    </div>
                  </div>

                  <div v-if="matchData.goals.length === 0" class="empty-state">
                    暂无进球记录
                  </div>
                </div>
              </div>

              <!-- 红黄牌记录 -->
              <div class="match-section">
                <div class="section-header">
                  <h4>红黄牌记录</h4>
                  <el-button type="text" icon="el-icon-plus" @click="addCard">
                    添加红黄牌
                  </el-button>
                </div>

                <div class="cards-list">
                  <div
                    v-for="(card, index) in matchData.cards"
                    :key="index"
                    class="card-item"
                    :class="card.type"
                  >
                    <div class="card-info">
                      <div class="card-player">
                        <el-select
                          v-model="card.player"
                          placeholder="选择球员"
                          size="small"
                          style="width: 150px"
                          filterable
                          allow-create
                        >
                          <el-option
                            v-for="player in getAvailablePlayers(card.team)"
                            :key="player"
                            :label="player"
                            :value="player"
                          ></el-option>
                        </el-select>
                      </div>

                      <div class="card-team">
                        <el-radio-group v-model="card.team" size="small">
                          <el-radio-button label="home">
                            {{ getTeamShortName(selectedSchedule.homeTeamId) }}
                          </el-radio-button>
                          <el-radio-button label="away">
                            {{ getTeamShortName(selectedSchedule.awayTeamId) }}
                          </el-radio-button>
                        </el-radio-group>
                      </div>

                      <div class="card-type">
                        <el-radio-group v-model="card.type" size="small">
                          <el-radio-button label="yellow">黄牌</el-radio-button>
                          <el-radio-button label="red">红牌</el-radio-button>
                        </el-radio-group>
                      </div>

                      <div class="card-minute">
                        <el-input
                          v-model="card.minute"
                          placeholder="分钟"
                          size="small"
                          style="width: 100px"
                        >
                          <template slot="append">'</template>
                        </el-input>
                      </div>

                      <div class="card-actions">
                        <el-button
                          type="text"
                          icon="el-icon-delete"
                          style="color: #f56c6c"
                          @click="removeCard(index)"
                        ></el-button>
                      </div>
                    </div>
                  </div>

                  <div v-if="matchData.cards.length === 0" class="empty-state">
                    暂无红黄牌记录
                  </div>
                </div>
              </div>

              <!-- 比赛统计数据 -->
              <div class="match-section">
                <h4>比赛统计</h4>

                <div class="stats-grid">
                  <div class="stat-item">
                    <label>射门次数（主队）</label>
                    <el-input-number
                      v-model="matchData.stats.homeShots"
                      :min="0"
                      :max="100"
                      size="small"
                    ></el-input-number>
                  </div>

                  <div class="stat-item">
                    <label>射门次数（客队）</label>
                    <el-input-number
                      v-model="matchData.stats.awayShots"
                      :min="0"
                      :max="100"
                      size="small"
                    ></el-input-number>
                  </div>

                  <div class="stat-item">
                    <label>控球率（主队）</label>
                    <el-input-number
                      v-model="matchData.stats.homePossession"
                      :min="0"
                      :max="100"
                      controls-position="right"
                      size="small"
                    >
                      <template slot="append">%</template>
                    </el-input-number>
                  </div>

                  <div class="stat-item">
                    <label>控球率（客队）</label>
                    <el-input-number
                      v-model="matchData.stats.awayPossession"
                      :min="0"
                      :max="100"
                      controls-position="right"
                      size="small"
                    >
                      <template slot="append">%</template>
                    </el-input-number>
                  </div>
                </div>
              </div>

              <!-- 操作按钮 -->
              <div class="form-actions">
                <el-button @click="clearSelection">取消</el-button>
                <el-button type="primary" @click="saveMatch" :loading="saving">
                  保存比赛记录
                </el-button>
              </div>
            </div>
          </div>

          <!-- 比赛记录列表 -->
          <div class="card" v-if="matches.length > 0">
            <h3>已有比赛记录</h3>

            <el-table :data="matches" style="width: 100%">
              <el-table-column label="比赛" width="300">
                <template slot-scope="scope">
                  <div class="recorded-match">
                    <div class="match-teams">
                      {{ getScheduleTeamName(scope.row.scheduleId, "home") }}
                      <span class="score">{{ scope.row.homeScore }}</span>
                      :
                      <span class="score">{{ scope.row.awayScore }}</span>
                      {{ getScheduleTeamName(scope.row.scheduleId, "away") }}
                    </div>
                    <div class="match-info">
                      <small>{{ getScheduleDate(scope.row.scheduleId) }}</small>
                    </div>
                  </div>
                </template>
              </el-table-column>

              <el-table-column label="进球" width="200">
                <template slot-scope="scope">
                  <div class="goals-summary">
                    <div v-for="(goal, index) in scope.row.goals" :key="index">
                      <span class="goal-player">{{ goal.player }}</span>
                      <span class="goal-minute">{{ goal.minute }}'</span>
                    </div>
                  </div>
                </template>
              </el-table-column>

              <el-table-column label="红黄牌" width="150">
                <template slot-scope="scope">
                  <div class="cards-summary">
                    <span class="yellow-cards">
                      {{
                        scope.row.cards.filter((c) => c.type === "yellow")
                          .length
                      }}黄
                    </span>
                    <span class="red-cards">
                      {{
                        scope.row.cards.filter((c) => c.type === "red").length
                      }}红
                    </span>
                  </div>
                </template>
              </el-table-column>

              <el-table-column label="操作" width="100">
                <template slot-scope="scope">
                  <el-button
                    type="text"
                    size="small"
                    @click="editMatch(scope.row)"
                  >
                    查看/编辑
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
      </div>
    </div>

    <!-- 添加比赛记录弹窗（备用） -->
    <el-dialog
      title="记录比赛"
      :visible.sync="dialogVisible"
      width="800px"
      v-if="dialogVisible"
    >
      <div class="dialog-match-selection">
        <!-- 弹窗内容与主页面相同，略 -->
      </div>
    </el-dialog>
  </div>
</template>

<script>
import Header from "@/components/common/Header.vue";
import Sidebar from "@/components/common/Sidebar.vue";

export default {
  name: "Match",
  components: {
    Header,
    Sidebar,
  },
  data() {
    return {
      // 选择比赛相关
      tempScheduleId: null,
      selectedSchedule: null,

      // 比赛记录数据
      matchData: {
        homeScore: 0,
        awayScore: 0,
        goals: [],
        cards: [],
        stats: {
          homeShots: 0,
          awayShots: 0,
          homePossession: 50,
          awayPossession: 50,
        },
      },

      // 编辑模式
      editingMatchId: null,
      saving: false,

      // 弹窗
      dialogVisible: false,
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

    // 可记录的比赛（状态为未开始或进行中的）
    availableSchedules() {
      return this.schedules.filter(
        (s) => s.status === "未开始" || s.status === "进行中"
      );
    },

    // 最近5场比赛安排
    recentSchedules() {
      return [...this.availableSchedules]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5);
    },
  },
  methods: {
    // 获取球队信息
    getTeamName(teamId) {
      const team = this.teams.find((t) => t.id === teamId);
      return team ? team.name : "未知球队";
    },

    getTeamShortName(teamId) {
      const team = this.teams.find((t) => t.id === teamId);
      if (!team) return "未知";
      return team.name.length > 3 ? team.name.substring(0, 2) : team.name;
    },

    getTeamLogo(teamId) {
      const team = this.teams.find((t) => t.id === teamId);
      return team ? team.logo : "https://via.placeholder.com/40";
    },

    getStatusTag(status) {
      const map = {
        未开始: "info",
        进行中: "warning",
        已结束: "success",
      };
      return map[status] || "default";
    },

    // 获取可用球员列表
    getAvailablePlayers(teamType) {
      if (!this.selectedSchedule) return [];

      const teamId =
        teamType === "home"
          ? this.selectedSchedule.homeTeamId
          : this.selectedSchedule.awayTeamId;

      const team = this.teams.find((t) => t.id === teamId);
      return team ? team.players : [];
    },

    // 获取赛程标签
    getScheduleLabel(schedule) {
      return `${schedule.date} ${schedule.time} - ${this.getTeamName(
        schedule.homeTeamId
      )} vs ${this.getTeamName(schedule.awayTeamId)}`;
    },

    // 获取比赛记录的赛程信息
    getScheduleTeamName(scheduleId, teamType) {
      const schedule = this.schedules.find((s) => s.id === scheduleId);
      if (!schedule) return "未知球队";

      return teamType === "home"
        ? this.getTeamShortName(schedule.homeTeamId)
        : this.getTeamShortName(schedule.awayTeamId);
    },

    getScheduleDate(scheduleId) {
      const schedule = this.schedules.find((s) => s.id === scheduleId);
      return schedule ? `${schedule.date} ${schedule.time}` : "未知日期";
    },

    // 选择比赛
    selectSchedule(scheduleId) {
      this.tempScheduleId = scheduleId;

      const schedule = this.schedules.find((s) => s.id === scheduleId);
      if (schedule) {
        this.selectedSchedule = schedule;

        // 检查是否已有比赛记录
        const existingMatch = this.matches.find(
          (m) => m.scheduleId === scheduleId
        );
        if (existingMatch) {
          this.matchData = { ...existingMatch };
          this.editingMatchId = existingMatch.id;
        } else {
          this.resetMatchData();
        }
      }
    },

    // 清空选择
    clearSelection() {
      this.selectedSchedule = null;
      this.tempScheduleId = null;
      this.editingMatchId = null;
      this.resetMatchData();
    },

    // 重置比赛数据
    resetMatchData() {
      this.matchData = {
        homeScore: 0,
        awayScore: 0,
        goals: [],
        cards: [],
        stats: {
          homeShots: 0,
          awayShots: 0,
          homePossession: 50,
          awayPossession: 50,
        },
      };
    },

    // 添加进球
    addGoal() {
      this.matchData.goals.push({
        player: "",
        team: "home",
        minute: "",
      });
    },

    // 移除进球
    removeGoal(index) {
      this.matchData.goals.splice(index, 1);
    },

    // 添加红黄牌
    addCard() {
      this.matchData.cards.push({
        player: "",
        team: "home",
        type: "yellow",
        minute: "",
      });
    },

    // 移除红黄牌
    removeCard(index) {
      this.matchData.cards.splice(index, 1);
    },

    // 保存比赛记录
    async saveMatch() {
      if (!this.selectedSchedule) {
        this.$message.warning("请先选择比赛");
        return;
      }

      // 验证数据
      if (this.matchData.goals.some((g) => !g.player || !g.minute)) {
        this.$message.warning("请填写完整的进球信息");
        return;
      }

      if (this.matchData.cards.some((c) => !c.player || !c.minute)) {
        this.$message.warning("请填写完整的红黄牌信息");
        return;
      }

      this.saving = true;

      try {
        await new Promise((resolve) => setTimeout(resolve, 500));

        const matchData = {
          scheduleId: this.selectedSchedule.id,
          ...this.matchData,
        };

        if (this.editingMatchId) {
          // 更新比赛记录
          const index = this.matches.findIndex(
            (m) => m.id === this.editingMatchId
          );
          if (index !== -1) {
            this.matches[index] = { ...this.matches[index], ...matchData };
            this.$message.success("更新比赛记录成功！");
          }
        } else {
          // 添加比赛记录
          this.$store.commit("ADD_MATCH", matchData);
          this.$message.success("保存比赛记录成功！");

          // 更新赛程状态
          const scheduleIndex = this.schedules.findIndex(
            (s) => s.id === this.selectedSchedule.id
          );
          if (scheduleIndex !== -1) {
            this.schedules[scheduleIndex].status = "已结束";
          }
        }

        // 清空选择
        this.clearSelection();
      } catch (error) {
        this.$message.error("保存失败：" + error.message);
      } finally {
        this.saving = false;
      }
    },

    // 编辑比赛记录
    editMatch(match) {
      const schedule = this.schedules.find((s) => s.id === match.scheduleId);
      if (schedule) {
        this.selectedSchedule = schedule;
        this.matchData = { ...match };
        this.editingMatchId = match.id;
        this.tempScheduleId = schedule.id;
      }
    },

    openDialog() {
      // 备用方法
      this.dialogVisible = true;
    },
  },
  mounted() {
    // 检查URL参数
    const scheduleId = this.$route.query.scheduleId;
    if (scheduleId) {
      this.selectSchedule(parseInt(scheduleId));
    }
  },
};
</script>

<style scoped>
.match-container {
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

/* 比赛选择样式 */
.match-selection {
  min-height: 400px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.selection-card {
  background: linear-gradient(135deg, #fdfcfb 0%, #e2d1c3 100%);
  border-radius: 15px;
  padding: 30px;
  width: 100%;
  max-width: 600px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
}

.selection-card h3 {
  text-align: center;
  color: #333;
  margin-bottom: 10px;
}

.schedule-option {
  padding: 10px 0;
}

.option-date {
  font-size: 12px;
  color: #666;
}

.option-match {
  font-weight: bold;
  margin: 5px 0;
}

.option-venue {
  font-size: 12px;
  color: #999;
}

.recent-matches {
  margin-top: 30px;
}

.recent-matches h4 {
  color: #666;
  margin-bottom: 15px;
  font-size: 16px;
}

.recent-list {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
}

.recent-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 15px;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
  transition: background-color 0.3s;
}

.recent-item:hover {
  background-color: rgba(102, 126, 234, 0.1);
}

.recent-item:last-child {
  border-bottom: none;
}

.recent-date {
  width: 100px;
  color: #333;
  font-weight: bold;
}

.recent-teams {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.recent-teams .team-logo {
  width: 24px;
  height: 24px;
  border-radius: 50%;
}

.recent-teams .vs {
  margin: 0 10px;
  color: #999;
  font-weight: bold;
}

.recent-status {
  width: 80px;
  text-align: right;
}

/* 比赛记录表单样式 */
.match-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 10px;
  padding: 20px;
  color: white;
  margin-bottom: 30px;
}

.match-info {
  text-align: center;
  margin-bottom: 20px;
}

.match-info h3 {
  margin: 0 0 10px 0;
  font-size: 20px;
}

.match-info p {
  margin: 0;
  opacity: 0.9;
}

.teams-display {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.team {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.team-logo-large {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  margin-bottom: 10px;
  border: 3px solid white;
  object-fit: cover;
}

.team-name {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 15px;
  text-align: center;
}

.vs-large {
  margin: 0 30px;
  font-size: 24px;
  font-weight: bold;
  color: rgba(255, 255, 255, 0.8);
}

.team-score {
  text-align: center;
}

.match-section {
  background: white;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.section-header h4 {
  margin: 0;
  color: #333;
}

.empty-state {
  text-align: center;
  padding: 40px;
  color: #999;
  font-style: italic;
}

/* 进球记录样式 */
.goal-item {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
  border-radius: 6px;
  padding: 15px;
  margin-bottom: 10px;
}

.goal-info {
  display: flex;
  align-items: center;
  gap: 15px;
}

.goal-player,
.goal-team,
.goal-minute {
  flex: 1;
}

.goal-actions {
  width: 50px;
  text-align: right;
}

/* 红黄牌记录样式 */
.card-item {
  border-radius: 6px;
  padding: 15px;
  margin-bottom: 10px;
}

.card-item.yellow {
  background: linear-gradient(135deg, #f6d365 0%, #fda085 100%);
}

.card-item.red {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.card-info {
  display: flex;
  align-items: center;
  gap: 15px;
}

.card-player,
.card-team,
.card-type,
.card-minute {
  flex: 1;
}

.card-actions {
  width: 50px;
  text-align: right;
}

/* 统计网格 */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
  margin-top: 20px;
}

.stat-item {
  display: flex;
  flex-direction: column;
}

.stat-item label {
  margin-bottom: 8px;
  color: #666;
  font-size: 14px;
}

/* 操作按钮 */
.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 30px;
}

/* 已有比赛记录样式 */
.recorded-match {
  padding: 10px 0;
}

.match-teams {
  font-weight: bold;
  margin-bottom: 5px;
}

.match-teams .score {
  color: #667eea;
  font-size: 18px;
  margin: 0 5px;
}

.match-info small {
  color: #999;
}

.goals-summary {
  max-height: 100px;
  overflow-y: auto;
}

.goals-summary > div {
  display: flex;
  align-items: center;
  margin-bottom: 3px;
}

.goal-player {
  margin-right: 10px;
}

.goal-minute {
  color: #666;
  font-size: 12px;
}

.cards-summary {
  display: flex;
  gap: 10px;
}

.yellow-cards,
.red-cards {
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: bold;
}

.yellow-cards {
  background: #f6d365;
  color: #d48806;
}

.red-cards {
  background: #f5576c;
  color: white;
}
</style>
