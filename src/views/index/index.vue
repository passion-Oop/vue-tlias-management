<script setup>
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from "vue";
import { useRouter } from "vue-router";
import * as echarts from "echarts";
import { queryPageApi as queryClazzPageApi } from "@/api/clazz";
import { queryPageApi as queryStuPageApi } from "@/api/stu";
import { queryPageApi as queryEmpPageApi } from "@/api/emp";
import { queryPageApi as queryLogPageApi } from "@/api/log";
import { queryReportPageApi } from "@/api/grader";
import { queryListApi as queryAssignmentApi } from "@/api/assignment";
import { studentDegreeDataApi } from "@/api/report";
import { donutOption, palettes } from "@/utils/chartOptions";

const router = useRouter();

const loginUser = ref(JSON.parse(localStorage.getItem("loginUser") || "{}"));
const displayName = computed(
  () => loginUser.value.name || loginUser.value.username || "老师"
);
const avatarText = computed(() => displayName.value.slice(0, 1));

const now = new Date();
const hour = now.getHours();
const greeting = hour < 12 ? "上午好" : hour < 18 ? "下午好" : "晚上好";
const today = now.toLocaleDateString("zh-CN", {
  year: "numeric",
  month: "long",
  day: "numeric",
  weekday: "long",
});

const loading = ref(true);
const stats = ref({ clazz: 0, stu: 0, emp: 0, report: 0, assignment: 0 });
const statusCounts = ref({ 0: 0, 1: 0, 2: 0, 3: 0 });
const recentReports = ref([]);
const recentLogs = ref([]);
const degreeData = ref([]);

const kpis = computed(() => [
  {
    label: "班级总数",
    value: stats.value.clazz,
    icon: "HelpFilled",
    theme: "blue",
    path: "/clazz",
  },
  {
    label: "学员总数",
    value: stats.value.stu,
    icon: "UserFilled",
    theme: "green",
    path: "/stu",
  },
  {
    label: "员工总数",
    value: stats.value.emp,
    icon: "Avatar",
    theme: "purple",
    path: "/emp",
  },
  {
    label: "报告总数",
    value: stats.value.report,
    icon: "Document",
    theme: "amber",
    path: "/reportList",
  },
]);

const statusCards = computed(() => [
  { key: 0, label: "待评", value: statusCounts.value[0], theme: "blue" },
  { key: 1, label: "评分中", value: statusCounts.value[1], theme: "amber" },
  { key: 2, label: "已完成", value: statusCounts.value[2], theme: "green" },
  { key: 3, label: "失败", value: statusCounts.value[3], theme: "red" },
]);

const quickActions = [
  { title: "上传报告", icon: "UploadFilled", path: "/upload" },
  { title: "新建作业批次", icon: "Files", path: "/assignment" },
  { title: "学员管理", icon: "UserFilled", path: "/stu" },
  { title: "批改规则", icon: "SetUp", path: "/rules" },
];

const statusMap = {
  0: { text: "待评", type: "info" },
  1: { text: "评分中", type: "warning" },
  2: { text: "已完成", type: "success" },
  3: { text: "失败", type: "danger" },
};

const statusOf = (status) =>
  statusMap[status] || { text: "未知", type: "info" };
const formatScore = (val) =>
  val === null || val === undefined ? "-" : Number(val).toFixed(1);
const formatTime = (val) =>
  val ? String(val).replace("T", " ").slice(0, 16) : "-";

const ok = (result) => result && (result.code === 200 || result.code === 1);

const safe = async (fn, fallback) => {
  try {
    const result = await fn();
    return ok(result) ? result.data : fallback;
  } catch (e) {
    return fallback;
  }
};

const degreeChartRef = ref();
let degreeChart = null;

const initDegreeChart = () => {
  if (!degreeChartRef.value || !degreeData.value.length) return;
  degreeChart = echarts.init(degreeChartRef.value);
  degreeChart.setOption(donutOption("学历", degreeData.value, palettes.degree));
};

