<script setup>
import { ref, onMounted } from "vue";
import {
  queryAllApi,
  addApi,
  queryByIdApi,
  deleteByIdApi,
  updateApi,
} from "@/api/dept.js";
import { ElMessage, ElMessageBox } from "element-plus";
import { Close, EditPen, ZoomIn } from "@element-plus/icons-vue";
const tableData = ref([]);
const dialogFormVisible = ref(false);
const formLabelWidth = "80px";
const dept = ref({ name: "" });
const formTitle = ref();
const deptFormRef = ref();
const rules = ref({
  name: [
    { required: true, message: "请输入部门名字", trigger: "blur" },
    { min: 2, max: 10, message: "部门名字长度应当在2~10位", trigger: "blur" },
  ],
});
const addDept = () => {
  dialogFormVisible.value = true;
  formTitle.value = "新增部门";
  dept.value = { name: "" }; // 清空整个对象，包括残留的 id
  if (deptFormRef.value) {
    deptFormRef.value.resetFields();
  }
};
const save = async () => {
  if (!deptFormRef.value) return;
  deptFormRef.value.validate(async (valid) => {
    if (valid) {
      let result;
      if (dept.value.id) {
        result = await updateApi(dept.value);
      } else {
        result = await addApi(dept.value);
      }
      if (result.code && !dept.value.id) {
        ElMessage.success("添加成功");
        search();
        dialogFormVisible.value = false;
      } else if (result.code && dept.value.id) {
        ElMessage.success("编辑成功");
        search();
        dialogFormVisible.value = false;
      } else {
        ElMessage.error("添加失败");
      }
    } else {
      ElMessage.error("表单校验不通过");
    }
  });
};
const search = async () => {
  const result = await queryAllApi();
  if (result.code) {
    tableData.value = result.data;
  }
};
onMounted(() => {
  search();
});
const edit = async (id) => {
  formTitle.value = "编辑部门";
  if (deptFormRef.value) {
    deptFormRef.value.resetFields();
  }
  dialogFormVisible.value = true;
  const result = await queryByIdApi(id);
  if (result.code) {
    dept.value = result.data;
  }
};
const delById = (id) => {
  ElMessageBox.confirm("您确认删除该部门吗", "提示", {
    confirmButtonText: "确认",
    cancelButtonText: "取消",
    type: "warning",
  })
    .then(async () => {
      const result = await deleteByIdApi(id);
      console.log(result);
      if (result.code) {
        await search();
        ElMessage.success("删除成功");
      } else {
        ElMessage.error(result.msg);
      }
    })
    .catch(() => {
      ElMessage({
        type: "info",
        message: "取消",
      });
    });
};
</script>

<template>
  <el-button type="primary" @click="addDept">
    <el-icon><ZoomIn /></el-icon> 新增部门
  </el-button>
  <el-table
    :data="tableData"
    stripe
    border
    style="width: 100%; margin-top: 10px"
  >
    <el-table-column type="index" label="序号" width="100" align="center" />
    <el-table-column prop="name" label="部门名称" width="260" align="center" />
    <el-table-column
      prop="updateTime"
      label="最后操作时间"
      width="300"
      align="center"
    />
    <el-table-column label="操作" align="center">
      <template #default="scope">
        <el-button
          size="small"
          type="primary"
          @click="edit(scope.row.id)"
          plain
        >
          <el-icon><EditPen /></el-icon>编辑
        </el-button>
        <el-button
          size="small"
          type="danger"
          @click="delById(scope.row.id)"
          plain
        >
          <el-icon><Close /></el-icon>删除
        </el-button>
      </template>
    </el-table-column>
  </el-table>
  <el-dialog v-model="dialogFormVisible" :title="formTitle" width="500">
    <el-form :model="dept" :rules="rules" ref="deptFormRef">
      <el-form-item label="部门名称" :label-width="formLabelWidth" prop="name">
        <el-input v-model="dept.name" autocomplete="off" />
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="dialogFormVisible = false">取消</el-button>
        <el-button type="primary" @click="save"> 确定 </el-button>
      </div>
    </template>
  </el-dialog>
</template>
<style scoped></style>
