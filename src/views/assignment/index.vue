<script setup>
import { ref, onMounted } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { queryListApi, addApi, updateApi, deleteApi } from "../../api/assignment";
import { queryReportPageApi } from "../../api/grader";

const list = ref([]);
const loading = ref(false);
const dialogVisible = ref(false);
const dialogTitle = ref("新建作业批次");
const submitting = ref(false);

const form = ref({
  id: null,
  title: "",
  courseName: "",
  clazzId: null,
  ruleset: "default",
  deadline: "",
});

const ok = (result) => result.code === 200 || result.code === 1;

const formatTime = (val) => (val ? String(val).replace("T", " ") : "-");

const search = async () => {
  loading.value = true;
  try {
    const result = await queryListApi();
    if (ok(result)) {
      list.value = result.data || [];
    } else {
      ElMessage.error(result.msg || "查询失败");
    }
  } finally {
    loading.value = false;
  }
};

const openAdd = () => {
  dialogTitle.value = "新建作业批次";
  form.value = {
    id: null,
    title: "",
    courseName: "",
    clazzId: null,
    ruleset: "default",
    deadline: "",
  };
  dialogVisible.value = true;
};

const openEdit = (row) => {
  dialogTitle.value = "修改作业批次";
  form.value = {
    id: row.id,
    title: row.title,
    courseName: row.courseName || "",
    clazzId: row.clazzId ?? null,
    ruleset: row.ruleset || "default",
    deadline: row.deadline || "",
  };
  dialogVisible.value = true;
};

const submit = async () => {
  if (!form.value.title) {
    ElMessage.warning("请填写作业标题");
    return;
  }
  submitting.value = true;
  try {
    const payload = {
      title: form.value.title,
      courseName: form.value.courseName,
      clazzId: form.value.clazzId,
      ruleset: form.value.ruleset || "default",
      deadline: form.value.deadline || null,
    };
    const result = form.value.id
      ? await updateApi(form.value.id, payload)
      : await addApi(payload);
    if (!ok(result)) {
      ElMessage.error(result.msg || "保存失败");
      return;
    }
    ElMessage.success(form.value.id ? "修改成功" : "新建成功");
    dialogVisible.value = false;
    search();
  } finally {
    submitting.value = false;
  }
};

const handleDelete = async (row) => {
  // 有报告的批次不允许删除（后端同样校验，这里提前拦一下）
  const check = await queryReportPageApi({
    page: 1,
    size: 1,
    assignmentId: row.id,
  });
  const reportTotal = (ok(check) && check.data && check.data.total) || 0;
  if (reportTotal > 0) {
    ElMessage.warning(`该批次已有 ${reportTotal} 份报告，不能删除`);
    return;
  }
  try {
    await ElMessageBox.confirm(
      `确定删除批次「${row.title}」吗？仅空批次可删除`,
      "删除作业批次",
      { type: "warning" }
    );
  } catch {
    return;
  }
  const result = await deleteApi(row.id);
  if (ok(result)) {
    ElMessage.success("删除成功");
    search();
  } else {
    ElMessage.error(result.msg || "删除失败");
  }
};

onMounted(search);
</script>

<template>
  <div class="page">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span class="title">作业批次</span>
          <span class="desc">报告上传前需要先有批次；有报告的批次不能删除</span>
          <span class="spacer"></span>
          <el-button type="primary" @click="openAdd">新建批次</el-button>
        </div>
      </template>

      <el-table v-loading="loading" :data="list" stripe border style="width: 100%">
        <el-table-column type="index" label="序号" width="55" align="center" />
        <el-table-column prop="id" label="ID" width="65" align="center" />
        <el-table-column prop="title" label="批次标题" min-width="200" show-overflow-tooltip />
        <el-table-column prop="courseName" label="课程" width="140" show-overflow-tooltip>
          <template #default="{ row }">{{ row.courseName || "-" }}</template>
        </el-table-column>
        <el-table-column label="班级ID" width="80" align="center">
          <template #default="{ row }">{{ row.clazzId ?? "-" }}</template>
        </el-table-column>
        <el-table-column prop="ruleset" label="规则集" width="85" align="center" />
        <el-table-column label="截止时间" width="155" align="center">
          <template #default="{ row }">{{ formatTime(row.deadline) }}</template>
        </el-table-column>
        <el-table-column label="创建时间" width="155" align="center">
          <template #default="{ row }">{{ formatTime(row.createTime) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="120" align="center" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
            <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="520px">
      <el-form :model="form" label-width="90px">
        <el-form-item label="批次标题" required>
          <el-input v-model="form.title" placeholder="如：数据结构 课程设计报告" />
        </el-form-item>
        <el-form-item label="课程名称">
          <el-input v-model="form.courseName" placeholder="如：数据结构" />
        </el-form-item>
        <el-form-item label="班级ID">
          <el-input-number v-model="form.clazzId" :min="1" :controls="false" placeholder="关联 clazz.id" style="width: 100%" />
        </el-form-item>
        <el-form-item label="规则集">
          <el-input v-model="form.ruleset" placeholder="默认 default" />
        </el-form-item>
        <el-form-item label="截止时间">
          <el-date-picker
            v-model="form.deadline"
            type="datetime"
            value-format="YYYY-MM-DDTHH:mm:ss"
            placeholder="选择截止时间"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submit">
          确定
        </el-button>
      </template>
    </el-dialog>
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

.spacer {
  flex: 1;
}
</style>
