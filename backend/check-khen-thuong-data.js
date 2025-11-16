import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const checkData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ MongoDB Connected");

    const db = mongoose.connection.db;

    // List all collections
    const collections = await db.listCollections().toArray();
    console.log("\n📂 All collections:");
    collections.forEach((col) => console.log(`  - ${col.name}`));

    // Check khenthuo ngkyluats collection (note the space in name from model)
    const collectionName = "khenthuo ngkyluats";
    console.log(`\n🔍 Checking collection: "${collectionName}"`);

    try {
      const khenThuongs = await db
        .collection(collectionName)
        .find({})
        .toArray();
      console.log(`Total documents: ${khenThuongs.length}`);

      if (khenThuongs.length > 0) {
        console.log("\nSample records:");
        khenThuongs.slice(0, 3).forEach((doc, index) => {
          console.log(`\n${index + 1}.`, {
            _id: doc._id,
            ma_khen_thuong: doc.ma_khen_thuong,
            ten_khen_thuong: doc.ten_khen_thuong,
            so_quyet_dinh: doc.so_quyet_dinh,
          });
        });
      } else {
        console.log("⚠️  Collection is empty! Need to create test data.");
      }
    } catch (error) {
      console.log(
        `❌ Collection "${collectionName}" does not exist or error:`,
        error.message
      );
    }

    // Try alternate collection name
    const altName = "khenthuo_ngkyluats";
    console.log(`\n🔍 Trying alternate name: "${altName}"`);
    try {
      const count = await db.collection(altName).countDocuments();
      console.log(`Total documents: ${count}`);
    } catch (error) {
      console.log(`Collection "${altName}" not found`);
    }

    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
};

checkData();
