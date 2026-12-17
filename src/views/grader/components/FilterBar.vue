<script setup>
import { ref } from "vue";

defineProps({
  assignments: { type: Array, default: () => [] },
});

const emit = defineEmits(["search", "reset"]);

const form = ref({
  assignmentId: "",
  status: "",
  keyword: "",
});

const statusOptions = [
  { label: "待评", value: "0" },
  { label: "评分中", value: "1" },
  { label: "已完成", value: "2" },
  { label: "失败", value: "3" },
];

const search = () => emit("search", { ...form.value });

const reset = () => {
  form.value = { assignmentId: "", status: "", keyword: "" };
  emit("reset");
};
</script>

<template>
  <el-form :model="form" inline class="filter-bar">
    <el-form-item label="作业批次">
      <el-select
        v-model="form.assignmentId"
        placeholder="全部批次"
        clearable
        style="width: 220px"
      >
        <el-option
          v-for="item in assignments"
          :key="item.id"
          :label="item.title"
          :value="item.id"
        />
      </el-select>
    </el-form-item>
    <el-form-item label="状态">
      <el-select
        v-model="form.status"
        placeholder="全部状态"
        clearable
        style="width: 130px"
      >
        <el-option
          v-for="item in statusOptions"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </el-select>
    </el-form-item>
    <el-form-item label="关键词">
      <el-input
        v-model="form.keyword"
        placeholder="学生姓名或学号"
        clearable
        style="width: 180px"
        @keyup.enter="search"
      />
    </el-form-item>
    <el-form-item>
      <el-button type="primary" @click="search">查询</el-button>
      <el-button @click="reset">重置</el-button>
    </el-form-item>
  </el-form>
</template>

<style scoped>
.filter-bar {
  margin-bottom: 4px;
}
</style>