const loadDashboard = async () => {
  const [
    clazzPage,
    stuPage,
    empPage,
    reportPage,
    assignments,
    reportRecent,
    logPage,
    degree,
    ...statusPages
  ] = await Promise.all([
    safe(() => queryClazzPageApi("", "", "", 1, 1), {}),
    safe(() => queryStuPageApi("", "", "", 1, 1), {}),
    safe(() => queryEmpPageApi("", "", "", "", 1, 1), {}),
    safe(() => queryReportPageApi({ page: 1, size: 1 }), {}),
    safe(() => queryAssignmentApi(), []),
    safe(() => queryReportPageApi({ page: 1, size: 5 }), {}),
    safe(() => queryLogPageApi(1, 5), {}),
    safe(() => studentDegreeDataApi(), []),
    ...[0, 1, 2, 3].map((status) =>
      safe(() => queryReportPageApi({ page: 1, size: 1, status }), {})
    ),
  ]);

  stats.value = {
    clazz: clazzPage.total || 0,
    stu: stuPage.total || 0,
    emp: empPage.total || 0,
    report: reportPage.total || 0,
    assignment: (assignments || []).length,
  };
  statusCounts.value = {
    0: statusPages[0].total || 0,
    1: statusPages[1].total || 0,
    2: statusPages[2].total || 0,
    3: statusPages[3].total || 0,
  };
  recentReports.value = reportRecent.rows || [];
  recentLogs.value = logPage.rows || [];
  degreeData.value = degree || [];

  loading.value = false;
  await nextTick();
  initDegreeChart();
};

const go = (path) => {
  router.push(path);
};

const viewReport = (row) => {
  router.push(`/reportDetail/${row.id}`);
};

const handleResize = () => {
  degreeChart && degreeChart.resize();
};

onMounted(() => {
  loadDashboard();
  window.addEventListener("resize", handleResize);
});

onBeforeUnmount(() => {
  window.removeEventListener("resize", handleResize);
  if (degreeChart) {
    degreeChart.dispose();
    degreeChart = null;
  }
});
</script>

