import axios from "axios";
import router from "../router";
//创建axios实例对象
const request = axios.create({
  baseURL: "/api",
  timeout: 600000,
});

//axios的响应 response 拦截器
request.interceptors.response.use(
  (response) => {
    //成功回调
    return response.data;
  },
  (error) => {
    if (error.response.status == 401) {
      // 删除登录用户信息
      localStorage.removeItem("loginUser");
      // 跳转到登录页面
      router.push("/login");
    }
    //失败回调
    return Promise.reject(error);
  }
);
request.interceptors.request.use(
  (config) => {
    //成功回调
    // 从 localStorage 中获取 token 并添加到请求头中
    const loginUser = JSON.parse(localStorage.getItem("loginUser"));
    if (loginUser && loginUser.token) {
      config.headers.token = loginUser.token;
    }
    return config;
  },
  (error) => {
    //失败回调
    console.log(error);
    return Promise.reject(error);
  }
);

export default request;
