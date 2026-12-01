import request from "../utils/request.js";

export const queryPageApi = (name, gender, begin, end, page, pageSize) =>
  request.get(
    `/emps?name=${name}&gender=${gender}&begin=${begin}&end=${end}&page=${page}&pageSize=${pageSize}`
  );

export const addApi = (emp) => request.post("/emps", emp);

export const queryInfoApi = (id) => request.get(`/emps/${id}`);

export const updateApi = (emp) => request.put("/emps", emp);

export const deleteApi = (id) => request.delete(`/emps?ids=${id}`);

export const queryAllApi = () => request.get("/emps/list");