<template>
  <div v-loading="loading" class="dashboard">
    <header class="hero">
      <div class="hero-left">
        <span class="avatar">{{ avatarText }}</span>
        <div class="hero-text">
          <h1>{{ greeting }}，{{ displayName }}</h1>
          <p>{{ today }}</p>
        </div>
      </div>
      <div class="hero-actions">
        <el-button type="primary" @click="go('/upload')">
          <el-icon><UploadFilled /></el-icon>
          上传报告
        </el-button>
        <el-button @click="go('/reportList')">
          <el-icon><Document /></el-icon>
          报告列表
        </el-button>
      </div>
    </header>

    <section class="kpi-grid">
      <button
        v-for="item in kpis"
        :key="item.label"
        type="button"
        class="kpi"
        :class="'theme-' + item.theme"
        @click="go(item.path)"
      >
        <span class="kpi-icon">
          <el-icon><component :is="item.icon" /></el-icon>
        </span>
        <span class="kpi-text">
          <strong>{{ item.value }}</strong>
          <span>{{ item.label }}</span>
        </span>
      </button>
    </section>

    <div class="main-grid">
      <div class="column">
        <section class="card">
          <div class="card-head">
            <h2>批改进度</h2>
            <el-button link type="primary" @click="go('/reportList')">
              全部报告
            </el-button>
          </div>
          <div class="status-grid">
            <button
              v-for="item in statusCards"
              :key="item.key"
              type="button"
              class="status-card"
              :class="'theme-' + item.theme"
              @click="go('/reportList')"
            >
              <span class="status-dot"></span>
              <strong>{{ item.value }}</strong>
              <span class="status-label">{{ item.label }}</span>
            </button>
          </div>
        </section>

        <section class="card">
          <div class="card-head">
            <h2>最近报告</h2>
            <el-button link type="primary" @click="go('/reportList')">
              查看全部
            </el-button>
          </div>
          <el-table
            v-if="recentReports.length"
            :data="recentReports"
            size="small"
            class="report-table"
            @row-click="viewReport"
          >
            <el-table-column
              prop="studentName"
              label="学生"
              width="90"
              align="center"
            >
              <template #default="{ row }">
                {{ row.studentName || "-" }}
              </template>
            </el-table-column>
            <el-table-column
              prop="fileName"
              label="文件"
              min-width="150"
              show-overflow-tooltip
            />
            <el-table-column label="状态" width="90" align="center">
              <template #default="{ row }">
                <el-tag :type="statusOf(row.status).type" effect="light">
                  {{ statusOf(row.status).text }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="总分" width="70" align="center">
              <template #default="{ row }">
                {{ formatScore(row.totalScore) }}
              </template>
            </el-table-column>
            <el-table-column label="上传时间" width="140" align="center">
              <template #default="{ row }">
                {{ formatTime(row.createTime) }}
              </template>
            </el-table-column>
          </el-table>
          <el-empty v-else description="暂无报告" :image-size="70" />
        </section>
      </div>

      <div class="column">
        <section class="card">
          <div class="card-head">
            <h2>快捷操作</h2>
          </div>
          <div class="quick-grid">
            <button
              v-for="item in quickActions"
              :key="item.path"
              type="button"
              class="quick-item"
              @click="go(item.path)"
            >
              <span class="quick-icon">
                <el-icon><component :is="item.icon" /></el-icon>
              </span>
              <span class="quick-title">{{ item.title }}</span>
            </button>
          </div>
        </section>

        <section class="card">
          <div class="card-head">
            <h2>学员学历分布</h2>
            <el-button link type="primary" @click="go('/stuReport')">
              更多统计
            </el-button>
          </div>
          <div
            v-if="degreeData.length"
            ref="degreeChartRef"
            class="chart"
          ></div>
          <el-empty v-else description="暂无数据" :image-size="70" />
        </section>

        <section class="card">
          <div class="card-head">
            <h2>最近动态</h2>
            <el-button link type="primary" @click="go('/log')">
              全部日志
            </el-button>
          </div>
          <ul v-if="recentLogs.length" class="timeline">
            <li v-for="(log, index) in recentLogs" :key="index">
              <span class="timeline-dot"></span>
              <div class="timeline-body">
                <p>
                  <strong>{{ log.operateEmpName || "系统" }}</strong>
                  执行了 {{ log.methodName || "操作" }}
                </p>
                <span>{{ formatTime(log.operateTime) }}</span>
              </div>
            </li>
          </ul>
          <el-empty v-else description="暂无操作记录" :image-size="70" />
        </section>
      </div>
    </div>
  </div>
</template>

<style scoped>
.dashboard {
  min-height: calc(100vh - 100px);
  padding: 20px 16px 36px;
  box-sizing: border-box;
  border-radius: 12px;
  background: linear-gradient(135deg, #ffffff, #f7faff 55%, #eef4ff);
}

/* 欢迎区 */
.hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 22px 26px;
  margin-bottom: 18px;
  border-radius: 16px;
  background: linear-gradient(135deg, #3d7bff, #6ea9ff);
  box-shadow: 0 14px 28px rgba(61, 123, 255, 0.26);
}

.hero-left {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
}

.avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  font-size: 20px;
  font-weight: 700;
  color: #3d7bff;
  background: #ffffff;
  box-shadow: 0 6px 14px rgba(20, 60, 140, 0.18);
}

.hero-text h1 {
  margin: 0;
  font-size: 21px;
  font-weight: 700;
  color: #ffffff;
}

.hero-text p {
  margin: 4px 0 0;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.88);
}

.hero-actions {
  display: flex;
  gap: 10px;
  flex: 0 0 auto;
}

.hero-actions :deep(.el-button) {
  border: none;
}

/* 指标卡 */
.kpi-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 18px;
}

.kpi {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px;
  background: #ffffff;
  border: 1px solid #e4ecfb;
  border-radius: 14px;
  box-shadow: 0 8px 20px rgba(36, 70, 127, 0.08);
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  transition: transform 0.18s ease, box-shadow 0.18s ease,
    border-color 0.18s ease;
}

