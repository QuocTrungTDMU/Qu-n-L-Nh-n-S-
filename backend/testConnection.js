import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const testConnection = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Kết nối MongoDB thành công");

    // Kiểm tra collection luong
    const Luong = mongoose.model(
      "Luong",
      new mongoose.Schema({}, { collection: "luong" })
    );
    const count = await Luong.countDocuments();
    console.log(`📊 Số bản ghi trong collection luong: ${count}`);

    // Lấy 3 bản ghi đầu tiên
    const luongs = await Luong.find().limit(3);
    console.log("\n📋 3 bản ghi đầu tiên:");
    luongs.forEach((l, i) => {
      console.log(`${i + 1}. ${l._id}`);
    });

    process.exit(0);
  } catch (error) {
    console.error("❌ Lỗi:", error.message);
    process.exit(1);
  }
};

testConnection();
