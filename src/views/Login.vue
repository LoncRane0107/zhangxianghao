<template>
  <div class="login-container">
    <div class="login-card">
      <div class="login-header">
        <h2>足球赛事管理系统</h2>
        <p>请登录您的账户</p>
      </div>

      <el-form
        ref="loginForm"
        :model="loginForm"
        :rules="loginRules"
        class="login-form"
        @submit.native.prevent="handleLogin"
      >
        <el-form-item prop="username">
          <el-input
            v-model="loginForm.username"
            placeholder="请输入用户名"
            prefix-icon="el-icon-user"
            size="medium"
          />
        </el-form-item>

        <el-form-item prop="password">
          <el-input
            v-model="loginForm.password"
            type="password"
            placeholder="请输入密码"
            prefix-icon="el-icon-lock"
            size="medium"
            show-password
          />
        </el-form-item>

        <el-form-item>
          <el-button
            type="primary"
            :loading="loading"
            native-type="submit"
            class="login-btn"
          >
            登录
          </el-button>
        </el-form-item>

        <div class="login-tip">
          <p>测试账号：admin</p>
          <p>测试密码：123456</p>
        </div>
      </el-form>
    </div>

    <div class="login-footer">
      <p>© 2025 足球赛事管理系统</p>
    </div>
  </div>
</template>

<script>
export default {
  name: "Login",
  data() {
    return {
      loginForm: {
        username: "",
        password: "",
      },
      loginRules: {
        username: [
          { required: true, message: "请输入用户名", trigger: "blur" },
        ],
        password: [
          { required: true, message: "请输入密码", trigger: "blur" },
          { min: 6, message: "密码长度至少为6位", trigger: "blur" },
        ],
      },
      loading: false,
    };
  },
  methods: {
    async handleLogin() {
      this.$refs.loginForm.validate(async (valid) => {
        if (valid) {
          this.loading = true;
          try {
            // 模拟登录请求
            await this.$store.dispatch("login", {
              username: this.loginForm.username,
              password: this.loginForm.password,
            });

            this.$message.success("登录成功");
            this.$router.push("/");
          } catch (error) {
            this.$message.error(error.message || "登录失败");
          } finally {
            this.loading = false;
          }
        }
      });
    },
  },
  mounted() {
    // 自动填充测试账号（仅用于演示）
    this.loginForm.username = "admin";
    this.loginForm.password = "123456";
  },
};
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background: url("https://img0.baidu.com/it/u=2371607967,3647172150&fm=253&fmt=auto&app=120&f=JPEG?w=1422&h=800")
    no-repeat;
  background-size: cover;
  padding: 20px;
}

.login-card {
  width: 100%;
  max-width: 400px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 15px;
  padding: 40px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(10px);
}

.login-header {
  text-align: center;
  margin-bottom: 30px;
}

.login-header h2 {
  color: #333;
  font-size: 28px;
  margin-bottom: 10px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.login-header p {
  color: #666;
  font-size: 14px;
}

.login-form {
  margin-top: 20px;
}

.login-btn {
  width: 100%;
  height: 45px;
  font-size: 16px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  border-radius: 8px;
  margin-top: 10px;
}

.login-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(102, 126, 234, 0.4);
}

.login-tip {
  margin-top: 20px;
  padding: 15px;
  background: linear-gradient(135deg, #fdfcfb 0%, #e2d1c3 100%);
  border-radius: 8px;
  font-size: 12px;
  color: #666;
  text-align: center;
}

.login-tip p {
  margin: 5px 0;
}

.login-footer {
  margin-top: 30px;
  color: rgba(255, 255, 255, 0.8);
  font-size: 12px;
  text-align: center;
}
</style>
