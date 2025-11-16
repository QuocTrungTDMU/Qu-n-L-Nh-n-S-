import mongoose from "mongoose";
import dotenv from "dotenv";
import NhanVien from "./models/NhanVien.js";
import ChucVu from "./models/ChucVu.js";
import PhongBan from "./models/PhongBan.js";

// Load env
dotenv.config();

const fixAllEmployees = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ Connected to MongoDB\n");

    // Get default position and department
    const defaultPosition = await ChucVu.findOne()
      .sort({ luong_ngay: 1 })
      .select("_id ma_chuc_vu ten_chuc_vu luong_ngay");

    const defaultDepartment = await PhongBan.findOne()
      .sort({ ma_phong_ban: 1 })
      .select("_id ma_phong_ban ten_phong_ban");

    if (!defaultPosition) {
      console.log("❌ Không có chức vụ nào trong hệ thống!");
      await mongoose.connection.close();
      return;
    }

    console.log("🔧 CHỨC VỤ VÀ PHÒNG BAN MẶC ĐỊNH:");
    console.log(
      `   Chức vụ: ${
        defaultPosition.ten_chuc_vu
      } (${defaultPosition.luong_ngay.toLocaleString("vi-VN")} VNĐ/ngày)`
    );
    if (defaultDepartment) {
      console.log(`   Phòng ban: ${defaultDepartment.ten_phong_ban}`);
    }
    console.log();

    // Find employees without position
    // Use aggregation to handle empty strings
    const employeesWithoutPosition = await NhanVien.aggregate([
      {
        $match: {
          trang_thai: 1,
          $or: [
            { chuc_vu_id: null },
            { chuc_vu_id: { $exists: false } },
            { chuc_vu_id: "" },
            { chuc_vu_id: { $type: "string" } }, // Catch any string values
          ],
        },
      },
      {
        $project: {
          ma_nv: 1,
          ten_nv: 1,
          chuc_vu_id: 1,
          phong_ban_id: 1,
        },
      },
    ]);

    console.log(
      `📊 Tìm thấy ${employeesWithoutPosition.length} nhân viên chưa có chức vụ\n`
    );

    if (employeesWithoutPosition.length === 0) {
      console.log("✅ Tất cả nhân viên đã có chức vụ!");
      await mongoose.connection.close();
      return;
    }

    // Find employees without department
    const employeesWithoutDepartment = await NhanVien.aggregate([
      {
        $match: {
          trang_thai: 1,
          $or: [
            { phong_ban_id: null },
            { phong_ban_id: { $exists: false } },
            { phong_ban_id: "" },
            { phong_ban_id: { $type: "string" } },
          ],
        },
      },
      {
        $project: {
          ma_nv: 1,
          ten_nv: 1,
          chuc_vu_id: 1,
          phong_ban_id: 1,
        },
      },
    ]);

    console.log(
      `📊 Tìm thấy ${employeesWithoutDepartment.length} nhân viên chưa có phòng ban\n`
    );

    // Fix positions
    let fixedPosition = 0;
    let fixedDepartment = 0;

    for (const emp of employeesWithoutPosition) {
      console.log(`🔧 Gán chức vụ cho: ${emp.ma_nv} - ${emp.ten_nv}`);

      // Update using updateOne to avoid model validation issues
      await NhanVien.updateOne(
        { _id: emp._id },
        { $set: { chuc_vu_id: defaultPosition._id } }
      );
      fixedPosition++;
    }

    // Fix departments
    if (defaultDepartment) {
      for (const emp of employeesWithoutDepartment) {
        console.log(`🏭 Gán phòng ban cho: ${emp.ma_nv} - ${emp.ten_nv}`);

        await NhanVien.updateOne(
          { _id: emp._id },
          { $set: { phong_ban_id: defaultDepartment._id } }
        );
        fixedDepartment++;
      }
    }

    console.log("\n" + "=".repeat(60));
    console.log("📈 KẾT QUẢ:");
    console.log("=".repeat(60));
    console.log(`✅ Đã gán chức vụ cho ${fixedPosition} nhân viên`);
    console.log(`✅ Đã gán phòng ban cho ${fixedDepartment} nhân viên`);
    console.log("=".repeat(60));

    // Verify - count using aggregation
    const stillMissingResult = await NhanVien.aggregate([
      {
        $match: {
          trang_thai: 1,
          $or: [
            { chuc_vu_id: null },
            { chuc_vu_id: { $exists: false } },
            { chuc_vu_id: "" },
            { chuc_vu_id: { $type: "string" } },
          ],
        },
      },
      { $count: "count" },
    ]);

    const stillMissing =
      stillMissingResult.length > 0 ? stillMissingResult[0].count : 0;

    if (stillMissing === 0) {
      console.log("\n✅ TẤT CẢ NHÂN VIÊN ĐÃ CÓ ĐẦY ĐỦ THÔNG TIN!");
    } else {
      console.log(`\n⚠️  Còn ${stillMissing} nhân viên chưa có chức vụ`);
    }

    await mongoose.connection.close();
    console.log("\n✅ Đã ngắt kết nối MongoDB");
  } catch (error) {
    console.error("❌ Lỗi:", error.message);
    console.error(error);
    process.exit(1);
  }
};

// Run the script
fixAllEmployees();
