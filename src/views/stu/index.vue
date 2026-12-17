<script setup>
import { ref, onMounted } from "vue";
import {
  addApi,
  queryPageApi,
  queryInfoApi,
  updateApi,
  deleteApi,
  violationApi,
} from "../../api/stu";
import { queryAllApi as queryAllClazzApi } from "../../api/clazz";
import { ElMessage, ElMessageBox } from "element-plus";

const student = ref({
  name: "",
  no: "",
  gender: "",
  phone: "",
  degree: "",
  clazzId: "",
  idCard: "",
  isCollege: "",
  address: "",
  graduationDate: "",
});
// 控制弹窗
const dialogVisible = ref(false);
const dialogTitle = ref("新增学员");
const clazzs = ref([]);
//学历列表数据
const degrees = ref([
  { name: "初中", value: 1 },
  { name: "高中", value: 2 },
  { name: "大专", value: 3 },
  { name: "本科", value: 4 },
  { name: "硕士", value: 5 },
  { name: "博士", value: 6 },
]);
//性别列表数据
const genders = ref([
  { name: "男", value: 1 },
  { name: "女", value: 2 },
]);

const addStu = () => {
  dialogVisible.value = true;
  dialogTitle.value = "新增学员";
  student.value = {
    name: "",
    no: "",
    gender: "",
    phone: "",
    degree: "",
    clazzId: "",
    idCard: "",
    isCollege: "",
    address: "",
    graduationDate: "",
  };
  if (stuFormRef.value) {
    stuFormRef.value.resetFields();
  }
};

const searchStu = ref({
  name: "",
  degree: "",
  clazzId: "",
});

const currentPage = ref(1);
const pageSize = ref(10);
const stuList = ref([]);
const total = ref(0);

const search = async () => {
  const result = await queryPageApi(
    searchStu.value.name,
    searchStu.value.degree,
    searchStu.value.clazzId,
    currentPage.value,
    pageSize.value
  );
  if (result.code) {
    stuList.value = result.data.rows;
    total.value = result.data.total;
  }
};

const queryAllClazzs = async () => {
  const result = await queryAllClazzApi();
  if (result.code) {
    clazzs.value = result.data;
  }
};

const clear = () => {
  searchStu.value = {
    name: "",
    degree: "",
    clazzId: "",
  };
  search();
};

onMounted(() => {
  search();
  queryAllClazzs();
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
    { required: true, message: "请输入姓名", trigger: "blur" },
    {
      min: 2,
      max: 10,
      message: "姓名长度应在2到10个字符之间",
      trigger: "blur",
    },
  ],
  no: [
    { required: true, message: "请输入学号", trigger: "blur" },
    {
      min: 10,
      max: 10,
      message: "学号长度应为10位",
      trigger: "blur",
    },
  ],
  gender: [{ required: true, message: "请选择性别", trigger: "change" }],
  phone: [
    { required: true, message: "请输入手机号", trigger: "blur" },
    {
      pattern: /^1[3-9]\d{9}$/,
      message: "请输入有效的手机号",
      trigger: "blur",
    },
  ],
  degree: [{ required: true, message: "请选择学历", trigger: "change" }],
  clazzId: [{ required: true, message: "请选择班级", trigger: "change" }],
});

