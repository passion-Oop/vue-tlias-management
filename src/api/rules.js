import request from "../utils/request.js";

// 批改规则清单（rules.yaml，30 条，只读）
export const queryListApi = () => request.get("/rules");
