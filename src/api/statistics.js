import request from "../utils/request.js";

// 班级学情
export const classStatApi = (clazzId) =>
  request.get(`/statistics/class/${clazzId}`);