.kpi:hover {
  transform: translateY(-3px);
  border-color: #bcd3f7;
  box-shadow: 0 14px 26px rgba(36, 70, 127, 0.16);
}

.kpi-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 44px;
  height: 44px;
  border-radius: 12px;
  font-size: 22px;
  color: #3d7bff;
  background: #eef4ff;
}

.kpi-text {
  display: flex;
  flex-direction: column;
}

.kpi-text strong {
  font-size: 26px;
  line-height: 1.1;
  color: #1b2740;
}

.kpi-text span {
  margin-top: 4px;
  font-size: 13px;
  color: #7d89a5;
}

/* 主体两列 */
.main-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
  gap: 18px;
  align-items: start;
}

.column {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.card {
  padding: 18px;
  background: #ffffff;
  border: 1px solid #e4ecfb;
  border-radius: 16px;
  box-shadow: 0 8px 20px rgba(36, 70, 127, 0.08);
}

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}

.card-head h2 {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  color: #1b2740;
}

/* 批改进度 */
.status-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.status-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 14px;
  background: #f8faff;
  border: 1px solid transparent;
  border-radius: 12px;
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  transition: background 0.18s ease, border-color 0.18s ease;
}

.status-card:hover {
  background: #eef4ff;
  border-color: #bcd3f7;
}

.status-card strong {
  font-size: 22px;
  line-height: 1.2;
  color: #1b2740;
}

.status-label {
  font-size: 12px;
  color: #7d89a5;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #3d7bff;
}

.status-card.theme-amber .status-dot {
  background: #e39410;
}

.status-card.theme-green .status-dot {
  background: #16b3a5;
}

.status-card.theme-red .status-dot {
  background: #f56c6c;
}

/* 最近报告 */
.report-table {
  cursor: pointer;
}

/* 快捷操作 */
.quick-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.quick-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px;
  background: #f8faff;
  border: 1px solid transparent;
  border-radius: 12px;
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  transition: background 0.18s ease, border-color 0.18s ease,
    transform 0.18s ease;
}

.quick-item:hover {
  background: #eef4ff;
  border-color: #bcd3f7;
  transform: translateY(-2px);
}

.quick-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 34px;
  height: 34px;
  border-radius: 10px;
  font-size: 17px;
  color: #3d7bff;
  background: #ffffff;
}

.quick-title {
  font-size: 13px;
  font-weight: 600;
  color: #1b2740;
}

.quick-text span {
  margin-top: 2px;
  font-size: 12px;
  color: #7d89a5;
}

/* 图表 */
.chart {
  width: 100%;
  height: 260px;
}

/* 最近动态 */
.timeline {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.timeline li {
  position: relative;
  display: flex;
  gap: 12px;
  padding-left: 18px;
}

.timeline li::before {
  content: "";
  position: absolute;
  left: 4px;
  top: 14px;
  bottom: -16px;
  width: 1px;
  background: #e4ecfb;
}

.timeline li:last-child::before {
  display: none;
}

.timeline-dot {
  position: absolute;
  left: 0;
  top: 5px;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #3d7bff;
  box-shadow: 0 0 0 3px #eef4ff;
}

.timeline-body p {
  margin: 0;
  font-size: 13px;
  color: #1b2740;
}

.timeline-body span {
  display: block;
  margin-top: 3px;
  font-size: 12px;
  color: #7d89a5;
}

/* 主题色 */
.kpi.theme-green .kpi-icon {
  color: #16b3a5;
  background: rgba(22, 179, 165, 0.12);
}

.kpi.theme-purple .kpi-icon {
  color: #7a6cf0;
  background: rgba(122, 108, 240, 0.12);
}

.kpi.theme-amber .kpi-icon {
  color: #e39410;
  background: rgba(245, 165, 36, 0.16);
}

@media (max-width: 1100px) {
  .main-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 760px) {
  .hero {
    flex-direction: column;
    align-items: flex-start;
  }

  .kpi-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .status-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .quick-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
