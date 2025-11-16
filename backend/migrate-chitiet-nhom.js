import mongoose from "mongoose";
import Nhom from "./models/Nhom.js";
import ChiTietNhom from "./models/ChiTietNhom.js";

async function migrateChiTietNhom() {
  try {
    // Connect to MongoDB
    await mongoose.connect("mongodb://localhost:27017/quanly_nhansu");
    console.log("✅ Connected to MongoDB\n");

    console.log(
      "🔄 Starting migration: ma_nhom (String) → nhom_id (ObjectId)\n"
    );

    // Get all chi_tiet_nhom with ma_nhom
    const chiTietNhoms = await mongoose.connection.db
      .collection("chitietnhoms")
      .find({ ma_nhom: { $exists: true } })
      .toArray();

    console.log(`📋 Found ${chiTietNhoms.length} records to migrate\n`);

    let successCount = 0;
    let errorCount = 0;
    const errors = [];

    for (const item of chiTietNhoms) {
      try {
        // Find corresponding nhom by ma_nhom
        const nhom = await Nhom.findOne({ ma_nhom: item.ma_nhom });

        if (!nhom) {
          console.log(`⚠️  Nhóm không tồn tại: ${item.ma_nhom}`);
          errorCount++;
          errors.push({
            _id: item._id,
            ma_nhom: item.ma_nhom,
            reason: "Nhóm không tồn tại",
          });
          continue;
        }

        // Update document: add nhom_id, keep ma_nhom for now
        await mongoose.connection.db.collection("chitietnhoms").updateOne(
          { _id: item._id },
          {
            $set: {
              nhom_id: nhom._id,
              ngay_them: item.ngay_tao || new Date(),
            },
          }
        );

        console.log(
          `✅ Migrated: ${item.ma_nhom} → ${nhom._id} (${nhom.ten_nhom})`
        );
        successCount++;
      } catch (error) {
        console.log(`❌ Error migrating ${item._id}:`, error.message);
        errorCount++;
        errors.push({
          _id: item._id,
          ma_nhom: item.ma_nhom,
          reason: error.message,
        });
      }
    }

    console.log("\n📊 Migration Summary:");
    console.log(`   ✅ Success: ${successCount}`);
    console.log(`   ❌ Errors: ${errorCount}`);

    if (errors.length > 0) {
      console.log("\n⚠️  Failed migrations:");
      errors.forEach((err) => {
        console.log(`   - ${err._id}: ${err.ma_nhom} - ${err.reason}`);
      });
    }

    // Verify migration
    console.log("\n🔍 Verifying migration...");
    const withNhomId = await mongoose.connection.db
      .collection("chitietnhoms")
      .countDocuments({ nhom_id: { $exists: true } });

    console.log(`   - Records with nhom_id: ${withNhomId}`);

    // Show employee count per group
    console.log("\n👥 Employee count per group:");
    const nhoms = await Nhom.find();
    for (const nhom of nhoms) {
      const count = await mongoose.connection.db
        .collection("chitietnhoms")
        .countDocuments({ nhom_id: nhom._id });
      console.log(`   - ${nhom.ten_nhom}: ${count} nhân viên`);
    }

    console.log("\n✅ Migration completed!");
    process.exit(0);
  } catch (error) {
    console.error("\n❌ Migration failed:", error);
    process.exit(1);
  }
}

migrateChiTietNhom();
