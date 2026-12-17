<script setup>
import { useRouter } from "vue-router";

const router = useRouter();

const root = {
  title: "教学后台",
  desc: "教学业务管理服务平台",
  path: "/index",
  icon: "School",
};

const secondary = [
  {
    title: "教务管理",
    desc: "教务排课等教务工作的管理",
    path: "/clazz",
    icon: "Notebook",
    theme: "blue",
  },
  {
    title: "考务管理",
    desc: "阶段升级、员工、社保类型的在线考试管理",
    path: "/reportList",
    icon: "DocumentChecked",
    theme: "purple",
  },
  {
    title: "就业管理",
    desc: "就业服务的相关管理",
    path: "/assignment",
    icon: "Suitcase",
    theme: "green",
  },
];

const dataModule = {
  title: "教学数据",
  desc: "多维度教学数据的展示",
  path: "/classStat",
  icon: "TrendCharts",
  theme: "amber",
};

const leaves = [
  {
    title: "反馈管理",
    desc: "多来源反馈信息的管理",
    path: "/rules",
    icon: "ChatDotRound",
    theme: "blue",
  },
  {
    title: "就业数据稽查",
    desc: "学员就业数据稽查管理",
    path: "/classStat",
    icon: "Tickets",
    theme: "green",
  },
];

const go = (path) => {
  router.push(path);
};
</script>

