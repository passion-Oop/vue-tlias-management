<script setup>
import { ref } from "vue";
import { ElMessage } from "element-plus";

defineProps({
  assignments: { type: Array, default: () => [] },
  submitting: { type: Boolean, default: false },
});

const emit = defineEmits(["submit"]);

const form = ref({
  assignmentId: "",
  studentName: "",
  studentNo: "",
});
const fileList = ref([]);

const handleChange = (uploadFile) => {
  const file = uploadFile.raw;
  if (!file) return;
  if (!file.name.toLowerCase().endsWith(".docx")) {
    ElMessage.error("只支持 .docx 文件");
    fileList.value = [];
    return;
  }
  if (file.size > 20 * 1024 * 1024) {
    ElMessage.error("文件大小不能超过 20MB");
    fileList.value = [];
  }
};

const submit = () => {
  if (!fileList.value.length) {
    ElMessage.warning("请选择 .docx 报告文件");
    return;
  }
  if (!form.value.assignmentId) {
    ElMessage.warning("请选择作业批次");
    return;
  }
  emit("submit", {
    file: fileList.value[0].raw,
    assignmentId: form.value.assignmentId,
    studentName: form.value.studentName,
    studentNo: form.value.studentNo,
  });
};
</script>

<template>
  <el-form :model="form" label-width="100px" class="upload-form">
    <el-form-item label="作业批次" required>
      <el-select
        v-model="form.assignmentId"
        placeholder="请选择作业批次"
        style="width: 100%"
      >
        <el-option
          v-for="item in assignments"
          :key="item.id"
          :label="item.title"
          :value="item.id"
        />
      </el-select>
    </el-form-item>
    <el-form-item label="学生姓名">
      <el-input v-model="form.studentName" placeholder="选填，如：张三" />
    </el-form-item>
    <el-form-item label="学号">
      <el-input v-model="form.studentNo" placeholder="选填，如：2025001" />
    </el-form-item>
    <el-form-item label="报告文件" required>
      <el-upload
        v-model:file-list="fileList"
        :auto-upload="false"
        :limit="1"
        accept=".docx"
        :on-change="handleChange"
      >
        <el-button type="primary" plain>选择 .docx 文件</el-button>
        <template #tip>
          <div class="el-upload__tip">仅支持 .docx，单个文件不超过 20MB</div>
        </template>
      </el-upload>
    </el-form-item>
    <el-form-item>
      <el-button type="primary" :loading="submitting" @click="submit">
        提交并评分
      </el-button>
      <span class="hint">提交后自动轮询评分结果，完成后跳转详情页</span>
    </el-form-item>
  </el-form>
</template>

<style scoped>
.upload-form {
  max-width: 620px;
}

.hint {
  margin-left: 12px;
  font-size: 12px;
  color: #909399;
}
</style>
