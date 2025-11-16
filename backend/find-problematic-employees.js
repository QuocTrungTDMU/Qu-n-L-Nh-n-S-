import mongoose from "mongoose";
import dotenv from "dotenv";

// Load env
dotenv.config();

const findProblematicEmployees = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ Connected to MongoDB\n");

    const db = mongoose.connection.db;

    // Find all employees with problematic chuc_vu_id
    console.log("🔍 TÌM NHÂN VIÊN CÓ VẤN ĐỀ VỚI CHỨC VỤ:\n");

    // Check for null
    const nullChucVu = await db
      .collection("nhanviens")
      .find({
        trang_thai: 1,
        chuc_vu_id: null,
      })
      .toArray();
    console.log(`1. chuc_vu_id = null: ${nullChucVu.length} nhân viên`);
    if (nullChucVu.length > 0) {
      nullChucVu.forEach((emp) => {
        console.log(`   - ${emp.ma_nv} - ${emp.ten_nv}`);
      });
    }

    // Check for empty string
    const emptyChucVu = await db
      .collection("nhanviens")
      .find({
        trang_thai: 1,
        chuc_vu_id: "",
      })
      .toArray();
    console.log(`\n2. chuc_vu_id = "": ${emptyChucVu.length} nhân viên`);
    if (emptyChucVu.length > 0) {
      emptyChucVu.forEach((emp) => {
        console.log(
          `   - ${emp.ma_nv} - ${emp.ten_nv} (chuc_vu_id: "${emp.chuc_vu_id}")`
        );
      });
    }

    // Check for non-existent field
    const noChucVu = await db
      .collection("nhanviens")
      .find({
        trang_thai: 1,
        chuc_vu_id: { $exists: false },
      })
      .toArray();
    console.log(`\n3. chuc_vu_id không tồn tại: ${noChucVu.length} nhân viên`);
    if (noChucVu.length > 0) {
      noChucVu.forEach((emp) => {
        console.log(`   - ${emp.ma_nv} - ${emp.ten_nv}`);
      });
    }

    // Check for any string type (not ObjectId)
    const stringChucVu = await db
      .collection("nhanviens")
      .find({
        trang_thai: 1,
        chuc_vu_id: { $type: "string" },
      })
      .toArray();
    console.log(
      `\n4. chuc_vu_id là string (không phải ObjectId): ${stringChucVu.length} nhân viên`
    );
    if (stringChucVu.length > 0) {
      stringChucVu.forEach((emp) => {
        console.log(
          `   - ${emp.ma_nv} - ${emp.ten_nv} (chuc_vu_id: "${
            emp.chuc_vu_id
          }", type: ${typeof emp.chuc_vu_id})`
        );
      });
    }

    // List all active employees with their chuc_vu_id
    console.log("\n" + "=".repeat(60));
    console.log("📋 DANH SÁCH TẤT CẢ NHÂN VIÊN ĐANG LÀM VIỆC:");
    console.log("=".repeat(60));

    const allEmployees = await db
      .collection("nhanviens")
      .find({
        trang_thai: 1,
      })
      .project({
        ma_nv: 1,
        ten_nv: 1,
        chuc_vu_id: 1,
        phong_ban_id: 1,
      })
      .sort({ ma_nv: 1 })
      .toArray();

    allEmployees.forEach((emp, index) => {
      const chucVuType =
        emp.chuc_vu_id === null
          ? "null"
          : emp.chuc_vu_id === undefined
          ? "undefined"
          : emp.chuc_vu_id === ""
          ? "empty string"
          : typeof emp.chuc_vu_id === "string"
          ? "string"
          : typeof emp.chuc_vu_id === "object"
          ? "ObjectId"
          : "unknown";

      const status =
        emp.chuc_vu_id && typeof emp.chuc_vu_id === "object" ? "✅" : "❌";

      console.log(`${index + 1}. ${status} ${emp.ma_nv} - ${emp.ten_nv}`);
      console.log(
        `   chuc_vu_id: ${emp.chuc_vu_id || "(empty)"} (${chucVuType})`
      );
    });

    await mongoose.connection.close();
    console.log("\n✅ Đã ngắt kết nối MongoDB");
  } catch (error) {
    console.error("❌ Lỗi:", error.message);
    console.error(error);
    process.exit(1);
  }
};

// Run the script
findProblematicEmployees();
