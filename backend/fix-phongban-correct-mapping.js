import mongoose from "mongoose";
import NhanVien from "./models/NhanVien.js";
import PhongBan from "./models/PhongBan.js";

async function fixPhongBanWithCorrectMapping() {
  await mongoose.connect("mongodb://localhost:27017/quanly_nhansu");
  console.log("✅ Connected to MongoDB\n");

  // Mapping từ file JSON gốc: phong_ban_id (old) → ten_phong_ban
  const oldPhongBanMapping = {
    20: "Phòng tổ chức - hành chính",
    21: "Phòng kinh doanh",
    22: "Phòng tài chính - kế toán",
    23: "Văn phòng đại diện",
    24: "Phòng kinh tế - kỹ thuật",
    25: "Phòng kế hoạch - kinh doanh",
  };

  // Mapping nhân viên → phong_ban_id cũ (từ JSON)
  const employeePhongBanMapping = {
    MNV1569830976: "22", // Nguyễn Duy Sơn → Phòng tài chính - kế toán
    MNV1569831824: "22", // Nguyễn Thị Mỹ Phương → Phòng tài chính - kế toán
    MNV1569833913: "20", // Nguyễn Phước Thanh → Phòng tổ chức - hành chính
    MNV1569834099: "21", // Trần Thị Bích Nhi → Phòng kinh doanh
    MNV1569835233: "20", // Trần Mai Phương → Phòng tổ chức - hành chính
    MNV1569906116: "23", // Nguyễn Duy Tính → Văn phòng đại diện
    MNV1571124337: "20", // Trần Diễm My → Phòng tổ chức - hành chính
    MNV1571124772: "21", // Trần Văn Thiệu → Phòng kinh doanh
  };

  // Lấy danh sách phòng ban hiện tại
  const currentPhongBans = await PhongBan.find();
  console.log("📋 Phòng ban hiện có trong DB:\n");
  currentPhongBans.forEach((pb) => {
    console.log(`   ${pb._id} → ${pb.ten_phong_ban} (${pb.ma_phong_ban})`);
  });

  // Tạo mapping tên phòng ban → ObjectId mới
  const nameToIdMapping = {};
  currentPhongBans.forEach((pb) => {
    // Match by similar name
    const normalizedName = pb.ten_phong_ban.toLowerCase().trim();
    nameToIdMapping[normalizedName] = pb._id;
  });

  console.log("\n🔧 Đang fix phòng ban cho từng nhân viên...\n");

  let fixedCount = 0;
  const fixResults = [];

  for (const [ma_nv, oldPBId] of Object.entries(employeePhongBanMapping)) {
    const oldPBName = oldPhongBanMapping[oldPBId];

    // Find matching phong ban in current DB
    let newPhongBanId = null;

    // Try exact/partial match
    if (oldPBName.includes("hành chính")) {
      newPhongBanId = currentPhongBans.find((pb) =>
        pb.ten_phong_ban.toLowerCase().includes("hành chính")
      )?._id;
    } else if (
      oldPBName.includes("kinh doanh") &&
      !oldPBName.includes("kế hoạch")
    ) {
      newPhongBanId = currentPhongBans.find((pb) =>
        pb.ten_phong_ban.toLowerCase().includes("kinh doanh")
      )?._id;
    } else if (
      oldPBName.includes("kế toán") ||
      oldPBName.includes("tài chính")
    ) {
      newPhongBanId = currentPhongBans.find((pb) =>
        pb.ten_phong_ban.toLowerCase().includes("kế toán")
      )?._id;
    } else if (oldPBName.includes("nhân sự")) {
      newPhongBanId = currentPhongBans.find((pb) =>
        pb.ten_phong_ban.toLowerCase().includes("nhân sự")
      )?._id;
    } else {
      // Default to first phong ban
      newPhongBanId = currentPhongBans[0]?._id;
    }

    if (newPhongBanId) {
      await NhanVien.updateOne(
        { ma_nv },
        { $set: { phong_ban_id: newPhongBanId } }
      );

      const newPB = currentPhongBans.find((pb) => pb._id.equals(newPhongBanId));

      console.log(`✅ ${ma_nv}`);
      console.log(`   ${oldPBName} → ${newPB?.ten_phong_ban}`);

      fixResults.push({
        ma_nv,
        old: oldPBName,
        new: newPB?.ten_phong_ban,
      });

      fixedCount++;
    } else {
      console.log(`❌ ${ma_nv} - Không tìm thấy phòng ban phù hợp`);
    }
    console.log("");
  }

  console.log(
    `\n✅ Đã fix ${fixedCount}/${
      Object.keys(employeePhongBanMapping).length
    } nhân viên\n`
  );

  console.log("📊 Tóm tắt mapping:");
  fixResults.forEach((r) => {
    console.log(`   ${r.ma_nv}: ${r.old} → ${r.new}`);
  });

  process.exit(0);
}

fixPhongBanWithCorrectMapping();
