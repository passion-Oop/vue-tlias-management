<script setup>
import { ref } from "vue";
import { loginApi } from "@/api/login";
import router from "@/router";
import { ElMessage } from "element-plus";

let loginForm = ref({ username: "", password: "" });

const login = async () => {
  if (!loginForm.value.username || !loginForm.value.password) {
    ElMessage.error("请输入用户名和密码");
    return;
  }
  const result = await loginApi(loginForm.value);
  if (result.code) {
    ElMessage.success("登录成功");
    // 登录成功后，将 token 存储到 localStorage 中
    localStorage.setItem("loginUser", JSON.stringify(result.data));
    router.push("/");
  } else {
    ElMessage.error(result.msg);
  }
};

const clear = () => {
  loginForm.value = { username: "", password: "" };
};
</script>

<template>
  <div class="login-page">
    <div class="login-card">
      <div class="brand">
        <span class="logo">T</span>
        <div>
          <p class="title">Tlias智能学习辅助系统</p>
          <p class="subtitle">实训报告智能批改与学情分析</p>
        </div>
      </div>

      <el-form @submit.prevent>
        <el-form-item>
          <el-input
            v-model="loginForm.username"
            size="large"
            placeholder="请输入用户名"
            @keyup.enter="login"
          >
            <template #prefix>
              <el-icon><User /></el-icon>
            </template>
          </el-input>
        </el-form-item>

        <el-form-item>
          <el-input
            v-model="loginForm.password"
            type="password"
            size="large"
            placeholder="请输入密码"
            show-password
            @keyup.enter="login"
          >
            <template #prefix>
              <el-icon><Lock /></el-icon>
            </template>
          </el-input>
        </el-form-item>

        <div class="actions">
          <el-button class="submit" type="primary" size="large" @click="login">
            登 录
          </el-button>
          <el-button link @click="clear">重置</el-button>
        </div>
      </el-form>
    </div>
  </div>
</template>

<style scoped>
.login-page {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  overflow: hidden;
  background: linear-gradient(135deg, #eef4ff 0%, #f8fbff 45%, #e9f1ff 100%);
}

.login-page::before,
.login-page::after {
  content: "";
  position: absolute;
  border-radius: 50%;
  filter: blur(60px);
  opacity: 0.6;
}

.login-page::before {
  width: 420px;
  height: 420px;
  top: -120px;
  right: -80px;
  background: #cfe0ff;
}

.login-page::after {
  width: 360px;
  height: 360px;
  bottom: -140px;
  left: -60px;
  background: #d9f0ff;
}

.login-card {
  position: relative;
  z-index: 1;
  width: 400px;
  padding: 36px 34px 28px;
  border-radius: 16px;
  background: #ffffff;
  border: 1px solid #eef1f7;
  box-shadow: 0 18px 50px rgba(40, 80, 160, 0.12);
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 28px;
}

.logo {
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  border-radius: 12px;
  background: linear-gradient(135deg, #6ea9ff, #3d7bff);
  color: #fff;
  font-size: 20px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.title {
  font-size: 18px;
  font-weight: 700;
  color: #1b2740;
  line-height: 1.3;
}

.subtitle {
  margin-top: 2px;
  font-size: 12px;
  color: #909399;
}

.actions {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 8px;
}

.submit {
  flex: 1;
  border-radius: 10px;
  font-weight: 600;
  letter-spacing: 2px;
}
</style>