const stuFormRef = ref();
const save = async () => {
  if (!stuFormRef.value) return;
  stuFormRef.value.validate(async (valid) => {
    if (valid) {
      let result;
      if (student.value.id) {
        result = await updateApi(student.value);
      } else {
        result = await addApi(student.value);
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
    dialogTitle.value = "编辑学员";
    student.value = result.data;
  }
};

const deleteById = (id) => {
  ElMessageBox.confirm("您确认删除该学员吗", "提示", {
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

const selectedStus = ref([]);
const handleSelectionChange = (val) => {
  selectedStus.value = val.map((stu) => stu.id);
};

const deleteByIds = () => {
  ElMessageBox.confirm("您确认删除这些学员吗", "提示", {
    confirmButtonText: "确认",
    cancelButtonText: "取消",
    type: "warning",
  })
    .then(async () => {
      if (selectedStus.value.length === 0) {
        ElMessage.error("请选择要删除的学员");
        return;
      }
      const result = await deleteApi(selectedStus.value);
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

//违纪处理
const violation = (id) => {
  ElMessageBox.prompt("请输入违纪扣除的分数", "违纪处理", {
    confirmButtonText: "确认",
    cancelButtonText: "取消",
    inputPattern: /^([1-9]|10)$/,
    inputErrorMessage: "请输入1-10之间的整数",
  })
    .then(async ({ value }) => {
      const result = await violationApi(id, value);
      if (result.code) {
        await search();
        ElMessage.success("违纪处理成功");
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
    <el-form :inline="true" :model="searchStu" class="demo-form-inline">
      <el-form-item label="姓名">
        <el-input
          v-model="searchStu.name"
          placeholder="请输入学员姓名"
          clearable
        />
      </el-form-item>
      <el-form-item label="学历">
        <el-select
          v-model="searchStu.degree"
          placeholder="请选择"
          clearable
          style="width: 160px"
        >
          <el-option
            v-for="degree in degrees"
            :key="degree.value"
            :label="degree.name"
            :value="degree.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="班级">
        <el-select
          v-model="searchStu.clazzId"
          placeholder="请选择"
          clearable
          style="width: 200px"
        >
          <el-option
            v-for="clazz in clazzs"
            :key="clazz.id"
            :label="clazz.name"
            :value="clazz.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="search">查询</el-button>
        <el-button type="info" @click="clear">清空</el-button>
      </el-form-item>
    </el-form>
  </div>
  <div class="container">
    <el-button type="primary" @click="addStu">新增学员</el-button>
    <el-button type="danger" disabled title="后端暂未提供学员删除接口，功能待后端补齐">批量删除</el-button>
  </div>
  <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600">
    <el-form
      :model="student"
      :rules="rules"
      ref="stuFormRef"
      label-width="80px"
    >
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="姓名" prop="name">
            <el-input
              v-model="student.name"
              placeholder="请输入学员姓名,2-10个字"
            ></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="学号" prop="no">
            <el-input
              v-model="student.no"
              placeholder="请输入学员学号"
            ></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="性别" prop="gender">
            <el-select
              v-model="student.gender"
              placeholder="请选择性别"
              style="width: 100%"
            >
              <el-option
                v-for="gender in genders"
                :key="gender.value"
                :label="gender.name"
                :value="gender.value"
              ></el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="手机号" prop="phone">
            <el-input
              v-model="student.phone"
              placeholder="请输入学员手机号"
            ></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="学历" prop="degree">
            <el-select
              v-model="student.degree"
              placeholder="请选择学历"
              style="width: 100%"
            >
              <el-option
                v-for="degree in degrees"
                :key="degree.value"
                :label="degree.name"
                :value="degree.value"
              ></el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="班级" prop="clazzId">
            <el-select
              v-model="student.clazzId"
              placeholder="请选择班级"
              style="width: 100%"
            >
              <el-option
                v-for="clazz in clazzs"
                :key="clazz.id"
                :label="clazz.name"
                :value="clazz.id"
              ></el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="身份证号">
            <el-input
              v-model="student.idCard"
              placeholder="请输入身份证号"
            ></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="院校学生">
            <el-select
              v-model="student.isCollege"
              placeholder="请选择"
              style="width: 100%"
            >
              <el-option label="是" :value="1"></el-option>
              <el-option label="否" :value="0"></el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="联系地址">
            <el-input
              v-model="student.address"
              placeholder="请输入联系地址"
            ></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="毕业时间">
            <el-date-picker
              v-model="student.graduationDate"
              type="date"
              style="width: 100%"
              placeholder="选择日期"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
            ></el-date-picker>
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
    <el-table
      :data="stuList"
      stripe
      border
      style="width: 100%"
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column prop="name" label="姓名" width="100" align="center" />
      <el-table-column prop="no" label="学号" width="120" align="center" />
      <el-table-column prop="gender" label="性别" width="80" align="center">
        <template #default="scope">
          {{ scope.row.gender == 1 ? "男" : "女" }}
        </template>
      </el-table-column>
      <el-table-column prop="phone" label="手机号" width="120" align="center" />
      <el-table-column prop="degree" label="学历" width="80" align="center">
        <template #default="scope">
          <span v-if="scope.row.degree == 1">初中</span>
          <span v-else-if="scope.row.degree == 2">高中</span>
          <span v-else-if="scope.row.degree == 3">大专</span>
          <span v-else-if="scope.row.degree == 4">本科</span>
          <span v-else-if="scope.row.degree == 5">硕士</span>
          <span v-else-if="scope.row.degree == 6">博士</span>
          <span v-else>其他</span>
        </template>
      </el-table-column>
      <el-table-column
        prop="clazzName"
        label="班级名称"
        width="160"
        align="center"
      />
      <el-table-column
        prop="violationCount"
        label="违纪次数"
        width="90"
        align="center"
      />
      <el-table-column
        prop="violationScore"
        label="违纪扣分"
        width="90"
        align="center"
      />
      <el-table-column
        prop="updateTime"
        label="最后操作时间"
        width="180"
        align="center"
      />
      <el-table-column label="操作" width="240" align="center" fixed="right">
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
            type="warning"
            @click="violation(scope.row.id)"
            plain
          >
            <el-icon><WarnTriangleFilled /></el-icon>违纪
          </el-button>
          <el-button
            size="small"
            type="danger"
            disabled
            title="后端暂未提供学员删除接口，功能待后端补齐"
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
