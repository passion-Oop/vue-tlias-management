<script setup>
import { ref, computed, onMounted } from "vue";
import { ElMessage } from "element-plus";
import { queryListApi } from "../../api/rules";

const list = ref([]);
const loading = ref(false);
const level = ref("ALL");

const levelMap = {
  ERROR: { text: "必错", type: "danger", deduct: "扣 5 分" },
  WARN: { text: "建议", type: "warning", deduct: "扣 2 分" },
  INFO: { text: "可选", type: "info", deduct: "扣 0.5 分" },
};

const counts = computed(() => ({
  ALL: list.value.length,
  ERROR: list.value.filter((item) => item.level === "ERROR").length,
  WARN: list.value.filter((item) => item.level === "WARN").length,
  INFO: list.value.filter((item) => item.level === "INFO").length,
}));

const filtered = computed(() =>
  level.value === "ALL"
    ? list.value
    : list.value.filter((item) => item.level === level.value)
);

const levelOf = (value) => levelMap[value] || { text: value, type: "", deduct: "" };

const search = async () => {
  loading.value = true;
  try {
    const result = await queryListApi();
    if (result.code === 200 || result.code === 1) {
      list.value = result.data || [];
    } else {
      ElMessage.error(result.msg || "规则加载失败");
    }
  } finally {
    loading.value = false;
  }
};

onMounted(search);
</script>

<template>
  <div class="page">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span class="title">批改规则</span>
          <span class="desc">来自 rules.yaml，只读；扣分固定按等级计算</span>
        </div>
      </template>

      <el-radio-group v-model="level" class="level-tabs">
        <el-radio-button label="ALL">全部（{{ counts.ALL }}）</el-radio-button>
        <el-radio-button label="ERROR">必错（{{ counts.ERROR }}）</el-radio-button>
        <el-radio-button label="WARN">建议（{{ counts.WARN }}）</el-radio-button>
        <el-radio-button label="INFO">可选（{{ counts.INFO }}）</el-radio-button>
      </el-radio-group>

      <el-table v-loading="loading" :data="filtered" stripe border style="width: 100%">
        <el-table-column type="expand">
          <template #default="{ row }">
            <div class="expand">
              <div class="expand-row">
                <span class="expand-key">提示模板</span>
                <span class="expand-value">{{ row.message }}</span>
              </div>
              <div class="expand-row">
                <span class="expand-key">规则 ID</span>
                <span class="expand-value">{{ row.id }}</span>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="id" label="规则 ID" width="170" />
        <el-table-column prop="name" label="规则名称" width="170" show-overflow-tooltip />
        <el-table-column prop="checker" label="检查器" width="95" align="center" />
        <el-table-column label="等级" width="90" align="center">
          <template #default="{ row }">
            <el-tag :type="levelOf(row.level).type" effect="light">
              {{ levelOf(row.level).text }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="扣分" width="80" align="center">
          <template #default="{ row }">{{ levelOf(row.level).deduct }}</template>
        </el-table-column>
        <el-table-column prop="suggestion" label="修改建议" min-width="220" show-overflow-tooltip />
        <el-table-column prop="basis" label="依据" width="160" show-overflow-tooltip />
      </el-table>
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

.level-tabs {
  margin-bottom: 14px;
}

.expand {
  padding: 8px 16px 8px 48px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.expand-row {
  display: flex;
  gap: 12px;
  font-size: 13px;
}

.expand-key {
  width: 70px;
  flex-shrink: 0;
  color: #909399;
}

.expand-value {
  color: #303133;
  word-break: break-all;
}
</style>
