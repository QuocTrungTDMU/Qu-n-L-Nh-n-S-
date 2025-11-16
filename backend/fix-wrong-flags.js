import mongoose from "mongoose";

const MONGODB_URI = "mongodb://localhost:27017/quanly_nhansu";

async function fixWrongFlagRecords() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("✅ MongoDB Connected\n");

    const db = mongoose.connection.db;
    const collection = db.collection("loaikhenthuongkyluats");

    // Find records with LKL prefix but flag=1 (wrong)
    const wrongRecords = await collection
      .find({
        ma_loai: { $regex: "^LKL" },
        flag: 1,
      })
      .toArray();

    console.log(`🔍 Found ${wrongRecords.length} records with wrong flag:\n`);
    wrongRecords.forEach((r) => {
      console.log(`  - ${r.ma_loai} - ${r.ten_loai} (flag: ${r.flag}) ❌`);
    });

    if (wrongRecords.length > 0) {
      const deleteIds = wrongRecords.map((r) => r._id);
      const result = await collection.deleteMany({ _id: { $in: deleteIds } });
      console.log(`\n✅ Deleted ${result.deletedCount} wrong records`);
    }

    // Verify final state
    const finalLoais = await collection.find().toArray();
    console.log(`\n📊 Final total: ${finalLoais.length}`);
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

fixWrongFlagRecords();
