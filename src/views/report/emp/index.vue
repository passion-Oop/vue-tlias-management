<script setup>
import { ref, onMounted } from "vue";
import * as echarts from "echarts";
import { empGenderDataApi, empJobDataApi } from "../../../api/report";

const genderChartRef = ref();
const jobChartRef = ref();

const initGenderChart = async () => {
  const result = await empGenderDataApi();
  if (!result.code) return;
  const genderChart = echarts.init(genderChartRef.value);
  genderChart.setOption({
    title: {
      text: "员工性别统计",
      left: "center",
    },
    tooltip: {
      trigger: "item",
    },
    legend: {
      top: "bottom",
      left: "center",
    },
    series: [
      {
        name: "性别",
        type: "pie",
        radius: ["40%", "70%"],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: "#fff",
          borderWidth: 2,
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 18,
            fontWeight: "bold",
          },
        },
        label: {
          show: false,
          position: "center",
        },
        data: result.data,
      },
    ],
  });
};

const initJobChart = async () => {
  const result = await empJobDataApi();
  if (!result.code) return;
  const jobChart = echarts.init(jobChartRef.value);
  jobChart.setOption({
    title: {
      text: "员工职位人数统计",
      left: "center",
    },
    tooltip: {
      trigger: "axis",
    },
    grid: {
      left: "3%",
      right: "4%",
      bottom: "3%",
      containLabel: true,
    },
    xAxis: {
      type: "category",
      data: result.data.jobList,
    },
    yAxis: {
      type: "value",
    },
    series: [
      {
        name: "人数",
        type: "bar",
        barWidth: "50%",
        data: result.data.dataList,
        itemStyle: {
          color: "#409eff",
        },
      },
    ],
  });
};

onMounted(() => {
  initGenderChart();
  initJobChart();
});
</script>

<template>
  <div class="report-container">
    <div ref="genderChartRef" class="chart"></div>
    <div ref="jobChartRef" class="chart"></div>
  </div>
</template>

<style scoped>
.report-container {
  display: flex;
  gap: 40px;
  margin-top: 20px;
}
.chart {
  width: 50%;
  height: 500px;
}
</style>
