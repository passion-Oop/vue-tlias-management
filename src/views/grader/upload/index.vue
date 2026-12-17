<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";
import { useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import UploadForm from "../components/UploadForm.vue";
import { queryListApi } from "../../../api/assignment";
import { uploadReportApi, queryReportApi } from "../../../api/grader";

const router = useRouter();

const assignments = ref([]);
const submitting = ref(false);
const polling = ref(false);
const report = ref(null);
let timer = null;

const ok = (result) => result.code === 200 || result.code === 1;

const loadAssignments = async () => {
  const result = await queryListApi();
  if (ok(result)) {
    assignments.value = result.data || [];
  }
};

const stopPolling = () => {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
  polling.value = false;
};

const failCount = ref(0);

const handleFail = () => {
  failCount.value += 1;
  if (failCount.value >= 3) {
    stopPolling();
    ElMessage.warning("评分状态查询失败，请稍后到报告列表查看");
  }
};

const startPolling = (id) => {
  polling.value = true;
  failCount.value = 0;
  timer = setInterval(async () => {
    try {
      const result = await queryReportApi(id);
      if (!ok(result)) {
        handleFail();
        return;
      }
      failCount.value = 0;
      report.value = result.data;
      if (result.data.status === "2" || result.data.status === "3") {
        stopPolling();
        if (result.data.status === "2") {
          ElMessage.success("评分完成");
        } else {
          ElMessage.error("评分失败，可在详情页重新评分");
        }
        router.push(`/reportDetail/${id}`);
      }
    } catch (e) {
      handleFail();
    }
  }, 1500);
};

const submit = async (payload) => {
  const formData = new FormData();
  formData.append("file", payload.file);
  formData.append("assignmentId", payload.assignmentId);
  if (payload.studentName) formData.append("studentName", payload.studentName);
  if (payload.studentNo) formData.append("studentNo", payload.studentNo);

  submitting.value = true;
  try {
    const result = await uploadReportApi(formData);
    if (!ok(result)) {
      ElMessage.error(result.msg || "上传失败");
      return;
    }
    report.value = result.data;
    ElMessage.success("上传成功，正在后台评分…");
    startPolling(result.data.id);
  } finally {
    submitting.value = false;
  }
};

onMounted(loadAssignments);
onBeforeUnmount(stopPolling);
</script>

<template>
  <div class="page">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span class="title">上传报告</span>
          <span class="desc">上传 .docx 后立即返回，后台异步评分</span>
        </div>
      </template>

      <el-alert
        v-if="!assignments.length"
        type="warning"
        show-icon
        :closable="false"
        title="还没有作业批次，请先到「作业批次」新建一个批次再上传报告"
        class="alert"
      />

      <UploadForm
        :assignments="assignments"
        :submitting="submitting"
        @submit="submit"
      />

      <div v-if="polling" class="polling">
        <el-alert type="info" show-icon :closable="false">
          <template #title>
            报告 #{{ report?.id }} 评分中，页面会自动轮询结果…
          </template>
        </el-alert>
        <el-button link type="primary" @click="router.push('/reportList')">
          先去报告列表看看
        </el-button>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.page {
  padding: 4px;
}

.card-header {
  display: flex;
  align-items: baseline;
  gap: 12px;
}

.title {
  font-size: 18px;
  font-weight: 700;
  color: #1b2740;
}

.desc {
  font-size: 12px;
  color: #909399;
}

.alert {
  margin-bottom: 18px;
}

.polling {
  margin-top: 18px;
  display: flex;
  align-items: center;
  gap: 12px;
}
</style>
