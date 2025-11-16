import mongoose from "mongoose";

async function checkOldPhongBanData() {
  await mongoose.connect("mongodb://localhost:27017/quanly_nhansu");
  console.log("✅ Connected to MongoDB\n");

  const employeeIds = [
    "MNV1569830976", // Nguyễn Duy Sơn
    "MNV1569831824", // Nguyễn Thị Mỹ Phương
    "MNV1569833913", // Nguyễn Phước Thanh
    "MNV1569834099", // Trần Thị Bích Nhi
    "MNV1569835233", // Trần Mai Phương
    "MNV1569906116", // Nguyễn Duy Tính
    "MNV1571124337", // Trần Diễm My
    "MNV1571124772", // Trần Văn Thiệu
  ];

  console.log("🔍 Lấy dữ liệu phòng ban cũ từ database:\n");

  // Get old phong_ban_id (the broken ones) before we fixed them
  const oldPhongBanIds = {};

  for (const ma_nv of employeeIds) {
    const emp = await mongoose.connection.db
      .collection("nhanviens")
      .findOne({ ma_nv });

    if (emp) {
      console.log(`👤 ${emp.ma_nv} - ${emp.ten_nv}`);
      console.log(`   Old phong_ban_id: ${emp.phong_ban_id}`);

      // Try to find this phong_ban in phongbans collection (even deleted ones)
      const oldPhongBan = await mongoose.connection.db
        .collection("phongbans")
        .findOne({ _id: emp.phong_ban_id });

      if (oldPhongBan) {
        console.log(
          `   ✅ Found: ${oldPhongBan.ten_phong_ban} (${oldPhongBan.ma_phong_ban})`
        );
        oldPhongBanIds[ma_nv] = {
          ten: oldPhongBan.ten_phong_ban,
          ma: oldPhongBan.ma_phong_ban,
          id: oldPhongBan._id,
        };
      } else {
        console.log(`   ❌ Phòng ban không tồn tại (đã bị xóa)`);

        // Check if there's any phong_ban with similar name in current DB
        const allPhongBans = await mongoose.connection.db
          .collection("phongbans")
          .find()
          .toArray();

        console.log(`   💡 Các phòng ban hiện tại:`);
        allPhongBans.forEach((pb) => {
          console.log(
            `      - ${pb.ten_phong_ban} (${pb.ma_phong_ban}) - ${pb._id}`
          );
        });
      }
      console.log("");
    }
  }

  // Check if we can restore from backup/history
  console.log("\n📋 Tóm tắt mapping:\n");
  Object.entries(oldPhongBanIds).forEach(([ma_nv, data]) => {
    console.log(`   ${ma_nv} → ${data.ten} (${data.ma})`);
  });

  if (Object.keys(oldPhongBanIds).length === 0) {
    console.log(
      "   ⚠️  Không thể khôi phục phòng ban gốc (đã bị xóa khỏi database)"
    );
    console.log(
      "   💡 Giải pháp: Gán thủ công qua giao diện web hoặc cung cấp mapping"
    );
  }

  process.exit(0);
}

checkOldPhongBanData();
