<script setup>
import { ref, computed, onMounted } from "vue";
import { ElMessage } from "element-plus";
import { classStatApi } from "../../../api/statistics";

const clazzId = ref(1);
const stat = ref(null);
const loading = ref(false);

// 分数档固定顺序，接口返回的 key 与之一一对应
const buckets = ["90以上", "80-89", "70-79", "60-69", "60以下"];

const distribution = computed(() =>
  buckets.map((key) => ({ key, value: stat.value?.distribution?.[key] ?? 0 }))
);

const maxBucket = computed(() =>
  Math.max(1, ...distribution.value.map((item) => item.value))
);

const passRate = computed(() =>
  stat.value ? (Number(stat.value.passRate) * 100).toFixed(1) : "-"
);

const topProblems = computed(() => stat.value?.topProblems || []);

const search = async () => {
  if (!clazzId.value) {
    ElMessage.warning("请输入班级 ID");
    return;
  }
  loading.value = true;
  try {
    const result = await classStatApi(clazzId.value);
    if (result.code === 200 || result.code === 1) {
      stat.value = result.data;
    } else {
      ElMessage.error(result.msg || "学情加载失败");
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
          <span class="title">班级学情</span>
          <span v-if="stat" class="class-name">
            {{ stat.className || `#${stat.clazzId}` }}
          </span>
          <span class="desc">统计口径：已完成评分且属于该班级的报告</span>
          <span class="spacer"></span>
          <span class="picker">
            班级 ID
            <el-input-number
              v-model="clazzId"
              :min="1"
              :controls="false"
              style="width: 90px"
            />
            <el-button type="primary" :loading="loading" @click="search">
              查询
            </el-button>
          </span>
        </div>
      </template>

      <el-alert
        type="info"
        show-icon
        :closable="false"
        class="tip"
        title="班级列表接口暂未接入，先按班级 ID 查询学情"
      />

      <div v-if="stat" class="kpis">
        <div class="kpi">
          <span class="kpi-label">在册人数</span>
          <span class="kpi-value">{{ stat.studentCount }}</span>
        </div>
        <div class="kpi">
          <span class="kpi-label">已评报告</span>
          <span class="kpi-value">{{ stat.scoredCount }}</span>
        </div>
        <div class="kpi">
          <span class="kpi-label">平均分</span>
          <span class="kpi-value">{{ stat.avgScore }}</span>
        </div>
        <div class="kpi">
          <span class="kpi-label">及格率</span>
          <span class="kpi-value">{{ passRate }}%</span>
        </div>
      </div>

      <el-empty
        v-if="stat && !stat.scoredCount"
        description="该班级暂无评分数据"
        class="empty"
      />

      <template v-if="stat && stat.scoredCount">
        <div class="section-title">分数分布</div>
        <div class="bars">
          <div v-for="item in distribution" :key="item.key" class="bar-row">
            <span class="bar-label">{{ item.key }}</span>
            <div class="bar-track">
              <div
                class="bar-fill"
                :style="{ width: (item.value / maxBucket) * 100 + '%' }"
              ></div>
            </div>
            <span class="bar-value">{{ item.value }} 人</span>
          </div>
        </div>

        <div class="section-title">高频问题 TOP5</div>
        <el-table :data="topProblems" border stripe style="width: 100%">
          <el-table-column type="index" label="序号" width="60" align="center" />
          <el-table-column prop="ruleName" label="规则名称" min-width="200" />
          <el-table-column prop="ruleId" label="规则 ID" width="190" />
          <el-table-column label="命中报告数" width="120" align="center">
            <template #default="{ row }">{{ row.count }}</template>
          </el-table-column>
          <el-table-column label="占比" width="120" align="center">
            <template #default="{ row }">
              {{ (Number(row.ratio) * 100).toFixed(1) }}%
            </template>
          </el-table-column>
        </el-table>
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

.desc {
  font-size: 12px;
  color: #909399;
}

.class-name {
  font-size: 13px;
  font-weight: 600;
  color: #3d7bff;
}

.spacer {
  flex: 1;
}

.picker {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #606266;
}

.tip {
  margin-bottom: 18px;
}

.kpis {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 24px;
}

.kpi {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 16px;
  border: 1px solid #ebeef5;
  border-radius: 10px;
  background: #fbfdff;
}

.kpi-label {
  font-size: 12px;
  color: #909399;
}

.kpi-value {
  font-size: 26px;
  font-weight: 700;
  color: #3d7bff;
  line-height: 1.1;
}

.kpi-value.small {
  font-size: 16px;
  color: #1b2740;
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin: 8px 0 14px;
}

.bars {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 24px;
}

.bar-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.bar-label {
  width: 70px;
  font-size: 12px;
  color: #606266;
  text-align: right;
}

.bar-track {
  flex: 1;
  height: 14px;
  border-radius: 7px;
  background: #f0f3f9;
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  border-radius: 7px;
  background: linear-gradient(90deg, #6ea9ff, #3d7bff);
  transition: width 0.3s ease;
}

.bar-value {
  width: 60px;
  font-size: 12px;
  color: #606266;
}

.empty {
  padding: 20px 0;
}
</style>
