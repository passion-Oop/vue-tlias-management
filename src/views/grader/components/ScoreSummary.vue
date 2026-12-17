<script setup>
import { computed } from "vue";

const props = defineProps({
  detail: { type: Object, default: null },
});

const formatScore = (val) =>
  val === null || val === undefined ? "-" : Number(val).toFixed(1);

// 接口说明：aiAvailable 恒为 true，降级只能看 aiComment 文案
const degraded = computed(() =>
  String(props.detail?.aiComment || "").startsWith("AI 评委暂不可用")
);

const items = computed(() => [
  { label: "格式分", value: props.detail?.formatScore },
  { label: "内容分", value: props.detail?.contentScore },
  { label: "创新分", value: props.detail?.innovationScore },
  { label: "逻辑分", value: props.detail?.logicScore },
]);
</script>

<template>
  <div v-if="detail" class="summary">
    <div class="score-main">
      <span class="label">总分</span>
      <span class="value">{{ formatScore(detail.totalScore) }}</span>
      <el-tag v-if="degraded" type="warning" effect="light" class="tag">
        仅格式分（AI 降级）
      </el-tag>
    </div>
    <div class="score-items">
      <div v-for="item in items" :key="item.label" class="item">
        <span class="item-label">{{ item.label }}</span>
        <span class="item-value">{{ formatScore(item.value) }}</span>
      </div>
    </div>
    <div class="comment">
      <div class="comment-title">AI 总评</div>
      <div class="comment-body">{{ detail.aiComment || "暂无总评" }}</div>
    </div>
  </div>
</template>

<style scoped>
.summary {
  border: 1px solid #ebeef5;
  border-radius: 10px;
  padding: 16px 20px;
  background: #fbfdff;
}

.score-main {
  display: flex;
  align-items: baseline;
  gap: 12px;
}

.label {
  font-size: 14px;
  color: #606266;
}

.value {
  font-size: 40px;
  font-weight: 700;
  color: #3d7bff;
  line-height: 1;
}

.tag {
  margin-left: 4px;
}

.score-items {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin: 18px 0;
}

.item {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 12px;
  background: #ffffff;
  border: 1px solid #ebeef5;
  border-radius: 8px;
}

.item-label {
  font-size: 12px;
  color: #909399;
}

.item-value {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.comment-title {
  font-size: 13px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 6px;
}

.comment-body {
  font-size: 13px;
  line-height: 1.7;
  color: #606266;
  white-space: pre-wrap;
}
</style>
