import { createRouter, createWebHistory } from "vue-router";
import IndexView from "@/views/index/index.vue";
import ClazzView from "@/views/clazz/index.vue";
import DeptView from "@/views/dept/index.vue";
import EmpView from "@/views/emp/index.vue";
import LogView from "@/views/log/index.vue";
import StuView from "@/views/stu/index.vue";
import EmpReportView from "@/views/report/emp/index.vue";
import StuReportView from "@/views/report/stu/index.vue";
import UploadView from "@/views/grader/upload/index.vue";
import ReportListView from "@/views/grader/list/index.vue";
import ReportDetailView from "@/views/grader/detail/index.vue";
import AssignmentView from "@/views/assignment/index.vue";
import RulesView from "@/views/rules/index.vue";
import ClassStatView from "@/views/statistics/class/index.vue";
import LayoutView from "@/views/layout/index.vue";
import LoginView from "@/views/login/index.vue";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      component: LayoutView,
      redirect: "/index",
      children: [
        { path: "index", component: IndexView },
        { path: "clazz", component: ClazzView },
        { path: "stu", component: StuView },
        { path: "dept", component: DeptView },
        { path: "emp", component: EmpView },
        { path: "log", component: LogView },
        { path: "empReport", component: EmpReportView },
        { path: "stuReport", component: StuReportView },
        { path: "upload", component: UploadView },
        { path: "reportList", component: ReportListView },
        { path: "reportDetail/:id", component: ReportDetailView },
        { path: "assignment", component: AssignmentView },
        { path: "rules", component: RulesView },
        { path: "classStat", component: ClassStatView },
      ],
    },
    { path: "/login", name: "login", component: LoginView },
  ],
});

// 开发调试开关：后端未启动、无法登录时置 false 关闭登录拦截，便于直接查看页面；交付前改回 true
const ENABLE_AUTH_GUARD = false;

router.beforeEach((to, from, next) => {
  if (!ENABLE_AUTH_GUARD) {
    next();
    return;
  }
  const loginUser = localStorage.getItem("loginUser");
  if (to.path !== "/login" && !loginUser) {
    next("/login");
  } else if (to.path === "/login" && loginUser) {
    next("/index");
  } else {
    next();
  }
});

export default router;
