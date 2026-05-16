<template>
  <div class="competition-container">
    <Header />

    <div class="container main-content">
      <div class="layout">
        <div class="sidebar-wrapper">
          <Sidebar />
        </div>

        <div class="content-wrapper">
          <div class="card">
            <div class="card-header">
              <h2 class="page-title">赛事管理</h2>
              <el-button
                type="primary"
                icon="el-icon-plus"
                @click="openDialog('add')"
              >
                创建赛事
              </el-button>
            </div>

            <!-- 搜索和筛选 -->
            <div class="filter-bar">
              <el-input
                v-model="searchKeyword"
                placeholder="搜索赛事名称"
                prefix-icon="el-icon-search"
                style="width: 200px; margin-right: 10px"
                @input="handleSearch"
              />

              <el-select
                v-model="filterStatus"
                placeholder="状态筛选"
                clearable
                style="width: 120px; margin-right: 10px"
                @change="handleFilter"
              >
                <el-option label="全部" value=""></el-option>
                <el-option label="未开始" value="未开始"></el-option>
                <el-option label="进行中" value="进行中"></el-option>
                <el-option label="已结束" value="已结束"></el-option>
              </el-select>

              <el-select
                v-model="filterType"
                placeholder="类型筛选"
                clearable
                style="width: 120px"
                @change="handleFilter"
              >
                <el-option label="全部" value=""></el-option>
                <el-option label="联赛" value="联赛"></el-option>
                <el-option label="杯赛" value="杯赛"></el-option>
                <el-option label="友谊赛" value="友谊赛"></el-option>
              </el-select>
            </div>

            <!-- 赛事表格 -->
            <el-table
              :data="filteredCompetitions"
              style="width: 100%"
              :default-sort="{ prop: 'id', order: 'descending' }"
            >
              <el-table-column
                prop="id"
                label="ID"
                width="80"
                sortable
              ></el-table-column>
              <el-table-column prop="name" label="赛事名称" width="200">
                <template slot-scope="scope">
                  <div class="competition-name">
                    <div class="trophy-icon">🏆</div>
                    <span>{{ scope.row.name }}</span>
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="type" label="类型" width="100">
                <template slot-scope="scope">
                  <el-tag :type="getTypeTag(scope.row.type)" size="small">
                    {{ scope.row.type }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="时间安排" width="200">
                <template slot-scope="scope">
                  <div class="date-info">
                    <div>开始：{{ scope.row.startDate }}</div>
                    <div>结束：{{ scope.row.endDate }}</div>
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="status" label="状态" width="100">
                <template slot-scope="scope">
                  <el-tag
                    :type="getStatusTag(scope.row.status)"
                    size="small"
                    effect="dark"
                  >
                    {{ scope.row.status }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="rules" label="赛事规则" min-width="200">
                <template slot-scope="scope">
                  <div class="rules-text">{{ scope.row.rules }}</div>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="200" fixed="right">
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
                    icon="el-icon-date"
                    @click="viewSchedule(scope.row.id)"
                  >
                    赛程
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

            <!-- 分页 -->
            <div class="pagination">
              <el-pagination
                @size-change="handleSizeChange"
                @current-change="handleCurrentChange"
                :current-page="currentPage"
                :page-sizes="[5, 10, 20, 50]"
                :page-size="pageSize"
                layout="total, sizes, prev, pager, next, jumper"
                :total="total"
              >
              </el-pagination>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 添加/编辑弹窗 -->
    <el-dialog
      :title="dialogTitle"
      :visible.sync="dialogVisible"
      width="600px"
      :before-close="handleClose"
    >
      <el-form
        ref="competitionForm"
        :model="formData"
        :rules="formRules"
        label-width="100px"
        label-position="left"
      >
        <el-form-item label="赛事名称" prop="name">
          <el-input
            v-model="formData.name"
            placeholder="请输入赛事名称"
            maxlength="50"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="赛事类型" prop="type">
          <el-select
            v-model="formData.type"
            placeholder="请选择赛事类型"
            style="width: 100%"
          >
            <el-option label="联赛" value="联赛"></el-option>
            <el-option label="杯赛" value="杯赛"></el-option>
            <el-option label="友谊赛" value="友谊赛"></el-option>
            <el-option label="锦标赛" value="锦标赛"></el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="开始时间" prop="startDate">
          <el-date-picker
            v-model="formData.startDate"
            type="date"
            placeholder="选择开始日期"
            value-format="yyyy-MM-dd"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="结束时间" prop="endDate">
          <el-date-picker
            v-model="formData.endDate"
            type="date"
            placeholder="选择结束日期"
            value-format="yyyy-MM-dd"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="赛事状态" prop="status">
          <el-radio-group v-model="formData.status">
            <el-radio label="未开始">未开始</el-radio>
            <el-radio label="进行中">进行中</el-radio>
            <el-radio label="已结束">已结束</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="赛事规则" prop="rules">
          <el-input
            v-model="formData.rules"
            type="textarea"
            :rows="4"
            placeholder="请输入赛事规则，如：双循环赛制，胜3分平1分负0分"
            maxlength="200"
            show-word-limit
          />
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
  name: "Competition",
  components: {
    Header,
    Sidebar,
  },
  data() {
    return {
      searchKeyword: "",
      filterStatus: "",
      filterType: "",
      currentPage: 1,
      pageSize: 10,
      total: 0,

      // 弹窗相关
      dialogVisible: false,
      dialogType: "add", // 'add' or 'edit'
      dialogTitle: "创建赛事",
      submitting: false,

      // 表单数据
      formData: {
        name: "",
        type: "",
        startDate: "",
        endDate: "",
        status: "未开始",
        rules: "",
      },

      // 表单验证规则
      formRules: {
        name: [
          { required: true, message: "请输入赛事名称", trigger: "blur" },
          {
            min: 2,
            max: 50,
            message: "长度在 2 到 50 个字符",
            trigger: "blur",
          },
        ],
        type: [
          { required: true, message: "请选择赛事类型", trigger: "change" },
        ],
        startDate: [
          { required: true, message: "请选择开始日期", trigger: "change" },
        ],
        endDate: [
          { required: true, message: "请选择结束日期", trigger: "change" },
          {
            validator: (rule, value, callback) => {
              if (!value) {
                callback(new Error("请选择结束日期"));
              } else if (value < this.formData.startDate) {
                callback(new Error("结束日期不能早于开始日期"));
              } else {
                callback();
              }
            },
            trigger: "change",
          },
        ],
        status: [
          { required: true, message: "请选择赛事状态", trigger: "change" },
        ],
        rules: [
          { required: true, message: "请输入赛事规则", trigger: "blur" },
          {
            min: 5,
            max: 200,
            message: "长度在 5 到 200 个字符",
            trigger: "blur",
          },
        ],
      },
    };
  },
  computed: {
    competitions() {
      return this.$store.state.competitions || [];
    },
    filteredCompetitions() {
      let filtered = [...this.competitions];

      // 关键词搜索
      if (this.searchKeyword) {
        filtered = filtered.filter((item) =>
          item.name.toLowerCase().includes(this.searchKeyword.toLowerCase())
        );
      }

      // 状态筛选
      if (this.filterStatus) {
        filtered = filtered.filter((item) => item.status === this.filterStatus);
      }

      // 类型筛选
      if (this.filterType) {
        filtered = filtered.filter((item) => item.type === this.filterType);
      }

      // 分页
      this.total = filtered.length;
      const start = (this.currentPage - 1) * this.pageSize;
      const end = start + this.pageSize;

      return filtered.slice(start, end);
    },
  },
  methods: {
    // 获取标签类型
    getTypeTag(type) {
      const map = {
        联赛: "primary",
        杯赛: "success",
        友谊赛: "info",
        锦标赛: "warning",
      };
      return map[type] || "default";
    },

    getStatusTag(status) {
      const map = {
        未开始: "info",
        进行中: "success",
        已结束: "warning",
      };
      return map[status] || "default";
    },

    // 搜索和筛选
    handleSearch() {
      this.currentPage = 1;
    },

    handleFilter() {
      this.currentPage = 1;
    },

    // 分页
    handleSizeChange(val) {
      this.pageSize = val;
      this.currentPage = 1;
    },

    handleCurrentChange(val) {
      this.currentPage = val;
    },

    // 打开弹窗
    openDialog(type, row = null) {
      this.dialogType = type;
      this.dialogTitle = type === "add" ? "创建赛事" : "编辑赛事";
      this.dialogVisible = true;

      if (type === "edit" && row) {
        this.formData = { ...row };
      } else {
        // 重置表单
        this.resetForm();
      }
    },

    // 重置表单
    resetForm() {
      this.formData = {
        name: "",
        type: "",
        startDate: "",
        endDate: "",
        status: "未开始",
        rules: "",
      };

      if (this.$refs.competitionForm) {
        this.$refs.competitionForm.clearValidate();
      }
    },

    // 关闭弹窗
    handleClose(done) {
      this.$confirm("确定要关闭吗？未保存的内容将会丢失。", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          done();
          this.resetForm();
        })
        .catch(() => {});
    },

    // 提交表单
    handleSubmit() {
      this.$refs.competitionForm.validate(async (valid) => {
        if (valid) {
          this.submitting = true;

          try {
            // 模拟API调用延迟
            await new Promise((resolve) => setTimeout(resolve, 500));

            if (this.dialogType === "add") {
              // 添加赛事
              this.$store.commit("ADD_COMPETITION", this.formData);
              this.$message.success("创建赛事成功！");
            } else {
              // 编辑赛事
              this.$store.commit("UPDATE_COMPETITION", {
                id: this.formData.id,
                data: this.formData,
              });
              this.$message.success("更新赛事成功！");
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

    // 删除赛事
    handleDelete(id) {
      this.$confirm("确定要删除这个赛事吗？此操作不可恢复！", "警告", {
        confirmButtonText: "确定删除",
        cancelButtonText: "取消",
        type: "warning",
        confirmButtonClass: "el-button--danger",
      })
        .then(() => {
          this.$store.commit("DELETE_COMPETITION", id);
          this.$message.success("删除赛事成功！");

          // 如果删除的是当前页的最后一条数据，回到上一页
          const filteredLength = this.filteredCompetitions.length;
          if (filteredLength === 1 && this.currentPage > 1) {
            this.currentPage -= 1;
          }
        })
        .catch(() => {
          this.$message.info("已取消删除");
        });
    },

    // 查看赛程
    viewSchedule(competitionId) {
      this.$router.push({
        path: "/schedule",
        query: { competitionId },
      });
    },
  },
  mounted() {
    // 初始化总数量
    this.total = this.competitions.length;
  },
};
</script>

<style scoped>
.competition-container {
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
  display: flex;
  align-items: center;
  margin-bottom: 20px;
  padding: 15px;
  background: linear-gradient(135deg, #fdfcfb 0%, #e2d1c3 100%);
  border-radius: 8px;
}

.competition-name {
  display: flex;
  align-items: center;
}

.trophy-icon {
  font-size: 20px;
  margin-right: 10px;
}

.date-info {
  font-size: 12px;
  color: #666;
  line-height: 1.5;
}

.rules-text {
  font-size: 12px;
  color: #666;
  line-height: 1.5;
  max-height: 60px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
