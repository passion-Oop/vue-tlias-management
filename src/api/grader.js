import request from "../utils/request.js";

// 上传报告：立即返回 reportId，后台异步评分
export const uploadReportApi = (formData) =>
  request.post("/reports/upload", formData);

// 查询报告状态与分数（前端轮询用）
export const queryReportApi = (id) => request.get(`/reports/${id}`);

// 问题清单 + 分项分 + AI 总评
export const queryReportHitsApi = (id) => request.get(`/reports/${id}/hits`);

// 报告分页
export const queryReportPageApi = (params) =>
  request.get("/reports/page", { params });

// 重新评分
export const rescoreApi = (id) => request.post(`/reports/${id}/rescore`);
