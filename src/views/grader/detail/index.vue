<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ElMessage, ElMessageBox } from "element-plus";
import ScoreSummary from "../components/ScoreSummary.vue";
import HitList from "../components/HitList.vue";
import {
  queryReportApi,
  queryReportHitsApi,
  rescoreApi,
} from "../../../api/grader";

const route = useRoute();
const router = useRouter();
const reportId = route.params.id;

const report = ref(null);
const detail = ref(null);
let timer = null;

const ok = (result) => result.code === 200 || result.code === 1;

const statusMap = {
  0: { text: "待评", type: "info" },
  1: { text: "评分中", type: "warning" },
  2: { text: "已完成", type: "success" },
  3: { text: "失败", type: "danger" },
};

const statusInfo = computed(() => statusMap[report.value?.status] || { text: "-", type: "" });
const finished = computed(
  () => report.value && (report.value.status === "2" || report.value.status === "3")
);

const formatTime = (val) => (val ? String(val).replace("T", " ") : "-");

const loadReport = async () => {
  try {
    const result = await queryReportApi(reportId);
    if (ok(result)) {
      report.value = result.data;
      return result.data;
    }
    ElMessage.error(result.msg || "报告加载失败");
  } catch (e) {
    // 网络异常已在请求拦截器统一提示
  }
  return null;
};

const loadDetail = async () => {
  try {
    const result = await queryReportHitsApi(reportId);
    if (ok(result)) {
      detail.value = result.data;
    } else {
      ElMessage.error(result.msg || "评分详情加载失败");
    }
  } catch (e) {
    // 忽略，避免轮询中断时抛出未捕获异常
  }
};

const stopPolling = () => {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
};

const failCount = ref(0);

const startPolling = () => {
  stopPolling();
  failCount.value = 0;
  timer = setInterval(async () => {
    const data = await loadReport();
    if (!data) {
      failCount.value += 1;
      if (failCount.value >= 3) {
        stopPolling();
        ElMessage.warning("评分状态查询失败，请稍后刷新页面");
      }
      return;
    }
    failCount.value = 0;
    if (data.status === "2" || data.status === "3") {
      stopPolling();
      if (data.status === "2") await loadDetail();
    }
  }, 1500);
};

const init = async () => {
  const data = await loadReport();
  if (!data) return;
  if (data.status === "2") {
    await loadDetail();
  } else if (data.status !== "3") {
    startPolling();
  }
};

const rescoring = ref(false);

const handleRescore = async () => {
  if (rescoring.value) return;
  try {
    await ElMessageBox.confirm("将删除历史问题记录并重新评分，确定继续吗？", "重新评分", {
      type: "warning",
    });
  } catch {
    return;
  }
  rescoring.value = true;
  try {
    const result = await rescoreApi(reportId);
    if (!ok(result)) {
      ElMessage.error(result.msg || "重评失败");
      return;
    }
    ElMessage.success("已触发重新评分");
    detail.value = null;
    if (report.value) report.value.status = "0";
    startPolling();
  } finally {
    rescoring.value = false;
  }
};

onMounted(init);
onBeforeUnmount(stopPolling);
</script>

<template>
  <div class="page">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span class="title">报告详情</span>
          <el-tag v-if="report" :type="statusInfo.type" effect="light">
            {{ statusInfo.text }}
          </el-tag>
          <span class="spacer"></span>
          <el-button @click="router.push('/reportList')">返回列表</el-button>
          <el-button
            type="warning"
            :loading="rescoring"
            :disabled="rescoring"
            @click="handleRescore"
          >
            重新评分
          </el-button>
        </div>
      </template>

      <el-descriptions v-if="report" :column="4" border class="info">
        <el-descriptions-item label="报告编号">{{ report.id }}</el-descriptions-item>
        <el-descriptions-item label="学生">
          {{ report.studentName || "-" }}
        </el-descriptions-item>
        <el-descriptions-item label="学号">
          {{ report.studentNo || "-" }}
        </el-descriptions-item>
        <el-descriptions-item label="文件">
          {{ report.fileName }}
        </el-descriptions-item>
        <el-descriptions-item label="上传时间">
          {{ formatTime(report.createTime) }}
        </el-descriptions-item>
        <el-descriptions-item label="评分时间">
          {{ formatTime(report.scoreTime) }}
        </el-descriptions-item>
        <el-descriptions-item label="总分">
          {{ report.totalScore ?? "-" }}
        </el-descriptions-item>
        <el-descriptions-item label="格式分">
          {{ report.formatScore ?? "-" }}
        </el-descriptions-item>
      </el-descriptions>

      <el-alert
        v-if="report && report.status === '3'"
        type="error"
        show-icon
        :closable="false"
        title="本次评分失败，可点击右上角「重新评分」重试"
        class="alert"
      />

      <el-alert
        v-if="report && !finished"
        type="info"
        show-icon
        :closable="false"
        title="评分进行中，页面每 1.5 秒自动刷新一次"
        class="alert"
      />

      <template v-if="detail">
        <ScoreSummary :detail="detail" class="block" />
        <HitList :hits="detail.hits || []" class="block" />
      </template>
    </el-card>
  </div>
</template>

<style scoped>
.page {
  padding: 4px;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 12px;
}

.title {
  font-size: 18px;
  font-weight: 700;
  color: #1b2740;
}

.spacer {
  flex: 1;
}

.info {
  margin-bottom: 18px;
}

.alert {
  margin-bottom: 16px;
}

.block {
  margin-top: 16px;
}
</style>
