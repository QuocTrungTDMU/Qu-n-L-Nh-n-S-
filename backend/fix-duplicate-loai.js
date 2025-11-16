import mongoose from "mongoose";

const MONGODB_URI = "mongodb://localhost:27017/quanly_nhansu";

async function fixDuplicateLoai() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("✅ MongoDB Connected\n");

    const db = mongoose.connection.db;
    const collection = db.collection("loaikhenthuongkyluats");

    // Find all records
    const loais = await collection.find().sort({ createdAt: 1 }).toArray();
    console.log(`📊 Total before cleanup: ${loais.length}\n`);

    // Keep only original 8 records: 5 khen thuong + 3 ky luat
    const keepIds = [
      "LKT1571280354", // Nhân viên đồng
      "LKT1571280364", // Nhân viên bạc
      "LKT1571280370", // Nhân viên vàng
      "LKT1571280376", // Nhân viên kim cương
      "LKT1599471135", // Doanh số cao
      "LKL1571366769", // Nhân viên đi trễ
      "LKL1571366807", // Nhân viên nghỉ quá ngày cho phép
      "LKL1571367774", // Test
    ];

    // Find duplicates to delete (created after original data)
    const toDelete = loais.filter((l) => !keepIds.includes(l.ma_loai));

    console.log(`🗑️  Will delete ${toDelete.length} duplicate records:\n`);
    toDelete.forEach((l) => {
      console.log(`  - ${l.ma_loai} - ${l.ten_loai} (flag: ${l.flag})`);
    });

    if (toDelete.length > 0) {
      const deleteIds = toDelete.map((l) => l._id);
      const result = await collection.deleteMany({ _id: { $in: deleteIds } });
      console.log(`\n✅ Deleted ${result.deletedCount} duplicate records`);
    }

    // Verify final state
    const finalLoais = await collection.find().toArray();
    console.log(`\n📊 Total after cleanup: ${finalLoais.length}`);
    console.log("\n✅ Khen thưởng (flag=1):");
    finalLoais
      .filter((l) => l.flag === 1)
      .forEach((l, i) => {
        console.log(`  ${i + 1}. ${l.ma_loai} - ${l.ten_loai}`);
      });
    console.log("\n✅ Kỷ luật (flag=0):");
    finalLoais
      .filter((l) => l.flag === 0)
      .forEach((l, i) => {
        console.log(`  ${i + 1}. ${l.ma_loai} - ${l.ten_loai}`);
      });

    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
}

fixDuplicateLoai();
