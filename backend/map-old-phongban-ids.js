import mongoose from "mongoose";

async function mapOldToNewPhongBan() {
  await mongoose.connect("mongodb://localhost:27017/quanly_nhansu");
  console.log("✅ Connected to MongoDB\n");

  // Check what old ObjectIds employees had (before fix)
  console.log("🔍 Checking migration history...\n");

  // Get the old broken IDs from earlier output
  const brokenMapping = {
    MNV1569830976: "6909270adf08337fc51d31a4",
    MNV1569831824: "6909270adf08337fc51d31a4",
    MNV1569833913: "6909270adf08337fc51d31a0",
    MNV1569834099: "6909270adf08337fc51d31a2",
    MNV1569835233: "6909270adf08337fc51d31a0",
    MNV1569906116: "6909270adf08337fc51d31a6",
    MNV1571124337: "6909270adf08337fc51d31a0",
    MNV1571124772: "6909270adf08337fc51d31a2",
  };

  console.log("📋 Các ObjectId cũ (broken) mà nhân viên đang có:\n");

  // Try to find these old IDs in the database
  const uniqueOldIds = [...new Set(Object.values(brokenMapping))];

  for (const oldId of uniqueOldIds) {
    console.log(`\n🔍 Tìm phòng ban với ID cũ: ${oldId}`);

    // Check in current phongbans
    const phongBan = await mongoose.connection.db
      .collection("phongbans")
      .findOne({ _id: new mongoose.Types.ObjectId(oldId) });

    if (phongBan) {
      console.log(
        `   ✅ Tìm thấy: ${phongBan.ten_phong_ban} (${phongBan.ma_phong_ban})`
      );
    } else {
      console.log(`   ❌ Không tìm thấy trong DB hiện tại`);

      // Search in all documents to see if ma_phong_ban exists somewhere
      const allPB = await mongoose.connection.db
        .collection("phongbans")
        .find()
        .toArray();

      console.log(`   💡 Các phòng ban có trong DB:`);
      allPB.forEach((pb) => {
        console.log(
          `      ${pb._id} → ${pb.ten_phong_ban} (${pb.ma_phong_ban})`
        );
      });
    }

    // Find which employees had this old ID
    const employees = Object.entries(brokenMapping)
      .filter(([_, id]) => id === oldId)
      .map(([ma_nv]) => ma_nv);

    console.log(`   👥 Nhân viên có ID này: ${employees.join(", ")}`);
  }

  console.log("\n\n📊 Tóm tắt cần mapping:");
  console.log("Cần tìm phòng ban gốc của 3 ObjectId cũ này:");
  uniqueOldIds.forEach((id) => {
    console.log(`   - ${id}`);
  });

  process.exit(0);
}

mapOldToNewPhongBan();
