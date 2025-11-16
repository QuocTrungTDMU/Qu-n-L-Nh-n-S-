import mongoose from "mongoose";
import dotenv from "dotenv";
import NhanVien from "./models/NhanVien.js";
import ChucVu from "./models/ChucVu.js";

// Load env
dotenv.config();

const testCalculateSalary = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ Connected to MongoDB\n");

    // Get employee code from command line
    const employeeCode = process.argv[2] || "MNV1569905940";

    console.log(`🧪 TEST TÍNH LƯƠNG CHO: ${employeeCode}\n`);

    // Step 1: Find employee
    console.log("1️⃣ Tìm nhân viên...");
    const employee = await NhanVien.findOne({ ma_nv: employeeCode }).populate(
      "chuc_vu_id"
    );

    if (!employee) {
      console.log("   ❌ Không tìm thấy nhân viên!");
      await mongoose.connection.close();
      return;
    }
    console.log(`   ✅ Tìm thấy: ${employee.ten_nv}`);

    // Step 2: Check position
    console.log("\n2️⃣ Kiểm tra chức vụ...");
    if (!employee.chuc_vu_id) {
      console.log("   ❌ CHƯA CÓ CHỨC VỤ - Backend sẽ trả lỗi 400!");
      await mongoose.connection.close();
      return;
    }
    console.log(`   ✅ Có chức vụ: ${employee.chuc_vu_id.ten_chuc_vu}`);

    // Step 3: Check salary info
    console.log("\n3️⃣ Kiểm tra lương ngày...");
    if (
      !employee.chuc_vu_id.luong_ngay ||
      employee.chuc_vu_id.luong_ngay === 0
    ) {
      console.log(`   ❌ CHỨC VỤ CHƯA CÓ LƯƠNG NGÀY - Backend sẽ trả lỗi 400!`);
      await mongoose.connection.close();
      return;
    }
    console.log(
      `   ✅ Lương ngày: ${employee.chuc_vu_id.luong_ngay.toLocaleString(
        "vi-VN"
      )} VNĐ`
    );

    // Step 4: Simulate salary calculation
    console.log("\n4️⃣ Mô phỏng tính lương...");
    const ngayCong = 25;
    const phuCap = 200000;
    const tamUng = 0;

    const luongNgay = employee.chuc_vu_id.luong_ngay;
    let luongThang = 0;

    if (ngayCong <= 25) {
      luongThang = ngayCong * luongNgay;
    } else {
      luongThang = (25 + (ngayCong - 25) * 2) * luongNgay;
    }

    // Auto calculate insurance
    const baoHiemXaHoi = luongThang * 0.08;
    const baoHiemYTe = luongThang * 0.015;
    const baoHiemThatNghiep = luongThang * 0.01;
    const khoanNop = baoHiemXaHoi + baoHiemYTe + baoHiemThatNghiep;

    const thucLanh = luongThang + phuCap - khoanNop - tamUng;

    console.log(`   Ngày công: ${ngayCong}`);
    console.log(`   Lương tháng: ${luongThang.toLocaleString("vi-VN")} VNĐ`);
    console.log(`   Phụ cấp: ${phuCap.toLocaleString("vi-VN")} VNĐ`);
    console.log(`   Khoản nộp: ${khoanNop.toLocaleString("vi-VN")} VNĐ`);
    console.log(`   Tạm ứng: ${tamUng.toLocaleString("vi-VN")} VNĐ`);
    console.log(`   Thực lãnh: ${thucLanh.toLocaleString("vi-VN")} VNĐ`);

    console.log("\n✅ CÓ THỂ TÍNH LƯƠNG - BACKEND SẼ TRẢ VỀ 201 (SUCCESS)!");

    await mongoose.connection.close();
    console.log("\n✅ Đã ngắt kết nối MongoDB");
  } catch (error) {
    console.error("❌ Lỗi:", error.message);
    console.error(error);
    process.exit(1);
  }
};

// Run the script
testCalculateSalary();
