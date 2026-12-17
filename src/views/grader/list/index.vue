<script setup>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { ElMessage, ElMessageBox } from "element-plus";
import FilterBar from "../components/FilterBar.vue";
import ReportTable from "../components/ReportTable.vue";
import { queryReportPageApi, rescoreApi } from "../../../api/grader";
import { queryListApi } from "../../../api/assignment";

const router = useRouter();

const assignments = ref([]);
const rows = ref([]);
const total = ref(0);
const page = ref(1);
const size = ref(10);
const loading = ref(false);
const query = ref({ assignmentId: "", status: "", keyword: "" });

const ok = (result) => result.code === 200 || result.code === 1;

const loadAssignments = async () => {
  const result = await queryListApi();
  if (ok(result)) {
    assignments.value = result.data || [];
  }
};

const search = async () => {
  loading.value = true;
  try {
    const params = { page: page.value, size: size.value };
    if (query.value.assignmentId) params.assignmentId = query.value.assignmentId;
    if (query.value.status) params.status = query.value.status;
    if (query.value.keyword) params.keyword = query.value.keyword;

    const result = await queryReportPageApi(params);
    if (ok(result)) {
      rows.value = result.data.rows || [];
      total.value = result.data.total || 0;
    } else {
      ElMessage.error(result.msg || "查询失败");
    }
  } finally {
    loading.value = false;
  }
};

const handleSearch = (payload) => {
  query.value = { ...payload };
  page.value = 1;
  search();
};

const handleReset = () => {
  query.value = { assignmentId: "", status: "", keyword: "" };
  page.value = 1;
  search();
};

const handleSizeChange = (val) => {
  size.value = val;
  page.value = 1;
  search();
};

const handlePageChange = (val) => {
  page.value = val;
  search();
};

const viewDetail = (row) => router.push(`/reportDetail/${row.id}`);

const rescoringId = ref(null);

const handleRescore = async (row) => {
  if (rescoringId.value !== null) return;
  try {
    await ElMessageBox.confirm(
      `确定重新评分报告「${row.fileName}」吗？`,
      "重新评分",
      { type: "warning" }
    );
  } catch {
    return;
  }
  rescoringId.value = row.id;
  try {
    const result = await rescoreApi(row.id);
    if (ok(result)) {
      ElMessage.success("已触发重新评分");
      search();
    } else {
      ElMessage.error(result.msg || "重评失败");
    }
  } finally {
    rescoringId.value = null;
  }
};

onMounted(async () => {
  await loadAssignments();
  search();
});
</script>

<template>
  <div class="page">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span class="title">报告列表</span>
          <span class="desc">按批次、状态、关键词筛选，点行进详情</span>
        </div>
      </template>

      <FilterBar
        :assignments="assignments"
        @search="handleSearch"
        @reset="handleReset"
      />

      <ReportTable
        :rows="rows"
        :total="total"
        :page="page"
        :size="size"
        :loading="loading"
        :assignments="assignments"
        :rescoring-id="rescoringId"
        @view="viewDetail"
        @rescore="handleRescore"
        @page-change="handlePageChange"
        @size-change="handleSizeChange"
      />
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
</style>
