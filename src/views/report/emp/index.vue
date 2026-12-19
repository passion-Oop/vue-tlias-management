<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";
import * as echarts from "echarts";
import { empGenderDataApi, empJobDataApi } from "../../../api/report";
import { donutOption, barOption, palettes } from "../../../utils/chartOptions";

const genderChartRef = ref();
const jobChartRef = ref();
let genderChart = null;
let jobChart = null;

const initGenderChart = async () => {
  const result = await empGenderDataApi();
  if (!result.code || !genderChartRef.value) return;
  genderChart = echarts.init(genderChartRef.value);
  genderChart.setOption(
    donutOption("性别", result.data || [], palettes.gender)
  );
};

const initJobChart = async () => {
  const result = await empJobDataApi();
  if (!result.code || !jobChartRef.value) return;
  jobChart = echarts.init(jobChartRef.value);
  jobChart.setOption(
    barOption(
      "人数",
      result.data.jobList || [],
      result.data.dataList || [],
      palettes.job
    )
  );
};

const handleResize = () => {
  genderChart && genderChart.resize();
  jobChart && jobChart.resize();
};

onMounted(() => {
  initGenderChart();
  initJobChart();
  window.addEventListener("resize", handleResize);
});

onBeforeUnmount(() => {
  window.removeEventListener("resize", handleResize);
  genderChart && genderChart.dispose();
  jobChart && jobChart.dispose();
});
</script>

<template>
  <div class="report-container">
    <section class="chart-card">
      <h2>员工性别统计</h2>
      <div ref="genderChartRef" class="chart"></div>
    </section>
    <section class="chart-card">
      <h2>员工职位人数统计</h2>
      <div ref="jobChartRef" class="chart"></div>
    </section>
  </div>
</template>

<style scoped>
.report-container {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
  margin-top: 20px;
}

.chart-card {
  padding: 18px;
  background: #ffffff;
  border: 1px solid #e4ecfb;
  border-radius: 16px;
  box-shadow: 0 8px 20px rgba(36, 70, 127, 0.08);
}

.chart-card h2 {
  margin: 0 0 8px;
  font-size: 16px;
  font-weight: 700;
  color: #1b2740;
}

.chart {
  width: 100%;
  height: 420px;
}

@media (max-width: 960px) {
  .report-container {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
