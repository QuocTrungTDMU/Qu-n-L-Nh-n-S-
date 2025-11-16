import api from "../services/api";

async function testAPI() {
  try {
    console.log("🔍 Test API Luong...");
    const response = await api.get("/luong?limit=5");
    console.log("✅ Response:", response.data);
  } catch (error) {
    console.error("❌ Lỗi:", error.response?.data || error.message);
  }
}

testAPI();
