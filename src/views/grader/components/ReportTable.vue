<script setup>
const props = defineProps({
  rows: { type: Array, default: () => [] },
  total: { type: Number, default: 0 },
  page: { type: Number, default: 1 },
  size: { type: Number, default: 10 },
  loading: { type: Boolean, default: false },
  assignments: { type: Array, default: () => [] },
  rescoringId: { type: [Number, String], default: null },
});

const emit = defineEmits(["view", "rescore", "page-change", "size-change"]);

const statusMap = {
  0: { text: "待评", type: "info" },
  1: { text: "评分中", type: "warning" },
  2: { text: "已完成", type: "success" },
  3: { text: "失败", type: "danger" },
};

const statusOf = (status) => statusMap[status] || { text: "未知", type: "" };

const assignmentTitle = (id) => {
  const hit = props.assignments.find((item) => item.id === id);
  return hit ? hit.title : id ?? "-";
};

const formatScore = (val) =>
  val === null || val === undefined ? "-" : Number(val).toFixed(1);

const formatTime = (val) => (val ? String(val).replace("T", " ") : "-");
</script>

<template>
  <div>
    <el-table v-loading="loading" :data="rows" stripe border style="width: 100%">
      <el-table-column type="index" label="序号" width="55" align="center" />
      <el-table-column prop="studentName" label="学生" width="100" align="center">
        <template #default="{ row }">{{ row.studentName || "-" }}</template>
      </el-table-column>
      <el-table-column prop="studentNo" label="学号" width="100" align="center">
        <template #default="{ row }">{{ row.studentNo || "-" }}</template>
      </el-table-column>
      <el-table-column label="作业批次" min-width="170" show-overflow-tooltip>
        <template #default="{ row }">
          {{ assignmentTitle(row.assignmentId) }}
        </template>
      </el-table-column>
      <el-table-column
        prop="fileName"
        label="文件"
        min-width="170"
        show-overflow-tooltip
      />
      <el-table-column label="状态" width="90" align="center">
        <template #default="{ row }">
          <el-tag :type="statusOf(row.status).type" effect="light">
            {{ statusOf(row.status).text }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="总分" width="80" align="center">
        <template #default="{ row }">{{ formatScore(row.totalScore) }}</template>
      </el-table-column>
      <el-table-column label="上传时间" width="165" align="center">
        <template #default="{ row }">{{ formatTime(row.createTime) }}</template>
      </el-table-column>
      <el-table-column label="操作" width="130" align="center" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="emit('view', row)">
            详情
          </el-button>
          <el-button
            link
            type="warning"
            :disabled="rescoringId === row.id"
            @click="emit('rescore', row)"
          >
            重评
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <div class="pager">
      <el-pagination
        :current-page="page"
        :page-size="size"
        :page-sizes="[10, 20, 30, 50]"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
        @size-change="(val) => emit('size-change', val)"
        @current-change="(val) => emit('page-change', val)"
      />
    </div>
  </div>
</template>

<style scoped>
.pager {
  display: flex;
  justify-content: flex-end;
  margin-top: 12px;
}
</style>
