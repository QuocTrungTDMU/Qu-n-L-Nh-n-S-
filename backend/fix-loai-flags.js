import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const updateFlags = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ MongoDB Connected");

    const db = mongoose.connection.db;
    const collection = db.collection("loaikhenthuongkyluats");

    // Update Khen Thuong (LKT prefix)
    const khenThuongResult = await collection.updateMany(
      { ma_loai: { $regex: "^LKT" } },
      { $set: { flag: 1 } }
    );
    console.log(
      `✅ Updated ${khenThuongResult.modifiedCount} Khen Thưởng records (flag=1)`
    );

    // Update Ky Luat (LKL prefix)
    const kyLuatResult = await collection.updateMany(
      { ma_loai: { $regex: "^LKL" } },
      { $set: { flag: 0 } }
    );
    console.log(
      `✅ Updated ${kyLuatResult.modifiedCount} Kỷ Luật records (flag=0)`
    );

    // Verify
    const khenThuongCount = await collection.countDocuments({ flag: 1 });
    const kyLuatCount = await collection.countDocuments({ flag: 0 });

    console.log("\n📊 Final counts:");
    console.log(`🎯 Khen thưởng (flag=1): ${khenThuongCount}`);
    console.log(`❌ Kỷ luật (flag=0): ${kyLuatCount}`);

    // Show sample
    const samples = await collection.find({}).limit(5).toArray();
    console.log("\n📝 Sample records:");
    samples.forEach((doc, index) => {
      console.log(
        `${index + 1}. ${doc.ma_loai} - ${doc.ten_loai} (flag=${doc.flag})`
      );
    });

    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
};

updateFlags();
