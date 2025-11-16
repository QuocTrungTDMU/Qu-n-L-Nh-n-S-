import api from "./api";

const authService = {
  // Đăng nhập
  login: async (email, matKhau) => {
    console.log("🔐 Login attempt:", email);
    const response = await api.post("/auth/login", {
      email,
      mat_khau: matKhau,
    });

    console.log("📥 Login response:", response.data);

    if (response.data.token) {
      console.log("💾 Saving token to localStorage...");
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.data));
      console.log(
        "✅ Token saved:",
        localStorage.getItem("token") ? "SUCCESS" : "FAILED"
      );
    } else {
      console.error("❌ No token in response!");
    }

    return response.data;
  },

  // Đăng xuất
  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  },

  // Lấy thông tin user hiện tại
  getMe: async () => {
    const response = await api.get("/auth/me");
    return response.data;
  },

  // Đổi mật khẩu
  changePassword: async (oldPassword, newPassword) => {
    const response = await api.put("/auth/change-password", {
      mat_khau_cu: oldPassword,
      mat_khau_moi: newPassword,
    });
    return response.data;
  },

  // Kiểm tra đã đăng nhập chưa
  isAuthenticated: () => {
    return !!localStorage.getItem("token");
  },

  // Lấy user từ localStorage
  getCurrentUser: () => {
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
  },
};

export default authService;
