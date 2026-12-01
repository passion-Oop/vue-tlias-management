import request from "../utils/request.js";

export const empGenderDataApi = () => request.get("/report/empGenderData");

export const empJobDataApi = () => request.get("/report/empJobData");

export const studentDegreeDataApi = () =>
  request.get("/report/studentDegreeData");

export const studentCountDataApi = () =>
  request.get("/report/studentCountData");
