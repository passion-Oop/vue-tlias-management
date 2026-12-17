import request from "../utils/request.js";

// 作业批次列表
export const queryListApi = () => request.get("/assignments");

// 新建作业批次
export const addApi = (data) => request.post("/assignments", data);

// 修改作业批次
export const updateApi = (id, data) => request.put(`/assignments/${id}`, data);

// 删除作业批次（仅空批次）
export const deleteApi = (id) => request.delete(`/assignments/${id}`);
