<script setup>
import { ref, watch, onMounted } from "vue";
import {
  addApi,
  queryPageApi,
  queryInfoApi,
  updateApi,
  deleteApi,
} from "../../api/clazz";
import { queryAllApi as queryAllEmpApi } from "../../api/emp";
import { ElMessage, ElMessageBox } from "element-plus";

const clazz = ref({
  name: "",
  room: "",
  beginDate: "",
  endDate: "",
  masterId: "",
  subject: "",
});
// 控制弹窗
const dialogVisible = ref(false);
const dialogTitle = ref("新增班级");
const emps = ref([]);
//学科列表数据
const subjects = ref([
  { name: "Java", value: 1 },
  { name: "前端", value: 2 },
  { name: "大数据", value: 3 },
  { name: "Python", value: 4 },
  { name: "Go", value: 5 },
  { name: "嵌入式", value: 6 },
]);

const addClazz = () => {
  dialogVisible.value = true;
  dialogTitle.value = "新增班级";
  clazz.value = {
    name: "",
    room: "",
    beginDate: "",
    endDate: "",
    masterId: "",
    subject: "",
  };
  if (clazzFormRef.value) {
    clazzFormRef.value.resetFields();
  }
};

const searchClazz = ref({
  name: "",
  date: [],
  begin: "",
  end: "",
});

const currentPage = ref(1);
const pageSize = ref(10);
const clazzList = ref([]);
const total = ref(0);

watch(
  () => searchClazz.value.date,
  (newVal) => {
    if (newVal && newVal.length === 2) {
      searchClazz.value.begin = newVal[0];
      searchClazz.value.end = newVal[1];
    } else {
      searchClazz.value.begin = "";
      searchClazz.value.end = "";
    }
  }
);

const search = async () => {
  const result = await queryPageApi(
    searchClazz.value.name,
    searchClazz.value.begin,
    searchClazz.value.end,
    currentPage.value,
    pageSize.value
  );
  if (result.code) {
    // 后端 /clazzs 目前是空实现，data 可能为 null
    clazzList.value = (result.data && result.data.rows) || [];
    total.value = (result.data && result.data.total) || 0;
  }
};

const queryAllEmps = async () => {
  const result = await queryAllEmpApi();
  if (result.code) {
    emps.value = result.data;
  }
};

const clear = () => {
  searchClazz.value = {
    name: "",
    date: [],
    begin: "",
    end: "",
  };
  search();
};

onMounted(() => {
  search();
  queryAllEmps();
});

//每页展示记录数变化
const handleSizeChange = () => {
  search();
};
//页面变化时触发
const handleCurrentChange = () => {
  search();
};

const rules = ref({
  name: [
    { required: true, message: "请输入班级名称", trigger: "blur" },
    {
      min: 2,
      max: 30,
      message: "班级名称长度应在2到30个字符之间",
      trigger: "blur",
    },
  ],
  room: [
    { required: true, message: "请输入班级教室", trigger: "blur" },
    {
      min: 1,
      max: 20,
      message: "班级教室长度应在1到20个字符之间",
      trigger: "blur",
    },
  ],
  beginDate: [{ required: true, message: "请选择开课时间", trigger: "change" }],
  endDate: [{ required: true, message: "请选择结课时间", trigger: "change" }],
  subject: [{ required: true, message: "请选择学科", trigger: "change" }],
});

const clazzFormRef = ref();
const save = async () => {
  if (!clazzFormRef.value) return;
  clazzFormRef.value.validate(async (valid) => {
    if (valid) {
      let result;
      if (clazz.value.id) {
        result = await updateApi(clazz.value);
      } else {
        result = await addApi(clazz.value);
      }
      if (result.code) {
        ElMessage.success("保存成功");
        search();
        dialogVisible.value = false;
      } else {
        ElMessage.error("保存失败");
      }
    } else {
      ElMessage.error("表单校验不通过");
    }
  });
};

const edit = async (id) => {
  const result = await queryInfoApi(id);
  if (result.code) {
    dialogVisible.value = true;
    dialogTitle.value = "编辑班级";
    clazz.value = result.data;
  }
};

const deleteById = (id) => {
  ElMessageBox.confirm("您确认删除该班级吗", "提示", {
    confirmButtonText: "确认",
    cancelButtonText: "取消",
    type: "warning",
  })
    .then(async () => {
      const result = await deleteApi(id);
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
  <div class="container">
    <el-form :inline="true" :model="searchClazz" class="demo-form-inline">
      <el-form-item label="班级名称">
        <el-input
          v-model="searchClazz.name"
          placeholder="请输入班级名称"
          clearable
        />
      </el-form-item>
      <el-form-item label="结课时间">
        <el-date-picker
          v-model="searchClazz.date"
          type="daterange"
          range-separator="-"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          value-format="YYYY-MM-DD"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="search">查询</el-button>
        <el-button type="info" @click="clear">清空</el-button>
      </el-form-item>
    </el-form>
  </div>
  <div class="container">
    <el-button type="primary" @click="addClazz">新增班级</el-button>
  </div>
  <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600">
    <el-form
      :model="clazz"
      :rules="rules"
      ref="clazzFormRef"
      label-width="80px"
    >
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="班级名称" prop="name">
            <el-input
              v-model="clazz.name"
              placeholder="请输入班级名称,2-30个字"
            ></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="班级教室" prop="room">
            <el-input
              v-model="clazz.room"
              placeholder="请输入班级教室"
            ></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="开课时间" prop="beginDate">
            <el-date-picker
              v-model="clazz.beginDate"
              type="date"
              style="width: 100%"
              placeholder="选择日期"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
            ></el-date-picker>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="结课时间" prop="endDate">
            <el-date-picker
              v-model="clazz.endDate"
              type="date"
              style="width: 100%"
              placeholder="选择日期"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
            ></el-date-picker>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="班主任">
            <el-select
              v-model="clazz.masterId"
              placeholder="请选择班主任"
              style="width: 100%"
            >
              <el-option
                v-for="emp in emps"
                :key="emp.id"
                :label="emp.name"
                :value="emp.id"
              ></el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="学科" prop="subject">
            <el-select
              v-model="clazz.subject"
              placeholder="请选择学科"
              style="width: 100%"
            >
              <el-option
                v-for="subject in subjects"
                :key="subject.value"
                :label="subject.name"
                :value="subject.value"
              ></el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="save">保存</el-button>
      </span>
    </template>
  </el-dialog>
  <div class="container">
    <el-table :data="clazzList" stripe border style="width: 100%">
      <el-table-column type="index" label="序号" width="80" align="center" />
      <el-table-column
        prop="name"
        label="班级名称"
        width="180"
        align="center"
      />
      <el-table-column
        prop="room"
        label="班级教室"
        width="100"
        align="center"
      />
      <el-table-column
        prop="beginDate"
        label="开课时间"
        width="120"
        align="center"
      />
      <el-table-column
        prop="endDate"
        label="结课时间"
        width="120"
        align="center"
      />
      <el-table-column
        prop="masterName"
        label="班主任"
        width="100"
        align="center"
      />
      <el-table-column prop="status" label="状态" width="100" align="center" />
      <el-table-column
        prop="updateTime"
        label="最后操作时间"
        width="180"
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
            @click="deleteById(scope.row.id)"
            plain
          >
            <el-icon><Close /></el-icon>删除
          </el-button>
        </template>
      </el-table-column>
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
