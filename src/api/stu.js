import request from "../utils/request.js";

export const queryPageApi = (name, degree, clazzId, page, pageSize) =>
  request.get(
    `/students?name=${name}&degree=${degree}&clazzId=${clazzId}&page=${page}&pageSize=${pageSize}`
  );

export const addApi = (stu) => request.post("/students", stu);

export const queryInfoApi = (id) => request.get(`/students/${id}`);

export const updateApi = (stu) => request.put("/students", stu);

export const deleteApi = (ids) => request.delete(`/students/${ids}`);

export const violationApi = (id, score) =>
  request.put(`/students/violation/${id}/${score}`);
