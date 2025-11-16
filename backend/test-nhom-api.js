import mongoose from "mongoose";
import Nhom from "./models/Nhom.js";
import ChiTietNhom from "./models/ChiTietNhom.js";

// Connect to MongoDB
mongoose
  .connect("mongodb://localhost:27017/quanly_nhansu")
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

async function testNhomAPI() {
  try {
    console.log("\n🔍 Testing Nhom API...\n");

    // Test 1: Get all nhoms
    console.log("1️⃣ Getting all nhoms...");
    const nhoms = await Nhom.find()
      .populate("nguoi_tao_id", "ten ho")
      .sort({ createdAt: -1 });

    console.log(`   Found ${nhoms.length} nhoms`);

    // Test 2: Get employee count for each group (simulate controller logic)
    console.log("\n2️⃣ Getting employee counts...");
    const nhomsWithCount = await Promise.all(
      nhoms.map(async (nhom) => {
        const count = await ChiTietNhom.countDocuments({ nhom_id: nhom._id });
        const nhomObj = nhom.toObject();

        // Handle old data format (nguoi_tao as String) vs new format (nguoi_tao_id as ObjectId)
        const nguoiTao = nhomObj.nguoi_tao_id
          ? `${nhomObj.nguoi_tao_id.ho} ${nhomObj.nguoi_tao_id.ten}`
          : nhomObj.nguoi_tao || "Admin";

        return {
          _id: nhomObj._id,
          ma_nhom: nhomObj.ma_nhom,
          ten_nhom: nhomObj.ten_nhom,
          mo_ta: nhomObj.mo_ta,
          nguoi_tao: nguoiTao,
          createdAt: nhomObj.createdAt,
          updatedAt: nhomObj.updatedAt,
          so_luong_nhan_vien: count,
        };
      })
    );

    console.log("\n📊 Result:");
    console.log(JSON.stringify(nhomsWithCount, null, 2));

    // Test 3: Create a test nhom if none exists
    if (nhoms.length === 0) {
      console.log("\n3️⃣ Creating test nhom...");
      const testNhom = await Nhom.create({
        ma_nhom: "GRP" + Date.now(),
        ten_nhom: "Nhóm test",
        mo_ta: "Nhóm dùng để test",
      });
      console.log("   ✅ Created test nhom:", testNhom);
    }

    console.log("\n✅ All tests completed!");
    process.exit(0);
  } catch (error) {
    console.error("\n❌ Error:", error);
    process.exit(1);
  }
}

testNhomAPI();
