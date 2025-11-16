import mongoose from "mongoose";

const MONGODB_URI = "mongodb://localhost:27017/quanly_nhansu";

async function updateSoTien() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("✅ MongoDB Connected");

    const db = mongoose.connection.db;
    const collection = db.collection("khenthuongkyluats");

    // Get all khen thuong records
    const records = await collection.find().toArray();
    console.log(`\n📊 Found ${records.length} records\n`);

    let updated = 0;

    // Cập nhật số tiền mẫu dựa trên loại
    for (const record of records) {
      // Random số tiền từ 500,000 - 5,000,000 VND
      const randomAmount =
        Math.floor(Math.random() * (5000000 - 500000 + 1)) + 500000;
      // Làm tròn đến 100,000
      const soTien = Math.round(randomAmount / 100000) * 100000;

      const result = await collection.updateOne(
        { _id: record._id },
        { $set: { so_tien: soTien } }
      );

      if (result.modifiedCount > 0) {
        console.log(
          `✅ Updated: ${record._id} -> ${soTien.toLocaleString("vi-VN")} VND`
        );
        updated++;
      }
    }

    console.log(`\n📊 Update complete:`);
    console.log(`  ✅ Updated: ${updated}`);
    console.log(`  ✅ Total records: ${records.length}`);

    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
}

updateSoTien();
