import api from "./api";

const nhanvienService = {
  // Lấy danh sách nhân viên
  getAll: async (params = {}) => {
    const response = await api.get("/nhanvien", { params });
    return response.data;
  },

  // Lấy thống kê
  getStats: async () => {
    const response = await api.get("/nhanvien/stats");
    return response.data;
  },

  // Lấy chi tiết nhân viên
  getById: async (id) => {
    const response = await api.get(`/nhanvien/${id}`);
    return response.data;
  },

  // Thêm nhân viên mới
  create: async (data) => {
    const response = await api.post("/nhanvien", data);
    return response.data;
  },

  // Cập nhật nhân viên
  update: async (id, data) => {
    const response = await api.put(`/nhanvien/${id}`, data);
    return response.data;
  },

  // Xóa nhân viên
  delete: async (id) => {
    const response = await api.delete(`/nhanvien/${id}`);
    return response.data;
  },
};

export default nhanvienService;
