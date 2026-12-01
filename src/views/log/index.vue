<script setup>
import { ref, onMounted } from "vue";
import { queryPageApi } from "../../api/log";

const currentPage = ref(1);
const pageSize = ref(10);
const logList = ref([]);
const total = ref(0);

const search = async () => {
  const result = await queryPageApi(currentPage.value, pageSize.value);
  if (result.code) {
    logList.value = result.data.rows;
    total.value = result.data.total;
  }
};

onMounted(() => {
  search();
});

//每页展示记录数变化
const handleSizeChange = () => {
  search();
};
//页面变化时触发
const handleCurrentChange = () => {
  search();
};
</script>
<template>
  <div class="container">
    <el-table :data="logList" stripe border style="width: 100%">
      <el-table-column type="index" label="序号" width="60" align="center" />
      <el-table-column
        prop="operateEmpName"
        label="操作人"
        width="100"
        align="center"
      />
      <el-table-column
        prop="operateTime"
        label="操作时间"
        width="180"
        align="center"
      />
      <el-table-column
        prop="className"
        label="类名"
        width="220"
        align="center"
        show-overflow-tooltip
      />
      <el-table-column
        prop="methodName"
        label="方法名"
        width="100"
        align="center"
      />
      <el-table-column
        prop="methodParams"
        label="请求参数"
        align="center"
        show-overflow-tooltip
      />
      <el-table-column
        prop="returnValue"
        label="返回值"
        align="center"
        show-overflow-tooltip
      />
      <el-table-column
        prop="costTime"
        label="耗时(ms)"
        width="90"
        align="center"
      />
    </el-table>
  </div>
  <div class="container">
    <el-pagination
      v-model:current-page="currentPage"
      v-model:page-size="pageSize"
      :page-sizes="[5, 10, 20, 30, 50, 75, 100]"
      layout="total, sizes, prev, pager, next, jumper"
      :total="total"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
    />
  </div>
</template>

<style scoped>
.container {
  margin: 15px, 0px;
}
</style>
