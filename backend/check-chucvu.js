import mongoose from "mongoose";

mongoose
  .connect("mongodb://localhost:27017/quanly_nhansu")
  .then(async () => {
    console.log("✅ Connected to MongoDB\n");

    // Get all chucvus
    const chucvus = await mongoose.connection.db
      .collection("chucvus")
      .find({})
      .toArray();

    console.log(
      `📋 TẤT CẢ CHỨC VỤ TRONG DATABASE: ${chucvus.length} chức vụ\n`
    );

    chucvus.forEach((cv, i) => {
      console.log(`${i + 1}. _id: ${cv._id}`);
      console.log(`   Mã: ${cv.ma_chuc_vu}`);
      console.log(`   Tên: ${cv.ten_chuc_vu}`);
      console.log(`   Lương ngày: ${cv.luong_ngay} VNĐ\n`);
    });

    // Get all unique chuc_vu_id from nhanviens
    const employees = await mongoose.connection.db
      .collection("nhanviens")
      .find({ trang_thai: 1 })
      .toArray();

    const usedChucVuIds = [
      ...new Set(employees.map((e) => e.chuc_vu_id.toString())),
    ];

    console.log(`\n🔍 CÁC CHỨC VỤ ID ĐANG ĐƯỢC SỬ DỤNG BỞI NHÂN VIÊN:\n`);
    usedChucVuIds.forEach((id, i) => {
      const exists = chucvus.find((cv) => cv._id.toString() === id);
      console.log(
        `${i + 1}. ${id} - ${exists ? "✅ TỒN TẠI" : "❌ KHÔNG TỒN TẠI"}`
      );
      if (exists) {
        console.log(
          `   → ${exists.ten_chuc_vu} (${exists.luong_ngay} VNĐ/ngày)`
        );
      } else {
        const count = employees.filter(
          (e) => e.chuc_vu_id.toString() === id
        ).length;
        console.log(`   → ${count} nhân viên bị ảnh hưởng!`);
      }
    });

    process.exit(0);
  })
  .catch((err) => {
    console.error("❌ Error:", err);
    process.exit(1);
  });
