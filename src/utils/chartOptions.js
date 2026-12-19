import * as echarts from "echarts";

const textColor = "#4b5563";
const subTextColor = "#94a3b8";

const tooltip = {
  backgroundColor: "rgba(255, 255, 255, 0.98)",
  borderColor: "#e4ecfb",
  borderWidth: 1,
  padding: [10, 14],
  textStyle: { color: "#1b2740", fontSize: 12 },
  extraCssText:
    "box-shadow: 0 10px 30px rgba(36, 70, 127, 0.16); border-radius: 10px;",
};

const gradient = ([from, to], horizontal = false) =>
  new echarts.graphic.LinearGradient(
    0,
    0,
    horizontal ? 1 : 0,
    horizontal ? 0 : 1,
    [
      { offset: 0, color: from },
      { offset: 1, color: to },
    ]
  );

export const donutOption = (name, data, palette) => {
  const total = (data || []).reduce(
    (sum, item) => sum + Number(item.value || 0),
    0
  );

  return {
    color: palette.map((item) => gradient(item)),
    tooltip: {
      ...tooltip,
      trigger: "item",
      formatter: (params) =>
        `${params.marker} ${params.name}<br/><b>${params.value}</b> 人 · ${params.percent}%`,
    },
    legend: {
      bottom: 0,
      left: "center",
      icon: "circle",
      itemWidth: 9,
      itemHeight: 9,
      itemGap: 18,
      textStyle: { color: textColor, fontSize: 12 },
    },
    title: {
      text: String(total),
      subtext: "总人数",
      left: "center",
      top: "33%",
      itemGap: 4,
      textStyle: { fontSize: 28, fontWeight: 700, color: "#1b2740" },
      subtextStyle: { fontSize: 12, color: subTextColor },
    },
    series: [
      {
        name,
        type: "pie",
        radius: ["54%", "76%"],
        center: ["50%", "42%"],
        avoidLabelOverlap: true,
        itemStyle: {
          borderRadius: 10,
          borderColor: "#ffffff",
          borderWidth: 3,
        },
        label: { show: false },
        labelLine: { show: false },
        emphasis: {
          scale: true,
          scaleSize: 6,
          itemStyle: { shadowBlur: 16, shadowColor: "rgba(36, 70, 127, 0.22)" },
        },
        data,
      },
    ],
  };
};

export const barOption = (name, categories, values, palette) => ({
  tooltip: {
    ...tooltip,
    trigger: "axis",
    axisPointer: {
      type: "shadow",
      shadowStyle: { color: "rgba(61, 123, 255, 0.06)" },
    },
    formatter: (params) => {
      const item = params[0];
      return `${item.marker} ${item.name}<br/><b>${item.value}</b> 人`;
    },
  },
  grid: { left: 8, right: 44, top: 10, bottom: 8, containLabel: true },
  xAxis: {
    type: "value",
    axisLine: { show: false },
    axisTick: { show: false },
    axisLabel: { color: subTextColor, fontSize: 11 },
    splitLine: { lineStyle: { color: "#eef2f9" } },
  },
  yAxis: {
    type: "category",
    data: categories,
    inverse: true,
    axisLine: { show: false },
    axisTick: { show: false },
    axisLabel: { color: textColor, fontSize: 12 },
  },
  series: [
    {
      name,
      type: "bar",
      barWidth: 14,
      showBackground: true,
      backgroundStyle: { color: "#f2f6fd", borderRadius: 10 },
      itemStyle: {
        borderRadius: 10,
        color: (params) =>
          gradient(palette[params.dataIndex % palette.length], true),
      },
      label: {
        show: true,
        position: "right",
        color: "#1b2740",
        fontSize: 12,
        fontWeight: 600,
      },
      data: values,
    },
  ],
});

export const palettes = {
  gender: [
    ["#5b9bff", "#8ec2ff"],
    ["#ff9db1", "#ffc2cf"],
  ],
  job: [
    ["#5b9bff", "#8ec2ff"],
    ["#36d1b3", "#78e6cd"],
    ["#b388ff", "#d3bfff"],
    ["#ffb84d", "#ffd28a"],
    ["#ff8fa3", "#ffb8c4"],
    ["#4fc3f7", "#85dcff"],
  ],
  degree: [
    ["#7c8cff", "#a9b4ff"],
    ["#4fc3f7", "#85dcff"],
    ["#36d1b3", "#78e6cd"],
    ["#ffb84d", "#ffd28a"],
    ["#ff8fa3", "#ffb8c4"],
    ["#b388ff", "#d3bfff"],
  ],
  clazz: [
    ["#36d1b3", "#78e6cd"],
    ["#4fc3f7", "#85dcff"],
    ["#7c8cff", "#a9b4ff"],
    ["#ffb84d", "#ffd28a"],
    ["#ff8fa3", "#ffb8c4"],
  ],
};
