import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ MongoDB Connected");

    const db = mongoose.connection.db;

    // Check loaikhenthuongkyluats collection
    const loaiCollection = await db
      .collection("loaikhenthuongkyluats")
      .find({})
      .toArray();
    console.log("\n📊 Collection: loaikhenthuongkyluats");
    console.log("Total documents:", loaiCollection.length);

    if (loaiCollection.length > 0) {
      console.log("\nSample documents:");
      loaiCollection.slice(0, 5).forEach((doc, index) => {
        console.log(`\n${index + 1}.`, {
          _id: doc._id,
          ma_loai: doc.ma_loai,
          ten_loai: doc.ten_loai,
          flag: doc.flag,
          createdAt: doc.createdAt,
        });
      });

      // Count by flag
      const khenThuongCount = loaiCollection.filter(
        (d) => d.flag === 1 || d.flag === "1"
      ).length;
      const kyLuatCount = loaiCollection.filter(
        (d) => d.flag === 0 || d.flag === "0"
      ).length;
      console.log(`\n🎯 Khen thưởng (flag=1): ${khenThuongCount}`);
      console.log(`❌ Kỷ luật (flag=0): ${kyLuatCount}`);
    } else {
      console.log("⚠️  Collection is empty!");
    }

    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
};

connectDB();