<template>
  <div class="home">
    <div class="stage">
      <!-- 顶层：教学后台 -->
      <div class="row row-1">
        <button
          type="button"
          class="node node-root"
          @click="go(root.path)"
        >
          <span class="chip chip-light">
            <el-icon><component :is="root.icon" /></el-icon>
          </span>
          <span class="text">
            <span class="title title-lg">{{ root.title }}</span>
            <span class="desc desc-light">{{ root.desc }}</span>
          </span>
        </button>
      </div>

      <!-- 顶层 → 第二层 -->
      <div class="branch split b3">
        <span class="drop" style="left: calc((100% - 48px) / 6)"></span>
        <span class="drop" style="left: 50%"></span>
        <span class="drop" style="left: calc(100% - (100% - 48px) / 6)"></span>
      </div>

      <!-- 第二层：教务 / 考务 / 就业 -->
      <div class="row row-3">
        <button
          v-for="item in secondary"
          :key="item.path"
          type="button"
          class="node"
          :class="'theme-' + item.theme"
          @click="go(item.path)"
        >
          <span class="chip">
            <el-icon><component :is="item.icon" /></el-icon>
          </span>
          <span class="text">
            <span class="title">{{ item.title }}</span>
            <span class="desc">{{ item.desc }}</span>
          </span>
        </button>
      </div>

      <!-- 第二层 → 教学数据 -->
      <div class="branch merge b3">
        <span class="drop" style="left: calc((100% - 48px) / 6)"></span>
        <span class="drop" style="left: 50%"></span>
        <span class="drop" style="left: calc(100% - (100% - 48px) / 6)"></span>
        <span class="drop drop-center" style="left: 50%"></span>
      </div>

      <!-- 第三层：教学数据 -->
      <div class="row row-center">
        <button
          type="button"
          class="node node-center"
          :class="'theme-' + dataModule.theme"
          @click="go(dataModule.path)"
        >
          <span class="chip">
            <el-icon><component :is="dataModule.icon" /></el-icon>
          </span>
          <span class="text">
            <span class="title">{{ dataModule.title }}</span>
            <span class="desc">{{ dataModule.desc }}</span>
          </span>
        </button>
      </div>

      <!-- 教学数据 → 第三层子模块 -->
      <div class="branch split b2">
        <span class="drop" style="left: calc(33% - 8px)"></span>
        <span class="drop" style="left: calc(67% + 8px)"></span>
      </div>

      <!-- 第四层：反馈管理 / 就业数据稽查 -->
      <div class="row row-2">
        <button
          v-for="item in leaves"
          :key="item.path"
          type="button"
          class="node"
          :class="'theme-' + item.theme"
          @click="go(item.path)"
        >
          <span class="chip">
            <el-icon><component :is="item.icon" /></el-icon>
          </span>
          <span class="text">
            <span class="title">{{ item.title }}</span>
            <span class="desc">{{ item.desc }}</span>
          </span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.home {
  min-height: calc(100vh - 100px);
  padding: 24px 16px 40px;
  box-sizing: border-box;
  border-radius: 12px;
  background: linear-gradient(135deg, #ffffff, #f7faff 55%, #eef4ff);
}

.stage {
  max-width: 1080px;
  margin: 0 auto;
}

.row {
  display: grid;
  gap: 24px;
}

.row-1 {
  display: flex;
  justify-content: center;
}

.row-3 {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.row-center {
  display: flex;
  justify-content: center;
}

.row-2 {
  width: 68%;
  margin: 0 auto;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 32px;
}

/* 模块按钮 */
.node {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 18px;
  min-height: 76px;
  box-sizing: border-box;
  background: #ffffff;
  border: 1px solid #e4ecfb;
  border-radius: 14px;
  box-shadow: 0 8px 20px rgba(36, 70, 127, 0.08);
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  transition: transform 0.18s ease, box-shadow 0.18s ease,
    border-color 0.18s ease;
}

.node:hover {
  transform: translateY(-3px);
  border-color: #bcd3f7;
  box-shadow: 0 14px 26px rgba(36, 70, 127, 0.16);
}

.node:active {
  transform: translateY(-1px);
}

.text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.title {
  font-size: 16px;
  font-weight: 700;
  color: #1b2740;
  line-height: 1.3;
}

.desc {
  margin-top: 4px;
  font-size: 12px;
  color: #7d89a5;
  line-height: 1.5;
}

.chip {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 34px;
  height: 34px;
  border-radius: 10px;
  font-size: 18px;
  background: #eef4ff;
  color: #3d7bff;
}

.theme-purple .chip {
  background: rgba(122, 108, 240, 0.12);
  color: #7a6cf0;
}

.theme-green .chip {
  background: rgba(22, 179, 165, 0.12);
  color: #16b3a5;
}

.theme-amber .chip {
  background: rgba(245, 165, 36, 0.16);
  color: #e39410;
}

/* 顶层卡片 */
.node-root {
  width: 360px;
  background: linear-gradient(135deg, #3d7bff, #6ea9ff);
  border-color: transparent;
  box-shadow: 0 14px 28px rgba(61, 123, 255, 0.28);
}

.node-root:hover {
  border-color: transparent;
  box-shadow: 0 18px 34px rgba(61, 123, 255, 0.36);
}

.title-lg {
  font-size: 20px;
  color: #ffffff;
}

.desc-light {
  color: rgba(255, 255, 255, 0.88);
}

.chip-light {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  font-size: 22px;
  background: rgba(255, 255, 255, 0.22);
  color: #ffffff;
}

.node-center {
  width: 360px;
}

/* 连接线 */
.branch {
  position: relative;
  height: 64px;
}

.branch .drop {
  position: absolute;
  top: 0;
  width: 1px;
  height: 100%;
  background: #9dc0f5;
  transform: translateX(-0.5px);
}

.branch.split::before,
.branch.merge::before {
  content: "";
  position: absolute;
  height: 1px;
  background: #9dc0f5;
}

.branch.split::before {
  top: 0;
  left: 0;
  right: 0;
}

.branch.split.b3::before {
  left: calc((100% - 48px) / 6);
  right: calc((100% - 48px) / 6);
}

.branch.split.b2::before {
  left: calc(33% - 8px);
  right: calc(33% - 8px);
}

/* 分叉箭头 */
.branch.split .drop::after {
  content: "";
  position: absolute;
  left: 50%;
  bottom: -1px;
  transform: translateX(-50%);
  border-left: 4px solid transparent;
  border-right: 4px solid transparent;
  border-top: 6px solid #8db4ef;
}

/* 汇聚（第二层 → 教学数据） */
.branch.merge .drop {
  height: 68%;
}

.branch.merge .drop-center {
  top: 68%;
  height: 32%;
  transform: translateX(-50%);
}

.branch.merge::before {
  top: 68%;
}

.branch.merge.b3::before {
  left: calc((100% - 48px) / 6);
  right: calc((100% - 48px) / 6);
}

.branch.merge .drop-center::after {
  content: "";
  position: absolute;
  left: 50%;
  bottom: -1px;
  transform: translateX(-50%);
  border-left: 4px solid transparent;
  border-right: 4px solid transparent;
  border-top: 6px solid #8db4ef;
}

@media (max-width: 960px) {
  .branch {
    display: none;
  }

  .row-3,
  .row-2 {
    width: 100%;
    margin: 12px 0;
    grid-template-columns: minmax(0, 1fr);
    gap: 12px;
  }

  .node-root,
  .node-center {
    width: 100%;
  }

  .row-1 {
    margin-bottom: 4px;
  }
}
</style>
