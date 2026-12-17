<script setup>
import { ref, onMounted, computed, watch, nextTick } from "vue";
import { useRouter, useRoute } from "vue-router";
import { ElMessage } from "element-plus";
import { updateApi } from "@/api/emp";
import { queryInfoApi } from "@/api/emp";
const router = useRouter();
const route = useRoute();

// 菜单高亮与当前路由保持一致：详情页高亮「报告列表」
const menuRef = ref();
const activeMenu = computed(() =>
  route.path.startsWith("/reportDetail") ? "/reportList" : route.path
);
// 当前路由所属的父级菜单，用于自动展开
const submenuMap = {
  "/clazz": "/manage",
  "/stu": "/manage",
  "/dept": "/system",
  "/emp": "/system",
  "/rules": "/system",
  "/empReport": "/report",
  "/stuReport": "/report",
  "/log": "/report",
  "/classStat": "/report",
  "/upload": "/grader",
  "/reportList": "/grader",
  "/assignment": "/grader",
  "/reportDetail": "/grader",
};
const parentOf = (path) => {
  if (submenuMap[path]) return submenuMap[path];
  const hit = Object.keys(submenuMap).find(
    (key) => path.startsWith(`${key}/`) || path === key
  );
  return hit ? submenuMap[hit] : null;
};

// ===== 折叠状态与展开记录（持久化到 localStorage） =====
const LAYOUT_KEY = "layout:sidebar";
const collapsed = ref(false);
// 当前展开的分组，作为唯一数据源，由 el-menu 的 open/close 事件维护
const openedMenus = ref([]);

const saveLayout = () => {
  localStorage.setItem(
    LAYOUT_KEY,
    JSON.stringify({ collapsed: collapsed.value, opened: openedMenus.value })
  );
};

const loadLayout = () => {
  const raw = localStorage.getItem(LAYOUT_KEY);
  if (!raw) return;
  try {
    const state = JSON.parse(raw);
    collapsed.value = !!state.collapsed;
    openedMenus.value = Array.isArray(state.opened) ? state.opened : [];
  } catch (e) {
    // 本地记录损坏时按默认展开处理
  }
};

const handleMenuOpen = (index) => {
  if (collapsed.value) return;
  if (!openedMenus.value.includes(index)) {
    openedMenus.value.push(index);
  }
  saveLayout();
};

const handleMenuClose = (index) => {
  // 折叠过程中组件会批量触发 close，此时不修改记录，保留折叠前的展开状态
  if (collapsed.value) return;
  openedMenus.value = openedMenus.value.filter((item) => item !== index);
  saveLayout();
};

// 恢复折叠前的展开记录，并保证当前路由所在分组展开
const restoreOpened = () => {
  if (collapsed.value || !menuRef.value) return;
  const indexes = new Set(openedMenus.value);
  const parent = parentOf(route.path);
  if (parent) indexes.add(parent);
  indexes.forEach((index) => menuRef.value.open(index));
};

const initMenuState = async () => {
  loadLayout();
  await nextTick();
  restoreOpened();
};

const toggleCollapse = async () => {
  collapsed.value = !collapsed.value;
  saveLayout();
  if (collapsed.value) return;
  await nextTick();
  restoreOpened();
};

const syncMenu = () => {
  const parent = parentOf(route.path);
  if (!parent || collapsed.value) return;
  nextTick(() => menuRef.value && menuRef.value.open(parent));
};
watch(() => route.path, syncMenu, { immediate: true });

const employee = ref({});
const loginUser = ref({});
const logout = () => {
  //清除登录用户信息
  localStorage.removeItem("loginUser");
  router.push("/login");
};

//修改密码
const dialogVisible = ref(false);
const passwordFormRef = ref();
const passwordForm = ref({
  oldPassword: "",
  newPassword: "",
  confirmPassword: "",
});

const openDialog = () => {
  passwordForm.value = {
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  };
  dialogVisible.value = true;
};

const rules = ref({
  oldPassword: [{ required: true, message: "请输入原密码", trigger: "blur" }],
  newPassword: [
    { required: true, message: "请输入新密码", trigger: "blur" },
    { min: 6, max: 20, message: "密码长度应在6到20位之间", trigger: "blur" },
  ],
  confirmPassword: [
    { required: true, message: "请再次输入新密码", trigger: "blur" },
    {
      validator: (value, callback) => {
        if (value !== passwordForm.value.newPassword) {
          callback(new Error("两次输入的密码不一致"));
        } else {
          callback();
        }
      },
      trigger: "blur",
    },
  ],
});

