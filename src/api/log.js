import request from "../utils/request.js";

export const queryPageApi = (page, pageSize) =>
  request.get(`/log/page?page=${page}&pageSize=${pageSize}`);
