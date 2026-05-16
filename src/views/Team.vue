<template>
  <div class="team-container">
    <Header />

    <div class="container main-content">
      <div class="layout">
        <div class="sidebar-wrapper">
          <Sidebar />
        </div>

        <div class="content-wrapper">
          <div class="card">
            <div class="card-header">
              <h2 class="page-title">球队管理</h2>
              <el-button
                type="primary"
                icon="el-icon-plus"
                @click="openDialog('add')"
              >
                添加球队
              </el-button>
            </div>

            <!-- 搜索和筛选 -->
            <div class="filter-bar">
              <el-input
                v-model="searchKeyword"
                placeholder="搜索球队名称"
                prefix-icon="el-icon-search"
                style="width: 200px; margin-right: 10px"
                @input="handleSearch"
              />
            </div>

            <!-- 球队表格 -->
            <el-table
              :data="filteredTeams"
              style="width: 100%"
              :default-sort="{ prop: 'id', order: 'descending' }"
            >
              <el-table-column
                prop="id"
                label="ID"
                width="80"
                sortable
              ></el-table-column>
              <el-table-column label="球队" width="180">
                <template slot-scope="scope">
                  <div class="team-info">
                    <img :src="scope.row.logo" class="team-logo" alt="logo" />
                    <span class="team-name">{{ scope.row.name }}</span>
                  </div>
                </template>
              </el-table-column>
              <el-table-column
                prop="coach"
                label="主教练"
                width="150"
              ></el-table-column>
              <el-table-column
                prop="stadium"
                label="主场"
                width="200"
              ></el-table-column>
              <el-table-column label="球员名单" min-width="300">
                <template slot-scope="scope">
                  <div class="players-list">
                    <el-tag
                      v-for="(player, index) in scope.row.players"
                      :key="index"
                      size="small"
                      type="info"
                      style="margin: 2px"
                    >
                      {{ player }}
                    </el-tag>
                    <el-button
                      type="text"
                      size="mini"
                      @click="managePlayers(scope.row)"
                    >
                      管理球员
                    </el-button>
                  </div>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="180" fixed="right">
                <template slot-scope="scope">
                  <el-button
                    type="text"
                    size="small"
                    icon="el-icon-edit"
                    @click="openDialog('edit', scope.row)"
                  >
                    编辑
                  </el-button>

                  <el-button
                    type="text"
                    size="small"
                    icon="el-icon-delete"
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

    <!-- 添加/编辑球队弹窗 -->
    <el-dialog :title="dialogTitle" :visible.sync="dialogVisible" width="600px">
      <el-form
        ref="teamForm"
        :model="formData"
        :rules="formRules"
        label-width="100px"
      >
        <el-form-item label="球队名称" prop="name">
          <el-input
            v-model="formData.name"
            placeholder="请输入球队名称"
            maxlength="50"
          />
        </el-form-item>

        <el-form-item label="队徽URL" prop="logo">
          <el-input v-model="formData.logo" placeholder="请输入队徽图片URL">
            <template slot="append">
              <el-button @click="previewLogo">预览</el-button>
            </template>
          </el-input>
        </el-form-item>

        <el-form-item label="队徽预览" v-if="formData.logo">
          <img :src="formData.logo" class="logo-preview" alt="队徽预览" />
        </el-form-item>

        <el-form-item label="主教练" prop="coach">
          <el-input v-model="formData.coach" placeholder="请输入主教练姓名" />
        </el-form-item>

        <el-form-item label="主场" prop="stadium">
          <el-input v-model="formData.stadium" placeholder="请输入主场名称" />
        </el-form-item>

        <el-form-item label="球员名单" prop="players">
          <div class="players-input">
            <el-input
              v-model="newPlayer"
              placeholder="输入球员姓名后按Enter添加"
              @keyup.enter.native="addPlayer"
            >
              <template slot="append">
                <el-button @click="addPlayer">添加</el-button>
              </template>
            </el-input>

            <div class="players-tags">
              <el-tag
                v-for="(player, index) in formData.players"
                :key="index"
                closable
                @close="removePlayer(index)"
                style="margin: 5px"
              >
                {{ player }}
              </el-tag>
            </div>
          </div>
        </el-form-item>
      </el-form>

      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">
          确 定
        </el-button>
      </span>
    </el-dialog>

    <!-- 管理球员弹窗 -->
    <el-dialog
      title="管理球员"
      :visible.sync="playerDialogVisible"
      width="500px"
    >
      <div class="player-management">
        <div class="player-input">
          <el-input
            v-model="playerName"
            placeholder="输入球员姓名"
            style="width: 200px; margin-right: 10px"
          />
          <el-button type="primary" @click="addNewPlayer">添加球员</el-button>
        </div>

        <div class="player-list">
          <div
            v-for="(player, index) in currentTeamPlayers"
            :key="index"
            class="player-item"
          >
            <span>{{ player }}</span>
            <el-button
              type="text"
              icon="el-icon-delete"
              style="color: #f56c6c"
              @click="removeTeamPlayer(index)"
            ></el-button>
          </div>
        </div>
      </div>

      <span slot="footer" class="dialog-footer">
        <el-button @click="playerDialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="savePlayers">保 存</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import Header from "@/components/common/Header.vue";
import Sidebar from "@/components/common/Sidebar.vue";