const savePassword = async () => {
  if (!passwordFormRef.value) return;
  passwordFormRef.value.validate(async (valid) => {
    if (valid) {
      //校验原密码是否正确
      if (passwordForm.value.oldPassword !== employee.value.password) {
        ElMessage.error("原密码不正确");
        return;
      }
      //将新密码赋给员工对象再提交
      employee.value.password = passwordForm.value.newPassword;
      const result = await updateApi(employee.value);
      if (result.code) {
        ElMessage.success("密码修改成功，请重新登录");
        dialogVisible.value = false;
        logout();
      } else {
        ElMessage.error(result.msg);
      }
    }
  });
};
onMounted(async () => {
  await initMenuState();
  const stored = localStorage.getItem("loginUser");
  // 是否有登录态由路由守卫控制，这里只负责渲染用户信息
  if (!stored) return;
  loginUser.value = JSON.parse(stored);
  try {
    const result = await queryInfoApi(loginUser.value.id);
    employee.value = result.data;
  } catch (e) {
    // 异常已在请求拦截器统一提示，避免未捕获异常中断页面
  }
});
</script>

<template>
  <div class="common-layout">
    <el-container>
      <!-- Header 区域 -->
      <el-header class="header">
        <div class="brand">
          <el-icon class="collapse-btn" @click="toggleCollapse">
            <Expand v-if="collapsed" />
            <Fold v-else />
          </el-icon>
          <span class="logo">T</span>
          <span class="title">Tlias智能学习辅助系统</span>
        </div>
        <div class="right_tool">
          <a href="javascript:void(0)" @click="openDialog">
            <el-icon><EditPen /></el-icon>修改密码
          </a>
          <span class="divider"></span>
          <a href="javascript:void(0)" @click="logout">
            <el-icon><SwitchButton /></el-icon>
            退出登录{{ loginUser.name ? `【${loginUser.name}】` : "" }}
          </a>
        </div>
      </el-header>
      <el-container>
        <!-- 左侧菜单 -->
        <el-aside :width="collapsed ? '64px' : '200px'" class="aside">
          <el-menu
            ref="menuRef"
            router
            :default-active="activeMenu"
            :collapse="collapsed"
            :collapse-transition="false"
            @open="handleMenuOpen"
            @close="handleMenuClose"
          >
            <el-menu-item index="/index">
              <el-icon><LocationInformation /></el-icon><span>首页</span>
            </el-menu-item>
            <el-sub-menu index="/grader">
              <template #title>
                <el-icon><DataLine /></el-icon><span>报告批改</span>
              </template>
              <el-menu-item index="/upload">
                <el-icon><UploadFilled /></el-icon><span>上传报告</span>
              </el-menu-item>
              <el-menu-item index="/reportList">
                <el-icon><Document /></el-icon><span>报告列表</span>
              </el-menu-item>
              <el-menu-item index="/assignment">
                <el-icon><Files /></el-icon><span>作业批次</span>
              </el-menu-item>
            </el-sub-menu>
            <el-sub-menu index="/manage">
              <template #title>
                <el-icon><Menu /></el-icon><span>班级与学员管理</span>
              </template>
              <el-menu-item index="/clazz">
                <el-icon><HelpFilled /></el-icon><span>班级管理</span>
              </el-menu-item>
              <el-menu-item index="/stu">
                <el-icon><UserFilled /></el-icon><span>学员管理</span>
              </el-menu-item>
            </el-sub-menu>
            <el-sub-menu index="/system">
              <template #title>
                <el-icon><TakeawayBox /></el-icon><span>系统信息管理</span>
              </template>
              <el-menu-item index="/dept">
                <el-icon><OfficeBuilding /></el-icon><span>部门管理</span>
              </el-menu-item>
              <el-menu-item index="/emp">
                <el-icon><Avatar /></el-icon><span>员工管理</span>
              </el-menu-item>
              <el-menu-item index="/rules">
                <el-icon><SetUp /></el-icon><span>批改规则</span>
              </el-menu-item>
            </el-sub-menu>
            <el-sub-menu index="/report">
              <template #title>
                <el-icon><DataAnalysis /></el-icon><span>数据统计管理</span>
              </template>
              <el-menu-item index="/empReport">
                <el-icon><Histogram /></el-icon><span>员工信息统计</span>
              </el-menu-item>
              <el-menu-item index="/stuReport">
                <el-icon><PieChart /></el-icon><span>学员信息统计</span>
              </el-menu-item>
              <el-menu-item index="/log">
                <el-icon><DocumentCopy /></el-icon><span>日志信息统计</span>
              </el-menu-item>
              <el-menu-item index="/classStat">
                <el-icon><TrendCharts /></el-icon><span>班级学情</span>
              </el-menu-item>
            </el-sub-menu>
          </el-menu>
        </el-aside>
        <el-main class="main">
          <router-view></router-view>
        </el-main>
      </el-container>
    </el-container>

    <!-- 修改密码对话框 -->
    <el-dialog v-model="dialogVisible" title="修改密码" width="500">
      <el-form
        :model="passwordForm"
        :rules="rules"
        ref="passwordFormRef"
        label-width="80px"
      >
        <el-form-item label="原密码" prop="oldPassword">
          <el-input
            type="password"
            v-model="passwordForm.oldPassword"
            placeholder="请输入原密码"
            show-password
          ></el-input>
        </el-form-item>
        <el-form-item label="新密码" prop="newPassword">
          <el-input
            type="password"
            v-model="passwordForm.newPassword"
            placeholder="请输入新密码"
            show-password
          ></el-input>
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input
            type="password"
            v-model="passwordForm.confirmPassword"
            placeholder="请再次输入新密码"
            show-password
          ></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="savePassword">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.common-layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: var(--brand-bg);
}

