<template>
  <div class="schedule-container">
    <Header />

    <div class="container main-content">
      <div class="layout">
        <div class="sidebar-wrapper">
          <Sidebar />
        </div>

        <div class="content-wrapper">
          <div class="card">
            <div class="card-header">
              <h2 class="page-title">赛程管理</h2>
              <div class="header-actions">
                <el-select
                  v-model="selectedCompetition"
                  placeholder="选择赛事"
                  style="width: 200px; margin-right: 10px"
                  @change="handleCompetitionChange"
                >
                  <el-option label="所有赛事" :value="null"></el-option>
                  <el-option
                    v-for="comp in competitions"
                    :key="comp.id"
                    :label="comp.name"
                    :value="comp.id"
                  ></el-option>
                </el-select>

                <el-button
                  type="primary"
                  icon="el-icon-plus"
                  @click="openDialog('add')"
                >
                  安排比赛
                </el-button>
              </div>
            </div>

            <!-- 赛程日历视图 -->
            <div class="calendar-view" v-if="showCalendar">
              <div class="calendar-header">
                <el-button
                  icon="el-icon-arrow-left"
                  @click="prevMonth"
                ></el-button>
                <span class="current-month">{{ currentMonth }}</span>
                <el-button
                  icon="el-icon-arrow-right"
                  @click="nextMonth"
                ></el-button>
                <el-button
                  type="text"
                  @click="toggleView"
                  style="margin-left: auto"
                >
                  切换为列表视图
                </el-button>
              </div>

              <div class="calendar-grid">
                <div class="calendar-weekdays">
                  <div
                    v-for="day in ['日', '一', '二', '三', '四', '五', '六']"
                    :key="day"
                  >
                    {{ day }}
                  </div>
                </div>

                <div class="calendar-days">
                  <div
                    v-for="(day, index) in calendarDays"
                    :key="index"
                    :class="[
                      'calendar-day',
                      { 'other-month': !day.isCurrentMonth },
                    ]"
                  >
                    <div class="day-number">{{ day.date.getDate() }}</div>
                    <div class="day-matches">
                      <div
                        v-for="match in day.matches"
                        :key="match.id"
                        class="match-item"
                        @click="viewMatch(match)"
                      >
                        <div class="match-teams">
                          {{ getTeamShortName(match.homeTeamId) }} vs
                          {{ getTeamShortName(match.awayTeamId) }}
                        </div>
                        <div class="match-time">{{ match.time }}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- 赛程列表视图 -->
            <div class="list-view" v-else>
              <div class="view-switch">
                <el-button type="text" @click="toggleView">
                  切换为日历视图
                </el-button>
              </div>

              <el-table
                :data="filteredSchedules"
                style="width: 100%"
                :default-sort="{ prop: 'date', order: 'descending' }"
              >
                <el-table-column
                  prop="round"
                  label="轮次"
                  width="100"
                ></el-table-column>
                <el-table-column label="比赛时间" width="180">
                  <template slot-scope="scope">
                    <div class="match-time">
                      <div>{{ scope.row.date }}</div>
                      <div>{{ scope.row.time }}</div>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column label="对阵" width="300">
                  <template slot-scope="scope">
                    <div class="match-vs">
                      <div class="team-info">
                        <img
                          :src="getTeamLogo(scope.row.homeTeamId)"
                          class="team-logo"
                        />
                        <span>{{ getTeamName(scope.row.homeTeamId) }}</span>
                      </div>
                      <div class="vs-text">VS</div>
                      <div class="team-info">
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
                    <el-tag :type="getStatusTag(scope.row.status)" size="small">
                      {{ scope.row.status }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column label="操作" width="200">
                  <template slot-scope="scope">
                    <el-button
                      type="text"
                      size="small"
                      @click="recordResult(scope.row)"
                      v-if="scope.row.status !== '已结束'"
                    >
                      记录结果
                    </el-button>

                    <el-button
                      type="text"
                      size="small"
                      @click="openDialog('edit', scope.row)"
                    >
                      编辑
                    </el-button>

                    <el-button
                      type="text"
                      size="small"
                      style="color: #f56c6c"
                      @click="handleDelete(scope.row.id)"
                    >
                      删除
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 添加/编辑赛程弹窗 -->
    <el-dialog :title="dialogTitle" :visible.sync="dialogVisible" width="700px">
      <el-form
        ref="scheduleForm"
        :model="formData"
        :rules="formRules"
        label-width="100px"
      >
        <el-form-item label="赛事" prop="competitionId">
          <el-select
            v-model="formData.competitionId"
            placeholder="请选择赛事"
            style="width: 100%"
          >
            <el-option
              v-for="comp in competitions"
              :key="comp.id"
              :label="comp.name"
              :value="comp.id"
            ></el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="轮次" prop="round">
          <el-input
            v-model="formData.round"
            placeholder="如：第1轮、八分之一决赛"
          />
        </el-form-item>

        <el-form-item label="对阵球队">
          <div class="team-selection">
            <div class="team-select">
              <el-select
                v-model="formData.homeTeamId"
                placeholder="选择主队"
                style="width: 100%"
              >
                <el-option
                  v-for="team in teams"
                  :key="team.id"
                  :label="team.name"
                  :value="team.id"
                >
                  <div class="team-option">
                    <img :src="team.logo" class="option-logo" />
                    <span>{{ team.name }}</span>
                  </div>
                </el-option>
              </el-select>
              <div class="team-label">主队</div>
            </div>

            <div class="vs-text">VS</div>

            <div class="team-select">
              <el-select
                v-model="formData.awayTeamId"
                placeholder="选择客队"
                style="width: 100%"
              >
                <el-option
                  v-for="team in teams"
                  :key="team.id"
                  :label="team.name"
                  :value="team.id"
                >
                  <div class="team-option">
                    <img :src="team.logo" class="option-logo" />
                    <span>{{ team.name }}</span>
                  </div>
                </el-option>
              </el-select>
              <div class="team-label">客队</div>
            </div>
          </div>
        </el-form-item>

        <el-form-item label="比赛时间" required>
          <el-col :span="11">
            <el-form-item prop="date">
              <el-date-picker
                v-model="formData.date"
                type="date"
                placeholder="选择日期"
                style="width: 100%"
                value-format="yyyy-MM-dd"
              />
            </el-form-item>
          </el-col>
          <el-col :span="2" class="text-center">-</el-col>
          <el-col :span="11">
            <el-form-item prop="time">
              <el-time-picker
                v-model="formData.time"
                placeholder="选择时间"
                style="width: 100%"
                format="HH:mm"
                value-format="HH:mm"
              />
            </el-form-item>
          </el-col>
        </el-form-item>

        <el-form-item label="比赛场地" prop="venue">
          <el-input v-model="formData.venue" placeholder="请输入比赛场地" />
        </el-form-item>

        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="formData.status">
            <el-radio label="未开始">未开始</el-radio>
            <el-radio label="进行中">进行中</el-radio>
            <el-radio label="已结束">已结束</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>

      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">
          确 定
        </el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import Header from "@/components/common/Header.vue";
import Sidebar from "@/components/common/Sidebar.vue";

export default {
  name: "Schedule",
  components: {
    Header,
    Sidebar,
  },
  data() {
    return {
      selectedCompetition: null,
      showCalendar: false,

      // 日历相关
      currentDate: new Date(),

      // 弹窗相关
      dialogVisible: false,
      dialogType: "add",
      dialogTitle: "安排比赛",
      submitting: false,

      // 表单数据
      formData: {
        competitionId: null,
        round: "",
        homeTeamId: null,
        awayTeamId: null,
        date: "",
        time: "",
        venue: "",
        status: "未开始",
      },

      // 表单验证规则
      formRules: {
        competitionId: [
          { required: true, message: "请选择赛事", trigger: "change" },
        ],
        round: [{ required: true, message: "请输入轮次", trigger: "blur" }],
        date: [
          { required: true, message: "请选择比赛日期", trigger: "change" },
        ],
        time: [
          { required: true, message: "请选择比赛时间", trigger: "change" },
        ],
        venue: [{ required: true, message: "请输入比赛场地", trigger: "blur" }],
        status: [
          { required: true, message: "请选择比赛状态", trigger: "change" },
        ],
      },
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

    filteredSchedules() {
      let filtered = this.schedules;

      if (this.selectedCompetition) {
        filtered = filtered.filter(
          (s) => s.competitionId === this.selectedCompetition
        );
      }

      return filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
    },

    // 日历相关计算属性
    currentMonth() {
      return this.currentDate.toLocaleDateString("zh-CN", {
        year: "numeric",
        month: "long",
      });
    },

    calendarDays() {
      const year = this.currentDate.getFullYear();
      const month = this.currentDate.getMonth();

      // 获取该月第一天
      const firstDay = new Date(year, month, 1);
      // 获取该月最后一天
      const lastDay = new Date(year, month + 1, 0);
      // 获取第一天是星期几（0-6，0代表周日）
      const firstDayOfWeek = firstDay.getDay();

      const days = [];

      // 添加上个月的最后几天
      const prevMonthLastDay = new Date(year, month, 0).getDate();
      for (let i = firstDayOfWeek - 1; i >= 0; i--) {
        const date = new Date(year, month - 1, prevMonthLastDay - i);
        days.push({
          date,
          isCurrentMonth: false,
          matches: this.getMatchesForDate(date),
        });
      }

      // 添加当前月的所有天
      const daysInMonth = lastDay.getDate();
      for (let i = 1; i <= daysInMonth; i++) {
        const date = new Date(year, month, i);
        days.push({
          date,
          isCurrentMonth: true,
          matches: this.getMatchesForDate(date),
        });
      }

      // 添加下个月的前几天，使总天数达到42（6周）
      const remainingDays = 42 - days.length;
      for (let i = 1; i <= remainingDays; i++) {
        const date = new Date(year, month + 1, i);
        days.push({
          date,
          isCurrentMonth: false,
          matches: this.getMatchesForDate(date),
        });
      }

      return days;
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

      // 尝试获取简称（取前2-3个字）
      return team.name.length > 3 ? team.name.substring(0, 2) : team.name;
    },

    getTeamLogo(teamId) {
      const team = this.teams.find((t) => t.id === teamId);
      return team ? team.logo : "https://via.placeholder.com/30";
    },

    getStatusTag(status) {
      const map = {
        未开始: "info",
        进行中: "warning",
        已结束: "success",
      };
      return map[status] || "default";
    },

    // 获取某一天的比赛
    getMatchesForDate(date) {
      const dateStr = date.toISOString().split("T")[0];
      return this.filteredSchedules.filter((match) => match.date === dateStr);
    },

    // 切换视图
    toggleView() {
      this.showCalendar = !this.showCalendar;
    },

    // 日历导航
    prevMonth() {
      this.currentDate = new Date(
        this.currentDate.getFullYear(),
        this.currentDate.getMonth() - 1,
        1
      );
    },

    nextMonth() {
      this.currentDate = new Date(
        this.currentDate.getFullYear(),
        this.currentDate.getMonth() + 1,
        1
      );
    },

    // 查看比赛
    viewMatch(match) {
      // 这里可以跳转到比赛详情页
      this.$message.info(
        `查看比赛：${this.getTeamName(match.homeTeamId)} vs ${this.getTeamName(
          match.awayTeamId
        )}`
      );
    },

    // 记录比赛结果
    recordResult(schedule) {
      this.$router.push({
        path: "/match",
        query: { scheduleId: schedule.id },
      });
    },

    // 处理赛事选择
    handleCompetitionChange() {
      // 如果有URL参数，清空
      if (this.$route.query.competitionId) {
        this.$router.replace({ query: {} });
      }
    },

    // 打开弹窗
    openDialog(type, row = null) {
      this.dialogType = type;
      this.dialogTitle = type === "add" ? "安排比赛" : "编辑赛程";
      this.dialogVisible = true;

      // 如果有URL参数中的赛事ID，自动选择
      const competitionId = this.$route.query.competitionId;
      if (competitionId) {
        this.selectedCompetition = parseInt(competitionId);
      }

      if (type === "edit" && row) {
        this.formData = { ...row };
        // 处理时间格式
        if (row.time && !row.time.includes(":")) {
          this.formData.time = "19:00"; // 默认时间
        }
      } else {
        this.resetForm();
        // 设置默认赛事
        if (this.selectedCompetition) {
          this.formData.competitionId = this.selectedCompetition;
        } else if (this.competitions.length > 0) {
          this.formData.competitionId = this.competitions[0].id;
        }
      }
    },

    // 重置表单
    resetForm() {
      this.formData = {
        competitionId: null,
        round: "",
        homeTeamId: null,
        awayTeamId: null,
        date: "",
        time: "19:00",
        venue: "",
        status: "未开始",
      };

      if (this.$refs.scheduleForm) {
        this.$refs.scheduleForm.clearValidate();
      }
    },

    // 提交表单
    handleSubmit() {
      // 验证主客队不能相同
      if (
        this.formData.homeTeamId &&
        this.formData.awayTeamId &&
        this.formData.homeTeamId === this.formData.awayTeamId
      ) {
        this.$message.error("主队和客队不能是同一支球队");
        return;
      }

      this.$refs.scheduleForm.validate(async (valid) => {
        if (valid) {
          this.submitting = true;

          try {
            await new Promise((resolve) => setTimeout(resolve, 500));

            if (this.dialogType === "add") {
              this.$store.commit("ADD_SCHEDULE", this.formData);
              this.$message.success("安排比赛成功！");
            } else {
              // 编辑功能需要扩展Vuex的mutation
              const index = this.schedules.findIndex(
                (s) => s.id === this.formData.id
              );
              if (index !== -1) {
                this.schedules[index] = {
                  ...this.schedules[index],
                  ...this.formData,
                };
                this.$message.success("更新赛程成功！");
              }
            }

            this.dialogVisible = false;
            this.resetForm();
          } catch (error) {
            this.$message.error("操作失败：" + error.message);
          } finally {
            this.submitting = false;
          }
        }
      });
    },

    // 删除赛程
    handleDelete(id) {
      this.$confirm("确定要删除这个赛程吗？", "警告", {
        confirmButtonText: "确定删除",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          // 扩展Vuex的mutation来支持删除赛程
          this.$store.state.schedules = this.schedules.filter(
            (s) => s.id !== id
          );
          this.$message.success("删除赛程成功！");
        })
        .catch(() => {
          this.$message.info("已取消删除");
        });
    },
  },
  mounted() {
    // 检查URL参数
    const competitionId = this.$route.query.competitionId;
    if (competitionId) {
      this.selectedCompetition = parseInt(competitionId);
    }
  },
};
</script>

<style scoped>
.schedule-container {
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

.header-actions {
  display: flex;
  align-items: center;
}

/* 日历视图样式 */
.calendar-view {
  background: white;
  border-radius: 10px;
  padding: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.calendar-header {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20px;
  padding: 0 20px;
}

.current-month {
  font-size: 18px;
  font-weight: bold;
  margin: 0 20px;
  color: #333;
}

.calendar-grid {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
}

.calendar-weekdays {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  font-weight: bold;
}

.calendar-weekdays > div {
  padding: 12px;
  text-align: center;
  border-right: 1px solid rgba(255, 255, 255, 0.1);
}

.calendar-weekdays > div:last-child {
  border-right: none;
}

.calendar-days {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  grid-auto-rows: 100px;
}

.calendar-day {
  border-right: 1px solid #e0e0e0;
  border-bottom: 1px solid #e0e0e0;
  padding: 5px;
  overflow-y: auto;
}

.calendar-day.other-month {
  background-color: #f9f9f9;
  color: #999;
}

.calendar-day:nth-child(7n) {
  border-right: none;
}

.calendar-day:nth-last-child(-n + 7) {
  border-bottom: none;
}

.day-number {
  font-weight: bold;
  margin-bottom: 5px;
  text-align: center;
  color: #333;
}

.day-matches {
  max-height: 80px;
  overflow-y: auto;
}

.match-item {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  color: white;
  border-radius: 4px;
  padding: 3px 5px;
  margin-bottom: 3px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
}

.match-item:hover {
  transform: translateX(2px);
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
}

.match-teams {
  font-weight: bold;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.match-time {
  font-size: 10px;
  opacity: 0.9;
}

/* 列表视图样式 */
.list-view {
  background: white;
  border-radius: 10px;
  padding: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.view-switch {
  margin-bottom: 20px;
  text-align: right;
}

.match-time {
  color: #666;
  font-size: 12px;
}

.match-time > div:first-child {
  font-weight: bold;
  color: #333;
}

.match-vs {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 0;
}

.team-info {
  display: flex;
  align-items: center;
  flex: 1;
}

.team-info:last-child {
  justify-content: flex-end;
  flex-direction: row-reverse;
}

.team-info:last-child .team-logo {
  margin-left: 10px;
  margin-right: 0;
}

.team-logo {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  margin-right: 10px;
  object-fit: cover;
}

.vs-text {
  margin: 0 20px;
  color: #999;
  font-weight: bold;
}

/* 表单样式 */
.team-selection {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.team-select {
  flex: 1;
  text-align: center;
}

.team-label {
  margin-top: 5px;
  font-size: 12px;
  color: #666;
}

.team-option {
  display: flex;
  align-items: center;
}

.option-logo {
  width: 24px;
  height: 24px;
  margin-right: 10px;
  border-radius: 50%;
  object-fit: cover;
}

.text-center {
  text-align: center;
}
</style>
