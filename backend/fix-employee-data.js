import mongoose from "mongoose";
import dotenv from "dotenv";
import NhanVien from "./models/NhanVien.js";
import ChucVu from "./models/ChucVu.js";

// Load env
dotenv.config();

const fixEmployeeData = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ Connected to MongoDB");

    // 1. Find employees without chuc_vu_id
    const employeesWithoutPosition = await NhanVien.find({
      $or: [{ chuc_vu_id: null }, { chuc_vu_id: { $exists: false } }],
      trang_thai: 1, // Only active employees
    }).select("ma_nv ten_nv chuc_vu_id");

    console.log("\n📊 THỐNG KÊ:");
    console.log(
      `Tổng nhân viên chưa có chức vụ: ${employeesWithoutPosition.length}`
    );

    if (employeesWithoutPosition.length > 0) {
      console.log("\n❌ DANH SÁCH NHÂN VIÊN CHƯA CÓ CHỨC VỤ:");
      employeesWithoutPosition.forEach((emp, index) => {
        console.log(`${index + 1}. ${emp.ma_nv} - ${emp.ten_nv}`);
      });

      // Get default position (lowest level)
      const defaultPosition = await ChucVu.findOne()
        .sort({ luong_ngay: 1 }) // Get position with lowest salary
        .select("_id ma_chuc_vu ten_chuc_vu luong_ngay");

      if (defaultPosition) {
        console.log("\n🔧 CHỨC VỤ MẶC ĐỊNH:");
        console.log(
          `   ${defaultPosition.ma_chuc_vu} - ${defaultPosition.ten_chuc_vu}`
        );
        console.log(
          `   Lương ngày: ${defaultPosition.luong_ngay.toLocaleString(
            "vi-VN"
          )} VNĐ`
        );

        // Ask for confirmation
        console.log(
          "\n⚠️  BẠN CÓ MUỐN GÁN CHỨC VỤ MẶC ĐỊNH CHO TẤT CẢ NHÂN VIÊN TRÊN?"
        );
        console.log("   Chạy lệnh: node fix-employee-data.js --confirm");

        // Check if --confirm flag is passed
        if (process.argv.includes("--confirm")) {
          console.log("\n🔄 Đang cập nhật...");

          const updateResult = await NhanVien.updateMany(
            {
              $or: [{ chuc_vu_id: null }, { chuc_vu_id: { $exists: false } }],
              trang_thai: 1,
            },
            {
              $set: { chuc_vu_id: defaultPosition._id },
            }
          );

          console.log(
            `✅ Đã cập nhật ${updateResult.modifiedCount} nhân viên!`
          );
        }
      } else {
        console.log("\n❌ KHÔNG TÌM THẤY CHỨC VỤ NÀO TRONG HỆ THỐNG!");
        console.log("   Vui lòng tạo chức vụ trước khi gán cho nhân viên.");
      }
    } else {
      console.log("\n✅ TẤT CẢ NHÂN VIÊN ĐÃ CÓ CHỨC VỤ!");
    }

    // 2. Find positions without luong_ngay
    const positionsWithoutSalary = await ChucVu.find({
      $or: [
        { luong_ngay: null },
        { luong_ngay: 0 },
        { luong_ngay: { $exists: false } },
      ],
    }).select("ma_chuc_vu ten_chuc_vu luong_ngay");

    if (positionsWithoutSalary.length > 0) {
      console.log("\n❌ DANH SÁCH CHỨC VỤ CHƯA CÓ LƯƠNG NGÀY:");
      positionsWithoutSalary.forEach((pos, index) => {
        console.log(`${index + 1}. ${pos.ma_chuc_vu} - ${pos.ten_chuc_vu}`);
      });
      console.log("\n⚠️  VUI LÒNG CẬP NHẬT LƯƠNG NGÀY CHO CÁC CHỨC VỤ TRÊN!");
    } else {
      console.log("\n✅ TẤT CẢ CHỨC VỤ ĐÃ CÓ LƯƠNG NGÀY!");
    }

    // 3. Show summary
    const totalEmployees = await NhanVien.countDocuments({ trang_thai: 1 });
    const totalPositions = await ChucVu.countDocuments();
    const employeesWithPosition = await NhanVien.countDocuments({
      chuc_vu_id: { $exists: true, $ne: null },
      trang_thai: 1,
    });

    console.log("\n" + "=".repeat(60));
    console.log("📈 TỔNG KẾT:");
    console.log("=".repeat(60));
    console.log(`Tổng số nhân viên đang làm việc: ${totalEmployees}`);
    console.log(
      `Nhân viên đã có chức vụ: ${employeesWithPosition} (${(
        (employeesWithPosition / totalEmployees) *
        100
      ).toFixed(1)}%)`
    );
    console.log(
      `Nhân viên chưa có chức vụ: ${totalEmployees - employeesWithPosition}`
    );
    console.log(`Tổng số chức vụ trong hệ thống: ${totalPositions}`);
    console.log("=".repeat(60));

    await mongoose.connection.close();
    console.log("\n✅ Đã ngắt kết nối MongoDB");
  } catch (error) {
    console.error("❌ Lỗi:", error.message);
    process.exit(1);
  }
};

// Run the script
fixEmployeeData();