.common-layout > .el-container {
  flex: 1;
  min-height: 0;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 60px;
  padding: 0 20px;
  background: #ffffff;
  border-bottom: 1px solid var(--brand-border);
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo {
  width: 30px;
  height: 30px;
  border-radius: 9px;
  background: linear-gradient(135deg, #6ea9ff, #3d7bff);
  color: #fff;
  font-size: 15px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.title {
  font-size: 18px;
  font-weight: 700;
  letter-spacing: 0.5px;
  color: var(--brand-text);
}

.collapse-btn {
  font-size: 20px;
  cursor: pointer;
  color: #606266;
  transition: color 0.2s;
}

.collapse-btn:hover {
  color: #3d7bff;
}

.right_tool {
  display: flex;
  align-items: center;
  gap: 16px;
}

.right_tool a {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 13px;
  color: #606266;
  text-decoration: none;
  transition: color 0.2s;
}

.right_tool a:hover {
  color: #3d7bff;
}

.divider {
  width: 1px;
  height: 14px;
  background: #e4e8f0;
}

.aside {
  background: #ffffff;
  border-right: 1px solid var(--brand-border);
  transition: width 0.2s ease;
  overflow-x: hidden;
  overflow-y: auto;
}

.aside :deep(.el-menu) {
  border-right: none;
  padding: 10px 8px;
}

.aside :deep(.el-menu-item),
.aside :deep(.el-sub-menu__title) {
  height: 42px;
  line-height: 42px;
  margin: 2px 0;
  border-radius: 8px;
  font-size: 14px;
  color: #4b5563;
}

.aside :deep(.el-menu-item:hover),
.aside :deep(.el-sub-menu__title:hover) {
  background: #f4f7ff;
  color: #3d7bff;
}

.aside :deep(.el-menu-item.is-active) {
  background: #eef4ff;
  color: #3d7bff;
  font-weight: 600;
}

.aside :deep(.el-sub-menu .el-menu-item) {
  height: 38px;
  line-height: 38px;
  padding-left: 46px !important;
  font-size: 13px;
}

.aside :deep(.el-menu--collapse) {
  padding: 10px 4px;
}

.aside :deep(.el-menu--collapse .el-menu-item),
.aside :deep(.el-menu--collapse .el-sub-menu__title) {
  padding: 0 14px !important;
}

.main {
  padding: 20px;
  background: var(--brand-bg);
}
</style>
