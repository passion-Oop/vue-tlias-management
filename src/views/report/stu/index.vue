<script setup>
import { ref, onMounted } from "vue";
import * as echarts from "echarts";
import { studentDegreeDataApi, studentCountDataApi } from "../../../api/report";

const degreeChartRef = ref();
const countChartRef = ref();

const initDegreeChart = async () => {
  const result = await studentDegreeDataApi();
  if (!result.code) return;
  const degreeChart = echarts.init(degreeChartRef.value);
  degreeChart.setOption({
    title: {
      text: "学员学历统计",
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
        name: "学历",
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

const initCountChart = async () => {
  const result = await studentCountDataApi();
  if (!result.code) return;
  const countChart = echarts.init(countChartRef.value);
  countChart.setOption({
    title: {
      text: "班级人数统计",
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
      data: result.data.clazzList,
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
          color: "#67c23a",
        },
      },
    ],
  });
};

onMounted(() => {
  initDegreeChart();
  initCountChart();
});
</script>

<template>
  <div class="report-container">
    <div ref="degreeChartRef" class="chart"></div>
    <div ref="countChartRef" class="chart"></div>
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
