import mongoose from "mongoose";

const MONGODB_URI = "mongodb://localhost:27017/quanly_nhansu";

async function checkLoaiData() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("✅ MongoDB Connected\n");

    const db = mongoose.connection.db;
    const collection = db.collection("loaikhenthuongkyluats");

    const loais = await collection.find().toArray();
    console.log(`📊 Total: ${loais.length}\n`);

    console.log("Khen thưởng (flag=1):");
    loais
      .filter((l) => l.flag === 1)
      .forEach((l, i) => {
        console.log(`  ${i + 1}. ${l.ma_loai} - ${l.ten_loai}`);
      });

    console.log("\nKỷ luật (flag=0):");
    loais
      .filter((l) => l.flag === 0)
      .forEach((l, i) => {
        console.log(`  ${i + 1}. ${l.ma_loai} - ${l.ten_loai}`);
      });

    console.log("\nChưa có flag (undefined):");
    loais
      .filter((l) => l.flag === undefined)
      .forEach((l, i) => {
        console.log(`  ${i + 1}. ${l.ma_loai} - ${l.ten_loai}`);
      });

    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
}

checkLoaiData();