export default {
  name: "Team",
  components: {
    Header,
    Sidebar,
  },
  data() {
    return {
      searchKeyword: "",

      // 弹窗相关
      dialogVisible: false,
      dialogType: "add",
      dialogTitle: "添加球队",
      submitting: false,

      // 球员管理弹窗
      playerDialogVisible: false,
      playerName: "",
      currentTeam: null,
      currentTeamPlayers: [],

      // 表单数据
      formData: {
        name: "",
        logo: "https://img2.baidu.com/it/u=689703802,1224921869&fm=253&fmt=auto&app=120&f=JPEG?w=800&h=800",
        coach: "",
        stadium: "",
        players: [],
      },
      newPlayer: "",

      // 表单验证规则
      formRules: {
        name: [{ required: true, message: "请输入球队名称", trigger: "blur" }],
        logo: [{ required: true, message: "请输入队徽URL", trigger: "blur" }],
        coach: [
          { required: true, message: "请输入主教练姓名", trigger: "blur" },
        ],
        stadium: [
          { required: true, message: "请输入主场名称", trigger: "blur" },
        ],
      },
    };
  },
  computed: {
    teams() {
      return this.$store.state.teams || [];
    },
    filteredTeams() {
      if (!this.searchKeyword) {
        return this.teams;
      }
      return this.teams.filter(
        (team) =>
          team.name.toLowerCase().includes(this.searchKeyword.toLowerCase()) ||
          team.coach.toLowerCase().includes(this.searchKeyword.toLowerCase())
      );
    },
  },
  methods: {
    // 打开弹窗
    openDialog(type, row = null) {
      this.dialogType = type;
      this.dialogTitle = type === "add" ? "添加球队" : "编辑球队";
      this.dialogVisible = true;

      if (type === "edit" && row) {
        this.formData = { ...row };
      } else {
        this.resetForm();
      }
    },

    // 重置表单
    resetForm() {
      this.formData = {
        name: "",
        logo: "https://img0.baidu.com/it/u=3743539379,1891215995&fm=253&fmt=auto&app=138&f=JPEG?w=800&h=800",
        coach: "",
        stadium: "",
        players: [],
      };
      this.newPlayer = "";
      if (this.$refs.teamForm) {
        this.$refs.teamForm.clearValidate();
      }
    },

    // 预览队徽
    previewLogo() {
      if (!this.formData.logo) {
        this.$message.warning("请输入队徽URL");
        return;
      }
    },

    // 添加球员（表单内）
    addPlayer() {
      if (this.newPlayer.trim()) {
        this.formData.players.push(this.newPlayer.trim());
        this.newPlayer = "";
      }
    },

    // 移除球员（表单内）
    removePlayer(index) {
      this.formData.players.splice(index, 1);
    },

    // 管理球员
    managePlayers(team) {
      this.currentTeam = team;
      this.currentTeamPlayers = [...team.players];
      this.playerDialogVisible = true;
      this.playerName = "";
    },

    // 添加新球员
    addNewPlayer() {
      if (this.playerName.trim()) {
        this.currentTeamPlayers.push(this.playerName.trim());
        this.playerName = "";
      }
    },

    // 移除球队球员
    removeTeamPlayer(index) {
      this.currentTeamPlayers.splice(index, 1);
    },

    // 保存球员
    savePlayers() {
      if (this.currentTeam) {
        this.$store.commit("UPDATE_TEAM", {
          id: this.currentTeam.id,
          data: { players: [...this.currentTeamPlayers] },
        });
        this.$message.success("球员名单已更新");
        this.playerDialogVisible = false;
      }
    },

    // 提交表单
    handleSubmit() {
      this.$refs.teamForm.validate(async (valid) => {
        if (valid) {
          this.submitting = true;

          try {
            await new Promise((resolve) => setTimeout(resolve, 500));

            if (this.dialogType === "add") {
              this.$store.commit("ADD_TEAM", this.formData);
              this.$message.success("添加球队成功！");
            } else {
              this.$store.commit("UPDATE_TEAM", {
                id: this.formData.id,
                data: this.formData,
              });
              this.$message.success("更新球队成功！");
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

    // 删除球队
    handleDelete(id) {
      this.$confirm("确定要删除这个球队吗？此操作不可恢复！", "警告", {
        confirmButtonText: "确定删除",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          this.$store.commit("DELETE_TEAM", id);
          this.$message.success("删除球队成功！");
        })
        .catch(() => {
          this.$message.info("已取消删除");
        });
    },

    handleSearch() {
      // 搜索功能已经在computed中实现
    },
  },
};
</script>

<style scoped>
.team-container {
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

.filter-bar {
  margin-bottom: 20px;
  padding: 15px;
  background: linear-gradient(135deg, #fdfcfb 0%, #e2d1c3 100%);
  border-radius: 8px;
}

.team-info {
  display: flex;
  align-items: center;
}

.team-logo {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  margin-right: 10px;
  object-fit: cover;
}

.team-name {
  font-weight: 500;
}

.players-list {
  min-height: 50px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
}

.logo-preview {
  width: 100px;
  height: 100px;
  border-radius: 10px;
  object-fit: contain;
  border: 1px solid #ddd;
}

.players-input {
  margin-top: 10px;
}

.players-tags {
  margin-top: 10px;
  min-height: 50px;
  display: flex;
  flex-wrap: wrap;
}

.player-management {
  min-height: 300px;
}

.player-input {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
}

.player-list {
  border: 1px solid #eee;
  border-radius: 5px;
  padding: 10px;
  max-height: 300px;
  overflow-y: auto;
}

.player-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 10px;
  border-bottom: 1px solid #f0f0f0;
}

.player-item:last-child {
  border-bottom: none;
}

.player-item span {
  flex: 1;
}
</style>
