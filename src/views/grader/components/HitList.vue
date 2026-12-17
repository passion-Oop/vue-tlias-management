<script setup>
import { computed, ref } from "vue";

const props = defineProps({
  hits: { type: Array, default: () => [] },
});

const levelMap = {
  ERROR: { text: "必错", type: "danger", deduct: "扣 5 分" },
  WARN: { text: "建议", type: "warning", deduct: "扣 2 分" },
  INFO: { text: "可选", type: "info", deduct: "扣 0.5 分" },
};

const activeLevel = ref("ERROR");

const countOf = (level) =>
  props.hits.filter((item) => item.level === level).length;

const currentHits = computed(() =>
  props.hits.filter((item) => item.level === activeLevel.value)
);

const levelOf = (level) => levelMap[level] || { text: level, type: "", deduct: "" };
</script>

<template>
  <div class="hit-list">
    <el-tabs v-model="activeLevel">
      <el-tab-pane
        v-for="level in ['ERROR', 'WARN', 'INFO']"
        :key="level"
        :name="level"
      >
        <template #label>
          <span class="tab-label">
            <el-tag :type="levelOf(level).type" size="small" effect="dark">
              {{ levelOf(level).text }}
            </el-tag>
            <span class="tab-count">{{ countOf(level) }} 条</span>
          </span>
        </template>
        <el-table
          :data="currentHits"
          border
          stripe
          style="width: 100%"
          empty-text="该等级没有命中规则"
        >
          <el-table-column label="规则" width="200">
            <template #default="{ row }">
              <div class="rule-name">{{ row.ruleName }}</div>
              <div class="rule-id">{{ row.ruleId }}</div>
            </template>
          </el-table-column>
          <el-table-column prop="location" label="位置" width="120" align="center" />
          <el-table-column
            prop="actual"
            label="实际"
            min-width="150"
            show-overflow-tooltip
          />
          <el-table-column
            prop="expected"
            label="期望"
            min-width="150"
            show-overflow-tooltip
          />
          <el-table-column
            prop="suggestion"
            label="修改建议"
            min-width="220"
            show-overflow-tooltip
          />
        </el-table>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<style scoped>
.hit-list {
  margin-top: 8px;
}

.tab-label {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.tab-count {
  font-size: 12px;
  color: #909399;
}

.rule-name {
  font-size: 13px;
  color: #303133;
}

.rule-id {
  font-size: 11px;
  color: #a8abb2;
}
</style>
