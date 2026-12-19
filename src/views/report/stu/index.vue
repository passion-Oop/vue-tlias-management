<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";
import * as echarts from "echarts";
import { studentDegreeDataApi, studentCountDataApi } from "../../../api/report";
import { donutOption, barOption, palettes } from "../../../utils/chartOptions";

const degreeChartRef = ref();
const countChartRef = ref();
let degreeChart = null;
let countChart = null;

const initDegreeChart = async () => {
  const result = await studentDegreeDataApi();
  if (!result.code || !degreeChartRef.value) return;
  degreeChart = echarts.init(degreeChartRef.value);
  degreeChart.setOption(
    donutOption("学历", result.data || [], palettes.degree)
  );
};

const initCountChart = async () => {
  const result = await studentCountDataApi();
  if (!result.code || !countChartRef.value) return;
  countChart = echarts.init(countChartRef.value);
  countChart.setOption(
    barOption(
      "人数",
      result.data.clazzList || [],
      result.data.dataList || [],
      palettes.clazz
    )
  );
};

const handleResize = () => {
  degreeChart && degreeChart.resize();
  countChart && countChart.resize();
};

onMounted(() => {
  initDegreeChart();
  initCountChart();
  window.addEventListener("resize", handleResize);
});

onBeforeUnmount(() => {
  window.removeEventListener("resize", handleResize);
  degreeChart && degreeChart.dispose();
  countChart && countChart.dispose();
});
</script>

<template>
  <div class="report-container">
    <section class="chart-card">
      <h2>学员学历统计</h2>
      <div ref="degreeChartRef" class="chart"></div>
    </section>
    <section class="chart-card">
      <h2>班级人数统计</h2>
      <div ref="countChartRef" class="chart"></div>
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
